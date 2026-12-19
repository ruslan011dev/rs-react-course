import { useEffect } from 'react';
import { Outlet, useSearchParams } from 'react-router-dom';
import { CharacterList } from '../components/CharacterList.tsx';
import { Pagination } from '../components/Pagination.tsx';
import { useCharacters } from '../hooks/useCharacters.ts';

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const rawPage = searchParams.get('page');
  const pageNum = Number(rawPage);
  const currentPage = !pageNum || pageNum < 1 || !Number.isInteger(pageNum) ? 1 : pageNum;
  const currentSearch = searchParams.get('search') || '';

  useEffect(() => {
    if (!rawPage || pageNum < 1 || !Number.isInteger(pageNum)) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.set('page', '1');
      setSearchParams(nextParams, { replace: true });
    }
  }, [rawPage, pageNum, searchParams, setSearchParams]);

  const { characters, totalPages, loading, error } = useCharacters(currentPage, currentSearch);

  const handlePageChange = (newPage: number) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('page', String(newPage));
    setSearchParams(nextParams);
  };

  return (
    <div className="catalog-container">
      <section className="catalog-list">
        <h2>Characters</h2>
        {loading && <p>Loading characters...</p>}
        {!loading && error && (
          <div className="catalog-error">
            <p>{error}</p>
            {currentPage !== 1 && (
              <button type="button" onClick={() => handlePageChange(1)}>
                Back to page 1
              </button>
            )}
          </div>
        )}
        {!loading && !error && (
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
