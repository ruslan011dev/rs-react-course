import { useEffect } from 'react';
import { Outlet, useSearchParams } from 'react-router-dom';
import { CharacterList } from '../components/CharacterList.tsx';
import { Pagination } from '../components/Pagination.tsx';
import { useCharacters } from '../hooks/useCharacters.ts';
import { SearchForm } from '../components/SearchForm/SearchForm.tsx';

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawPage = searchParams.get('page');
  const pageNum = Number(rawPage);
  const isValid = rawPage !== null && Number.isInteger(pageNum) && pageNum >= 1;
  const currentPage = isValid ? pageNum : 1;
  const currentSearch = searchParams.get('search') || '';

  useEffect(() => {
    if (!isValid) {
      const next = new URLSearchParams(searchParams);
      next.set('page', '1');
      setSearchParams(next, { replace: true });
    }
  }, [isValid, searchParams, setSearchParams]);

  const { characters, totalPages, loading, error } = useCharacters(currentPage, currentSearch);

  const handlePageChange = (newPage: number) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(newPage));
    setSearchParams(next);
  };

  const errorMessage = error === 'Page not found' && currentSearch ? 'No characters found' : error;

  return (
    <div className="catalog-container">
      <section className="catalog-list">
        <h2>Characters</h2>

        <SearchForm key={currentSearch} />

        {loading && <p>Loading characters...</p>}

        {!loading && errorMessage && (
          <div className="catalog-error">
            <p>{errorMessage}</p>
            {currentPage !== 1 && (
              <button type="button" onClick={() => handlePageChange(1)}>
                Back to page 1
              </button>
            )}
          </div>
        )}

        {!loading && !errorMessage && (
          <>
            <CharacterList characters={characters} searchParamsString={searchParams.toString()} />
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </section>

      <section className="catalog-details">
        <Outlet />
      </section>
    </div>
  );
}
