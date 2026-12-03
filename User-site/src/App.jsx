import { Routes, Route } from 'react-router-dom';

function Placeholder({ name }) {
  return (
    <main style={{ padding: '2rem', fontFamily: 'Poppins, sans-serif' }}>
      <h1>{name}</h1>
      <p>Page implementation in Phase 7.</p>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Placeholder name="Home" />} />
      <Route path="/shop" element={<Placeholder name="Shop" />} />
      <Route path="/category/:slug" element={<Placeholder name="Category" />} />
      <Route path="/product/:code" element={<Placeholder name="Product" />} />
      <Route path="/search" element={<Placeholder name="Search" />} />
      <Route path="/cart" element={<Placeholder name="Cart" />} />
      <Route path="/contact" element={<Placeholder name="Contact" />} />
      <Route path="*" element={<Placeholder name="404 — Page not found" />} />
    </Routes>
  );
}
