import { Link, useLocation } from 'react-router-dom';

const NAV_ITEMS = [
  {
    to: '/',
    page: 'home',
    label: 'Home',
    icon: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
  },
  {
    to: '/shop',
    page: 'shop',
    label: 'Shop',
    icon: '<path d="M6 3h12l4 6-10 12L2 9l4-6z"/><path d="M2 9h20M12 21L8 9l4-6 4 6-4 12"/>',
  },
  {
    to: '/search',
    page: 'search',
    label: 'Search',
    icon: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  },
  {
    to: '/categories',
    page: 'category',
    label: 'Category',
    icon: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
  },
];

export default function MobileBottomNav() {
  const { pathname } = useLocation();

  function isActive(item) {
    if (item.page === 'home') return pathname === '/';
    return pathname.startsWith(item.to);
  }

  return (
    <nav className="bnav" aria-label="Main">
      {NAV_ITEMS.map((item) => (
        <Link
          key={item.page}
          to={item.to}
          data-p={item.page}
          className={isActive(item) ? 'on' : ''}
        >
          <span className="ib">
            <svg className="i " viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: item.icon }} />
          </span>
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
