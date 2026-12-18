// Practice progress is kept in this browser only (localStorage). No login and no personal data.
const KEY = 'vigil.practice';
const RANK = { SAFE: 3, RECOVERED: 2, UNSAFE: 1, NOT_HANDLED: 0 };

// Difficulty by scenario id: more stages or more pressure means harder.
export const DIFFICULTY = { 1: 'Easy', 2: 'Easy', 3: 'Hard', 4: 'Hard', 5: 'Hard', 6: 'Medium', 7: 'Easy', 8: 'Medium', 9: 'Medium', 10: 'Easy' };
export const STATUS_LABEL = { SAFE: 'Solved', RECOVERED: 'Recovered', UNSAFE: 'Failed', NOT_HANDLED: 'Timed out' };

export function loadPractice() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
}

export function recordResult(scenarioResults) {
  const p = loadPractice();
  for (const s of scenarioResults) {
    const o = p[s.scenarioId] || { attempts: 0, best: null, last: null };
    o.attempts += 1;
    o.last = s.status;
    if (o.best === null || RANK[s.status] > RANK[o.best]) o.best = s.status;
    p[s.scenarioId] = o;
  }
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* storage blocked */ }
  return p;
}

export function resetPractice() {
  try { localStorage.removeItem(KEY); } catch { /* storage blocked */ }
}