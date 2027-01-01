# FileSure company search platform

- Platform: Claude
- Source: https://claude.ai/chat/fc9633f8-9674-3a8d-b6f1-4f643350e1ae
- Started: Dec 29, 2026, 2:02 PM
- Last message: Dec 30, 2026, 6:37 PM
- Exported: Jan 1, 2027, 6:47 PM
- Messages: 14 (7 from you, 7 replies)

## User

You are working as a senior frontend engineer helping me build a production-quality company search platform for FileSure (filesure.in).

This is a take-home assignment for an internship, so I want us to focus on building something that is reliable, well-structured and looks like a real product rather than just a basic college project.

About the project:
The application should allow users to search through a dataset of 600 fictional Indian companies. Users should be able to find a company using its registered name, previous name or company number, even if they make spelling mistakes.
They should also be able to filter companies by state and company status. The search experience should remain useful when someone enters an incorrect query, leaves the search field empty or types an unusually long search term.

TECH STACK: React, TypeScript, Vite, Fuse.js for fuzzy search, PapaParse for CSV parsing, Lucide React for icons, CSS for styling and animations. 

DATASET:
The CSV is available at /data/companies.csv.

Columns:
company_number, name, old_name, state, incorporated, status, paid_up_capital_inr.

A few things I've found while inspecting it:
     There are 600 company records.
     90 companies have a previous registered name.
     The companies belong to 10 different states.
     There are 4 different company statuses.
      I haven't found any duplicate company numbers.

I'll provide the actual CSV so you can examine its structure and use the real data throughout development.

DESIGN DIRECTION:
Create a sophisticated, premium corporate information platform suitable for Indian CAs, lawyers and business owners.
Use warm white/off-white backgrounds, charcoal typography, muted navy accents, elegant typography, excellent spacing, subtle borders and refined micro-animations.
Avoid dark dashboards, excessive gradients, glowing effects, generic AI-generated layouts and unnecessary decorative cards.

A few things I want us to be careful about

1. Search should prioritize exact company numbers and exact company names before approximate matches.
2. Previous company names should also be searchable, and users should be able to recognize when a result matches an old name.
3. Similar company names should not produce confusing or misleading results.
4. Some records have empty old_name fields, so handle them properly.
5. Search should remain responsive and usable on both mobile and desktop.
6. Don't create fake company records or assume fields that aren't present in the CSV.
7. Keep the application lightweight because we plan to deploy it on a free hosting platform.
8. 

FIRST TASK:
Review this project specification and propose a concise implementation architecture, folder structure, search-ranking strategy and testing strategy. I am providing you the commapany dataset. Do not generate code yet. Identify potential edge cases and explain how we will validate the search engine.
Wait for my approval before implementation.

## Assistant

I'll check for the CSV first, so the proposal rests on the real data rather than only your summary.

**The CSV didn't come through.** I found no CSV in this session, so please attach `companies.csv`. This proposal relies on your column list and counts, which I haven't verified.

## 1. Architecture

A static single-page app with no backend:

**CSV → PapaParse → validate and normalise → search index → rank → filter → paginate → UI**

- **Loading:** read every field as text, so company numbers keep any leading zeros. Parse once, with loading, error and retry states.
- **Search engine:** pure TypeScript with no React, so it can be tested on its own.
- **State:** React hooks, with query, filters and page kept in the URL so searches can be shared. No router or state library.
- **Rendering:** 25 results per page and deferred updates while typing.
- **Deployment:** any free static host.

```
public/data/companies.csv
src/
  data/          load, parse, validate
  search/        normalise, rank, fuzzy, filter, types
  components/    SearchBar, Filters, ResultList, ResultRow, EmptyState, Pagination
  hooks/         useCompanies, useSearchState
  utils/         Indian currency and date formatting
  styles/        tokens.css, global.css
  App.tsx, main.tsx
tests/           unit, search-quality, UI
```

## 2. Search ranking

Fuse's score alone can't guarantee that exact matches come first, so I'd rank in tiers:

| Tier | Match | Shown as |
|---|---|---|
| 1 | Exact company number | Exact match |
| 2 | Exact current name | Exact match |
| 3 | Exact previous name | "Previously: …" |
| 4 | Exact name ignoring Pvt/Ltd/LLP | Current before previous |
| 5 | Name or number starts with the query | Results |
| 6 | All query words present, in any order | Results |
| 7 | Typo-tolerant match | "Close matches" |

- **Normalising:** ignore case, punctuation and extra spaces; treat `&` as "and" and "Pvt Ltd" as "Private Limited".
- **Fuzzy matching:** match word by word with Fuse, and require every meaningful word to match. This stops one shared word such as "India" pulling in unrelated companies.
- **Number typos:** offer a separate "Did you mean?" for one wrong or swapped character. Never present it as an exact match.
- **Ties:** sort by score, then name, then company number. Status doesn't affect rank.
- **Similar names:** every row shows company number, state, status and incorporation date.

## 3. Edge cases

| Case | Behaviour |
|---|---|
| Empty query | Browse all companies alphabetically; filters still work |
| 1–2 characters | Prefix matches only, no fuzzy |
| Very long query | Cap at about 100 characters and say so |
| Only symbols | Explain what can be searched |
| Only "Private Limited" | Treat as a broad text search, not an empty one |
| Empty `old_name` | Don't index it or show a "Previously" line |
| One company's old name is another's current name | Show both, current name first |
| Both names of one company match | List it once, at its best tier |
| Filters hide an exact match | Say so and offer to clear filters |
| Missing or malformed values | Show "Not available", never zero or a guess |

## 4. Testing and validation

I'd use Vitest for the engine and React Testing Library for the interface.

| Check, run against the real data | Proposed target |
|---|---|
| All 600 company numbers | Correct record ranked first |
| All 600 current names | Ranked first, or tied if names repeat |
| All 90 previous names | In the top exact tier available, and labelled |
| Generated typos (missing, extra, wrong, swapped letters) | At least 95% in the top 5 for one typo |
| Nonsense and unrelated queries | No results |
| Hand-picked lookalike names | Correct order, clearly distinguishable |
| Time per search | Under 50 ms |

I'd tune thresholds on one set of typos and report results on a separate set, so the scores aren't flattered. UI checks will cover keyboard use, screen-reader result counts, and mobile and desktop layouts.

## Before you approve

1. **Attach the CSV.** I'll check your counts and look for duplicate names, lookalikes and date formats, which may change the plan.
2. **Point 8 in your list is blank.** Was there another requirement?
3. **Are you happy with number typos appearing only as suggestions?**

I'll wait for your approval before writing any code.

## User

I've attached the actual companies.csv file. Please inspect it and verify the dataset details instead of relying only on my earlier summary.
Your proposed architecture looks good to me. 
I agree with keeping the search engine separate from the React components, using Fuse.js for approximate matching, and prioritising exact matches.
A few decisions:

1. Allow company-number typo detection, but show these results only as suggestions, never as exact matches.
2. Keep the 95% typo accuracy target as something to measure and improve through testing, rather than assuming it will automatically be achieved.
3. When the search field is empty, show companies alphabetically, while allowing state and status filters to work normally.
4. Make sure a company appears only once even if both its current name and previous name match the query.

There was no additional eighth requirement in my earlier list; that was just a numbering issue.
Please complete your dataset analysis, identify any interesting duplicate or similar company names, and give me your final recommended implementation plan.
Do not write code yet. Wait for my approval.

> Attachment: companies.csv (blob)

## Assistant

I'll read the CSV and run checks on it: counts, missing values, formats, and duplicate or lookalike names.

Your summary checks out against the file, but it leaves out the biggest challenge: **308 of the 600 records (51%) share their exact current name with another record.** Search can't pick the "right" one from a name alone, so the interface has to help users tell them apart.

## Dataset check

| Item | Result |
|---|---|
| Records / company numbers | 600 / 600 unique |
| Previous names | 90 filled, 510 empty |
| States | 10, from Telangana (45) to Uttar Pradesh and Delhi (70 each) |
| Statuses | Active 339, Amalgamated 91, Strike Off 85, Under Liquidation 85 |
| Other fields | No blanks or stray spaces found |
| Incorporation dates | 5 Jan 1985 to 17 Dec 2024 |
| Paid-up capital | ₹2 lakh to ₹4.99 crore |
| Company numbers | All 21 characters; state code and year agree with the other columns |

## Similar and duplicate names

- **Identical names:** 132 names are each used by 2 to 5 companies, including Manthan Logistics Private Limited and Kaveriya Trading Private Limited.
- **Same name and state:** this happens 28 times, so state alone won't separate them.
- **Old names reused:** 53 of the 90 previous names match another company's current name, once "Pvt Ltd" is read as "Private Limited".
- **Small variations:** names differ only by "India", "(India)", or "Limited" versus "Private Limited".

