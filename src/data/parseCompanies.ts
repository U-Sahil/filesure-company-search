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
