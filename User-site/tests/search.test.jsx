import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import SearchPage from '../src/pages/SearchPage.jsx';

const mockProducts = [
  { _id: '1', sku: 'BD-R01', slug: 'bloom-solitaire-ring', name: 'Bloom Solitaire Ring', pricePaise: 4522400, tags: ['Bestseller'], images: [] },
  { _id: '2', sku: 'BD-R02', slug: 'diamond-cross-ring', name: 'Diamond Cross Ring', pricePaise: 3800000, tags: [], images: [] },
];

vi.mock('../src/api/client', () => ({
  default: {
    get: vi.fn((url, opts) => {
      const params = opts?.params || {};
      if (url === '/products' && params.q) {
        return Promise.resolve({
          data: { success: true, data: mockProducts, pagination: { total: 2, page: 1, limit: 24, pages: 1 } },
        });
      }
      if (url === '/products' && params.tag === 'Bestseller') {
        return Promise.resolve({
          data: { success: true, data: mockProducts, pagination: { total: 2, page: 1, limit: 10, pages: 1 } },
        });
      }
      if (url === '/categories') return Promise.resolve({ data: { success: true, data: [] } });
      if (url === '/homepage') return Promise.resolve({ data: { success: true, data: { categories: [], rates: [] } } });
      return Promise.resolve({ data: { success: true, data: [] } });
    }),
  },
}));

describe('SearchPage', () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it('renders search input and trending chips', () => {
    render(<MemoryRouter><SearchPage /></MemoryRouter>);
    expect(screen.getByPlaceholderText(/Search for rings/)).toBeInTheDocument();
    expect(screen.getByText('Trending searches')).toBeInTheDocument();
    expect(screen.getByText('Jhumka')).toBeInTheDocument();
    expect(screen.getByText('Solitaire')).toBeInTheDocument();
  });

  it('shows browse categories section', () => {
    render(<MemoryRouter><SearchPage /></MemoryRouter>);
    expect(screen.getByText('Browse categories')).toBeInTheDocument();
  });

  it('shows results after form submit', async () => {
    render(<MemoryRouter><SearchPage /></MemoryRouter>);
    const input = screen.getByPlaceholderText(/Search for rings/);
    fireEvent.change(input, { target: { value: 'ring' } });
    fireEvent.submit(input.closest('form'));
    await waitFor(() => {
      expect(screen.getByText(/2 results for/)).toBeInTheDocument();
    });
    expect(within(screen.getByLabelText('Search results')).getByText('Bloom Solitaire Ring')).toBeInTheDocument();
  });

  it('runs search on trending chip click', async () => {
    render(<MemoryRouter><SearchPage /></MemoryRouter>);
    fireEvent.click(screen.getByText('Bridal'));
    await waitFor(() => {
      expect(screen.getByText(/results for/)).toBeInTheDocument();
    });
  });

  it('clears search on clear button', async () => {
    render(<MemoryRouter><SearchPage /></MemoryRouter>);
    const input = screen.getByPlaceholderText(/Search for rings/);
    fireEvent.change(input, { target: { value: 'ring' } });
    fireEvent.submit(input.closest('form'));
    await waitFor(() => expect(screen.getByText(/results for/)).toBeInTheDocument());
    const clearBtn = screen.getByLabelText('Clear');
    fireEvent.click(clearBtn);
    expect(screen.getByText('Trending searches')).toBeInTheDocument();
  });

  it('renders popular rail when idle', async () => {
    render(<MemoryRouter><SearchPage /></MemoryRouter>);
    await waitFor(() => {
      expect(screen.getByText('Popular')).toBeInTheDocument();
    });
  });

  it('shows empty state for no results', async () => {
    const apiModule = await import('../src/api/client');
    apiModule.default.get.mockImplementation((url, opts) => {
      const params = opts?.params || {};
      if (url === '/products' && params.q) {
        return Promise.resolve({ data: { success: true, data: [], pagination: { total: 0 } } });
      }
      if (url === '/categories') return Promise.resolve({ data: { success: true, data: [] } });
      if (url === '/homepage') return Promise.resolve({ data: { success: true, data: { categories: [], rates: [] } } });
      return Promise.resolve({ data: { success: true, data: [] } });
    });
    render(<MemoryRouter><SearchPage /></MemoryRouter>);
    const input = screen.getByPlaceholderText(/Search for rings/);
    fireEvent.change(input, { target: { value: 'zzz' } });
    fireEvent.submit(input.closest('form'));
    await waitFor(() => {
      expect(screen.getByText('No designs found')).toBeInTheDocument();
    });
  });
});