"Harbourly Electricals Private Limited" shows the problem. It is the current name of one company in Rajasthan, and a previous name of Manthan Logistics (Telangana) and Vasundhra Healthcare (Kerala).

## Final implementation plan

The architecture and tiers stay as approved, with these refinements:

1. **Fuzzy matching on words:** current names use only 38 distinct words. Fuse will correct each typed word against the known words, then we'll find records containing them all.
2. **Strict typo limits:** none for words of up to 3 letters, one for 4–7, two for longer ones. This matters because "Infra" and "India" are only two edits apart.
3. **Keep distinctions:** never discard "India". Ignore "Private Limited" and "Limited" only in the lower exact tier.
4. **Duplicate names:** show "5 companies share this name", with number, state, status, date and capital on each row.
5. **One row per company:** keep its best match, and still mark a matching previous name.
6. **Number suggestions:** any two numbers in the file differ in at least five edits, so a one-character typo points to only one company. It appears under "Did you mean?".
7. **Empty search:** alphabetical, with company number breaking ties, and filters applied.

**Build order**

| Phase | Deliverable | Done when |
|---|---|---|
| 1 | Project setup, CSV loading and validation | All 600 records load |
| 2 | Search engine and tests | Exact-match tests pass |
| 3 | Typo benchmark and tuning | Baseline and improved scores are reported |
| 4 | Search, filters, results, pagination | All empty and error states work |
| 5 | Visual design, mobile, accessibility | Keyboard and small-screen checks pass |
| 6 | Production build and deployment notes | Build runs on a static host |

**Measuring the 95% target:** because of duplicate names, a typo search succeeds if the **intended name** appears in the top 5, not one particular company number. Number searches must find the exact record. We'll report scores by typo type on test cases not used for tuning, including any shortfall.

If you approve, I'll start with phases 1 and 2.

## User

i have reviewed the dataset analysis and implementation plan. the discovery about the duplicate company names and reused previous names is particularly important, and i liked that the search interface need to make these distinctions very clear.
okay i am happy with the proposed architecture and build order.
i have one additional point regarding fuzzy matching:
please make sure that correcting individual query words doesnt accidentally replace meaniingful words with similar ones. eg. words like "India" and "Infra" should remain distinguishable.

also, users may search using only a part of a company name or enter words in a different order. the search engine should handle these cases without requiring every word in the registered company name to be present.

with the consideration, lets begin the implementation.

start with phase 1 only :
Review the existing Vite project structure.
Set up the TypeScript types.
Implement CSV loading using PapaParse.
Validate the records and handle loading or parsing errors.
Confirm that all 600 companies load correctly.

Please work only on the files required for this phase. Explain the purpose of each file and the important implementation decisions briefly.

After completing Phase 1, stop and wait for my review. Do not start the search engine or UI yet.

## Assistant

I'll check for an existing Vite project first, then build Phase 1 only: types, CSV loading, validation, error handling, and proof that all 600 records load.

There's no existing Vite project in this session, only the CSV, so I'll create a minimal one.

**File: tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "types": ["vite/client", "node"],
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noEmit": true,
    "skipLibCheck": true,
    "isolatedModules": true
  },
  "include": ["src", "tests", "vite.config.ts"]
}
```

**File: vite.config.ts**

```typescript
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
});
```

**File: index.html**

```html
<!doctype html>
<html lang="en-IN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Company Search</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

**File: company.ts**

```typescript
/** A validated company. `null` means the CSV has no usable value; nothing is guessed. */
export interface Company {
  companyNumber: string;
  name: string;
  oldName: string | null;
  state: string;
  /** ISO date (YYYY-MM-DD), kept as text to avoid time-zone shifts. */
  incorporated: string | null;
  /** Not a fixed union: filter options will come from the data itself. */
  status: string;
  paidUpCapitalInr: number | null;
}

/** A problem found on one line of the CSV. */
export interface DataIssue {
  /** Line number in the file (the header is line 1). */
  line: number;
  /** `rejected`: row left out. `warning`: row kept. */
  severity: 'rejected' | 'warning';
  message: string;
}

export interface Dataset {
  companies: Company[];
  issues: DataIssue[];
  totalRows: number;
}
```

**File: parseCompanies.ts**

```typescript
import Papa from 'papaparse';
import type { Company, DataIssue, Dataset } from '../types/company';

const COLUMNS = [
  'company_number',
  'name',
  'old_name',
  'state',
  'incorporated',
  'status',
  'paid_up_capital_inr',
] as const;

type Row = Partial<Record<(typeof COLUMNS)[number], string>>;

const REQUIRED = ['company_number', 'name', 'state', 'status'] as const;
const NUMBER_FORMAT = /^[A-Z]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/;

/** The file as a whole cannot be used. */
export class DatasetError extends Error {
  override name = 'DatasetError';
}

function isRealIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  // The round trip rejects dates that roll over, such as 30 February.
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export function parseCompanies(csv: string): Dataset {
  const result = Papa.parse<Row>(csv.replace(/^\uFEFF/, ''), {
    header: true,
    delimiter: ',',
    skipEmptyLines: 'greedy',
    transformHeader: (header) => header.trim(),
  });

  const fields = result.meta.fields ?? [];
  const missing = COLUMNS.filter((column) => !fields.includes(column));
  if (missing.length > 0) {
    throw new DatasetError(`The data file is missing columns: ${missing.join(', ')}.`);
  }

  // A broken quote can swallow many rows, so a partial result can't be trusted.
  if (result.errors.some((error) => error.type === 'Quotes')) {
    throw new DatasetError('The data file has an unclosed or misplaced quotation mark.');
  }

  const malformed = new Set(
    result.errors.filter((error) => error.type === 'FieldMismatch').map((error) => error.row),
  );

  const companies: Company[] = [];
  const issues: DataIssue[] = [];
  const seen = new Set<string>();

  result.data.forEach((row, index) => {
    // Assumes one record per line, which holds unless there are blank or multi-line rows.
    const line = index + 2;
    const reject = (message: string) => issues.push({ line, severity: 'rejected', message });
    const warn = (message: string) => issues.push({ line, severity: 'warning', message });
    const value = (column: (typeof COLUMNS)[number]) => (row[column] ?? '').trim();

    if (malformed.has(index)) return reject('Wrong number of columns.');

    const empty = REQUIRED.filter((column) => value(column) === '');
    if (empty.length > 0) return reject(`Missing ${empty.join(', ')}.`);

    const companyNumber = value('company_number').toUpperCase();
    if (seen.has(companyNumber)) return reject(`Duplicate company number ${companyNumber}.`);
    seen.add(companyNumber);
    if (!NUMBER_FORMAT.test(companyNumber)) warn(`Unusual company number ${companyNumber}.`);

    let incorporated: string | null = value('incorporated') || null;
    if (incorporated !== null && !isRealIsoDate(incorporated)) {
      warn(`Invalid incorporation date "${incorporated}".`);
      incorporated = null;
    }

    const capitalText = value('paid_up_capital_inr');
    let paidUpCapitalInr: number | null = null;
    if (/^\d+$/.test(capitalText) && Number.isSafeInteger(Number(capitalText))) {
      paidUpCapitalInr = Number(capitalText);
    } else if (capitalText !== '') {
      warn(`Invalid paid-up capital "${capitalText}".`);
    }

    companies.push({
      companyNumber,
      name: value('name'),
      oldName: value('old_name') || null,
      state: value('state'),
      incorporated,
      status: value('status'),
      paidUpCapitalInr,
    });
  });

  if (companies.length === 0) {
    throw new DatasetError('The data file contains no usable company records.');
  }

  return { companies, issues, totalRows: result.data.length };
}
```

**File: loadCompanies.ts**

```typescript
import type { Dataset } from '../types/company';
import { DatasetError, parseCompanies } from './parseCompanies';

// BASE_URL keeps the path correct if the app is hosted in a sub-folder.
const DATA_URL = `${import.meta.env.BASE_URL}data/companies.csv`;

export async function loadCompanies(signal?: AbortSignal): Promise<Dataset> {
  let text: string;
  try {
    const response = await fetch(DATA_URL, { signal });
    if (!response.ok) {
      throw new DatasetError(`The company data could not be downloaded (HTTP ${response.status}).`);
    }
    text = await response.text();
  } catch (error) {
    if (error instanceof DatasetError || signal?.aborted) throw error;
    throw new DatasetError('The company data could not be downloaded. Check your connection.');
  }
  return parseCompanies(text);
}
```

