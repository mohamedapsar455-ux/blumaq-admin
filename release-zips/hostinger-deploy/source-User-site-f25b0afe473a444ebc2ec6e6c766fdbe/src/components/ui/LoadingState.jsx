export default function LoadingState({ count = 4, type = 'card' }) {
  if (type === 'card') {
    return (
      <div className="grid">
        {Array.from({ length: count }, (_, i) => (
          <div className="sk" key={i}>
            <i className="a"></i>
            <i className="b"></i>
            <i className="c"></i>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
      <div className="sk" style={{ width: '100%', maxWidth: 600 }}>
        <i className="a"></i>
        <i className="b"></i>
      </div>
    </div>
  );
}
