import { useState } from 'react';
import MedicoPage from './pages/MedicoPage';
import FarmaciaPage from './pages/FarmaciaPage';

export default function App() {
  const [vista, setVista] = useState('medico');

  return (
    <main
      style={{
        maxWidth: '1100px',
        margin: '0 auto',
        padding: '24px',
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '16px',
          marginBottom: '24px',
          paddingBottom: '16px',
          borderBottom: '1px solid #dce3ec',
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: '1.5rem', color: '#0f172a' }}>
            SITDF-HP
          </h1>
          <span style={{ fontSize: '0.9rem', color: '#475569' }}>
            Recetas y Dispensación FEFO
          </span>
        </div>

        <nav style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            onClick={() => setVista('medico')}
            disabled={vista === 'medico'}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '6px',
              border: '1px solid #cbd5e1',
              backgroundColor: vista === 'medico' ? '#007bff' : '#ffffff',
              color: vista === 'medico' ? '#ffffff' : '#0f172a',
              fontWeight: 600,
              cursor: vista === 'medico' ? 'default' : 'pointer',
            }}
          >
            Médico
          </button>
          <button
            type="button"
            onClick={() => setVista('farmacia')}
            disabled={vista === 'farmacia'}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '6px',
              border: '1px solid #cbd5e1',
              backgroundColor: vista === 'farmacia' ? '#007bff' : '#ffffff',
              color: vista === 'farmacia' ? '#ffffff' : '#0f172a',
              fontWeight: 600,
              cursor: vista === 'farmacia' ? 'default' : 'pointer',
            }}
          >
            Farmacia
          </button>
        </nav>
      </header>

      {vista === 'medico' ? <MedicoPage /> : <FarmaciaPage />}
    </main>
  );
}