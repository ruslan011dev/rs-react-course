import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import {
  mockCharacter1,
  mockListResponse,
  mockPage2Response,
  mockSearchResponse,
} from './test/mockData.ts';

const mockJsonResponse = (ok: boolean, status: number, data: unknown) =>
  Promise.resolve({
    ok,
    status,
    json: () => Promise.resolve(data),
  });

describe('Static routes', () => {
  it('renders the About page with course link', () => {
    render(
      <MemoryRouter initialEntries={['/about']}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: /about this app/iu })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /rs school react course/iu })).toBeInTheDocument();
  });

  it('renders 404 page for unknown routes with a link back to catalog', () => {
    render(
      <MemoryRouter initialEntries={['/some-unknown-route']}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: /404 — page not found/iu })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to catalog/iu })).toBeInTheDocument();
  });
});

describe('Catalog and Details with mock network', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn((input: RequestInfo | URL | string) => {
        const url = String(input);

        if (url.includes('99999') || url.includes('page=999') || url.includes('name=rickxyz')) {
          return mockJsonResponse(false, 404, { error: 'Not found' });
        }
        if (url.includes('/api/character/1')) {
          return mockJsonResponse(true, 200, mockCharacter1);
        }
        if (url.includes('page=2')) {
          return mockJsonResponse(true, 200, mockPage2Response);
        }
        if (url.includes('name=rick')) {
          return mockJsonResponse(true, 200, mockSearchResponse);
        }
        return mockJsonResponse(true, 200, mockListResponse);
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('loads characters on page 1 and verifies pagination buttons', async () => {
    render(
      <MemoryRouter initialEntries={['/?page=1']}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByRole('link', { name: /rick sanchez/iu })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /prev/iu })).toBeDisabled();
    expect(screen.getByRole('button', { name: /next/iu })).toBeEnabled();
    expect(screen.getByText(/page 1 of 2/iu)).toBeInTheDocument();
  });

  it('navigates to page 2 when Next button is clicked', async () => {
    render(
      <MemoryRouter initialEntries={['/?page=1']}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByRole('link', { name: /rick sanchez/iu })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /next/iu }));

    expect(await screen.findByRole('link', { name: /summer smith/iu })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /next/iu })).toBeDisabled();
    expect(screen.getByText(/page 2 of 2/iu)).toBeInTheDocument();
  });

  it('shows Page not found when page=999 and returns to page 1', async () => {
    render(
      <MemoryRouter initialEntries={['/?page=999']}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByText(/page not found/iu)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /back to page 1/iu }));

    expect(await screen.findByRole('link', { name: /rick sanchez/iu })).toBeInTheDocument();
  });

  it('opens and closes character details card', async () => {
    render(
      <MemoryRouter initialEntries={['/?page=1']}>
        <App />
      </MemoryRouter>,
    );

    const characterLink = await screen.findByRole('link', { name: /rick sanchez/iu });
    fireEvent.click(characterLink);

    expect(await screen.findByRole('heading', { name: /character details/iu })).toBeInTheDocument();
    expect(await screen.findByText(/male/iu)).toBeInTheDocument();

    const closeBtn = screen.getByRole('link', { name: /close details/iu });
    fireEvent.click(closeBtn);

    expect(screen.queryByRole('heading', { name: /character details/iu })).not.toBeInTheDocument();
  });

  it('shows Character not found for invalid character id', async () => {
    render(
      <MemoryRouter initialEntries={['/character/99999?page=1']}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByText(/character not found/iu)).toBeInTheDocument();
  });

  it('filters characters on search and resets when Clear is clicked', async () => {
    render(
      <MemoryRouter initialEntries={['/?page=1']}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByRole('link', { name: /morty smith/iu })).toBeInTheDocument();

    const searchInput = screen.getByRole('searchbox', { name: /search characters/iu });
    fireEvent.change(searchInput, { target: { value: 'rick' } });
    fireEvent.click(screen.getByRole('button', { name: /search/iu }));

    expect(await screen.findByText(/page 1 of 1/iu)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /rick sanchez/iu })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /morty smith/iu })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /clear/iu }));

    expect(await screen.findByRole('link', { name: /morty smith/iu })).toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: /search characters/iu })).toHaveValue('');
  });

  it('handles not found search results', async () => {
    render(
      <MemoryRouter initialEntries={['/?page=1']}>
        <App />
      </MemoryRouter>,
    );

    await screen.findByRole('link', { name: /rick sanchez/iu });

    const searchInput = screen.getByRole('searchbox', { name: /search characters/iu });
    fireEvent.change(searchInput, { target: { value: 'rickxyz' } });
    fireEvent.click(screen.getByRole('button', { name: /search/iu }));

    expect(await screen.findByText(/no characters found/iu)).toBeInTheDocument();
  });
});
