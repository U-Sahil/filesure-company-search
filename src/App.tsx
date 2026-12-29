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

     
    </div>
  );
}