**File: useCompanies.ts**

```typescript
import { useCallback, useEffect, useState } from 'react';
import { loadCompanies } from '../data/loadCompanies';
import { DatasetError } from '../data/parseCompanies';
import type { Dataset } from '../types/company';

export type CompaniesState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; dataset: Dataset };

export function useCompanies() {
  const [state, setState] = useState<CompaniesState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: 'loading' });

    loadCompanies(controller.signal).then(
      (dataset) => {
        if (!controller.signal.aborted) setState({ status: 'ready', dataset });
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        console.error(error);
        const message =
          error instanceof DatasetError ? error.message : 'The company data could not be read.';
        setState({ status: 'error', message });
      },
    );

    return () => controller.abort();
  }, [attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { state, retry };
}
```

**File: App.tsx**

```tsx
import { useCompanies } from './hooks/useCompanies';

/** Temporary Phase 1 screen: shows only whether the data loaded. */
export function App() {
  const { state, retry } = useCompanies();

  if (state.status === 'loading') return <p role="status">Loading company data…</p>;

  if (state.status === 'error') {
    return (
      <div role="alert">
        <p>{state.message}</p>
        <button type="button" onClick={retry}>
          Try again
        </button>
      </div>
    );
  }

  const { companies, issues, totalRows } = state.dataset;
  return (
    <p role="status">
      Loaded {companies.length} of {totalRows} companies. Data issues: {issues.length}.
    </p>
  );
}
```

**File: main.tsx**

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element.');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

**File: companies.test.ts**

```typescript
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
```

**File: .gitignore**

```gitignore
node_modules
dist
```

Phase 1 is done: **all 600 of 600 companies load, with no data issues.** Type-check, 11 tests and the production build pass. I also checked the built app in Chrome, including a failed download and retry. Download `filesure-phase1.zip`, then run `npm install` and `npm run dev` (Node 22.12 or later).

There was no existing Vite project here, only the CSV, so I created one. If you already have one, send it and I'll fit these files into it.

| File | Purpose |
|---|---|
| `package.json`, lock file, `tsconfig.json`, `vite.config.ts`, `.gitignore` | Project setup with strict TypeScript |
| `index.html`, `src/main.tsx` | App entry point |
| `src/types/company.ts` | Company, data issue and dataset types |
| `src/data/parseCompanies.ts` | PapaParse parsing and validation, independent of React |
| `src/data/loadCompanies.ts` | Downloads the CSV and reports network errors |
| `src/hooks/useCompanies.ts` | Loading, error, ready and retry states |
| `src/App.tsx` | Temporary status line, not the real UI |
| `public/data/companies.csv` | Your file, unchanged |
| `tests/companies.test.ts` | Checks on the real data and on bad input |

**Key decisions**
- **Bad rows:** missing essentials, extra or missing columns, or a repeated company number reject the row. A bad date or capital figure keeps the row, with that value left empty.
- **Bad files:** missing columns, broken quoting or no usable rows stop loading with a clear message.
- **Values:** everything is read as text first, so nothing is silently converted.
- **Dependencies:** Fuse.js and Lucide will be added when they're first needed.

**Your two search points, for Phase 2**
- **India and Infra:** a correctly spelled word that exists in the data will never be "corrected". If a typo is equally close to two words, neither will be silently chosen.
- **Partial names and word order:** every meaningful word you *type* must match, but the company name can contain more. So "logistics manthan" will find Manthan Logistics Private Limited.

One case to consider during your review: if someone types an extra word that isn't in the name, I suggest showing those companies separately as "Partial matches" rather than returning nothing.

I've stopped here; the search engine and UI are not started.

## User

Phase 1 is done! I've tested the project locally, and everything is working. All 600 companies are loading correctly, all 11 tests are passing, and the TypeScript check and production build are successful.
Now let's move on to Phase 2: building the actual company search functionality.
Please continue working on the same project you created for Phase 1. Don't start a new project or unnecessarily change the CSV loading and validation code that is already working.
Here's what I want the search to do:
Users should be able to search using a company's current name, previous name, or registration number.
It should handle partial searches, different word orders, and reasonable spelling mistakes.
Searches should work regardless of uppercase/lowercase letters, extra spaces, punctuation, or variations like "Pvt Ltd" and "Private Limited".
Exact registration number matches should appear first, followed by exact current-name matches, previous-name matches, and then partial or typo-based matches.
Be careful with meaningful words. For example, don't automatically treat "India" as "Infra" just because they look similar.
Some companies have exactly the same name. Make sure we show all of them and provide enough information to identify each company.
Don't show the same company multiple times in the results. Also, show why each result appeared, such as "Exact name match", "Previous name match", or "Possible spelling match".
Keep the search logic separate from the React UI so we can test and improve it independently.

I also want proper tests using our actual dataset of 600 companies. Include cases for duplicate names, previous company names, spelling mistakes, partial searches, and registration numbers.

You can use Fuse.js if you think it will genuinely help, but don't depend only on its default relevance score. We need our own ranking rules so exact matches always come first.

For now, focus only on getting the search engine working. Don't build the full website interface yet.
Once you're done:

1. Run the TypeScript check, all tests, and the production build.
2. Fix any issues you find.
3. Explain which files you created or changed and how the search works.
4. Give me a few example searches and explain what results I should expect.

Please implement the actual code rather than just giving me a plan. Let's build this on top of the working Phase 1 project.

## Assistant

I'll build the search engine inside the Phase 1 project, leaving the loading and validation code as it is, and test it against all 600 records.

**File: normalise.ts**

```typescript
/** Words that describe the company type. They never decide a partial match on their own. */
export const SUFFIX_WORDS: ReadonlySet<string> = new Set(['private', 'limited', 'llp', 'and']);

const ABBREVIATIONS: Record<string, string> = { pvt: 'private', ltd: 'limited' };

/** Lower-case words with punctuation removed and "Pvt Ltd" spelled out. */
export function toWords(text: string): string[] {
  return text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['’]/g, '')
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .map((word) => ABBREVIATIONS[word] ?? word);
}

/** The name without its trailing "Private Limited", "Limited" or "LLP". */
export function withoutSuffix(words: readonly string[]): string[] {
  let end = words.length;
  if (words[end - 1] === 'limited' || words[end - 1] === 'llp') end -= 1;
  if (end < words.length && words[end - 1] === 'private') end -= 1;
  return words.slice(0, end);
}

export function compactNumber(text: string): string {
  return text.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

/** Company names in this data contain no digits, so these shapes are registration numbers. */
export function looksLikeNumber(compact: string): boolean {
  if (/^[A-Z]?\d/.test(compact)) return true;
  // A mistyped first character should still be recognised.
  return compact.length >= 18 && compact.replace(/\D/g, '').length >= 10;
}
```

**File: editDistance.ts**

```typescript
/**
 * Number of single-character edits between two strings: insert, delete,
 * replace, or swap two neighbours (the most common typing mistake).
 */
export function editDistance(a: string, b: string): number {
  let twoBack: number[] = [];
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j);

  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let best = Math.min(previous[j]! + 1, current[j - 1]! + 1, previous[j - 1]! + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        best = Math.min(best, twoBack[j - 2]! + 1);
      }
      current.push(best);
    }
    twoBack = previous;
    previous = current;
  }
  return previous[b.length]!;
}
```

**File: spelling.ts**

```typescript
import { editDistance } from './editDistance';
import { SUFFIX_WORDS } from './normalise';

/** How one typed word may be matched against the words in company names. */
export interface QueryWord {
  typed: string;
  /** Dictionary words it was read as. Empty unless it was treated as a typo. */
  readAs: string[];
  distance: number;
  /** A company-type word such as "Limited", or the start of one. */
  isSuffix: boolean;
}

export function allowedEdits(word: string): number {
  if (word.length <= 3) return 0;
  return word.length <= 7 ? 1 : 2;
}

export function readWord(typed: string, vocabulary: readonly string[]): QueryWord {
  const startsOf = vocabulary.filter((word) => word.startsWith(typed));
  if (startsOf.length > 0) {
    // A real word, or the start of one, is never "corrected" into another.
    const isSuffix = typed.length >= 2 && startsOf.every((word) => SUFFIX_WORDS.has(word));
    return { typed, readAs: [], distance: 0, isSuffix: isSuffix || SUFFIX_WORDS.has(typed) };
  }

  let distance = allowedEdits(typed) + 1;
  let readAs: string[] = [];
  for (const word of vocabulary) {
    const d = editDistance(typed, word);
    if (d < distance) {
      distance = d;
      readAs = [word];
    } else if (d === distance && readAs.length > 0) {
      readAs.push(word); // Equally close words are all kept; none is silently chosen.
    }
  }

  if (readAs.length === 0) return { typed, readAs, distance: 0, isSuffix: false };
  return { typed, readAs, distance, isSuffix: readAs.every((word) => SUFFIX_WORDS.has(word)) };
}

export function wordMatches(query: QueryWord, nameWord: string): boolean {
  return query.readAs.length > 0 ? query.readAs.includes(nameWord) : nameWord.startsWith(query.typed);
}
```

