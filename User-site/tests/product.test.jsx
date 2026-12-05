import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ProductPage from '../src/pages/ProductPage.jsx';

const mockProduct = {
  _id: '1',
  sku: 'BD-R01',
  slug: 'bloom-solitaire-ring',
  name: 'Bloom Solitaire Ring',
  pricePaise: 4522400,
  metalLabel: '18K Rose Gold',
  metalColour: 'rose',
  shortDescription: 'A stunning solitaire ring with natural diamond.',
  isBridal: false,
  tags: ['Bestseller'],
  category: { _id: 'c1', name: 'Rings', slug: 'rings' },
  images: [
    { asset: { _id: 'a1', filename: 'img1.webp', mimeType: 'image/webp', variants: {} } },
    { asset: { _id: 'a2', filename: 'img2.webp', mimeType: 'image/webp', variants: {} } },
  ],
  thumbnail: { _id: 'a1' },
};

const mockSimilar = [
  { _id: '2', sku: 'BD-R02', slug: 'diamond-cross-ring', name: 'Diamond Cross Ring', pricePaise: 3800000, tags: [], images: [] },
  { _id: '3', sku: 'BD-R03', slug: 'classic-ring', name: 'Classic Ring', pricePaise: 5100000, tags: [], images: [] },
];

vi.mock('../src/api/client', () => ({
  default: {
    get: vi.fn((url) => {
      if (url.includes('/products/') && !url.includes('?')) {
        return Promise.resolve({ data: { success: true, data: mockProduct } });
      }
      if (url === '/products') {
        return Promise.resolve({
          data: { success: true, data: mockSimilar, pagination: { total: 2, page: 1, limit: 12, pages: 1 } },
        });
      }
      if (url === '/categories') return Promise.resolve({ data: { success: true, data: [] } });
      if (url === '/homepage') return Promise.resolve({ data: { success: true, data: { categories: [], rates: [] } } });
      return Promise.resolve({ data: { success: true, data: [] } });
    }),
  },
}));

describe('ProductPage', () => {
  it('renders product name after loading', async () => {
    render(
      <MemoryRouter initialEntries={['/product/BD-R01']}>
        <ProductPage />
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Bloom Solitaire Ring' })).toBeInTheDocument();
    });
  });

  it('renders product code and metal', async () => {
    render(
      <MemoryRouter initialEntries={['/product/BD-R01']}>
        <ProductPage />
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    });
    expect(screen.getByText(/Product code: BD-R01/)).toBeInTheDocument();
  });

  it('renders 3 purity options', async () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/product/BD-R01']}>
        <ProductPage />
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    });
    const purButtons = container.querySelectorAll('.pur button');
    expect(purButtons.length).toBe(3);
    expect(screen.getByText('14 KT')).toBeInTheDocument();
    expect(screen.getByText('18 KT')).toBeInTheDocument();
    expect(screen.getByText('22 KT')).toBeInTheDocument();
  });

  it('renders gallery with images', async () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/product/BD-R01']}>
        <ProductPage />
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    });
    expect(container.querySelector('.gal')).toBeInTheDocument();
    expect(container.querySelectorAll('.gslide').length).toBeGreaterThanOrEqual(2);
    expect(container.querySelectorAll('.gthumbs button').length).toBeGreaterThanOrEqual(2);
  });

  it('renders certification badges', async () => {
    render(
      <MemoryRouter initialEntries={['/product/BD-R01']}>
        <ProductPage />
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.getByText('IGI')).toBeInTheDocument();
    });
    expect(screen.getByText('BIS 916')).toBeInTheDocument();
    expect(screen.getByText('Dosham-free')).toBeInTheDocument();
  });

  it('renders size selector for rings', async () => {
    render(
      <MemoryRouter initialEntries={['/product/BD-R01']}>
        <ProductPage />
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    });
    expect(screen.getByText('Select size')).toBeInTheDocument();
  });

  it('renders buy buttons', async () => {
    render(
      <MemoryRouter initialEntries={['/product/BD-R01']}>
        <ProductPage />
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    });
    expect(screen.getAllByText('Add to cart').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Buy now')).toBeInTheDocument();
  });

  it('renders product details tab', async () => {
    render(
      <MemoryRouter initialEntries={['/product/BD-R01']}>
        <ProductPage />
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.getByText('Product details')).toBeInTheDocument();
    });
    expect(screen.getByText('IGI certified · BIS hallmarked')).toBeInTheDocument();
  });

  it('renders secondary actions (Enquire, WhatsApp, Share)', async () => {
    render(
      <MemoryRouter initialEntries={['/product/BD-R01']}>
        <ProductPage />
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.getByText('Enquire')).toBeInTheDocument();
    });
    expect(screen.getByText('WhatsApp')).toBeInTheDocument();
    expect(screen.getByText('Share')).toBeInTheDocument();
  });

  it('renders assurance row', async () => {
    render(
      <MemoryRouter initialEntries={['/product/BD-R01']}>
        <ProductPage />
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    });
    const assure = screen.getAllByText('Lifetime exchange');
    expect(assure.length).toBeGreaterThanOrEqual(1);
  });

  it('renders similar products after loading', async () => {
    render(
      <MemoryRouter initialEntries={['/product/BD-R01']}>
        <ProductPage />
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.getByText('Diamond Cross Ring')).toBeInTheDocument();
    });
  });

  it('renders metal color customization options', async () => {
    render(
      <MemoryRouter initialEntries={['/product/BD-R01']}>
        <ProductPage />
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    });
    expect(screen.getByText('Yellow')).toBeInTheDocument();
    expect(screen.getByText('Rose')).toBeInTheDocument();
    expect(screen.getByText('White')).toBeInTheDocument();
  });

  it('renders diamond quality options', async () => {
    render(
      <MemoryRouter initialEntries={['/product/BD-R01']}>
        <ProductPage />
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.getByText('GH-SI')).toBeInTheDocument();
    });
    expect(screen.getByText('EF-VVS')).toBeInTheDocument();
  });

  it('shows product not found for invalid code', async () => {
    const api = await import('../src/api/client');
    api.default.get.mockImplementationOnce(() => Promise.reject(new Error('Not found')));
    render(
      <MemoryRouter initialEntries={['/product/INVALID']}>
        <ProductPage />
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.getByText('Product not found')).toBeInTheDocument();
    });
  });
});
