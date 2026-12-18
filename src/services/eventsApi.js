const endpoint = `${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'}/events`;

async function sendEvent(url, options) {
  const response = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  });
  const result = await response.json();
  if (!response.ok) {
    const error = new Error(result.message ?? 'No se pudo guardar el evento.');
    error.status = response.status;
    error.errors = result.errors ?? {};
    throw error;
  }
  return result.data;
}

export async function getEvents() {
  const response = await fetch(endpoint);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const json = await response.json();
  return json.data;
}

export function createEvent(event) {
  return sendEvent(endpoint, { method: 'POST', body: JSON.stringify(event) });
}

// PATCH cambia los campos enviados de un evento existente.
export function updateEvent(id, event) {
  return sendEvent(`${endpoint}/${id}`, { method: 'PATCH', body: JSON.stringify(event) });
}