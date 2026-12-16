import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <main>
      <div className="wrap" style={{ textAlign: 'center', padding: '4rem 1rem' }}>
        <h1>404</h1>
        <p>Page not found</p>
        <Link className="btn line" to="/" style={{ marginTop: 16 }}>Go home</Link>
      </div>
    </main>
  );
}
