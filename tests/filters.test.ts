import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseCompanies } from '../src/data/parseCompanies';
import { createSearchEngine } from '../src/search/engine';
import { filterResponse, getFilterOptions, NO_FILTERS } from '../src/search/filters';
import { paginate } from '../src/utils/paginate';

const { companies } = parseCompanies(readFileSync('public/data/companies.csv', 'utf8'));
const engine = createSearchEngine(companies);
const { states, statuses } = getFilterOptions(companies);

describe('filtering', () => {
  it('keeps the engine order for every state and status combination', () => {
    for (const query of ['', 'india', 'harbourly electricals', 'manthan logistics services']) {
      const response = engine.search(query);
      for (const state of ['', ...states]) {
        for (const status of ['', ...statuses]) {
          const filtered = filterResponse(response, { state, status });
          for (const list of ['results', 'partialMatches'] as const) {
            expect(filtered.response[list]).toEqual(
              response[list].filter(
                ({ company }) =>
                  (!state || company.state === state) && (!status || company.status === status),
              ),
            );
          }
        }
      }
    }
  });

  it('leaves the response and the companies untouched', () => {
    const response = engine.search('india');
    const before = structuredClone({ response, companies });
    filterResponse(response, { state: 'Delhi', status: 'Active' });
    expect({ response, companies }).toEqual(before);
  });

  it('counts what was hidden, including number suggestions', () => {
    const response = engine.search('U16488TG1997PTC100658');
    expect(filterResponse(response, NO_FILTERS).hidden).toBe(0);
    const kerala = filterResponse(response, { state: 'Kerala', status: '' });
    expect(kerala.response.suggestions).toEqual([]);
    expect(kerala.hidden).toBe(1);
  });
});

describe('pagination', () => {
  const items = Array.from({ length: 51 }, (_, i) => i);

  it('covers every item exactly once', () => {
    const pages = [1, 2, 3].map((n) => paginate(items, n));
    expect(pages.map((p) => p.items.length)).toEqual([25, 25, 1]);
    expect(pages.flatMap((p) => p.items)).toEqual(items);
  });

  it.each([
    [0, 0, 1, 1],
    [25, 1, 1, 1],
    [26, 2, 2, 2],
    [51, 99, 3, 3],
    [51, -4, 1, 3],
  ])('with %i items, page %i becomes %i of %i', (length, asked, page, pageCount) => {
    expect(paginate(items.slice(0, length), asked)).toMatchObject({ page, pageCount });
  });
});
