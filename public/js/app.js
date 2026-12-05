// Screen logic: wires the page elements to the photo, diagnosis and history steps.
import { requestDiagnosis, compressPhoto, originalPhoto } from './api.js';
import { adviceFor } from './advice.js';
import { addHistory, getHistory, getQueue, setQueue } from './storage.js';
import { t, getLang, setLang, hasChoice, speechLang, applyStatic } from './i18n.js';
import { resultHtml, errorHtml, offlineHtml, historyHtml, speakText } from './render.js';

const $ = (id) => document.getElementById(id);
const el = {
  crops: $('crops'), photoOpts: $('photoOpts'), previewBox: $('previewBox'), preview: $('preview'),
  changePhotoBtn: $('changePhotoBtn'), photoMsg: $('photoMsg'),
  photoInputCamera: $('photoInputCamera'), photoInputGallery: $('photoInputGallery'),
  checkBtn: $('checkBtn'), busy: $('busy'), result: $('result'),
  offline: $('offline'), historyCard: $('historyCard'), history: $('history'), net: $('netStatus')
};
const state = { crop: '', photo: null };

function refreshButton() {
  el.checkBtn.disabled = !(state.photo && state.crop);
}

function showResult(r, thumb, crop = '') {
  el.offline.hidden = true;
  el.result.innerHTML = resultHtml(r, thumb, crop);
  el.result.hidden = false;
  el.result.scrollIntoView({ behavior: 'smooth' });
  el.result.focus({ preventScroll: true });
  $('againBtn')?.addEventListener('click', reset);
  $('listenBtn')?.addEventListener('click', () => {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const speech = new SpeechSynthesisUtterance(speakText(r));
    speech.lang = speechLang();
    speechSynthesis.speak(speech);
  });
}

function resetPhoto() {
  state.photo = null;
  el.previewBox.hidden = true;
  el.photoOpts.hidden = false;
  el.photoMsg.hidden = true;
  el.photoInputCamera.value = '';
  el.photoInputGallery.value = '';
}

function reset() {
  resetPhoto();
  el.result.hidden = true;
  el.offline.hidden = true;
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

async function onPick(input) {
  const file = input.files[0];
  if (!file) return;
  el.photoMsg.hidden = true;
  try {
    state.photo = await compressPhoto(file);
  } catch {
    try {
      state.photo = await originalPhoto(file);
    } catch {
      input.value = '';
      el.photoMsg.textContent = t('photoFail');
      el.photoMsg.hidden = false;
      return;
    }
  }
  el.preview.src = state.photo.thumb;
  el.photoOpts.hidden = true;
  el.previewBox.hidden = false;
  refreshButton();
}

el.photoInputCamera.addEventListener('change', () => onPick(el.photoInputCamera));
el.photoInputGallery.addEventListener('change', () => onPick(el.photoInputGallery));
el.changePhotoBtn.addEventListener('click', () => { resetPhoto(); refreshButton(); });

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
    showResult(result, photo.thumb, crop);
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
  if (entry) showResult(entry.result, entry.thumb, entry.crop);
});

// Sends photos that waited offline, one at a time. Stops at the first failure
// and puts that photo back. The queue holds at most 3, so this loop is bounded.
async function sendQueued() {
  for (let sent = 0; sent < 3; sent += 1) {
    const [item, ...rest] = getQueue();
    if (!item) return;
    setQueue(rest);
    try {
      const result = await requestDiagnosis(item.image, item.crop, getLang());
      addHistory({ when: item.when, crop: item.crop, thumb: item.thumb, result });
      paintHistory();
      showResult(result, item.thumb, item.crop);
    } catch {
      setQueue([item, ...getQueue()]);
      return;
    }
  }
}

function refreshLanguage() {
  applyStatic();
  if (!el.photoMsg.hidden) el.photoMsg.textContent = t('photoFail');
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
if (!hasChoice()) document.querySelector('[data-pick="en"]').focus();
if ('serviceWorker' in navigator) {
  const hadController = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController) location.reload(); });
  navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' });
}
