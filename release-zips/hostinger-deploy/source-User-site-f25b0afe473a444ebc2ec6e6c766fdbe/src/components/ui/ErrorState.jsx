export default function ErrorState({ message = 'Something went wrong. Please try again.', onRetry }) {
  return (
    <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
      <h3>Oops</h3>
      <p className="mute">{message}</p>
      {onRetry && (
        <button className="btn line" onClick={onRetry} style={{ marginTop: 16 }}>
          Try again
        </button>
      )}
    </div>
  );
}
