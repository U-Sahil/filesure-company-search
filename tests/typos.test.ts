import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseCompanies } from '../src/data/parseCompanies';
import { createSearchEngine } from '../src/search/engine';
import { SUFFIX_WORDS, toWords } from '../src/search/normalise';

const csv = readFileSync(new URL('../public/data/companies.csv', import.meta.url), 'utf8');
const { companies } = parseCompanies(csv);
const engine = createSearchEngine(companies);
const key = (name: string) => toWords(name).join(' ');
const names = [...new Set(companies.map((c) => key(c.name)))];

/** Small seeded random generator, so every run tests the same typos. */
function seeded(seed: number) {
  let state = seed;
  return (limit: number) => {
    state = (state * 48271) % 2147483647;
    return state % limit;
  };
}

type Kind = 'missing' | 'extra' | 'wrong' | 'swapped';

/** One typo in one meaningful word of four or more letters. */
function addTypo(name: string, kind: Kind, random: (n: number) => number): string {
  const words = name.split(' ');
  const targets = words.flatMap((w, i) => (w.length >= 4 && !SUFFIX_WORDS.has(w) ? [i] : []));
  const target = targets[random(targets.length)]!;
  const word = words[target]!;
  const letter = 'abcdefghijklmnopqrstuvwxyz'[random(26)]!;
  const at = 1 + random(word.length - 2); // never the first letter
  const typo = {
    missing: word.slice(0, at) + word.slice(at + 1),
    extra: word.slice(0, at) + letter + word.slice(at),
    wrong: word.slice(0, at) + letter + word.slice(at + 1),
    swapped: word.slice(0, at) + word[at + 1] + word[at] + word.slice(at + 2),
  }[kind];
  return words.map((w, i) => (i === target ? typo : w)).join(' ');
}

describe('typo benchmark', () => {
  it('keeps the intended name in the top 5 when the first space is missing', () => {
    const found = names.filter((name) =>
      engine
        .search(name.replace(' ', ''))
        .results.slice(0, 5)
        .some((r) => key(r.company.name) === name),
    );
    expect(found.length / names.length).toBeGreaterThanOrEqual(0.95);
  });

  it.each<Kind>(['missing', 'extra', 'wrong', 'swapped'])(
    'keeps the intended name in the top 5 for a %s letter',
    (kind) => {
      const random = seeded(2026);
      const misses: string[] = [];
      for (const name of names) {
        const query = addTypo(name, kind, random);
        const top = engine.search(query).results.slice(0, 5);
        if (!top.some((r) => key(r.company.name) === name)) misses.push(`${query} -> ${name}`);
      }
      const rate = 1 - misses.length / names.length;
      console.log(`${kind}: ${(rate * 100).toFixed(1)}% of ${names.length}`, misses.slice(0, 3));
      expect(rate).toBeGreaterThanOrEqual(0.95);
    },
  );
});
