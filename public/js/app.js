import { requestDiagnosis, compressPhoto, originalPhoto } from './api.js';
import { adviceFor } from './advice.js';
import { addHistory, getHistory, getQueue, setQueue } from './storage.js';
import { t, getLang, setLang, hasChoice, speechLang, applyStatic } from './i18n.js';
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
  el.result.focus({ preventScroll: true });
  $('againBtn')?.addEventListener('click', reset);
  $('listenBtn')?.addEventListener('click', () => {
    speechSynthesis.cancel();
    const speech = new SpeechSynthesisUtterance(speakText(r));
    speech.lang = speechLang();
    speechSynthesis.speak(speech);
  });
}

function reset() {
  state.photo = null;
  el.result.hidden = true;
  el.offline.hidden = true;
  el.preview.hidden = true;
  el.cameraIcon.style.display = '';
  el.photoLabel.textContent = t('openCamera');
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
    try {
      state.photo = await originalPhoto(file);
    } catch {
      el.photoLabel.textContent = t('photoFail');
      return;
    }
  }
  el.preview.src = state.photo.thumb;
  el.preview.hidden = false;
  el.cameraIcon.style.display = 'none';
  el.photoLabel.textContent = t('changePhoto');
  refreshButton();
});

el.checkBtn.addEventListener('click', async () => {
  const { photo, crop } = state;
  el.result.hidden = true;
  el.offline.hidden = true;
  el.busy.hidden = false;
  el.checkBtn.disabled = true;
  try {
    const result = await requestDiagnosis(photo.image, crop, getLang());
    addHistory({ when: Date.now(), crop, thumb: photo.thumb, result });
    paintHistory();
    showResult(result, photo.thumb);
  } catch {
    if (navigator.onLine) {
      el.offline.innerHTML = errorHtml();
      $('retryBtn').addEventListener('click', () => el.checkBtn.click());
    } else {
      setQueue([...getQueue(), { when: Date.now(), crop, ...photo }]);
      el.offline.innerHTML = offlineHtml(adviceFor(crop, getLang()));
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
    const result = await requestDiagnosis(item.image, item.crop, getLang());
    addHistory({ when: item.when, crop: item.crop, thumb: item.thumb, result });
    paintHistory();
    showResult(result, item.thumb);
    sendQueued();
  } catch {
    setQueue([item, ...getQueue()]);
  }
}

function refreshLanguage() {
  applyStatic();
  if (state.photo) el.photoLabel.textContent = t('changePhoto');
  paintHistory();
}

document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => { setLang(b.dataset.lang); refreshLanguage(); }));
document.querySelectorAll('[data-pick]').forEach((b) => b.addEventListener('click', () => {
  setLang(b.dataset.pick);
  $('langGate').hidden = true;
  refreshLanguage();
}));

window.addEventListener('online', () => { paintNetwork(); sendQueued(); });
window.addEventListener('offline', paintNetwork);
paintNetwork();
document.documentElement.lang = getLang();
refreshLanguage();
$('langGate').hidden = hasChoice();
if ('serviceWorker' in navigator) {
  const hadController = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController) location.reload(); });
  navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' });
}
