import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '@/components/icons/Icons';
import api from '@/api/client';

export default function SearchBar() {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState([]);
  const ref = useRef(null);
  const navigate = useNavigate();
  const debounce = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  function handleInput(e) {
    const q = e.target.value;
    setQuery(q);
    clearTimeout(debounce.current);
    if (q.trim().length < 2) {
      setResults([]);
      return;
    }
    debounce.current = setTimeout(async () => {
      try {
        const { data } = await api.get('/products', { params: { q: q.trim(), limit: 5 } });
        setResults(data.products || []);
      } catch { setResults([]); }
    }, 300);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
      setOpen(false);
    }
  }

  return (
    <form className="hsearch" role="search" ref={ref} onSubmit={handleSubmit}>
      <svg className="i s" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
      <input
        type="search"
        placeholder="Search rings, jhumkas, bridal…"
        aria-label="Search"
        value={query}
        onChange={handleInput}
        onFocus={() => setOpen(true)}
      />
      {open && (
        <div className="sdrop">
          <div className="res">
            {results.map((p) => (
              <a
                key={p.sku || p.slug}
                href={`/product/${p.slug || p.sku}`}
                onClick={(e) => { e.preventDefault(); navigate(`/product/${p.slug || p.sku}`); setOpen(false); }}
              >
                {p.thumbnail && <img src={p.thumbnail.url} alt="" />}
                {p.name}
              </a>
            ))}
          </div>
          <h6>Trending</h6>
          <div className="tchips">
            <a className="chip t" href="/shop?cat=jhumkas" onClick={(e) => { e.preventDefault(); navigate('/shop?cat=jhumkas'); setOpen(false); }}>Jhumkas</a>
            {' '}
            <a className="chip t" href="/shop?tag=Bridal" onClick={(e) => { e.preventDefault(); navigate('/shop?tag=Bridal'); setOpen(false); }}>Bridal</a>
            {' '}
            <a className="chip t" href="/shop?cat=rings" onClick={(e) => { e.preventDefault(); navigate('/shop?cat=rings'); setOpen(false); }}>Solitaire rings</a>
          </div>
        </div>
      )}
    </form>
  );
}