**File: types.ts**

```typescript
import type { Company } from '../types/company';

export type MatchType =
  | 'exact-number'
  | 'exact-name'
  | 'exact-previous-name'
  | 'name-ignoring-suffix'
  | 'previous-name-ignoring-suffix'
  | 'partial-number'
  | 'partial-name'
  | 'partial-previous-name'
  | 'spelling'
  | 'spelling-previous-name'
  | 'number-suggestion'
  | 'some-words';

export interface SearchResult {
  company: Company;
  matchType: MatchType;
  /** Why the company appeared, ready to show to a user. */
  label: string;
  /** The old name also matched, although the current name ranked it. */
  previousNameAlsoMatched: boolean;
  /** How many companies (including this one) share this current name. */
  sameNameCount: number;
  /** Typed words that were not found. Only filled for `some-words`. */
  missingWords: string[];
}

export interface SearchResponse {
  /** `browse`: empty query. `unsearchable`: only symbols were typed. */
  kind: 'browse' | 'results' | 'unsearchable';
  results: SearchResult[];
  /** Near-miss registration numbers. Never mixed into `results`. */
  suggestions: SearchResult[];
  /** Offered only when `results` is empty. */
  partialMatches: SearchResult[];
  corrections: { typed: string; readAs: string[] }[];
  /** The query was longer than the limit and was cut. */
  truncated: boolean;
}
```

**File: engine.ts**

```typescript
import type { Company } from '../types/company';
import { editDistance } from './editDistance';
import { compactNumber, looksLikeNumber, SUFFIX_WORDS, toWords, withoutSuffix } from './normalise';
import { readWord, wordMatches, type QueryWord } from './spelling';
import type { MatchType, SearchResponse, SearchResult } from './types';

export const MAX_QUERY_LENGTH = 100;

const LABELS: Record<MatchType, string> = {
  'exact-number': 'Exact number match',
  'exact-name': 'Exact name match',
  'exact-previous-name': 'Previous name match',
  'name-ignoring-suffix': 'Name match, ignoring company type',
  'previous-name-ignoring-suffix': 'Previous name match, ignoring company type',
  'partial-number': 'Partial number match',
  'partial-name': 'Partial name match',
  'partial-previous-name': 'Partial previous name match',
  spelling: 'Possible spelling match',
  'spelling-previous-name': 'Possible spelling match (previous name)',
  'number-suggestion': 'Did you mean this number?',
  'some-words': 'Some words matched',
};

/** Lower ranks come first. */
const RANK: Record<MatchType, number> = {
  'exact-number': 1,
  'exact-name': 2,
  'exact-previous-name': 3,
  'name-ignoring-suffix': 4,
  'previous-name-ignoring-suffix': 5,
  'partial-number': 6,
  'partial-name': 7,
  'partial-previous-name': 8,
  spelling: 9,
  'spelling-previous-name': 9,
  'number-suggestion': 10,
  'some-words': 11,
};

interface IndexedName {
  words: string[];
  full: string;
  core: string;
}

interface IndexedCompany {
  company: Company;
  name: IndexedName;
  oldName: IndexedName | null;
  sameNameCount: number;
}

interface Query {
  full: string;
  core: string;
  words: QueryWord[];
  /** Words a name must contain. */
  required: QueryWord[];
  suffixOnly: boolean;
}

interface NameMatch {
  matchType: MatchType;
  isPrevious: boolean;
  distance: number;
  /** After correction: 0 equals the full name, 1 equals it without the suffix, 2 neither. */
  closeness: number;
  extraWords: number;
}

const indexName = (text: string): IndexedName => {
  const words = toWords(text);
  return { words, full: words.join(' '), core: withoutSuffix(words).join(' ') };
};

const compareText = (a: string, b: string) => a.localeCompare(b, 'en-IN');

const byName = (a: IndexedCompany, b: IndexedCompany) =>
  compareText(a.company.name, b.company.name) ||
  compareText(a.company.companyNumber, b.company.companyNumber);

function findWord(queryWord: QueryWord, name: IndexedName, suffixOnly: boolean): boolean {
  return name.words.some(
    (word) => (suffixOnly || !SUFFIX_WORDS.has(word)) && wordMatches(queryWord, word),
  );
}

function matchName(query: Query, name: IndexedName, isPrevious: boolean): NameMatch | null {
  const found = (matchType: MatchType, distance = 0, closeness = 2): NameMatch => ({
    matchType,
    isPrevious,
    distance,
    closeness,
    extraWords: Math.max(0, name.words.length - query.words.length),
  });

  if (query.full === name.full) {
    return found(isPrevious ? 'exact-previous-name' : 'exact-name');
  }
  if (query.core !== '' && query.core === name.core) {
    return found(isPrevious ? 'previous-name-ignoring-suffix' : 'name-ignoring-suffix');
  }
  const partial: MatchType = isPrevious ? 'partial-previous-name' : 'partial-name';
  if (name.full.startsWith(query.full)) return found(partial);

  if (!query.required.every((word) => findWord(word, name, query.suffixOnly))) return null;

  const corrected = query.words.filter((word) => word.readAs.length > 0);
  if (corrected.length === 0) return found(partial);

  const fixed = query.words.map((word) => word.readAs[0] ?? word.typed);
  const closeness =
    fixed.join(' ') === name.full ? 0 : withoutSuffix(fixed).join(' ') === name.core ? 1 : 2;
  const distance = corrected.reduce((sum, word) => sum + word.distance, 0);
  return found(isPrevious ? 'spelling-previous-name' : 'spelling', distance, closeness);
}

const compareMatches = (a: NameMatch, b: NameMatch) =>
  RANK[a.matchType] - RANK[b.matchType] ||
  a.distance - b.distance ||
  a.closeness - b.closeness ||
  Number(a.isPrevious) - Number(b.isPrevious) ||
  a.extraWords - b.extraWords;

export function createSearchEngine(companies: readonly Company[]) {
  const nameCounts = new Map<string, number>();
  for (const { name } of companies) {
    const key = toWords(name).join(' ');
    nameCounts.set(key, (nameCounts.get(key) ?? 0) + 1);
  }

  const index: IndexedCompany[] = companies.map((company) => {
    const name = indexName(company.name);
    return {
      company,
      name,
      oldName: company.oldName === null ? null : indexName(company.oldName),
      sameNameCount: nameCounts.get(name.full) ?? 1,
    };
  });
  index.sort(byName);

  const vocabulary = [
    ...new Set([
      ...SUFFIX_WORDS,
      ...index.flatMap((item) => [...item.name.words, ...(item.oldName?.words ?? [])]),
    ]),
  ].sort();

  const toResult = (
    item: IndexedCompany,
    matchType: MatchType | null,
    extra: Partial<SearchResult> = {},
  ): SearchResult => ({
    company: item.company,
    // Browsing has no match reason; an empty label tells the UI to show nothing.
    matchType: matchType ?? 'partial-name',
    label: matchType === null ? '' : LABELS[matchType],
    previousNameAlsoMatched: false,
    sameNameCount: item.sameNameCount,
    missingWords: [],
    ...extra,
  });

  const response = (kind: SearchResponse['kind'], truncated = false): SearchResponse => ({
    kind,
    results: [],
    suggestions: [],
    partialMatches: [],
    corrections: [],
    truncated,
  });

  function searchNumber(compact: string, output: SearchResponse): void {
    const exact = index.find((item) => item.company.companyNumber === compact);
    if (exact) {
      output.results = [toResult(exact, 'exact-number')];
      return;
    }

    if (compact.length >= 3) {
      // Starting matches first; from five characters, also match inside the number.
      const starts = index.filter((item) => item.company.companyNumber.startsWith(compact));
      const inside =
        compact.length >= 5
          ? index.filter((item) => item.company.companyNumber.indexOf(compact) > 0)
          : [];
      output.results = [...starts, ...inside].map((item) => toResult(item, 'partial-number'));
    }

    if (output.results.length === 0 && compact.length >= 20 && compact.length <= 22) {
      output.suggestions = index
        .filter((item) => editDistance(compact, item.company.companyNumber) === 1)
        .map((item) => toResult(item, 'number-suggestion'));
    }
  }

  function searchNames(words: string[], output: SearchResponse): void {
    const queryWords = words.map((word) => readWord(word, vocabulary));
    const meaningful = queryWords.filter((word) => !word.isSuffix);
    const query: Query = {
      full: words.join(' '),
      core: withoutSuffix(words).join(' '),
      words: queryWords,
      required: meaningful.length > 0 ? meaningful : queryWords,
      suffixOnly: meaningful.length === 0,
    };

    const matches = index.flatMap((item) => {
      const current = matchName(query, item.name, false);
      const previous = item.oldName ? matchName(query, item.oldName, true) : null;
      const found = [current, previous].filter((match) => match !== null).sort(compareMatches);
      const best = found[0];
      return best ? [{ item, best, previousAlso: !best.isPrevious && previous !== null }] : [];
    });

    // `index` is already in name order and sort is stable, so ties stay alphabetical.
    matches.sort((a, b) => compareMatches(a.best, b.best));
    output.results = matches.map(({ item, best, previousAlso }) =>
      toResult(item, best.matchType, { previousNameAlsoMatched: previousAlso }),
    );

    if (output.results.length === 0) searchSomeWords(query, output);

    const usedCorrections = [...output.results, ...output.partialMatches].some(
      (result) => result.matchType.startsWith('spelling') || result.matchType === 'some-words',
    );
    if (usedCorrections) {
      output.corrections = queryWords
        .filter((word) => word.readAs.length > 0)
        .map(({ typed, readAs }) => ({ typed, readAs }));
    }
  }

  /** For a query with an extra or unknown word: most words must still match. */
  function searchSomeWords(query: Query, output: SearchResponse): void {
    const matches = index.flatMap((item) => {
      const options = [item.name, item.oldName]
        .filter((name) => name !== null)
        .map((name) => query.required.filter((word) => !findWord(word, name, query.suffixOnly)));
      const missing = options.sort((a, b) => a.length - b.length)[0]!;
      const hits = query.required.length - missing.length;
      return hits >= 2 && hits > missing.length ? [{ item, missing }] : [];
    });

    matches.sort((a, b) => a.missing.length - b.missing.length);
    output.partialMatches = matches.map(({ item, missing }) =>
      toResult(item, 'some-words', { missingWords: missing.map((word) => word.typed) }),
    );
  }

  return {
    search(rawQuery: string): SearchResponse {
      const trimmed = rawQuery.trim();
      const truncated = trimmed.length > MAX_QUERY_LENGTH;
      const text = trimmed.slice(0, MAX_QUERY_LENGTH);

      if (text === '') {
        const output = response('browse');
        output.results = index.map((item) => toResult(item, null));
        return output;
      }

      const words = toWords(text);
      if (words.length === 0) return response('unsearchable', truncated);

      const output = response('results', truncated);
      const compact = compactNumber(text);
      if (looksLikeNumber(compact)) searchNumber(compact, output);
      else searchNames(words, output);
      return output;
    },
  };
}
```

