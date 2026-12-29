// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { SearchPage } from '../src/components/SearchPage';
import { parseCompanies } from '../src/data/parseCompanies';
import { createSearchEngine } from '../src/search/engine';

const { companies } = parseCompanies(readFileSync('public/data/companies.csv', 'utf8'));

function open() {
  render(<SearchPage companies={companies} />);
  const user = userEvent.setup();
  const input = screen.getByRole<HTMLInputElement>('textbox', { name: /search by company name/i });
  // Pasting is one update; typing key by key would re-render 600 rows each time.
  const search = async (text: string) => {
    await user.clear(input);
    await user.click(input);
    await user.paste(text);
  };
  return { user, input, search };
}

const rows = () => screen.queryAllByRole('listitem');
const names = () => screen.queryAllByRole('heading', { level: 3 }).map((h) => h.textContent);
const status = () => screen.getByRole('status').textContent;

afterEach(cleanup);

const pick = (user: ReturnType<typeof userEvent.setup>, label: string, value: string) =>
  user.selectOptions(screen.getByRole('combobox', { name: label }), value);
const button = (name: string) => screen.getByRole('button', { name });
const page = () => screen.getByText(/^Page \d+ of \d+$/).textContent;

describe('filters and pagination', () => {
  const all = createSearchEngine(companies).search('').results.map((r) => r.company);

  it('offers every state and status from the data', () => {
    open();
    const options = (label: string) =>
      within(screen.getByRole('combobox', { name: label })).getAllByRole('option');
    expect(options('State')).toHaveLength(11); // "All" plus 10
    expect(options('Status')).toHaveLength(5); // "All" plus 4
  });

  it('pages through 25 at a time and stops at both ends', async () => {
    const { user } = open();
    expect(page()).toBe('Page 1 of 24');
    expect(button('Previous').getAttribute('aria-disabled')).toBe('true');
    await user.click(button('Previous'));
    expect(page()).toBe('Page 1 of 24');

    await user.click(button('Next'));
    expect(page()).toBe('Page 2 of 24');
    expect(names()).toEqual(all.slice(25, 50).map((c) => c.name));
    await user.click(button('Previous'));
    expect(page()).toBe('Page 1 of 24');
  });

  it('works from the keyboard', async () => {
    const { user } = open();
    button('Next').focus();
    await user.keyboard('{Enter}');
    expect(page()).toBe('Page 2 of 24');
    // Focus moves to the top of the new page; rows have no controls, so Tab reaches paging.
    await user.tab();
    expect(document.activeElement).toBe(button('Previous'));
  });

  it('combines both filters and resets them', async () => {
    const { user } = open();
    await pick(user, 'State', 'Delhi');
    expect(status()).toBe('70 companies, A to Z');
    await pick(user, 'Status', 'Active');
    const expected = all.filter((c) => c.state === 'Delhi' && c.status === 'Active');
    expect(status()).toBe(`${expected.length} companies, A to Z`);
    expect(names()).toEqual(expected.slice(0, 25).map((c) => c.name));

    await user.click(button('Reset filters'));
    expect(status()).toBe('600 companies, A to Z');
  });

  it('returns to page 1 when the filters or the search change', async () => {
    const { user, search } = open();
    await user.click(button('Next'));
    await pick(user, 'Status', 'Active');
    expect(page()).toBe('Page 1 of 14');

    await user.click(button('Next'));
    await search('india');
    expect(page()).toMatch(/^Page 1 of/);

    await user.click(button('Next'));
    await user.click(button('Clear search'));
    expect(page()).toBe('Page 1 of 14'); // the filter stays when the search is cleared
  });

  it('says when filters hide the match, and can bring it back', async () => {
    const { user, search } = open();
    await search('U16488TG1997PTC100685');
    await pick(user, 'State', 'Kerala');
    expect(status()).toBe('0 results');
    expect(screen.getByText('1 match is hidden by your filters.')).toBeTruthy();
    expect(screen.queryByRole('navigation')).toBeNull();

    // The last one belongs to the empty state; the first sits beside the filters.
    await user.click(screen.getAllByRole('button', { name: 'Reset filters' }).at(-1)!);
    expect(status()).toBe('1 result');
  });

  it('explains a filter combination with no companies', async () => {
    const two = [
      { ...companies[0]!, state: 'Delhi', status: 'Active' },
      { ...companies[1]!, state: 'Kerala', status: 'Strike Off' },
    ];
    render(<SearchPage companies={two} />);
    const user = userEvent.setup();
    await pick(user, 'State', 'Delhi');
    await pick(user, 'Status', 'Strike Off');
    expect(screen.getByRole('heading', { name: 'No companies match these filters' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();
  });

  it('does not blame the filters when nothing matches at all', async () => {
    const { user, search } = open();
    await pick(user, 'State', 'Delhi');
    await search('zzzzqqq');
    expect(screen.getByRole('heading', { name: /no companies found/i })).toBeTruthy();
  });

  it('notes hidden matches while others are still shown', async () => {
    const { user, search } = open();
    await search('Harbourly Electricals Private Limited');
    await pick(user, 'State', 'Kerala');
    expect(status()).toBe('1 result');
    expect(screen.getByText('6 more matches are hidden by your filters')).toBeTruthy();
  });
});

describe('search interface', () => {
  it('shows the first 25 companies alphabetically to begin with', () => {
    open();
    expect(status()).toBe('600 companies, A to Z');
    const expected = createSearchEngine(companies).search('').results.map((r) => r.company.name);
    expect(names()).toEqual(expected.slice(0, 25));
  });

  it('keeps the engine order and shows a reason and every field', async () => {
    const { search } = open();
    await search('Harbourly Electricals Private Limited');

    expect(status()).toBe('7 results');
    const [first, second] = rows();
    for (const text of ['Exact name match', 'U78609RJ2019PTC145210', 'Rajasthan', 'Active']) {
      expect(within(first!).getByText(text)).toBeTruthy();
    }
    expect(within(first!).getByText('Paid-up capital')).toBeTruthy();
    expect(within(second!).getByText('Previous name match')).toBeTruthy();
    expect(within(second!).getByText(/Previously Harbourly Electricals/)).toBeTruthy();
  });

  it('says when companies share a name', async () => {
    const { search } = open();
    await search('Manthan Logistics Private Limited');
    expect(screen.getAllByText('5 companies share this name')).toHaveLength(5);
  });

  it('shows number suggestions and partial matches as such', async () => {
    const { search } = open();
    await search('U16488TG1997PTC100658');
    expect(status()).toBe('No exact match. 1 similar number');
    expect(screen.getByText('Did you mean this number?')).toBeTruthy();

    await search('manthan logistics services');
    expect(status()).toBe('No full match. 7 partial matches');
    expect(screen.getAllByText('Not found: services')).toHaveLength(7);
  });

  it('explains corrections', async () => {
    const { search } = open();
    await search('Manthan Logistcs');
    expect(screen.getByText('logistics')).toBeTruthy();
    expect(screen.getAllByText('Possible spelling match').length).toBeGreaterThan(0);
  });

  it('has empty states for no matches and symbols only', async () => {
    const { user, search } = open();
    await search('zzzzqqq');
    expect(screen.getByRole('heading', { name: /no companies found/i })).toBeTruthy();
    await search('???');
    expect(screen.getByRole('heading', { name: /enter a name or number/i })).toBeTruthy();
    // The empty state's button, not the small cross inside the search box.
    await user.click(screen.getByText('Clear search'));
    expect(status()).toBe('600 companies, A to Z');
  });

  it('clears with the button or Escape and keeps focus in the search box', async () => {
    const { user, input, search } = open();
    await search('manthan');
    await user.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(input.value).toBe('');
    expect(document.activeElement).toBe(input);

    await search('manthan');
    await user.keyboard('{Escape}');
    expect(input.value).toBe('');
  });
});
