export default function Pagination({ page, totalPages, onPageChange, totalItems, label = 'designs' }) {
  if (totalPages <= 1) return null;

  return (
    <div className="more" style={{ flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      {page < totalPages && (
        <button className="btn line" onClick={() => onPageChange(page + 1)}>
          Load more
        </button>
      )}
      <small className="mute">
        Showing page {page} of {totalPages}
        {totalItems != null && ` · ${totalItems} ${label}`}
      </small>
    </div>
  );
}