Real queries behave as intended. Next come the tests, including a typo benchmark that generates mistakes from the actual names.

**File: search.test.ts**

```typescript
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

  it.each([
    ['a swapped pair', 'U16488TG1997PTC100658'],
    ['a missing digit', 'U16488TG1997PTC10068'],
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
```

**File: typos.test.ts**

```typescript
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
```

The main typo targets pass, but the extra measurements show one real gap: a missing space ("manthanlogistics") finds nothing. I'll fix that, since it's an easy mistake to make.

The search engine is built and works against all 600 companies. TypeScript, **44 tests** and the production build pass, and no Phase 1 files changed. The UI doesn't use the engine yet, so the app looks the same and you try the search through the tests.

`filesure-phase2.zip` has the whole project. If you'd rather keep your local copy, copy in `src/search/`, `tests/search.test.ts` and `tests/typos.test.ts`.

| New file | Purpose |
|---|---|
| `src/search/engine.ts` | Matching, ranking, result labels |
| `src/search/spelling.ts` | Typo and missing-space handling |
| `src/search/normalise.ts` | Case, punctuation, "Pvt Ltd" |
| `src/search/editDistance.ts` | Counts typing mistakes between words |
| `src/search/types.ts` | Result types |
| `tests/search.test.ts`, `tests/typos.test.ts` | Behaviour tests and typo benchmark |

## How it works
- **Order:** exact number, exact current name, exact previous name, name ignoring company type (current, then previous), partial, then spelling.
- **Words:** each meaningful word you type must appear in the same name, in any order. Real words are never "corrected", so India and Infra stay separate.
- **Typos:** none allowed in words of up to 3 letters, one for 4–7, two for longer.
- **Numbers:** a one-character mistake in a full number appears only as a suggestion.
- **Duplicates:** each company appears once, with a count of companies sharing its current name.

## Examples

| Search | What you should see |
|---|---|
| `Harbourly Electricals Pvt. Ltd` | 7 results: the Rajasthan company first, then two previous-name matches |
| `logistics manthan` | 7 partial matches |
| `Manthan Logistcs` | The same 7, marked "Possible spelling match" |
| `Everline Foods` | Quillon Agro India (West Bengal), matched on its previous name |
| `u16488 tg1997 ptc100658` | No exact result; suggests `U16488TG1997PTC100685` |
| `manthan logistics services` | No full match; 7 under "Some words matched" |

## Typo accuracy (intended name in the top 5)

| Mistake | Result |
|---|---|
| One extra or swapped letter | 100% |
| One wrong letter | 99.8% |
| One missing letter | 96.6% |
| A typo in each of the first two words | **90.6%, below target** |

Most missing-letter failures are words like "Agro" typed as "aro": three letters, so not corrected. Two mistakes in one short word usually fail too. These are generated typos, so real users may do worse.

## Choices for you to check
- **Fuse.js isn't used.** The names use so few distinct words that a direct comparison gives tighter control. If your assignment requires Fuse, tell me and I'll add it for finding candidate words, keeping these ranking rules.
- **"Some words matched" is new.** I suggested it last time; it appears only when nothing matches fully.
- **State and status filters** are still to come, in Phase 4 with the interface.

I've stopped here for your review.

## User

Phase 2 is complete and I've verified everything locally. 
All 44 tests pass, TypeScript checks pass, and the production build is successful.
Now I want to move on to Phase 3: building the actual FileSure search interface.
Please continue working in the existing Phase 2 project. Don't recreate the project or rewrite the search engine. The search engine is already implemented and tested, so the main goal now is to connect it properly to React and build the user interface.
I want the website to feel like a real, polished company-information platform, not a generic AI-generated dashboard.
Design direction

* Clean, premium and minimal.
* Use an off-white or very light background with white surfaces.
* Dark charcoal text with restrained navy accents.
* Good typography, spacing and alignment.
* Subtle borders and small, smooth interactions.
* Avoid excessive gradients, glowing effects, unnecessary cards and visual clutter.
* Make it responsive for desktop, tablet and mobile.

Functionality

1. Add a prominent search bar that accepts company names, previous names and registration numbers.
2. Connect it to the existing search engine.
3. Display results as clean, readable rows or a well-designed table.
4. Show the company name, registration number, state, status, incorporation date and paid-up capital.
5. Show a clear match reason for every result.
6. Make companies with identical names easy to distinguish.
7. Add a clear-search button and useful empty states.
8. Include a simple result count.
9. Show all companies alphabetically when the search field is empty.
10. Make sure the existing search behaviour and ranking are preserved.

For now, build the complete search experience without adding state/status filters or pagination. We'll handle those in the next phase.
Code quality

* Keep components small and reusable.
* Keep search logic separate from UI components.
* Don't duplicate existing functionality.
* Use accessible labels and keyboard-friendly interactions.
* Keep the code simple enough for me to understand and explain in an interview.

After implementation, run:

* npm run typecheck
* npm test
* npm run build

Fix any failures before finishing.
Also show me which files you changed, explain how the React interface connects to the search engine, and provide instructions to run it locally.
Please implement the actual interface, not just a design proposal. I want to see the working website after this phase.

## Assistant

I'll build the interface on the Phase 2 project, leave the search engine and data loading as they are, and check the result in a real browser at desktop, tablet and phone widths.

**File: format.ts**

```typescript
const dateFormat = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC', // the CSV holds calendar dates, so they must not shift by time zone
});

const rupeeFormat = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const MISSING = 'Not available';

export function formatDate(isoDate: string | null): string {
  return isoDate === null ? MISSING : dateFormat.format(new Date(`${isoDate}T00:00:00Z`));
}

/** Indian digit grouping, for example ₹1,42,00,000. */
export function formatRupees(amount: number | null): string {
  return amount === null ? MISSING : rupeeFormat.format(amount);
}
```

