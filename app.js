/* CropCare Bihar - front-end logic. Vanilla JS, no libraries. */
(function () {
  'use strict';
  var photoInput = document.getElementById('photoInput');
  var preview = document.getElementById('preview');
  var photoBtnText = document.getElementById('photoBtnText');
  var analyzeBtn = document.getElementById('analyzeBtn');
  var progress = document.getElementById('progress');
  var progressText = document.getElementById('progressText');
  var resultCard = document.getElementById('resultCard');
  var resultBody = document.getElementById('resultBody');
  var offlineCard = document.getElementById('offlineCard');
  var offlineAdvice = document.getElementById('offlineAdvice');
  var offlineText = document.getElementById('offlineText');
  var historyCard = document.getElementById('historyCard');
  var historyList = document.getElementById('historyList');
  var netStatus = document.getElementById('netStatus');
  var adviceLib = [
  {"name":"Rice blast (paddy)","crops":["paddy","rice","dhan"],"keywords":["diamond","spots","blast","brown eye","neck rot"],"signs":"Diamond-shaped spots with grey centre and brown edge on leaves; neck of the grain panicle turns brown and breaks.","action":"Remove badly infected tillers. Avoid excess urea. Spray Tricyclazole 75 WP @ 0.6 g per litre as per label, or consult KVK. Keep field drained for 2-3 days."},
  {"name":"Brown planthopper (paddy)","crops":["paddy","rice","dhan"],"keywords":["hopper","hoppers","burn","patch","insects at base"],"signs":"Circular dry brown patches in the field; small brown insects hopping at the base of plants.","action":"Drain the field. Do not spray random insecticides - they kill friendly insects. Use recommended spray only if more than 10 hoppers per tiller; ask KVK for current advice."},
  {"name":"Yellow rust (wheat)","crops":["wheat","gehun"],"keywords":["yellow stripes","rust","powder","stripe"],"signs":"Yellow-orange powder in stripes along the leaf, rubbing off on fingers.","action":"Spray Propiconazole 25 EC @ 1 ml per litre as per label at first sign. Remove very infected plants. Sow resistant varieties next season."},
  {"name":"Late blight (potato)","crops":["potato","aloo"],"keywords":["black patches","blight","water-soaked","white fungus under leaf"],"signs":"Water-soaked dark patches on leaf edges, white mould under the leaf in humid weather; tubers rot.","action":"Spray Mancozeb 75 WP @ 2.5 g per litre as per label before it spreads. Destroy infected plants, do not compost. Earthing up protects tubers."},
  {"name":"Mustard aphid","crops":["mustard","sarson"],"keywords":["aphid","small green insects","curl","sticky"],"signs":"Clusters of small green insects on new shoots and flowers; leaves curl, plant looks sticky.","action":"Spray neem oil 5 ml per litre for light attack. For heavy attack use recommended insecticide per label. Yellow sticky traps help monitor."},
  {"name":"Pod borer (gram/chana)","crops":["gram","chana","chickpea"],"keywords":["holes in pods","caterpillar","borer"],"signs":"Green caterpillars eating leaves and boring holes into pods.","action":"Pick and destroy caterpillars. Spray neem seed kernel extract. For heavy attack use recommended spray per label, in the evening."},
  {"name":"Nitrogen deficiency","crops":["paddy","rice","wheat","maize","potato","mustard"],"keywords":["yellow","pale","old leaves","slow growth","nitrogen"],"signs":"Older leaves turn pale yellow from the tip; plant growth is slow and thin.","action":"Apply urea as top dressing as per crop stage and soil-test dose. Do not over-apply - it invites pests. Add compost next season."},
  {"name":"Leaf curl / virus","crops":["vegetables","tomato","chilli","other"],"keywords":["curl","mosaic","whitefly","distorted"],"signs":"Leaves curl, pucker or show light-dark green mosaic; whiteflies often present.","action":"Remove and bury infected plants - virus has no cure. Control whiteflies with yellow sticky traps and neem oil. Use resistant varieties."},
  {"name":"Maize stem borer","crops":["maize","makka"],"keywords":["dead heart","holes in leaves","borer","sawdust"],"signs":"Rows of small holes in young leaves, sawdust-like powder, central leaf dries (dead heart).","action":"Remove and destroy dead hearts. Release Trichogramma cards if available, or apply recommended granules in the leaf whorl per label."},
  {"name":"General fungal leaf spot","crops":["other","vegetables","paddy","wheat"],"keywords":["spots","brown spots","fungus"],"signs":"Round or irregular brown spots spreading on leaves in humid weather.","action":"Remove spotted leaves. Improve air flow, avoid overhead watering. Spray a broad fungicide like Mancozeb per label if spreading."}
];

  var currentPhoto = null; // {b64, thumb}
  var lastResult = null;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- network status ---------- */
  function paintNet() {
    if (navigator.onLine) { netStatus.hidden = true; }
    else { netStatus.hidden = false; netStatus.textContent = 'Offline - saved advice still works'; }
  }
  window.addEventListener('online', function () { paintNet(); flushQueue(); });
  window.addEventListener('offline', paintNet);
  paintNet();

  /* ---------- photo ---------- */
  photoInput.addEventListener('change', function () {
    var f = photoInput.files && photoInput.files[0];
    if (!f) return;
    compress(f, function (b64, thumb) {
      currentPhoto = { b64: b64, thumb: thumb };
      preview.src = thumb;
      preview.hidden = false;
      photoBtnText.textContent = 'Change photo';
      analyzeBtn.disabled = false;
    });
  });

  function compress(file, cb) {
    var img = new Image();
    var url = URL.createObjectURL(file);
    img.onload = function () {
      var max = 1024;
      var w = img.width, h = img.height;
      var scale = Math.min(1, max / Math.max(w, h));
      w = Math.round(w * scale); h = Math.round(h * scale);
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      c.getContext('2d').drawImage(img, 0, 0, w, h);
      var b64 = c.toDataURL('image/jpeg', 0.7).split(',')[1];
      var thumb = c.toDataURL('image/jpeg', 0.4);
      URL.revokeObjectURL(url);
      cb(b64, thumb);
    };
    img.onerror = function () { alert('Could not read that photo. Try another one.'); };
    img.src = url;
  }

  /* ---------- diagnose ---------- */
  analyzeBtn.addEventListener('click', function () {
    if (!currentPhoto) return;
    var crop = document.getElementById('cropSelect').value;
    var symptoms = document.getElementById('symptoms').value.trim();
    hide(resultCard); hide(offlineCard);
    show(progress);
    progressText.textContent = 'Sending photo to the AI plant doctor...';
    analyzeBtn.disabled = true;

    requestDiagnosis(currentPhoto.b64, crop, symptoms)
      .then(function (r) {
        hide(progress);
        analyzeBtn.disabled = false;
        lastResult = { when: Date.now(), crop: crop, symptoms: symptoms, thumb: currentPhoto.thumb, result: r };
        renderResult(r);
        addToHistory(lastResult);
      })
      .catch(function (err) {
        hide(progress);
        analyzeBtn.disabled = false;
        showOfflineFallback(crop, symptoms, err);
      });
  });

  function requestDiagnosis(b64, crop, symptoms) {
    var ctrl = new AbortController();
    var to = setTimeout(function () { ctrl.abort(); }, 30000);
    return fetch('/api/diagnose', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: b64, crop: crop, symptoms: symptoms }),
      signal: ctrl.signal
    }).then(function (r) {
      clearTimeout(to);
      if (!r.ok) throw new Error('server_' + r.status);
      return r.json();
    }).catch(function (e) { clearTimeout(to); throw e; });
  }

  /* ---------- render result ---------- */
  var ICONS = {
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>',
    leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22c7-3 9-9 9-20C10 2 4 8 4 14a8 8 0 0 0 8 8Z"/></svg>',
    drop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3 4 6v6c0 4.5 3.4 7.7 8 9 4.6-1.3 8-4.5 8-9V6Z"/></svg>'
  };

  function renderResult(r) {
    var sev = (r.severity || 'none').toLowerCase();
    var healthy = r.status === 'healthy';
    var notCrop = r.status === 'not_a_crop';
    var badge = healthy
      ? '<span class="badge healthy">Looks healthy</span>'
      : notCrop
        ? '<span class="badge medium">Not a crop photo</span>'
        : '<span class="badge ' + esc(sev) + '">' + esc(sev) + ' risk</span>';
    var conf = Math.round((r.confidence || 0) * 100);
    var html = badge;
    if (r.issue_name) html += '<div class="result-title">' + esc(r.issue_name) + '</div>';
    html += '<div class="result-type">' + esc(r.issue_type || '') + (conf ? ' · ' + conf + '% sure' : '') + '</div>';
    if (r.summary) html += '<p>' + esc(r.summary) + '</p>';
    if (Array.isArray(r.actions_now) && r.actions_now.length) {
      html += '<div class="block"><h3>' + ICONS.list + ' What to do now</h3><ul>' +
        r.actions_now.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul></div>';
    }
    if (r.organic_treatment) html += '<div class="block"><h3>' + ICONS.leaf + ' Low-cost organic option</h3><p>' + esc(r.organic_treatment) + '</p></div>';
    if (r.chemical_treatment) html += '<div class="block"><h3>' + ICONS.drop + ' Chemical option</h3><p>' + esc(r.chemical_treatment) + '</p></div>';
    if (r.prevention) html += '<div class="block"><h3>' + ICONS.shield + ' Prevention</h3><p>' + esc(r.prevention) + '</p></div>';
    if (r.see_expert) html += '<div class="expert">This looks serious. Please also show these photos to your nearest KVK or agriculture officer.</div>';
    resultBody.innerHTML = html;
    show(resultCard);
    resultCard.scrollIntoView({ behavior: 'smooth' });
  }

  /* ---------- offline fallback ---------- */
  function showOfflineFallback(crop, symptoms, err) {
    var offline = !navigator.onLine;
    document.getElementById('offlineTitle').textContent = offline ? 'No internet right now' : 'The AI doctor is unreachable';
    offlineText.textContent = offline
      ? 'Your photo is saved in the queue and will be checked when you are back online. Below is saved advice that may match.'
      : 'Please try again in a minute. Below is saved advice that may match.';
    queueDiagnosis({ when: Date.now(), b64: currentPhoto.b64, thumb: currentPhoto.thumb, crop: crop, symptoms: symptoms });
    var matches = matchAdvice(crop, symptoms);
    offlineAdvice.innerHTML = matches.length
      ? matches.map(function (m) {
          return '<div class="offline-item"><h4>' + esc(m.name) + '</h4><p><b>Signs:</b> ' + esc(m.signs) + '</p><p><b>Do now:</b> ' + esc(m.action) + '</p></div>';
        }).join('')
      : '<p class="hint">No close match in the saved library. Try again when online.</p>';
    show(offlineCard);
    offlineCard.scrollIntoView({ behavior: 'smooth' });
  }

  function matchAdvice(crop, symptoms) {
    var q = ((crop || '') + ' ' + (symptoms || '')).toLowerCase();
    var scored = adviceLib.map(function (a) {
      var s = 0;
      (a.keywords || []).forEach(function (k) { if (q.indexOf(k) !== -1) s += 2; });
      (a.crops || []).forEach(function (c) { if (q.indexOf(c) !== -1) s += 3; });
      return { a: a, s: s };
    }).filter(function (x) { return x.s > 0; }).sort(function (x, y) { return y.s - x.s; });
    var out = scored.slice(0, 3).map(function (x) { return x.a; });
    return out.length ? out : adviceLib.slice(0, 3);
  }

  /* ---------- queue for when back online ---------- */
  function queueDiagnosis(item) {
    try {
      var q = JSON.parse(localStorage.getItem('ccb_queue') || '[]');
      q.push(item);
      if (q.length > 5) q = q.slice(-5);
      localStorage.setItem('ccb_queue', JSON.stringify(q));
    } catch (e) { /* storage full - skip */ }
  }

  function flushQueue() {
    var q;
    try { q = JSON.parse(localStorage.getItem('ccb_queue') || '[]'); } catch (e) { return; }
    if (!q.length) return;
    var item = q.shift();
    localStorage.setItem('ccb_queue', JSON.stringify(q));
    requestDiagnosis(item.b64, item.crop, item.symptoms)
      .then(function (r) {
        lastResult = { when: item.when, crop: item.crop, symptoms: item.symptoms, thumb: item.thumb, result: r };
        hide(offlineCard);
        renderResult(r);
        addToHistory(lastResult);
        flushQueue();
      })
      .catch(function () { queueDiagnosis(item); });
  }

  /* ---------- history ---------- */
  function addToHistory(entry) {
    try {
      var h = JSON.parse(localStorage.getItem('ccb_history') || '[]');
      h.unshift(entry);
      if (h.length > 20) h = h.slice(0, 20);
      localStorage.setItem('ccb_history', JSON.stringify(h));
      paintHistory();
    } catch (e) { /* ignore */ }
  }

  function paintHistory() {
    var h;
    try { h = JSON.parse(localStorage.getItem('ccb_history') || '[]'); } catch (e) { h = []; }
    if (!h.length) { historyCard.hidden = true; return; }
    historyList.innerHTML = h.map(function (e, i) {
      var d = new Date(e.when);
      var name = (e.result && (e.result.issue_name || (e.result.status === 'healthy' ? 'Healthy' : 'Checkup'))) || 'Checkup';
      return '<li data-i="' + i + '"><span>' + esc(name) + (e.crop ? ' · ' + esc(e.crop) : '') + '</span><span class="d">' +
        d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) + '</span></li>';
    }).join('');
    historyCard.hidden = false;
    Array.prototype.forEach.call(historyList.children, function (li) {
      li.addEventListener('click', function () {
        var e = h[Number(li.getAttribute('data-i'))];
        if (e && e.result) { hide(offlineCard); renderResult(e.result); }
      });
    });
  }

  /* ---------- misc ---------- */
  function show(el) { el.hidden = false; }
  function hide(el) { el.hidden = true; }

  document.getElementById('newBtn').addEventListener('click', function () {
    hide(resultCard); hide(offlineCard);
    currentPhoto = null; preview.hidden = true; photoInput.value = '';
    photoBtnText.textContent = 'Open camera';
    analyzeBtn.disabled = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  document.getElementById('saveBtn').addEventListener('click', function () {
    this.textContent = 'Saved on this phone';
    setTimeout(function () { document.getElementById('saveBtn').textContent = 'Save to my phone'; }, 1500);
  });

  /* ---------- advice library + service worker ---------- */
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(function () {});
  }
  paintHistory();
})();
