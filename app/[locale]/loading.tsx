export default function Loading() {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '60vh',
      }}
    >
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: '50%',
          border: '3px solid var(--border, #e5e5e5)',
          borderTopColor: 'var(--accent, #2563eb)',
          animation: 'spin 0.8s linear infinite',
        }}
      />
    </div>
  );
}
