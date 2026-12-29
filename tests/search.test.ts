import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseCompanies } from '../src/data/parseCompanies';
import { editDistance } from '../src/search/editDistance';
import { createSearchEngine, MAX_QUERY_LENGTH } from '../src/search/engine';
import { toWords } from '../src/search/normalise';

const csv = readFileSync(new URL('../public/data/companies.csv', import.meta.url), 'utf8');
const { companies } = parseCompanies(csv);
const engine = createSearchEngine(companies);

const search = (query: string) => engine.search(query);
const numbers = (query: string) => search(query).results.map((r) => r.company.companyNumber);
const key = (name: string) => toWords(name).join(' ');

const MANTHAN = 'U16488TG1997PTC100685'; // formerly Harbourly Electricals Private Limited
const HARBOURLY = 'U78609RJ2019PTC145210';

describe('registration numbers', () => {
  it('finds every company first, and alone, by its number', () => {
    for (const { companyNumber } of companies) {
      const { results } = search(companyNumber);
      expect(results.map((r) => r.company.companyNumber)).toEqual([companyNumber]);
      expect(results[0]!.matchType).toBe('exact-number');
    }
  });

  it('ignores case, spaces and hyphens', () => {
    expect(numbers(' u16488-tg 1997 ptc100685 ')).toEqual([MANTHAN]);
  });

  it('matches parts of a number', () => {
    expect(numbers('U16488')).toContain(MANTHAN);
    expect(numbers('100685')).toEqual([MANTHAN]);
  });

  it('treats a number missing its last digit as partial, not exact', () => {
    expect(search('U16488TG1997PTC10068').results[0]!.matchType).toBe('partial-number');
  });

  it.each([
    ['a swapped pair', 'U16488TG1997PTC100658'],
    ['a missing middle digit', 'U16488TG197PTC100685'],
    ['an extra digit', 'U16488TG1997PTC1006855'],
    ['a wrong first letter', 'Y16488TG1997PTC100685'],
  ])('offers %s only as a suggestion', (_label, query) => {
    const response = search(query);
    expect(response.results).toEqual([]);
    expect(response.suggestions.map((r) => r.company.companyNumber)).toEqual([MANTHAN]);
    expect(response.suggestions[0]!.matchType).toBe('number-suggestion');
  });
});

describe('names', () => {
  it('returns every company sharing a current name, ahead of anything weaker', () => {
    for (const name of new Set(companies.map((c) => c.name))) {
      const expected = companies.filter((c) => key(c.name) === key(name));
      const top = search(name).results.slice(0, expected.length);
      expect(top.every((r) => r.matchType === 'exact-name')).toBe(true);
      expect(new Set(top.map((r) => r.company))).toEqual(new Set(expected));
      expect(top[0]!.sameNameCount).toBe(expected.length);
    }
  });

  it('finds all 90 previous names and says why', () => {
    const renamed = companies.filter((c) => c.oldName !== null);
    expect(renamed).toHaveLength(90);
    for (const company of renamed) {
      const hit = search(company.oldName!).results.find((r) => r.company === company);
      expect(hit?.matchType).toBe('exact-previous-name');
    }
  });

  it('ranks an exact current name above the same previous name', () => {
    const [first, second] = search('Harbourly Electricals Private Limited').results;
    expect(first).toMatchObject({ matchType: 'exact-name', company: { companyNumber: HARBOURLY } });
    expect(second!.matchType).toBe('exact-previous-name');
  });

  it('treats Pvt Ltd, capitals, spacing and punctuation as the same', () => {
    expect(numbers('  HARBOURLY   electricals, Pvt. Ltd. ')).toEqual(
      numbers('Harbourly Electricals Private Limited'),
    );
  });

  it('matches partial words in any order', () => {
    expect(numbers('electr harbour')).toContain(HARBOURLY);
    expect(numbers('logistics manthan')).toContain(MANTHAN);
  });

  it('never lists a company twice', () => {
    for (const query of ['harbourly', 'private limited', 'india', 'a', 'manthan logistics']) {
      const found = numbers(query);
      expect(new Set(found).size).toBe(found.length);
    }
  });
});

describe('spelling', () => {
  it.each([
    ['Manthan Logistcs', 'Manthan Logistics Private Limited'],
    ['quilon agro', 'Quillon Agro India Private Limited'],
    ['mnathan logistics privte limted', 'Manthan Logistics Private Limited'],
  ])('reads "%s" as intended', (query, name) => {
    const { results } = search(query);
    expect(results[0]!.matchType).toBe('spelling');
    expect(results.map((r) => r.company.name)).toContain(name);
  });

  it('splits two words typed without a space', () => {
    const response = search('manthanlogistics');
    expect(response.results[0]!.matchType).toBe('spelling');
    expect(response.results.map((r) => r.company.companyNumber)).toContain(MANTHAN);
    expect(response.corrections).toEqual([
      { typed: 'manthanlogistics', readAs: ['manthan logistics'] },
    ]);
  });

  it('never turns India into Infra, or Infra into India', () => {
    for (const [word, other] of [
      ['india', 'infra'],
      ['infra', 'india'],
    ]) {
      const { results, corrections } = search(word!);
      expect(corrections).toEqual([]);
      for (const { company } of results) {
        const words = toWords(`${company.name} ${company.oldName ?? ''}`);
        expect(words.includes(word!), `${company.name} for ${other}`).toBe(true);
      }
    }
  });

  it('keeps both readings when a typo is equally close to two words', () => {
    expect(search('infia').corrections).toEqual([{ typed: 'infia', readAs: ['india', 'infra'] }]);
  });
});

describe('unusual queries', () => {
  it('lists everything alphabetically when empty', () => {
    const { kind, results } = search('   ');
    expect(kind).toBe('browse');
    expect(results).toHaveLength(600);
    const names = results.map((r) => r.company.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'en-IN')));
    expect(results[0]!.label).toBe('');
  });

  it('offers partial matches, separately, when one word is not found', () => {
    const response = search('manthan logistics services');
    expect(response.results).toEqual([]);
    expect(response.partialMatches.length).toBeGreaterThan(0);
    expect(response.partialMatches[0]!.missingWords).toEqual(['services']);
  });

  it.each(['zzzzqqq', 'reliance industries', 'xyz india', 'U99999ZZ'])(
    'returns nothing for "%s"',
    (query) => {
      const { results, suggestions, partialMatches } = search(query);
      expect([...results, ...suggestions, ...partialMatches]).toEqual([]);
    },
  );

  it('reports symbol-only and very long input', () => {
    expect(search('!!! ???').kind).toBe('unsearchable');
    expect(search('a'.repeat(5000)).truncated).toBe(true);
    expect(search('a'.repeat(MAX_QUERY_LENGTH)).truncated).toBe(false);
  });

  it('counts a neighbouring swap as one edit', () => {
    expect(editDistance('agro', 'argo')).toBe(1);
    expect(editDistance('india', 'infra')).toBe(2);
  });
});