**File: useCompanySearch.ts**

```typescript
import { useDeferredValue, useMemo, useState } from 'react';
import { createSearchEngine } from '../search/engine';
import type { Company } from '../types/company';

/** The only place where React talks to the search engine. */
export function useCompanySearch(companies: readonly Company[]) {
  const [query, setQuery] = useState('');
  // Typing stays responsive while the (longer) result list catches up.
  const deferredQuery = useDeferredValue(query);

  // Building the index is done once; each new query only searches it.
  const engine = useMemo(() => createSearchEngine(companies), [companies]);
  const response = useMemo(() => engine.search(deferredQuery), [engine, deferredQuery]);

  return { query, setQuery, searchedQuery: deferredQuery, response };
}
```

**File: SearchBar.tsx**

```tsx
import { Search, X } from 'lucide-react';
import { useRef } from 'react';

interface Props {
  value: string;
  onChange: (value: string) => void;
}

export function SearchBar({ value, onChange }: Props) {
  const input = useRef<HTMLInputElement>(null);

  const clear = () => {
    onChange('');
    input.current?.focus();
  };

  return (
    <form role="search" className="search" onSubmit={(event) => event.preventDefault()}>
      <label htmlFor="company-search" className="visually-hidden">
        Search by company name, previous name or registration number
      </label>
      <Search className="search__icon" size={20} aria-hidden="true" />
      <input
        ref={input}
        id="company-search"
        className="search__input"
        type="text"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        spellCheck={false}
        placeholder="Company name or number"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') clear();
        }}
      />
      {value !== '' && (
        <button type="button" className="search__clear" onClick={clear} aria-label="Clear search">
          <X size={18} aria-hidden="true" />
        </button>
      )}
    </form>
  );
}
```

**File: ResultSummary.tsx**

```tsx
import type { SearchResponse } from '../search/types';
import { MAX_QUERY_LENGTH } from '../search/engine';

const plural = (count: number, noun: string) => `${count} ${noun}${count === 1 ? '' : 's'}`;

function countText({ kind, results, suggestions, partialMatches }: SearchResponse): string {
  if (kind === 'browse') return `${plural(results.length, 'company').replace('companys', 'companies')}, A to Z`;
  if (results.length > 0) return plural(results.length, 'result');
  if (suggestions.length > 0) return 'No exact match. One or more similar numbers found';
  if (partialMatches.length > 0) {
    return `No full match. ${plural(partialMatches.length, 'partial match').replace('matchs', 'matches')}`;
  }
  return '0 results';
}

export function ResultSummary({ response }: { response: SearchResponse }) {
  return (
    <div className="summary">
      {/* Screen readers announce this line when it changes. */}
      <p role="status" className="summary__count">
        {countText(response)}
      </p>
      {response.corrections.map(({ typed, readAs }) => (
        <p key={typed} className="summary__note">
          Read “{typed}” as <strong>{readAs.join(' or ')}</strong>
        </p>
      ))}
      {response.truncated && (
        <p className="summary__note">
          Only the first {MAX_QUERY_LENGTH} characters were searched.
        </p>
      )}
    </div>
  );
}
```

**File: ResultRow.tsx**

```tsx
import { memo, type ReactNode } from 'react';
import type { SearchResult } from '../search/types';
import { formatDate, formatRupees } from '../utils/format';
import { StatusBadge } from './StatusBadge';

function Field({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div className={`field ${className ?? ''}`}>
      <dt className="field__label">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

const isExact = (type: SearchResult['matchType']) => type?.startsWith('exact') ?? false;

// Memoised: with no pagination yet, unchanged rows should not re-render.
export const ResultRow = memo(function ResultRow({ result }: { result: SearchResult }) {
  const { company, matchType, label, sameNameCount, previousNameAlsoMatched, missingWords } = result;
  const oldNameMatched = previousNameAlsoMatched || (matchType?.includes('previous') ?? false);

  return (
    <li className="row">
      <div className="row__identity">
        <h3 className="row__name">{company.name}</h3>
        {company.oldName !== null && (
          <p className={oldNameMatched ? 'row__old row__old--matched' : 'row__old'}>
            Previously {company.oldName}
          </p>
        )}
        {(label !== '' || sameNameCount > 1) && (
          <p className="row__notes">
            {label !== '' && (
              <span className={isExact(matchType) ? 'reason reason--exact' : 'reason'}>{label}</span>
            )}
            {previousNameAlsoMatched && <span>Previous name also matched</span>}
            {missingWords.length > 0 && <span>Not found: {missingWords.join(', ')}</span>}
            {sameNameCount > 1 && (
              <span className="row__shared">{sameNameCount} companies share this name</span>
            )}
          </p>
        )}
      </div>
      <dl className="row__facts">
        <Field label="Company number" className="field--number">
          {company.companyNumber}
        </Field>
        <Field label="State">{company.state}</Field>
        <Field label="Status">
          <StatusBadge status={company.status} />
        </Field>
        <Field label="Incorporated">{formatDate(company.incorporated)}</Field>
        <Field label="Paid-up capital" className="field--capital">
          {formatRupees(company.paidUpCapitalInr)}
        </Field>
      </dl>
    </li>
  );
});
```

**File: StatusBadge.tsx**

```tsx
/** Colour is only a hint; the status is always written out. Unknown values stay neutral. */
export function StatusBadge({ status }: { status: string }) {
  const tone = status.toLowerCase().replace(/\s+/g, '-');
  return <span className={`status status--${tone}`}>{status}</span>;
}
```

**File: ResultList.tsx**

```tsx
import type { SearchResult } from '../search/types';
import { ResultRow } from './ResultRow';

export function ResultList({ title, results }: { title: string; results: SearchResult[] }) {
  if (results.length === 0) return null;

  return (
    <section className="results">
      <h2 className="visually-hidden">{title}</h2>
      {/* Visual column headings; each row also labels its own values. */}
      <div className="results__head" aria-hidden="true">
        <span>Company</span>
        <span>Company number</span>
        <span>State</span>
        <span>Status</span>
        <span>Incorporated</span>
        <span>Paid-up capital</span>
      </div>
      <ul className="results__list">
        {results.map((result) => (
          <ResultRow key={result.company.companyNumber} result={result} />
        ))}
      </ul>
    </section>
  );
}
```

**File: EmptyState.tsx**

```tsx
import type { SearchResponse } from '../search/types';

interface Props {
  kind: SearchResponse['kind'];
  query: string;
  onClear: () => void;
}

export function EmptyState({ kind, query, onClear }: Props) {
  const shown = query.trim().length > 60 ? `${query.trim().slice(0, 60)}…` : query.trim();

  return (
    <div className="empty">
      <h2>
        {kind === 'unsearchable' ? 'Enter a name or number' : `No companies found for “${shown}”`}
      </h2>
      <p>
        {kind === 'unsearchable'
          ? 'Symbols alone can’t be searched.'
          : 'Check the spelling, try fewer words, or search by the full company number.'}
      </p>
      <button type="button" className="button" onClick={onClear}>
        Show all companies
      </button>
    </div>
  );
}
```

**File: SearchPage.tsx**

```tsx
import { useEffect, useRef } from 'react';
import { useCompanySearch } from '../hooks/useCompanySearch';
import type { Company } from '../types/company';
import { EmptyState } from './EmptyState';
import { ResultList } from './ResultList';
import { ResultSummary } from './ResultSummary';
import { SearchBar } from './SearchBar';

export function SearchPage({ companies }: { companies: readonly Company[] }) {
  const { query, setQuery, searchedQuery, response } = useCompanySearch(companies);
  const { kind, results, suggestions, partialMatches } = response;
  const nothingFound = results.length + suggestions.length + partialMatches.length === 0;
  const top = useRef<HTMLDivElement>(null);

  // After scrolling down the list, a new search should start from its first result.
  useEffect(() => {
    const element = top.current;
    if (element && element.getBoundingClientRect().top < 0) element.scrollIntoView?.();
  }, [searchedQuery]);

  return (
    <>
      <div ref={top} />
      <div className="search-band">
        <SearchBar value={query} onChange={setQuery} />
      </div>
      <ResultSummary response={response} />
      <ResultList title="Search results" results={results} />
      <ResultList title="Similar company numbers" results={suggestions} />
      <ResultList title="Partial matches" results={partialMatches} />
      {nothingFound && (
        <EmptyState kind={kind} query={searchedQuery} onClear={() => setQuery('')} />
      )}
    </>
  );
}
```

*Edited File: App.tsx*

*Edited File: main.tsx*

**File: tokens.css**

