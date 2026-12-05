import { requestDiagnosis, compressPhoto } from './api.js';
import { adviceFor } from './advice.js';
import { addHistory, getHistory, getQueue, setQueue } from './storage.js';
import { resultHtml, errorHtml, offlineHtml, historyHtml, speakText } from './render.js';

const $ = (id) => document.getElementById(id);
const el = {
  crops: $('crops'), photoInput: $('photoInput'), preview: $('preview'), cameraIcon: $('cameraIcon'),
  photoLabel: $('photoLabel'), checkBtn: $('checkBtn'), busy: $('busy'), result: $('result'),
  offline: $('offline'), historyCard: $('historyCard'), history: $('history'), net: $('netStatus')
};
const state = { crop: '', photo: null };

function refreshButton() {
  el.checkBtn.disabled = !(state.photo && state.crop);
}

function showResult(r, thumb) {
  el.offline.hidden = true;
  el.result.innerHTML = resultHtml(r, thumb);
  el.result.hidden = false;
  el.result.scrollIntoView({ behavior: 'smooth' });
  $('againBtn')?.addEventListener('click', reset);
  $('listenBtn')?.addEventListener('click', () => {
    speechSynthesis.cancel();
    speechSynthesis.speak(new SpeechSynthesisUtterance(speakText(r)));
  });
}

function reset() {
  state.photo = null;
  el.result.hidden = true;
  el.offline.hidden = true;
  el.preview.hidden = true;
  el.cameraIcon.style.display = '';
  el.photoLabel.textContent = 'Open camera';
  el.photoInput.value = '';
  refreshButton();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function paintHistory() {
  const list = getHistory();
  el.historyCard.hidden = list.length === 0;
  el.history.innerHTML = historyHtml(list);
}

function paintNetwork() {
  el.net.hidden = navigator.onLine;
}

el.crops.addEventListener('click', (e) => {
  const btn = e.target.closest('.crop');
  if (!btn) return;
  state.crop = btn.dataset.crop;
  el.crops.querySelectorAll('.crop').forEach((b) => b.setAttribute('aria-checked', String(b === btn)));
  refreshButton();
});

el.photoInput.addEventListener('change', async () => {
  const file = el.photoInput.files[0];
  if (!file) return;
  try {
    state.photo = await compressPhoto(file);
  } catch {
    el.photoLabel.textContent = 'Photo failed. Try again.';
    return;
  }
  el.preview.src = state.photo.thumb;
  el.preview.hidden = false;
  el.cameraIcon.style.display = 'none';
  el.photoLabel.textContent = 'Change photo';
  refreshButton();
});

el.checkBtn.addEventListener('click', async () => {
  const { photo, crop } = state;
  el.result.hidden = true;
  el.offline.hidden = true;
  el.busy.hidden = false;
  el.checkBtn.disabled = true;
  try {
    const result = await requestDiagnosis(photo.image, crop);
    addHistory({ when: Date.now(), crop, thumb: photo.thumb, result });
    paintHistory();
    showResult(result, photo.thumb);
  } catch {
    if (navigator.onLine) {
      el.offline.innerHTML = errorHtml();
      $('retryBtn').addEventListener('click', () => el.checkBtn.click());
    } else {
      setQueue([...getQueue(), { when: Date.now(), crop, ...photo }]);
      el.offline.innerHTML = offlineHtml(adviceFor(crop));
    }
    el.offline.hidden = false;
    el.offline.scrollIntoView({ behavior: 'smooth' });
  } finally {
    el.busy.hidden = true;
    refreshButton();
  }
});

el.history.addEventListener('click', (e) => {
  const li = e.target.closest('li');
  const entry = li && getHistory()[Number(li.dataset.i)];
  if (entry) showResult(entry.result, entry.thumb);
});

async function sendQueued() {
  const [item, ...rest] = getQueue();
  if (!item) return;
  setQueue(rest);
  try {
    const result = await requestDiagnosis(item.image, item.crop);
    addHistory({ when: item.when, crop: item.crop, thumb: item.thumb, result });
    paintHistory();
    showResult(result, item.thumb);
    sendQueued();
  } catch {
    setQueue([item, ...getQueue()]);
  }
}

window.addEventListener('online', () => { paintNetwork(); sendQueued(); });
window.addEventListener('offline', paintNetwork);
paintNetwork();
paintHistory();
if ('serviceWorker' in navigator) {
  const hadController = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController) location.reload(); });
  navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' });
}
