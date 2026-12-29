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