```css
:root {
  --page: #f8f7f4;
  --surface: #ffffff;
  --ink: #23262b;
  --muted: #5d636d;
  --line: #e4e1da;
  --navy: #1f3a5f;
  --navy-soft: #eef2f7;
  --green: #2f6144;
  --amber: #805610;
  --red: #8c3a32;

  --serif: 'Source Serif 4 Variable', Georgia, serif;
  --sans: 'Source Sans 3 Variable', system-ui, sans-serif;

  --radius: 8px;
}
```

**File: global.css**

```css
*,
*::before,
*::after {
  box-sizing: border-box;
}

body {
  margin: 0;
  background: var(--page);
  color: var(--ink);
  font: 1rem/1.5 var(--sans);
}

h1,
h2,
h3,
p,
dl,
dd,
ul {
  margin: 0;
  padding: 0;
}

:focus-visible {
  outline: 2px solid var(--navy);
  outline-offset: 2px;
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

/* Page frame */
.page {
  max-width: 76rem;
  margin: 0 auto;
  padding: 0 1.5rem;
}

.masthead {
  padding: 3.5rem 0 1.25rem;
}

.masthead h1 {
  font: 600 2.25rem/1.15 var(--serif);
  letter-spacing: -0.01em;
  color: var(--navy);
}

.masthead p {
  max-width: 38rem;
  margin-top: 0.5rem;
  color: var(--muted);
}

.footer {
  margin-top: 3rem;
  padding: 1.25rem 0 2rem;
  border-top: 1px solid var(--line);
  color: var(--muted);
  font-size: 0.875rem;
}

/* Search */
.search-band {
  position: sticky;
  top: 0;
  z-index: 1;
  padding: 0.75rem 0;
  background: var(--page);
}

.search {
  position: relative;
  max-width: 46rem;
}

.search__icon {
  position: absolute;
  top: 50%;
  left: 1.1rem;
  translate: 0 -50%;
  color: var(--muted);
  pointer-events: none;
}

.search__input {
  width: 100%;
  height: 3.5rem;
  padding: 0 3.25rem 0 3.1rem;
  border: 1px solid #cbc7be;
  border-radius: var(--radius);
  background: var(--surface);
  color: inherit;
  font: inherit;
  font-size: 1.125rem;
  text-overflow: ellipsis;
  transition: border-color 150ms;
}

.search__input:hover,
.search__input:focus {
  border-color: var(--navy);
}

.search__clear {
  position: absolute;
  top: 50%;
  right: 0.5rem;
  translate: 0 -50%;
  display: grid;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  border: 0;
  border-radius: 6px;
  background: none;
  color: var(--muted);
  cursor: pointer;
}

.search__clear:hover {
  background: var(--navy-soft);
  color: var(--navy);
}

/* Summary */
.summary {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1.5rem;
  padding: 0.5rem 0 0.75rem;
  color: var(--muted);
  font-size: 0.9375rem;
}

.summary__count {
  color: var(--ink);
  font-weight: 600;
}

/* Results: stacked on small screens, aligned columns on wide ones */
.results__head {
  display: none;
}

.results__list {
  list-style: none;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}

.row {
  padding: 1.1rem 1.25rem;
  transition: background-color 150ms;
  /* Lets the browser skip drawing rows that are off screen. */
  content-visibility: auto;
  contain-intrinsic-size: auto 14rem;
}

.row + .row {
  border-top: 1px solid var(--line);
}

.row:hover {
  background: #fbfbf9;
}

.row__identity {
  min-width: 0;
}

.row__name {
  font: 600 1.0625rem/1.35 var(--serif);
}

.row__old {
  color: var(--muted);
  font-size: 0.9375rem;
}

.row__old--matched {
  color: var(--ink);
  font-weight: 600;
}

.row__notes {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem 0.75rem;
  margin-top: 0.4rem;
  color: var(--muted);
  font-size: 0.8125rem;
}

.reason {
  padding: 0.05rem 0.5rem;
  border: 1px solid var(--line);
  border-radius: 4px;
  color: var(--navy);
}

.reason--exact {
  border-color: #c9d4e3;
  background: var(--navy-soft);
  font-weight: 600;
}

.row__shared {
  color: var(--amber);
}

.row__facts {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem 1rem;
  margin-top: 0.9rem;
  font-size: 0.9375rem;
  font-variant-numeric: tabular-nums;
}

.field--number {
  grid-column: 1 / -1;
  overflow-wrap: anywhere;
}

.field__label {
  color: var(--muted);
  font-size: 0.75rem;
}

.status {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
}

.status::before {
  content: '';
  width: 0.45rem;
  height: 0.45rem;
  flex: none;
  border-radius: 50%;
  background: var(--muted);
}

.status--active::before {
  background: var(--green);
}

.status--under-liquidation::before {
  background: var(--amber);
}

.status--strike-off::before {
  background: var(--red);
}

.results + .results {
  margin-top: 1.5rem;
}

/* Empty, loading and error */
.empty,
.notice {
  padding: 2.5rem 1.5rem;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
  text-align: center;
  overflow-wrap: anywhere;
}

.empty h2 {
  font: 600 1.25rem/1.35 var(--serif);
}

.empty p {
  margin-top: 0.4rem;
  color: var(--muted);
}

.button {
  margin-top: 1rem;
  padding: 0.55rem 1.1rem;
  border: 1px solid var(--navy);
  border-radius: 6px;
  background: var(--surface);
  color: var(--navy);
  font: 600 0.9375rem var(--sans);
  cursor: pointer;
  transition: background-color 150ms;
}

.button:hover {
  background: var(--navy-soft);
}

/* Tablet: facts in one line under the name */
@media (min-width: 40rem) {
  .row__facts {
    grid-template-columns: 1.7fr 1fr 1.2fr 1fr 1fr;
  }

  .field--number {
    grid-column: auto;
  }
}

/* Desktop: one table-like line per company */
@media (min-width: 68rem) {
  .results__head,
  .row {
    display: grid;
    grid-template-columns: minmax(0, 2.6fr) minmax(0, 5fr);
    column-gap: 1.25rem;
  }

  .results__head {
    grid-template-columns: minmax(0, 2.6fr) repeat(5, minmax(0, 1fr));
    padding: 0 1.25rem 0.4rem;
    color: var(--muted);
    font-size: 0.8125rem;
  }

  .results__head,
  .row__facts {
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }

  .results__head {
    grid-template-columns: minmax(0, 2.6fr) 1.6fr 0.95fr 1.2fr 0.95fr 1fr;
    column-gap: 1rem;
  }

  .row {
    grid-template-columns: minmax(0, 2.6fr) minmax(0, 1fr);
    grid-template-columns: minmax(0, 2.6fr) minmax(0, 5.7fr);
    column-gap: 1rem;
    contain-intrinsic-size: auto 6rem;
  }

  .row__facts {
    grid-template-columns: 1.6fr 0.95fr 1.2fr 0.95fr 1fr;
    align-content: start;
    margin-top: 0;
  }

  /* Column headings replace the per-value labels but screen readers keep them. */
  .field__label {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }

  .field--capital {
    text-align: right;
  }

  .results__head span:last-child {
    text-align: right;
  }
}

@media (max-width: 30rem) {
  .page {
    padding: 0 1rem;
  }

  .masthead {
    padding-top: 2rem;
  }

  .masthead h1 {
    font-size: 1.75rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  * {
    transition: none !important;
  }
}
```

Before testing, I'll tidy two things that would be awkward to explain in an interview: repeated rules in the desktop styles and a clumsy plural helper. Then I'll add the interface tests.

All checks pass. Tests can't tell me how it looks, so next I'll screenshot the built site at three widths and measure its speed.

Alignment is fixed. The timing script stopped because I expected the wrong count for "manthan", so I'll correct that and finish the measurement.

The search interface is working. `npm run typecheck`, `npm test` (**51 tests**) and `npm run build` all pass, and the search engine, data loading and earlier tests are unchanged. I checked it in Chrome at widths from 320px to 1280px, and I've shared desktop and phone screenshots.

## Run it locally
Unzip `filesure-phase3.zip`, then in the `filesure-company-search` folder:

```
npm install
npm run dev
```

Open the address it prints, usually `http://localhost:5173`. To try the production version, run `npm run build` and then `npm run preview`.

## Files changed

| File | What it does |
|---|---|
| `src/App.tsx` (changed) | Header, loading and error states, footer |
| `src/main.tsx` (changed) | Loads fonts and styles |
| `src/hooks/useCompanySearch.ts` | Connects React to the engine |
| `src/components/SearchPage.tsx` | Puts the search screen together |
| `SearchBar`, `ResultSummary`, `ResultList`, `ResultRow`, `StatusBadge`, `EmptyState` (in `src/components/`) | One part of the screen each |
| `src/utils/format.ts` | Indian rupee and date formats |
| `src/styles/tokens.css`, `global.css` | Colours, type and responsive layout |
| `tests/ui.test.tsx` | 7 interface tests |
| `package.json`, lock file | Adds icons, two self-hosted fonts and testing tools |

