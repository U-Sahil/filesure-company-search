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
