import { Routes, Route } from 'react-router-dom';

function Placeholder({ name }) {
  return (
    <main style={{ padding: '2rem', fontFamily: 'Inter, sans-serif' }}>
      <h1>Admin — {name}</h1>
      <p>Implementation blocked on admin screenshots (Phase 9).</p>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Placeholder name="Dashboard" />} />
      <Route path="/login" element={<Placeholder name="Login" />} />
      <Route path="*" element={<Placeholder name="404" />} />
    </Routes>
  );
}
