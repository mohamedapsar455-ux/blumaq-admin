import { Link } from 'react-router-dom';
import { Icon } from '@/components/icons/Icons';

export default function EmptyState({ icon = 'gem', title, message, actionLabel, actionTo }) {
  return (
    <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
      <Icon name={icon} className="s" />
      {title && <h3 style={{ marginTop: 12 }}>{title}</h3>}
      {message && <p className="mute">{message}</p>}
      {actionLabel && actionTo && (
        <Link className="btn line" to={actionTo} style={{ marginTop: 16 }}>
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