## How React connects to the engine
1. `useCompanies` loads the CSV, as before.
2. `useCompanySearch` builds the engine once with `createSearchEngine(companies)`.
3. Each change to the search box calls `engine.search(query)`. `useDeferredValue` keeps typing smooth while the list updates.
4. The components display the results in the order the engine returns them. They don't rank or match anything themselves.

For an interview: **the engine decides what matches and in what order; React only holds the query and shows the answer.**

## Worth knowing
- **Match reasons:** every search result has one. The empty-search list has none, since nothing was matched.
- **Speed without pagination:** with the processor slowed four times, search updates took about 0.2–0.6 seconds. Test on a real phone too.
- **Not tested:** screen readers, and browsers other than Chrome.
- **Branding:** the page is titled "Company Search", with a footer saying it's a FileSure take-home using fictional data.

Next are the state and status filters and pagination. I've stopped here for your review.

**File: App.tsx — latest version**

```tsx
import { SearchPage } from './components/SearchPage';
import { useCompanies } from './hooks/useCompanies';

export function App() {
  const { state, retry } = useCompanies();

  return (
    <div className="page">
      <header className="masthead">
        <h1>Company Search</h1>
        <p>
          Look up a company by its registered name, previous name or company number. Small spelling
          mistakes are fine.
        </p>
      </header>

      <main>
        {state.status === 'loading' && (
          <p role="status" className="notice">
            Loading company data…
          </p>
        )}
        {state.status === 'error' && (
          <div role="alert" className="notice">
            <p>{state.message}</p>
            <button type="button" className="button" onClick={retry}>
              Try again
            </button>
          </div>
        )}
        {state.status === 'ready' && <SearchPage companies={state.dataset.companies} />}
      </main>

      <footer className="footer">
        A take-home project for FileSure. All company records are fictional.
      </footer>
    </div>
  );
}
```

**File: main.tsx — latest version**

```tsx
import '@fontsource-variable/source-sans-3';
import '@fontsource-variable/source-serif-4';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles/tokens.css';
import './styles/global.css';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element.');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

## User

The current FileSure website is working well. I've run it locally and verified that the search, results and interface are working correctly.
Now let's move to Phase 4: filters and pagination.
Please continue working on the existing Phase 3 project. Don't redesign the website or rewrite the existing search engine.
I want to add:

1. A state filter containing all available states from the CSV.
2. A company status filter containing all available statuses.
3. The ability to use search, state and status filters together.
4. Pagination with 25 results per page.
5. A result count showing the number of matching companies.
6. Previous and Next buttons, along with the current page number.
7. Reset filters and clear search functionality.
8. Proper empty states when no companies match the selected filters.
9. Reset pagination to page 1 whenever the search query or filters change.

Please make sure:

* Search ranking remains exactly as implemented in Phase 2.
* Filters do not remove or modify the underlying company data.
* Pagination happens after search and filtering.
* The interface remains responsive and consistent with the existing design.
* All controls are accessible and keyboard-friendly.

Add tests for the filters, combined searches, pagination and edge cases.
Run npm run typecheck, npm test and npm run build. Fix any failures.
Implement the actual functionality rather than just suggesting an approach. When finished, explain the changes and show me how to test them.

## Assistant

I'll add filtering and pagination as a layer on top of the Phase 2 engine, so matching and ranking stay untouched and the existing design carries over.

Filters and pagination are working. `npm run typecheck`, `npm test` (**69 tests**) and `npm run build` all pass, and the search engine and data loading are unchanged. I checked the page in Chrome from 320px to 1280px wide, with no sideways scrolling or console errors.

## What changed

| File | Change |
|---|---|
| `src/search/filters.ts` (new) | Gets filter choices from the data and narrows results without re-ordering them |
| `src/utils/paginate.ts` (new) | Splits results into pages of 25 |
| `src/components/FilterBar.tsx`, `Pagination.tsx` (new) | The dropdowns and page buttons |
| `src/hooks/useCompanySearch.ts` | Runs search, then filters, then pagination; goes back to page 1 on changes |
| `SearchPage`, `EmptyState`, `ResultSummary`, `ResultRow` | Connect the new parts and explain empty or hidden results |
| `global.css` | Styles for the new controls |
| `tests/filters.test.ts` (new), `tests/ui.test.tsx` | New tests; two older interface tests updated for paging |

## How to test it
Unzip `filesure-phase4.zip`, run `npm install`, then `npm run dev`.

| Do this | Expect |
|---|---|
| Open the page | 600 companies, page 1 of 24 |
| Choose Delhi | 70 companies |
| Also choose Active | 42 companies, 2 pages |
| Press Next, then change a filter | Back to page 1 |
| Reset, search `Harbourly Electricals Private Limited`, choose Kerala | 1 result, with a note that 6 are hidden |
| Reset, search `U16488TG1997PTC100685`, choose Kerala | "No companies match these filters" |
| Use only Tab, arrow keys and Enter | Filters and page buttons all work |

## Behaviour to know about
- **Clearing and resetting are separate:** clearing the search keeps your filters, and resetting filters keeps your search.
- **Hidden matches:** the page says when filters remove a match, so an existing company doesn't look missing.
- **Shared names:** "5 companies share this name" counts the whole dataset, even when filters show only one.
- **Page buttons:** they appear only when there is more than one page.

**One gap from the architecture you approved:** I had planned to keep the search, filters and page in the web address, so a search survives a refresh and can be shared. That isn't built. I'd suggest adding it before deployment, along with a README explaining your search decisions for the reviewers.

## User

Now that we've completed all four phases of FileSure Company Search, I want to get the project ready for its final submission.
Please go through the existing project carefully and create a professional README.md for our GitHub repository. I don't want a generic README copied from a template. It should explain what we've actually built and how the application works.
The README should introduce FileSure Company Search and explain the problem it solves, describe its main features such as searching by current company name, previous company name and company number, typo-tolerant search, handling companies with similar names, state and status filters, pagination and match explanations.
It should also cover the technologies we've used, explain how the application loads the company data and processes search queries, applies filters and displays results, and describe the important folders and files in the project structure.
Please include information about the dataset, mentioning that it contains 600 fictional Indian company records and explaining the main fields available in it. Add clear instructions for installing dependencies, running the project locally, running tests and creating a production build.
Also explain how the project is deployed on Vercel and include the live application link.
Live application: https://filesure-company-search-pink.vercel.app/
GitHub repository: https://github.com/U-Sahil/filesure-company-search
I'd also like a short section covering the current limitations of the application and some realistic improvements that could be made in the future.
A few things I want you to be careful about: please inspect the actual source code before documenting anything, only describe features that are genuinely implemented, don't make up performance numbers or test results, and don't claim that something has been tested unless you can verify it.
Keep the writing natural, clear and professional, as if a developer is explaining their own project. Use proper Markdown formatting and make the README easy to understand for someone visiting the repository for the first time.
Please don't modify any application code or existing functionality. Only create or update the README.md file.
Once you're finished, show me the complete README content and mention anything you couldn't verify from the project.

## Assistant

I'll compare your GitHub repository and live site with my local copy first, since you may have changed things while deploying.

The repository differs from my copy in three files, so I'll document the repository version. I'll read those changes, then run the checks on a fresh install.

**File: README.md**

````markdown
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
````

I've written the README, but **fix one failing test before you submit**. On a fresh install of your latest commit (`e8c8723`), the type check and build pass, but **68 of 69 tests pass**.

The app's wording was changed to "excluded by your current filters", while the test still expects the old text. In `tests/ui.test.tsx`, line 137, use:

```ts
expect(screen.getByText('6 more matches are excluded by your current filters')).toBeTruthy();
```

I didn't change it, since you asked for README changes only. I also couldn't push, so add the attached `README.md` to the repository root yourself.

## What I couldn't verify
- **Live site:** I could only fetch its title and basic page tags, so I haven't seen it working or confirmed it matches the latest commit. Try a few searches there.
- **Vercel settings:** the repository has no `vercel.json`, so the README gives suitable settings for deploying a copy, not necessarily yours.
- **Browsers and devices:** my earlier layout checks used Chrome at simulated screen widths. Screen readers, other browsers and real phones are untested.

Your original brief listed **Fuse.js**, but the project doesn't use it, and the README says so. If the assignment requires it, sort that out before submitting.

## Complete README

````markdown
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
````
