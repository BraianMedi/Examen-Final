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

export async function crearReceta(payload) {
  const res = await fetch(`${API_BASE}/recetas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseResponse(res);
}

export async function listarRecetas(params = {}) {
  const query = new URLSearchParams(params).toString();
  const url = query ? `${API_BASE}/recetas?${query}` : `${API_BASE}/recetas`;
  const res = await fetch(url);
  return parseResponse(res);
}