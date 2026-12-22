const API_BASE = 'http://127.0.0.1:5000/api';

async function parseResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.message || data.error || `Error HTTP ${res.status}`);
    error.status = res.status;
    error.details = data;
    throw error;
  }
  return data;
}

export async function crearDispensacion(payload) {
  const res = await fetch(`${API_BASE}/dispensaciones`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseResponse(res);
}

export async function listarDispensaciones(params = {}) {
  const query = new URLSearchParams(params).toString();
  const url = query ? `${API_BASE}/dispensaciones?${query}` : `${API_BASE}/dispensaciones`;
  const res = await fetch(url);
  return parseResponse(res);
}

export async function listarLotesFefo(idMedicamento) {
  const idNum = Number(idMedicamento);
  if (!Number.isInteger(idNum) || idNum <= 0) {
    throw new Error('ID de medicamento inválido.');
  }
  const res = await fetch(`${API_BASE}/lotes/fefo?id_medicamento=${encodeURIComponent(idNum)}`);
  return parseResponse(res);
}