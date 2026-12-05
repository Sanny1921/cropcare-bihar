// Saves past checkups and the offline queue on the phone.
const HISTORY_KEY = 'ccb_history';
const QUEUE_KEY = 'ccb_queue';

function read(key) {
  try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; }
}

function write(key, list, max) {
  try { localStorage.setItem(key, JSON.stringify(list.slice(0, max))); } catch { /* storage full */ }
}

export const getHistory = () => read(HISTORY_KEY);
export const addHistory = (entry) => write(HISTORY_KEY, [entry, ...read(HISTORY_KEY)], 10);
export const getQueue = () => read(QUEUE_KEY);
export const setQueue = (list) => write(QUEUE_KEY, list, 3);
