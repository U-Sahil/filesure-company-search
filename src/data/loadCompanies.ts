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
