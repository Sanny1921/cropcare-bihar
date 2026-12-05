// Builds the result screens. All farmer text is escaped before it is shown.
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const icon = (id, cls = '') => `<svg class="ico ${cls}"><use href="#i-${id}"/></svg>`;

const LEVELS = {
  healthy: { cls: 'good', icon: 'check', word: 'Looks healthy' },
  low: { cls: 'low', icon: 'alert', word: 'Small problem' },
  medium: { cls: 'mid', icon: 'alert', word: 'Be careful' },
  high: { cls: 'bad', icon: 'alert', word: 'Big problem' }
};

function infoCard(kind, iconId, title, text) {
  return text ? `<div class="info ${kind}"><span class="plate">${icon(iconId)}</span><div><h3>${title}</h3><p>${esc(text)}</p></div></div>` : '';
}

export function resultHtml(r, thumb) {
  if (r.status === 'no_leaf') {
    return `<div class="level mid">${icon('alert')}<strong>No leaf seen</strong></div>
      <p class="lead">I cannot see a leaf in this photo. Please take a close photo of a leaf or plant.</p>
      <button class="ghost" id="againBtn">${icon('redo')}<span>Try again</span></button>`;
  }
  if (r.status === 'not_a_crop') {
    return `<div class="level mid">${icon('alert')}<strong>Not a crop photo</strong></div>
      <p class="lead">This does not look like a crop photo. Please take a clear photo of a leaf.</p>
      <button class="ghost" id="againBtn">${icon('redo')}<span>Try again</span></button>`;
  }
  const level = r.status === 'healthy' ? LEVELS.healthy : LEVELS[r.severity] || LEVELS.medium;
  const steps = (r.actions_now || []).map((a, i) => `<li><span class="num">${i + 1}</span><span>${esc(a)}</span></li>`).join('');
  return `
    <div class="level ${level.cls}">${icon(level.icon)}<strong>${level.word}</strong></div>
    <div class="diag">${thumb ? `<img src="${esc(thumb)}" alt="Your crop">` : ''}<div>${r.issue_name ? `<h2 class="title">${esc(r.issue_name)}</h2>` : ''}<p class="lead">${esc(r.summary)}</p></div></div>
    <button class="listen" id="listenBtn">${icon('speaker')}<span>Listen</span></button>
    ${steps ? `<h3 class="sub">Do this now</h3><ol class="steps">${steps}</ol>` : ''}
    ${infoCard('organic', 'leaf', 'Cheap and natural', r.organic_treatment)}
    ${infoCard('chem', 'drop', 'Medicine (be safe)', r.chemical_treatment)}
    ${infoCard('prevent', 'shield', 'Next season', r.prevention)}
    ${r.see_expert ? `<div class="expert">${icon('expert')}<p>Serious. Show this to your KVK officer.</p></div>` : ''}
    <button class="ghost" id="againBtn">${icon('redo')}<span>Check another plant</span></button>`;
}

export function errorHtml() {
  return `<div class="level mid">${icon('alert')}<strong>Something went wrong</strong></div>
    <p class="lead">Please try again.</p>
    <button class="ghost" id="retryBtn">${icon('redo')}<span>Try again</span></button>`;
}

export function offlineHtml(advice) {
  const items = advice.map((a) => `<div class="info organic"><span class="plate">${icon('leaf')}</span><div><h3>${esc(a.name)}</h3><p>${esc(a.signs)}</p><p><b>Do:</b> ${esc(a.action)}</p></div></div>`).join('');
  return `<h2 class="title">No internet</h2>
    <p class="lead">Your photo will be checked when internet returns. Saved advice for your crop:</p>${items}`;
}

export function historyHtml(list) {
  return list.map((e, i) => `<li data-i="${i}"><img src="${esc(e.thumb)}" alt=""><span>${esc(e.result.issue_name || (e.result.status === 'healthy' ? 'Healthy' : 'Check'))}</span><time>${esc(new Date(e.when).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }))}</time></li>`).join('');
}

export function speakText(r) {
  const steps = (r.actions_now || []).join('. ');
  return [r.issue_name, r.summary, steps && 'Do this now. ' + steps].filter(Boolean).join('. ');
}
