const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080';

async function call(path, options) {
  let res;
  try {
    res = await fetch(BASE + path, { headers: { 'Content-Type': 'application/json' }, ...options });
  } catch {
    throw new Error(`Cannot reach the VIGIL server at ${BASE}. Check that the backend is running.`);
  }
  let data = null;
  try { data = await res.json(); } catch { /* no body */ }
  if (!res.ok) throw new Error((data && data.error) || `The server returned an error (${res.status}).`);
  return data;
}

export const getScenarios = () => call('/api/scenarios');
export const postAnswer = (body) => call('/api/answer', { method: 'POST', body: JSON.stringify(body) });
export const postResults = (body) => call('/api/results', { method: 'POST', body: JSON.stringify(body) });
