// Game progress lives in sessionStorage so a refresh does not lose it. No personal data is stored.
const GAME = 'vigil.game';
const RESULTS = 'vigil.results';
const TIMER = 'vigil.timer';
export const START_WALLET = 50000;

const read = (k) => { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } };
const write = (k, v) => {
  try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked */ }
};

export const loadGame = () => read(GAME);
export const saveGame = (g) => write(GAME, g);
export const loadResults = () => read(RESULTS);
export const saveResults = (r) => write(RESULTS, r);
export const loadTimerOn = () => read(TIMER) !== false;
export const saveTimerOn = (v) => write(TIMER, v);

export function newGame() {
  return {
    idx: 0, wallet: START_WALLET, stage: 1, stageData: null, seen: [], steps: [], timedOut: false,
    answers: [], phase: 'decide', pending: null, finished: false,
  };
}

export const money = (n) => '₹' + Number(n).toLocaleString('en-IN');
