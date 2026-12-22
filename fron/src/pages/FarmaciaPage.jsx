import { useState } from 'react';
import RecetasList from '../components/recetas/RecetasList';
import DispensacionPanel from '../components/dispensaciones/DispensacionPanel';
import LoteFefoTable from '../components/dispensaciones/LoteFefoTable';
import '../styles/formulario.css';

function bloquearNegativos(e) {
  if (['-', '+', 'e', 'E', '.', ','].includes(e.key)) {
    e.preventDefault();
  }
}

export default function FarmaciaPage() {
  const [recetaSeleccionada, setRecetaSeleccionada] = useState(null);
  const [idMedicamento, setIdMedicamento] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const handleSeleccionar = (receta) => {
    setRecetaSeleccionada(receta);
    const idMed = Number(receta.id_medicamento);
    setIdMedicamento(Number.isInteger(idMed) && idMed > 0 ? String(idMed) : '');
  };

  const handleIdMedicamentoChange = (e) => {
    const { value } = e.target;
    if (value === '') {
      setIdMedicamento('');
      return;
    }

    const soloDigitos = value.replace(/\D/g, '');
    if (soloDigitos === '' || Number(soloDigitos) <= 0) {
      setIdMedicamento('');
      return;
    }

    setIdMedicamento(String(Number(soloDigitos)));
  };

  const handleDispensacionExitosa = () => {
    setRecetaSeleccionada(null);
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <section className="farmacia-page">
      <h2>Panel Farmacia — Dispensación y FEFO</h2>

      <RecetasList refreshKey={refreshKey} onSeleccionar={handleSeleccionar} />

      <div className="farmacia-grid">
        <DispensacionPanel
          recetaSeleccionada={recetaSeleccionada}
          onDispensacionExitosa={handleDispensacionExitosa}
        />

        <div className="fefo-panel">
          <div className="fefo-controls">
            <label htmlFor="id-medicamento-fefo">
              Consultar Lotes FEFO por ID Medicamento:
            </label>
            <input
              id="id-medicamento-fefo"
              type="number"
              min="1"
              step="1"
              value={idMedicamento}
              onChange={handleIdMedicamentoChange}
              onKeyDown={bloquearNegativos}
              placeholder="Ej: 1"
            />
          </div>

          <LoteFefoTable idMedicamento={idMedicamento} refreshKey={refreshKey} />
        </div>
      </div>
    </section>
  );
}