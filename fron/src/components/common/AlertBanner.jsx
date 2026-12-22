export default function AlertBanner({ type = 'info', message, onClose }) {
  if (!message) return null;

  const styles = {
    success: {
      backgroundColor: '#e6f4ea',
      color: '#137333',
      border: '1px solid #ceead6',
    },
    error: {
      backgroundColor: '#fce8e6',
      color: '#c5221f',
      border: '1px solid #fad2cf',
    },
    warning: {
      backgroundColor: '#fef7e0',
      color: '#b06000',
      border: '1px solid #feefc3',
    },
    info: {
      backgroundColor: '#e8f0fe',
      color: '#1967d2',
      border: '1px solid #d2e3fc',
    },
  };

  const currentStyle = styles[type] || styles.info;

  return (
    <div
      role="alert"
      style={{
        ...currentStyle,
        padding: '10px 14px',
        borderRadius: '6px',
        marginBottom: '16px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: '0.95rem',
      }}
    >
      <span>{message}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          style={{
            background: 'transparent',
            border: 'none',
            color: 'inherit',
            fontWeight: 'bold',
            cursor: 'pointer',
            marginLeft: '12px',
          }}
        >
          ×
        </button>
      )}
    </div>
  );
}