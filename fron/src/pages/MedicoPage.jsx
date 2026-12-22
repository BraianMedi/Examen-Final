import { useState } from 'react';
import PrescripcionForm from '../components/recetas/PrescripcionForm';
import RecetasList from '../components/recetas/RecetasList';
import '../styles/formulario.css';

export default function MedicoPage() {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleRecetaCreada = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <section className="medico-page">
      <h2>Panel Médico — Prescripción</h2>
      <PrescripcionForm onRecetaCreada={handleRecetaCreada} />
      <RecetasList refreshKey={refreshKey} />
    </section>
  );
}