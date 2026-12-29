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
