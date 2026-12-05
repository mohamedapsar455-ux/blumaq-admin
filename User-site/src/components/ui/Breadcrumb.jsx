import { Link } from 'react-router-dom';

export default function Breadcrumb({ items }) {
  if (!items || items.length === 0) return null;

  return (
    <div className="crumb">
      <Link to="/">Home</Link>
      {items.map((item, i) => (
        <span key={i}>
          {' / '}
          {i === items.length - 1
            ? <span>{item.label}</span>
            : <Link to={item.to}>{item.label}</Link>
          }
        </span>
      ))}
    </div>
  );
}
