import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadCompanies } from '../src/data/loadCompanies';
import { parseCompanies } from '../src/data/parseCompanies';

const csv = readFileSync(new URL('../public/data/companies.csv', import.meta.url), 'utf8');
const HEADER = 'company_number,name,old_name,state,incorporated,status,paid_up_capital_inr';
const GOOD = 'U63241UP2023PTC100000,Test Private Limited,,Delhi,2023-07-22,Active,100';

describe('the real dataset', () => {
  const { companies, issues, totalRows } = parseCompanies(csv);

  it('loads all 600 records with no issues', () => {
    expect(totalRows).toBe(600);
    expect(companies).toHaveLength(600);
    expect(issues).toEqual([]);
  });

  it('matches the inspected figures', () => {
    expect(new Set(companies.map((c) => c.companyNumber)).size).toBe(600);
    expect(companies.filter((c) => c.oldName !== null)).toHaveLength(90);
    expect(new Set(companies.map((c) => c.state)).size).toBe(10);
    expect(new Set(companies.map((c) => c.status)).size).toBe(4);
  });
});

describe('validation', () => {
  const parse = (...rows: string[]) => parseCompanies([HEADER, ...rows].join('\n'));

  it('rejects rows with missing required values, extra columns or repeated numbers', () => {
    const result = parse(
      GOOD,
      GOOD,
      'U63241UP2023PTC100001,,,Delhi,2023-07-22,Active,100',
      `${GOOD.replace('100000', '100002')},extra`,
    );
    expect(result.companies).toHaveLength(1);
    expect(result.issues.map((i) => [i.line, i.severity])).toEqual([
      [3, 'rejected'],
      [4, 'rejected'],
      [5, 'rejected'],
    ]);
  });

  it('keeps a row with bad optional values, without inventing replacements', () => {
    const result = parse('U63241UP2023PTC100000,Test,,Delhi,2023-02-30,Active,1.5e6');
    expect(result.companies[0]).toMatchObject({
      oldName: null,
      incorporated: null,
      paidUpCapitalInr: null,
    });
    expect(result.issues.map((i) => i.severity)).toEqual(['warning', 'warning']);
  });

  it('handles a byte-order mark and Windows line endings', () => {
    expect(parseCompanies(`\uFEFF${HEADER}\r\n${GOOD}\r\n\r\n`).companies).toHaveLength(1);
  });

  it.each([
    ['an empty file', ''],
    ['an HTML page served instead of CSV', '<!doctype html><html></html>'],
    ['a header with no rows', HEADER],
    ['an unclosed quote', `${HEADER}\n"${GOOD}`],
  ])('rejects %s', (_label, input) => {
    expect(() => parseCompanies(input)).toThrow(/data file/);
  });
});

describe('loading', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('reports an HTTP error', async () => {
    vi.stubGlobal('fetch', async () => new Response('', { status: 404 }));
    await expect(loadCompanies()).rejects.toThrow('HTTP 404');
  });

  it('reports a network failure', async () => {
    vi.stubGlobal('fetch', async () => Promise.reject(new TypeError('offline')));
    await expect(loadCompanies()).rejects.toThrow('Check your connection');
  });
});
