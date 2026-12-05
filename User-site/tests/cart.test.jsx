import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import CartPage from '../src/pages/CartPage.jsx';

vi.mock('../src/api/client', () => ({
  default: {
    get: vi.fn((url) => {
      if (url.startsWith('/products/')) {
        return Promise.resolve({
          data: {
            success: true,
            data: {
              _id: '1', sku: 'BD-R01', slug: 'bloom-solitaire-ring', name: 'Bloom Solitaire Ring',
              pricePaise: 4522400, compareAtPaise: 5064000, metalLabel: '18K Rose Gold',
              category: { name: 'Rings', slug: 'rings' },
              images: [{ asset: { _id: 'a1' } }], thumbnail: { asset: { _id: 'a1' } },
            },
          },
        });
      }
      if (url === '/categories') return Promise.resolve({ data: { success: true, data: [] } });
      if (url === '/homepage') return Promise.resolve({ data: { success: true, data: { categories: [], rates: [] } } });
      return Promise.resolve({ data: { success: true, data: [] } });
    }),
  },
}));

describe('CartPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.location.hash = '';
  });

  it('shows empty cart state when no items', () => {
    render(<MemoryRouter><CartPage /></MemoryRouter>);
    expect(screen.getByText('Your cart is empty')).toBeInTheDocument();
    expect(screen.getByText('Shop now')).toBeInTheDocument();
  });

  it('renders checkout header with steps', () => {
    render(<MemoryRouter><CartPage /></MemoryRouter>);
    expect(screen.getByText('Cart')).toBeInTheDocument();
    expect(screen.getByText('Delivery')).toBeInTheDocument();
    expect(screen.getByText('Payment')).toBeInTheDocument();
  });

  it('renders trust bar with assurance badges', () => {
    render(<MemoryRouter><CartPage /></MemoryRouter>);
    expect(screen.getByText('IGI certified')).toBeInTheDocument();
    expect(screen.getByText('Lifetime exchange')).toBeInTheDocument();
    expect(screen.getByText('15-day returns')).toBeInTheDocument();
    expect(screen.getByText('Free insured shipping')).toBeInTheDocument();
    expect(screen.getByText('Secure checkout')).toBeInTheDocument();
  });

  it('shows shop now link to /shop', () => {
    render(<MemoryRouter><CartPage /></MemoryRouter>);
    const link = screen.getByText('Shop now');
    expect(link.closest('a')).toHaveAttribute('href', '/shop');
  });

  it('renders 100% SECURE badge', () => {
    render(<MemoryRouter><CartPage /></MemoryRouter>);
    expect(screen.getByText('100% SECURE')).toBeInTheDocument();
  });

  it('renders logo link in checkout header', () => {
    render(<MemoryRouter><CartPage /></MemoryRouter>);
    const logo = screen.getByAltText('Blumaq Diamonds');
    expect(logo).toBeInTheDocument();
  });
});
