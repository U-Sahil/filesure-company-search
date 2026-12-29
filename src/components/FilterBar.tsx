import { NO_FILTERS, type Filters } from '../search/filters';

interface Props {
  filters: Filters;
  states: string[];
  statuses: string[];
  onChange: (filters: Filters) => void;
}

function Select(props: {
  label: string;
  allLabel: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="filter">
      <span className="filter__label">{props.label}</span>
      <select value={props.value} onChange={(event) => props.onChange(event.target.value)}>
        <option value="">{props.allLabel}</option>
        {props.options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}

export function FilterBar({ filters, states, statuses, onChange }: Props) {
  const active = filters.state !== '' || filters.status !== '';

  return (
    <fieldset className="filters">
      <legend className="visually-hidden">Filter companies</legend>
      <Select
        label="State"
        allLabel="All states"
        value={filters.state}
        options={states}
        onChange={(state) => onChange({ ...filters, state })}
      />
      <Select
        label="Status"
        allLabel="All statuses"
        value={filters.status}
        options={statuses}
        onChange={(status) => onChange({ ...filters, status })}
      />
      {active && (
        <button type="button" className="link-button" onClick={() => onChange(NO_FILTERS)}>
          Reset filters
        </button>
      )}
    </fieldset>
  );
}
