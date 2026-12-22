import { useEffect, useState } from 'react';
import MedicoPage from './pages/MedicoPage';
import FarmaciaPage from './pages/FarmaciaPage';
import PacientesPage from './pages/PacientesPage';
import ProfesionalesPage from './pages/ProfesionalesPage';
import InventarioPaciente from './components/pacientes/Inventariopaciente';

const API = 'http://localhost:5000';

const TABS = [
  { id: 'inicio', label: 'Panel' },
  { id: 'pacientes', label: 'Pacientes' },
  { id: 'profesionales', label: 'Profesionales' },
  { id: 'paciente', label: 'Inventario' },
  { id: 'medico', label: 'Médico' },
  { id: 'farmacia', label: 'Farmacia' },
];

export default function App() {
  const [vista, setVista] = useState('inicio');
  const [resumen, setResumen] = useState({
    pacientes: null,
    profesionales: null,
    medicamentos: null,
    lotes: null,
    recetas: null,
    dispensaciones: null,
  });

  useEffect(() => {
    let cancelado = false;

    async function cargarResumen() {
      const endpoints = [
        ['pacientes', '/api/pacientes'],
        ['profesionales', '/api/profesionales'],
        ['medicamentos', '/api/medicamentos'],
        ['lotes', '/api/lotes'],
        ['recetas', '/api/recetas'],
        ['dispensaciones', '/api/dispensaciones'],
      ];

      const resultados = await Promise.all(
        endpoints.map(async ([key, path]) => {
          try {
            const res = await fetch(`${API}${path}`);
            if (!res.ok) return [key, null];
            const data = await res.json();
            return [key, Array.isArray(data) ? data.length : null];
          } catch {
            return [key, null];
          }
        })
      );

      if (!cancelado) {
        setResumen((prev) => ({ ...prev, ...Object.fromEntries(resultados) }));
      }
    }

    cargarResumen();
    return () => {
      cancelado = true;
    };
  }, [vista]);

  const cards = [
    { label: 'Pacientes', value: resumen.pacientes, target: 'pacientes', accent: '#2dd4bf' },
    { label: 'Profesionales', value: resumen.profesionales, target: 'profesionales', accent: '#60a5fa' },
    { label: 'Medicamentos', value: resumen.medicamentos, target: 'paciente', accent: '#38bdf8' },
    { label: 'Lotes', value: resumen.lotes, target: 'farmacia', accent: '#fbbf24' },
    { label: 'Recetas', value: resumen.recetas, target: 'medico', accent: '#34d399' },
    { label: 'Dispensaciones', value: resumen.dispensaciones, target: 'farmacia', accent: '#a78bfa' },
  ];

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#0f141c',
        color: '#e6edf5',
        fontFamily: '"Segoe UI", system-ui, sans-serif',
      }}
    >
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 10,
          backgroundColor: 'rgba(18, 25, 36, 0.9)',
          backdropFilter: 'blur(8px)',
          borderBottom: '1px solid #253244',
        }}
      >
        <div
          style={{
            maxWidth: '1160px',
            margin: '0 auto',
            padding: '14px 24px',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '16px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span
              style={{
                width: '12px',
                height: '34px',
                borderRadius: '999px',
                background: 'linear-gradient(180deg, #2dd4bf 0%, #38bdf8 100%)',
                display: 'inline-block',
              }}
            />
            <div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, letterSpacing: '-0.02em', color: '#f8fafc' }}>
                SITDF-HP
              </div>
              <div style={{ fontSize: '0.78rem', color: '#8da0b5' }}>
                Trazabilidad clínica · Criterio FEFO
              </div>
            </div>
          </div>

          <nav
            style={{
              display: 'flex',
              gap: '6px',
              backgroundColor: '#1b2432',
              padding: '4px',
              borderRadius: '999px',
              border: '1px solid #283649',
            }}
          >
            {TABS.map((tab) => {
              const activa = vista === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setVista(tab.id)}
                  style={{
                    padding: '7px 16px',
                    borderRadius: '999px',
                    border: 'none',
                    backgroundColor: activa ? '#14b8a6' : 'transparent',
                    color: activa ? '#071314' : '#b8c7d9',
                    fontWeight: activa ? 700 : 500,
                    fontSize: '0.88rem',
                    cursor: 'pointer',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main style={{ maxWidth: '1160px', margin: '0 auto', padding: '28px 24px 48px' }}>
        {vista === 'inicio' && (
          <section style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <div
              style={{
                backgroundColor: '#161e2b',
                border: '1px solid #253244',
                borderRadius: '16px',
                padding: '22px 24px',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '16px',
              }}
            >
              <div>
                <h1 style={{ margin: 0, fontSize: '1.45rem', color: '#f8fafc' }}>
                  Resumen operativo
                </h1>
                <p style={{ margin: '6px 0 0', fontSize: '0.92rem', color: '#8da0b5' }}>
                  Estado general de registros y acceso directo por rol.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setVista('pacientes')}
                  style={{
                    padding: '9px 15px',
                    borderRadius: '10px',
                    border: 'none',
                    backgroundColor: '#14b8a6',
                    color: '#071314',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Gestionar pacientes
                </button>
                <button
                  type="button"
                  onClick={() => setVista('profesionales')}
                  style={{
                    padding: '9px 15px',
                    borderRadius: '10px',
                    border: '1px solid #33455c',
                    backgroundColor: '#1e293b',
                    color: '#e2e8f0',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Profesionales
                </button>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                gap: '14px',
              }}
            >
              {cards.map((c) => (
                <button
                  key={c.label}
                  type="button"
                  onClick={() => setVista(c.target)}
                  style={{
                    textAlign: 'left',
                    backgroundColor: '#161e2b',
                    border: '1px solid #253244',
                    borderTop: `4px solid ${c.accent}`,
                    borderRadius: '14px',
                    padding: '16px 18px',
                    color: '#f8fafc',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#8da0b5' }}>
                    {c.label}
                  </div>
                  <div style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: '6px' }}>
                    {c.value ?? '—'}
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {vista === 'pacientes' && <PacientesPage />}
        {vista === 'profesionales' && <ProfesionalesPage />}
        {vista === 'paciente' && <InventarioPaciente />}
        {vista === 'medico' && <MedicoPage />}
        {vista === 'farmacia' && <FarmaciaPage />}
      </main>
    </div>
  );
}