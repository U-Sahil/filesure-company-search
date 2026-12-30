# FileSure Company Search

A web app for finding a company when you don't know exactly how its name is written. Search by current name, previous name or company number, then narrow the results by state and status.

**Live application:** https://filesure-company-search-pink.vercel.app/

This was built as a take-home assignment for FileSure. All company records are fictional.

## The problem

Looking up a company sounds simple until the data gets in the way:

- You remember only part of the name, or type it with a spelling mistake.
- The company has since been renamed, and you only know the old name.
- Several companies have exactly the same name.
- One company's old name is another company's current name.

All four happen in this dataset, so the app ranks matches in a fixed order, says why each result appeared, and shows enough detail to tell companies apart.

## Features

- **Search** by current name, previous name or company number.
- **Forgiving input:** ignores capitals, extra spaces and punctuation, and treats "Pvt Ltd" as "Private Limited" and "&" as "and".
- **Partial names** in any word order, such as `logistics manthan`.
- **Typo tolerance**, including two words typed without a space.
- **Number suggestions:** a full number with a single mistake is offered as "Did you mean this number?", never as an exact match.
- **Match explanations** on every search result, such as "Exact name match" or "Previous name match".
- **Shared names:** results say how many companies in the dataset have the same current name.
- **State and status filters**, usable with or without a search, with a note when they hide matches.
- **Pagination** at 25 companies per page.
- Loading, error (with retry) and empty states, and a layout that adapts to phone, tablet and desktop widths.

### Searches to try

| Search | What it shows |
|---|---|
| `Harbourly Electricals Private Limited` | A current name ranked above companies that used to have it |
| `Everline Foods` | A company found by its previous name |
| `Manthan Logistcs` | Spelling correction |
| `u16488 tg1997 ptc100658` | A suggestion for a mistyped number |
| `manthan logistics services` | Partial matches when one word isn't found |

## Tech stack

| Purpose | Tool |
|---|---|
| UI | React, TypeScript |
| Build | Vite |
| CSV parsing | PapaParse |
| Icons | Lucide React |
| Styling | Plain CSS; self-hosted Source Sans 3 and Source Serif 4 fonts |
| Tests | Vitest, React Testing Library, jsdom |

There is no backend or database. Search is custom TypeScript with no search library: company names here reuse a small set of words, and writing the rules directly gives exact control over ranking and spelling correction.

## How it works

```
companies.csv → parse and validate → build index → search → filter → paginate → display
```

### Loading the data

The browser downloads `public/data/companies.csv` and PapaParse reads it. Each row is validated:

- A row is rejected if it has the wrong number of columns, lacks a company number, name, state or status, or repeats a company number.
- An invalid date or capital figure is shown as "Not available" instead of being guessed.
- A file with missing columns, broken quoting or no usable rows produces an error with a retry button.

### Processing a search

The search index is built once after loading. Each query is then normalised and treated as either a company number or a name. Results are ranked in this order:

1. Exact company number
2. Exact current name
3. Exact previous name
4. Current name, ignoring company type ("Private Limited", "Limited", "LLP")
5. Previous name, ignoring company type
6. Partial matches (number, then current name, then previous name)
7. Spelling matches

Ties are broken by fewer spelling edits, closeness to the full name, current over previous name and fewer extra words, then alphabetically. A company appears only once, at its best match.

**Spelling rules**

- A word that exists in the data, or is the start of one, is never "corrected". This keeps "India" and "Infra" distinct.
- Words of up to 3 letters are not corrected. Words of 4–7 letters allow one edit, and longer words two.
- If a typo is equally close to two words, both are considered.

If nothing matches every word, companies matching at least two words, and more than half of them, are listed as partial matches. Queries are limited to 100 characters. An empty search lists all companies alphabetically.

### Filtering and displaying

Filter options come from the data itself. Filters narrow the search results without changing their order or the underlying records, and pagination is applied last. Changing the search or a filter returns to page 1.

`useCompanySearch` is the only hook that connects React to the search code. Components display what it returns and do no matching or ranking of their own.

## Dataset

`public/data/companies.csv` holds 600 fictional Indian companies.

| Column | Meaning |
|---|---|
| `company_number` | Unique 21-character identifier |
| `name` | Current registered name |
| `old_name` | Previous name; filled for 90 companies |
| `state` | One of 10 states |
| `incorporated` | Incorporation date (`YYYY-MM-DD`) |
| `status` | Active, Amalgamated, Strike Off or Under Liquidation |
| `paid_up_capital_inr` | Paid-up capital in rupees |

Names are not unique: 132 names are each shared by two to five companies.

## Project structure

```
public/data/companies.csv   The dataset
src/
  App.tsx, main.tsx         Page shell and entry point
  components/               Search bar, filters, result list and rows,
                            status badge, pagination, empty state
  data/                     CSV download, parsing and validation
  hooks/                    useCompanies (loading), useCompanySearch (search state)
  search/
    engine.ts               Matching and ranking
    spelling.ts             Typo and missing-space handling
    normalise.ts            Text and number clean-up
    editDistance.ts         Counts typing mistakes
    filters.ts              State and status filtering
    types.ts                Search result types
  styles/                   Design tokens and global CSS
  types/                    Company and dataset types
  utils/                    Date and rupee formatting, pagination
tests/                      Data, search, typo, filter and UI tests
```

## Running locally

You need Node.js 22.12 or later.

```bash
git clone https://github.com/U-Sahil/filesure-company-search.git
cd filesure-company-search
npm ci
npm run dev
```

Open the address printed in the terminal, usually `http://localhost:5173`.

## Tests

```bash
npm test            # run all tests
npm run typecheck   # TypeScript check
```

The tests cover CSV validation, searches against the real dataset, filters, pagination and the interface. A typo benchmark generates mistakes from the company names with a fixed random seed and checks that the intended name stays in the top five. These are generated typos, not real user input.

## Production build

```bash
npm run build     # type-checks, then writes the site to dist/
npm run preview   # serves the build locally
```

## Deployment

The app is deployed on Vercel at the link above. It is a static site, so it needs no server code or environment variables.

To deploy your own copy, import the repository into Vercel and use the Vite preset, with `npm run build` as the build command and `dist` as the output directory.

## Current limitations

- The whole dataset is downloaded and searched in the browser. This suits 600 records, not a very large register.
- Search, filters and page number are not saved in the URL, so they are lost on refresh and can't be shared.
- Short misspelt words (three letters or fewer) are not corrected.
- Number suggestions handle only a single mistake in a near-complete number.
- There is no company detail page and no option to change the sort order.
- The data is a fixed CSV file and is not updated from any live source.

## Possible improvements

- Keep the search, filters and page in the URL.
- Highlight the part of each name that matched.
- Add a detail page for each company.
- Test with screen readers and across more browsers.
- For much larger datasets, move search to a server or a dedicated search index.
