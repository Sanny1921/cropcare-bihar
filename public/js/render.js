// Builds the result screens. All farmer text is escaped before it is shown.
import { t } from './i18n.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const icon = (id, cls = '') => `<svg class="ico ${cls}"><use href="#i-${id}"/></svg>`;

const LEVELS = {
  healthy: { cls: 'good', icon: 'check', word: 'lv_healthy' },
  low: { cls: 'low', icon: 'alert', word: 'lv_low' },
  medium: { cls: 'mid', icon: 'alert', word: 'lv_mid' },
  high: { cls: 'bad', icon: 'alert', word: 'lv_high' }
};

function infoCard(kind, iconId, title, text) {
  return text ? `<div class="info ${kind}"><span class="plate">${icon(iconId)}</span><div><h3>${title}</h3><p>${esc(text)}</p></div></div>` : '';
}

function mismatchHtml(r, chosen) {
  const main = ['rice', 'wheat', 'maize', 'potato', 'mustard'];
  if (!main.includes(chosen) || !main.includes(r.detected_crop) || r.detected_crop === chosen) return '';
  const text = t('cropMismatch').replaceAll('{seen}', t('crop_' + r.detected_crop)).replace('{chosen}', t('crop_' + chosen));
  return `<div class="expert mismatch">${icon('alert')}<p>${esc(text)}</p></div>`;
}

export function resultHtml(r, thumb, chosen = '') {
  if (r.status === 'no_leaf') {
    return `<div class="level mid">${icon('alert')}<strong>${t('noLeafTitle')}</strong></div>
      <p class="lead">${t('noLeafText')}</p>
      <button class="ghost" id="againBtn">${icon('redo')}<span>${t('tryAgain')}</span></button>`;
  }
  if (r.status === 'not_a_crop') {
    return `<div class="level mid">${icon('alert')}<strong>${t('notCropTitle')}</strong></div>
      <p class="lead">${t('notCropText')}</p>
      <button class="ghost" id="againBtn">${icon('redo')}<span>${t('tryAgain')}</span></button>`;
  }
  const level = r.status === 'healthy' ? LEVELS.healthy : LEVELS[r.severity] || LEVELS.medium;
  const steps = (r.actions_now || []).map((a, i) => `<li><span class="num">${i + 1}</span><span>${esc(a)}</span></li>`).join('');
  return `
    ${mismatchHtml(r, chosen)}
    <div class="level ${level.cls}">${icon(level.icon)}<strong>${t(level.word)}</strong></div>
    <div class="diag">${thumb ? `<img src="${esc(thumb)}" alt="${t('altCrop')}">` : ''}<div>${r.issue_name ? `<h2 class="title">${esc(r.issue_name)}</h2>` : ''}<p class="lead">${esc(r.summary)}</p></div></div>
    <button class="listen" id="listenBtn">${icon('speaker')}<span>${t('listen')}</span></button>
    ${steps ? `<h3 class="sub">${t('doNow')}</h3><ol class="steps">${steps}</ol>` : ''}
    ${infoCard('organic', 'leaf', t('cheap'), r.organic_treatment)}
    ${infoCard('chem', 'drop', t('medicine'), r.chemical_treatment)}
    ${infoCard('prevent', 'shield', t('nextSeason'), r.prevention)}
    ${r.confidence < 0.6 ? `<div class="expert low-conf">${icon('alert')}<p>${t('lowConf')}</p></div>` : ''}
    ${r.see_expert ? `<div class="expert">${icon('expert')}<p>${t('expert')}</p></div>` : ''}
    <p class="disclaimer">${t('disclaimer')}</p>
    <button class="ghost" id="againBtn">${icon('redo')}<span>${t('another')}</span></button>`;
}

export function errorHtml() {
  return `<div class="level mid">${icon('alert')}<strong>${t('errTitle')}</strong></div>
    <p class="lead">${t('errText')}</p>
    <button class="ghost" id="retryBtn">${icon('redo')}<span>${t('tryAgain')}</span></button>`;
}

export function offlineHtml(advice) {
  const items = advice.map((a) => `<div class="info organic"><span class="plate">${icon('leaf')}</span><div><h3>${esc(a.name)}</h3><p>${esc(a.signs)}</p><p><b>${t('doLabel')}</b> ${esc(a.action)}</p></div></div>`).join('');
  return `<h2 class="title">${t('offTitle')}</h2>
    <p class="lead">${t('offText')}</p>${items}`;
}

export function historyHtml(list) {
  return list.map((e, i) => `<li data-i="${i}"><img src="${esc(e.thumb)}" alt=""><span>${esc(e.result.issue_name || (e.result.status === 'healthy' ? t('lv_healthy') : '-'))}</span><time>${esc(new Date(e.when).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }))}</time></li>`).join('');
}

export function speakText(r) {
  const steps = (r.actions_now || []).join('. ');
  return [r.issue_name, r.summary, steps && t('doNow') + '. ' + steps].filter(Boolean).join('. ');
}
