'use strict';

const el = id => document.getElementById(id);
const storageKey = 'ch-pillar-3a.language';
const stateKey = 'ch-pillar-3a.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  hasBvg: true,
  netIncome: 110000,
  marginalRatePct: 26,
  retroBuyinChf: 0,
  totalPot: 300000,
  canton: 'ZH',
  accounts: 4
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatChf(amount) {
  const rounded = Math.round(amount);
  const sep = currentLang() === 'de' ? '\'' : ',';
  return 'CHF ' + String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
}

function formatCompactChf(amount) {
  const k = Math.round(amount / 1000);
  return k + 'k';
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  const moreApps = el('moreApps');
  if (moreApps && t.moreAppsAria) moreApps.setAttribute('aria-label', t.moreAppsAria);
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'ch-pillar-3a', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderChart(result) {
  const svg = el('staggerSvg');
  if (!svg) return;
  const W = 640;
  const H = 220;
  const pad = { top: 26, right: 20, bottom: 32, left: 56 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const { scenarios, lumpSumTax, config } = result;
  const maxY = Math.max(1000, lumpSumTax * 1.15);
  const yOf = val => pad.top + (1 - Math.min(maxY, Math.max(0, val)) / maxY) * plotH;
  const nodes = [];

  // Horizontal gridlines (4 steps)
  for (let i = 0; i <= 4; i++) {
    const val = (maxY * i) / 4;
    const y = yOf(val);
    nodes.push(svgEl('line', {
      x1: pad.left, y1: y, x2: W - pad.right, y2: y,
      stroke: '#e2e0d5', 'stroke-width': 1
    }));
    nodes.push(svgEl('text', {
      x: pad.left - 8, y: y + 4,
      'text-anchor': 'end', fill: '#5b665e', 'font-size': 11
    }, i === 0 ? '0' : formatCompactChf(val)));
  }

  const slotW = plotW / scenarios.length;
  const barW = Math.min(54, slotW * 0.5);
  const baseY = H - pad.bottom;
  const code = currentLang();
  const t = messages[code];

  for (let i = 0; i < scenarios.length; i++) {
    const s = scenarios[i];
    const cx = pad.left + slotW * (i + 0.5);
    const x = cx - barW / 2;
    const isSelected = s.accounts === config.accounts;

    const taxY = yOf(s.totalTax);
    const taxH = Math.max(2, baseY - taxY);
    const lumpY = yOf(lumpSumTax);

    // Saved portion stacked above staggered tax up to lump-sum baseline
    if (s.savedVsLump > 0) {
      const savedH = Math.max(0, taxY - lumpY);
      if (savedH > 0.5) {
        nodes.push(svgEl('rect', {
          x, y: lumpY, width: barW, height: savedH, rx: 4,
          fill: '#d9a441', 'fill-opacity': isSelected ? 0.92 : 0.35
        }));
      }
    }

    // Staggered tax bar
    nodes.push(svgEl('rect', {
      x, y: taxY, width: barW, height: taxH, rx: 4,
      fill: isSelected ? '#2f5746' : '#859c90',
      stroke: isSelected ? '#252f28' : 'none',
      'stroke-width': isSelected ? 1.5 : 0
    }));

    // Value label above bar (total tax)
    nodes.push(svgEl('text', {
      x: cx, y: Math.max(14, (s.savedVsLump > 0 ? lumpY : taxY) - 6),
      'text-anchor': 'middle',
      fill: isSelected ? '#252f28' : '#5b665e',
      'font-size': isSelected ? 11.5 : 10.5,
      'font-weight': isSelected ? 700 : 500
    }, formatCompactChf(s.totalTax)));

    // X-axis label
    const acctLabel = s.accounts === 1
      ? t.acctSingle
      : t.acctUnit.replace('{n}', String(s.accounts));
    nodes.push(svgEl('text', {
      x: cx, y: H - 10,
      'text-anchor': 'middle',
      fill: isSelected ? '#2f5746' : '#5b665e',
      'font-size': 11.5,
      'font-weight': isSelected ? 700 : 500
    }, acctLabel));
  }

  svg.replaceChildren(...nodes);
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const result = evaluatePillar3a(state);
  state = result.config;

  // Hero Card
  const pill = el('statusPill');
  const fullRegCap = state.hasBvg ? PILLAR_3A_WITH_BVG : PILLAR_3A_NO_BVG_MAX;
  if (result.ordinaryCap < fullRegCap && result.ordinaryCap < PILLAR_3A_WITH_BVG) {
    pill.dataset.status = 'low';
    pill.textContent = t.statusLowIncome;
  } else if (result.appliedRetro > 0) {
    pill.dataset.status = 'retro';
    pill.textContent = t.statusWithRetro;
  } else {
    pill.dataset.status = 'regular';
    pill.textContent = t.statusRegular;
  }

  el('annualSavedValue').textContent = formatChf(result.annualTaxSaved);
  el('deductionLine').textContent = t.deductionBreakdown
    .replace('{total}', formatChf(result.totalDeductible))
    .replace('{reg}', formatChf(result.ordinaryCap))
    .replace('{retro}', formatChf(result.appliedRetro));

  el('staggerSavedHero').textContent = formatChf(result.selectedScenario.savedVsLump);
  el('staggerSub').textContent = t.staggerHeroSub
    .replace('{n}', String(state.accounts))
    .replace('{canton}', state.canton);

  // Active button states
  for (const btn of document.querySelectorAll('[data-bvg]')) {
    btn.setAttribute('aria-pressed', String((btn.dataset.bvg === 'true') === state.hasBvg));
  }
  for (const btn of document.querySelectorAll('[data-retro]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.retro) === state.retroBuyinChf));
  }
  for (const btn of document.querySelectorAll('[data-canton]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.canton === state.canton));
  }
  for (const btn of document.querySelectorAll('[data-accts]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.accts) === state.accounts));
  }

  // Sync numeric inputs without clobbering active typing
  const incInput = el('netIncome');
  if (document.activeElement !== incInput) incInput.value = String(state.netIncome);
  const noBvgCap = computeOrdinaryCap(false, state.netIncome);
  el('incomeHint').textContent = t.incomeHint.replace('{cap}', formatChf(noBvgCap));

  const rateInput = el('marginalRate');
  if (document.activeElement !== rateInput) rateInput.value = String(state.marginalRatePct);

  el('retroVal').textContent = formatChf(result.appliedRetro);
  el('potVal').textContent = formatChf(state.totalPot);
  el('totalPot').value = String(Math.min(800000, Math.max(40000, state.totalPot)));

  // Breakdown grid
  const lumpRate = state.totalPot > 0 ? (result.lumpSumTax / state.totalPot) * 100 : 0;
  el('bdLumpTax').textContent = formatChf(result.lumpSumTax);
  el('bdLumpRate').textContent = t.rateFmt.replace('{pct}', lumpRate.toFixed(1));

  el('bdStaggerLabel').textContent = state.accounts === 1
    ? t.bdLumpSum
    : t.bdStaggerTax.replace('{n}', String(state.accounts));
  el('bdStaggerTax').textContent = formatChf(result.selectedScenario.totalTax);
  el('bdStaggerRate').textContent = t.rateFmt.replace('{pct}', result.selectedScenario.effectiveRatePct.toFixed(1));

  el('bdSavedTax').textContent = formatChf(result.selectedScenario.savedVsLump);
  el('bdPerAcct').textContent = formatChf(result.selectedScenario.perAccount);

  renderChart(result);
}

// Event handlers
for (const btn of document.querySelectorAll('[data-bvg]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, hasBvg: btn.dataset.bvg === 'true' });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-retro]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, retroBuyinChf: Number(btn.dataset.retro) });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-canton]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, canton: btn.dataset.canton });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-accts]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, accounts: Number(btn.dataset.accts) });
    saveState();
    render();
  };
}

function updateIncome(next) {
  state = normalizeConfig({ ...state, netIncome: next });
  saveState();
  render();
}

el('incomeDown').onclick = () => updateIncome(state.netIncome - 5000);
el('incomeUp').onclick = () => updateIncome(state.netIncome + 5000);
el('netIncome').oninput = () => {
  const v = Number(el('netIncome').value);
  if (Number.isFinite(v) && v >= 0) updateIncome(v);
};
el('netIncome').onblur = () => { el('netIncome').value = String(state.netIncome); };

function updateRate(next) {
  state = normalizeConfig({ ...state, marginalRatePct: next });
  saveState();
  render();
}

el('rateDown').onclick = () => updateRate(state.marginalRatePct - 1);
el('rateUp').onclick = () => updateRate(state.marginalRatePct + 1);
el('marginalRate').oninput = () => {
  const v = Number(el('marginalRate').value);
  if (Number.isFinite(v) && v >= 5) updateRate(v);
};
el('marginalRate').onblur = () => { el('marginalRate').value = String(state.marginalRatePct); };

el('totalPot').oninput = () => {
  state = normalizeConfig({ ...state, totalPot: Number(el('totalPot').value) });
  saveState();
  render();
};

function buildSummaryText() {
  const code = currentLang();
  const t = messages[code];
  const res = evaluatePillar3a(state);
  return t.summaryTemplate
    .replace('{bvg}', state.hasBvg ? t.bvgWith : t.bvgWithout)
    .replace('{income}', formatChf(state.netIncome))
    .replace('{rate}', String(state.marginalRatePct))
    .replace('{deduct}', formatChf(res.totalDeductible))
    .replace('{reg}', formatChf(res.ordinaryCap))
    .replace('{retro}', formatChf(res.appliedRetro))
    .replace('{saved}', formatChf(res.annualTaxSaved))
    .replace('{canton}', state.canton)
    .replace('{pot}', formatChf(state.totalPot))
    .replace('{n}', String(state.accounts))
    .replace('{staggerTax}', formatChf(res.selectedScenario.totalTax))
    .replace('{lumpTax}', formatChf(res.lumpSumTax))
    .replace('{staggerSaved}', formatChf(res.selectedScenario.savedVsLump));
}

el('share').onclick = async () => {
  const code = currentLang();
  const t = messages[code];
  const res = evaluatePillar3a(state);
  const text = t.shareText
    .replace('{saved}', String(res.annualTaxSaved))
    .replace('{deduct}', String(res.totalDeductible))
    .replace('{staggerSaved}', String(res.selectedScenario.savedVsLump))
    .replace('{n}', String(state.accounts))
    .replace('{canton}', state.canton);
  const shareUrl = location.protocol === 'file:' ? 'https://peterkuo.github.io/ch-pillar-3a/' : location.href.split('#')[0];
  try {
    if (navigator.share) {
      await navigator.share({ title: t.appTitle, text, url: shareUrl });
      return;
    }
  } catch (err) {
    if (err && err.name === 'AbortError') return;
  }
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text + '\n' + shareUrl);
      showToast(t.shareCopied);
    } else {
      showToast(t.shareFailed);
    }
  } catch {
    showToast(t.shareFailed);
  }
};

el('copySummary').onclick = async () => {
  const t = messages[currentLang()];
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(buildSummaryText());
      showToast(t.copied);
    } else {
      showToast(t.copyFallback);
    }
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

// Global keyboard shortcut '?' to open Help when not typing in an input
document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

// Global error boundary fallback
window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
