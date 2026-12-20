import type { FormEvent } from 'react';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import './SearchForm.css';

export function SearchForm() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const urlSearch = searchParams.get('search') || '';
  const [term, setTerm] = useState(urlSearch);

  const handleSearch = (newSearch: string) => {
    const nextParams = new URLSearchParams();
    nextParams.set('page', '1');

    const trimmed = newSearch.trim();
    if (trimmed) {
      nextParams.set('search', trimmed);
    }

    navigate(`/?${nextParams.toString()}`);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    handleSearch(term);
  };

  const onClear = () => {
    handleSearch('');
  };

  return (
    <search>
      <form className="search-form" onSubmit={onSubmit}>
        <input
          type="search"
          className="search-input"
          placeholder="Search characters by name..."
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          aria-label="Search characters"
        />
        <button type="submit" className="search-button">
          Search
        </button>
        {urlSearch && (
          <button type="button" className="clear-search-btn" onClick={onClear}>
            Clear
          </button>
        )}
      </form>
    </search>
  );
}
