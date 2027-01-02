'use strict';

(() => {
  const calc = globalThis.chPillar3aCalc;
  const shell = globalThis.calcKitShell;
  const desc = globalThis.CalculatorDescriptor;
  if (!calc || !shell || !desc) return;

  const { STORAGE_KEYS, PRESETS } = calc;
  const FIELD_IDS = (desc.inputs || []).map(f => f.id);
  const DEFAULT_STATE = Object.freeze(
    Object.fromEntries((desc.inputs || []).map(f => [f.id, String(f.default)]))
  );
  const SUPPORTED_LANGS = ['de-CH', 'fr-CH', 'en', 'zh-TW'];

  function createDefaultState() {
    return { ...DEFAULT_STATE };
  }

  const stateSchema = {
    isValidV2: raw => {
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
      for (const k of FIELD_IDS) {
        if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
        if (typeof raw[k] !== 'string') return false;
      }
      return calc.compute(raw).ok === true;
    },
    runtimeToV2: rt => Object.fromEntries(FIELD_IDS.map(k => [k, String(rt[k] ?? '')])),
    v2ToRuntime: v2 => Object.fromEntries(FIELD_IDS.map(k => [k, String(v2[k] ?? '')]))
  };

  const storage = shell.createStorageAdapter(STORAGE_KEYS, stateSchema);
  let currentLang = 'de-CH';
  let runtime = createDefaultState();
  let drafts = {};
  let undoSnapshot = null;
  let undoTimer = null;
  let lastResult = null;

  function getDict() {
    const m = typeof messages !== 'undefined' ? messages : {};
    return m[currentLang] || m['de-CH'] || {};
  }

  function formatChf(rappen, compactWhole = false) {
    const n = Number(rappen);
    if (!Number.isFinite(n)) return '—';
    const neg = n < 0;
    const abs = Math.round(Math.abs(n));
    const whole = Math.floor(abs / 100);
    const rem = abs % 100;
    const sep = (currentLang === 'de-CH' || currentLang === 'fr-CH') ? "'" : ',';
    const grouped = String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
    if (compactWhole && rem === 0) {
      return (neg ? '-CHF ' : 'CHF ') + grouped;
    }
    return (neg ? '-CHF ' : 'CHF ') + grouped + '.' + String(rem).padStart(2, '0');
  }

  function formatBps(bps) {
    const n = Number(bps);
    if (!Number.isFinite(n)) return '—';
    return (n / 100).toFixed(2) + '%';
  }

  function normalizeLang(raw) {
    if (!raw || typeof raw !== 'string') return 'de-CH';
    if (SUPPORTED_LANGS.includes(raw)) return raw;
    const lower = raw.toLowerCase();
    if (lower.startsWith('de')) return 'de-CH';
    if (lower.startsWith('fr')) return 'fr-CH';
    if (lower.startsWith('zh')) return 'zh-TW';
    if (lower.startsWith('en')) return 'en';
    return 'de-CH';
  }

  function setLang(lang, persist = true) {
    currentLang = normalizeLang(lang);
    document.documentElement.lang = currentLang;
    document.documentElement.dir = 'ltr';
    const sel = document.getElementById('langSelect');
    if (sel) sel.value = currentLang;
    if (persist) storage.safeSet(STORAGE_KEYS.lang, currentLang);
    const d = getDict();
    if (d.title) document.title = d.title;
    document.querySelectorAll('[data-text]').forEach(el => {
      const k = el.dataset.text;
      if (k && d[k]) el.textContent = d[k];
    });
    document.querySelectorAll('[data-title]').forEach(el => {
      const k = el.dataset.title;
      if (k && d[k]) el.title = d[k];
    });
    render();
  }

  function armUndo(prevRuntime, prevDrafts) {
    undoSnapshot = { runtime: { ...prevRuntime }, drafts: { ...prevDrafts } };
    clearTimeout(undoTimer);
    undoTimer = setTimeout(() => { undoSnapshot = null; renderAlerts(); }, 8000);
  }

  function syncInputsToDom() {
    const st = storage.getState();
    FIELD_IDS.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      const val = Object.prototype.hasOwnProperty.call(drafts, id) ? drafts[id] : runtime[id];
      if (el.value !== String(val)) el.value = String(val);
      el.setAttribute('aria-invalid', Object.prototype.hasOwnProperty.call(drafts, id) ? 'true' : 'false');
    });

    const toggle = document.getElementById('saveToggle');
    if (toggle) toggle.checked = st.storageOptIn;
    const hasSavedControls = st.storageOptIn || st.storageCorruptError || st.conflictPending || st.clearFailedError;
    const clearBtn = document.getElementById('clearSavedBtn');
    const confirmBtn = document.getElementById('confirmClearBtn');
    const cancelBtn = document.getElementById('cancelClearBtn');
    if (clearBtn) clearBtn.hidden = !hasSavedControls || st.pendingClearConfirm;
    if (confirmBtn) confirmBtn.hidden = !hasSavedControls || !st.pendingClearConfirm;
    if (cancelBtn) cancelBtn.hidden = !hasSavedControls || !st.pendingClearConfirm;
  }

  function renderAlerts() {
    const host = document.getElementById('alertHost');
    if (!host) return;
    host.textContent = '';
    const d = getDict();
    const st = storage.getState();

    if (undoSnapshot) {
      const box = document.createElement('div');
      box.className = 'alert alert-warn';
      const p = document.createElement('span');
      p.textContent = d.undoNotice;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-sm';
      btn.textContent = d.undoBtn;
      btn.addEventListener('click', () => {
        if (!undoSnapshot) return;
        runtime = { ...undoSnapshot.runtime };
        drafts = { ...undoSnapshot.drafts };
        undoSnapshot = null;
        clearTimeout(undoTimer);
        if (Object.keys(drafts).length === 0 && storage.getState().storageOptIn) {
          storage.writeStateV2(runtime, false);
        }
        render();
      });
      box.append(p, btn);
      host.appendChild(box);
    }

    if (Object.keys(drafts).length > 0) {
      const box = document.createElement('div');
      box.className = 'alert alert-danger';
      box.textContent = d.invalidNotice;
      host.appendChild(box);
    }

    if (st.conflictPending) {
      const box = document.createElement('div');
      box.className = 'alert alert-warn';
      const p = document.createElement('span');
      p.textContent = d.conflictNotice;
      const reloadBtn = document.createElement('button');
      reloadBtn.type = 'button';
      reloadBtn.className = 'btn-sm';
      reloadBtn.textContent = d.conflictReload;
      reloadBtn.addEventListener('click', () => {
        const res = storage.resolveConflictReload();
        if (res.ok && res.runtime) {
          runtime = res.runtime;
          drafts = {};
        }
        render();
      });
      const owBtn = document.createElement('button');
      owBtn.type = 'button';
      owBtn.className = 'btn-sm';
      owBtn.textContent = d.conflictOverwrite;
      owBtn.addEventListener('click', () => {
        storage.resolveConflictOverwrite(runtime);
        render();
      });
      box.append(p, reloadBtn, owBtn);
      host.appendChild(box);
    }

    if (st.storageCorruptError) {
      const box = document.createElement('div');
      box.className = 'alert alert-danger';
      const p = document.createElement('span');
      p.textContent = d.corruptNotice;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-sm';
      btn.textContent = d.clearCorruptOnly;
      btn.addEventListener('click', () => {
        storage.clearAllAppStorage();
        render();
      });
      box.append(p, btn);
      host.appendChild(box);
    }

    if (st.clearFailedError) {
      const box = document.createElement('div');
      box.className = 'alert alert-danger';
      box.textContent = d.clearFailedNotice;
      host.appendChild(box);
    }
  }

  function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  }

  function setActionsEnabled(enabled) {
    ['copyBtn', 'csvBtn', 'shareBtn', 'printBtn'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) btn.disabled = !enabled;
    });
  }

  function clearOutputs() {
    lastResult = null;
    setActionsEnabled(false);
    [
      'msMax3aVal', 'msTaxSaveVal', 'msStaggerVal',
      'kpiMax3aVal', 'kpiTaxSaveVal', 'kpiTotalDedVal', 'kpiStaggerSaveVal',
      'rowStatutoryCapVal', 'rowMax3aVal', 'rowOrdTaxSaveVal',
      'rowRetroAppliedVal', 'rowRetroTaxSaveVal', 'rowTotalTaxSaveVal',
      'rowNetCostVal', 'rowPerAcctVal', 'rowLumpTaxVal', 'rowStaggerTaxVal', 'rowStaggerSaveVal'
    ].forEach(id => setText(id, '—'));
    const sb = document.getElementById('statusBanner');
    if (sb) { sb.textContent = ''; sb.className = 'status-banner'; }
  }

  function render() {
    syncInputsToDom();
    renderAlerts();

    if (Object.keys(drafts).length > 0) {
      clearOutputs();
      return;
    }

    const res = calc.compute(runtime);
    if (!res || !res.ok) {
      clearOutputs();
      return;
    }

    lastResult = res;
    setActionsEnabled(true);
    const d = getDict();

    // Mobile 360px summary strip (compact formatting to guarantee zero overflow)
    setText('msMax3aVal', formatChf(res.max3aChf, true));
    setText('msTaxSaveVal', formatChf(res.totalAnnualTaxSavingChf, true));
    setText('msStaggerVal', formatChf(res.staggerTaxSavedChf, true));

    // KPI grid
    setText('kpiMax3aVal', formatChf(res.max3aChf));
    setText('kpiTaxSaveVal', formatChf(res.totalAnnualTaxSavingChf));
    setText('kpiTotalDedVal', formatChf(res.totalDeductibleChf));
    setText('kpiStaggerSaveVal', formatChf(res.staggerTaxSavedChf));

    // Breakdown table
    setText('rowStatutoryCapVal', formatChf(res.statutoryCapChf));
    setText('rowMax3aVal', formatChf(res.max3aChf));
    setText('rowOrdTaxSaveVal', formatChf(res.estimatedTaxSavingChf));
    setText('rowRetroAppliedVal', formatChf(res.appliedRetroChf));
    setText('rowRetroTaxSaveVal', formatChf(res.retroTaxSavingChf));
    setText('rowTotalTaxSaveVal', formatChf(res.totalAnnualTaxSavingChf));
    setText('rowNetCostVal', formatChf(res.netOutOfPocketChf));
    setText('rowPerAcctVal', formatChf(res.perAccountChf));
    setText('rowLumpTaxVal', `${formatChf(res.lumpSumTaxChf)} (${formatBps(res.lumpSumEffRateBps)})`);
    setText('rowStaggerTaxVal', `${formatChf(res.staggeredTotalTaxChf)} (${formatBps(res.staggerEffRateBps)})`);
    setText('rowStaggerSaveVal', formatChf(res.staggerTaxSavedChf));

    // Status banner
    const sb = document.getElementById('statusBanner');
    if (sb) {
      if (res.max3aChf === 0) {
        sb.textContent = d.statusZeroIncome;
        sb.className = 'status-banner status-warn';
      } else if (res.appliedRetroChf > 0) {
        sb.textContent = d.statusWithRetro;
        sb.className = 'status-banner status-ok';
      } else if (res.isCapReached) {
        sb.textContent = d.statusCapReached;
        sb.className = 'status-banner status-ok';
      } else {
        sb.textContent = d.statusIncomeLimited;
        sb.className = 'status-banner status-info';
      }
    }
  }

  function onFieldInput(id, rawVal) {
    const candidate = { ...runtime, ...drafts, [id]: String(rawVal) };
    const testRes = calc.compute(candidate);
    if (testRes && testRes.ok) {
      runtime = candidate;
      drafts = {};
      if (storage.getState().storageOptIn) storage.writeStateV2(runtime, false);
    } else {
      drafts[id] = String(rawVal);
    }
    render();
  }

  function showToast(msg) {
    const el = document.getElementById('toastStatus');
    if (!el) return;
    el.textContent = msg;
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.textContent = ''; }, 3200);
  }

  function buildSummaryText() {
    if (!lastResult) return '';
    const d = getDict();
    const r = lastResult;
    const bvgLabel = runtime.hasPillar2Bvg === 'yes' ? d.bvgYes : d.bvgNo;
    return [
      `${d.appName} (2026 · ${runtime.canton})`,
      `${d.lblBvg}: ${bvgLabel}`,
      `${d.lblIncome}: CHF ${runtime.netEarnedIncomeChf} · ${d.lblMarginal}: ${runtime.marginalTaxRatePct}%`,
      `${d.rowMax3a}: ${formatChf(r.max3aChf)}`,
      `${d.rowRetroApplied}: ${formatChf(r.appliedRetroChf)}`,
      `${d.rowTotalTaxSave}: ${formatChf(r.totalAnnualTaxSavingChf)}`,
      `${d.rowStaggerSave} (${runtime.accounts}x, ${runtime.canton}): ${formatChf(r.staggerTaxSavedChf)}`
    ].join('\n');
  }

  function exportCsv() {
    if (!lastResult) return;
    const d = getDict();
    const r = lastResult;
    const rows = [
      ['Field', 'Value'],
      [d.lblBvg, runtime.hasPillar2Bvg === 'yes' ? d.bvgYes : d.bvgNo],
      [d.lblIncome, runtime.netEarnedIncomeChf],
      [d.lblMarginal, runtime.marginalTaxRatePct + '%'],
      [d.lblRetro, runtime.retroBuyinChf],
      [d.lblPot, runtime.totalPotChf],
      [d.lblCanton, runtime.canton],
      [d.lblAccounts, runtime.accounts],
      [d.rowStatutoryCap, formatChf(r.statutoryCapChf)],
      [d.rowMax3a, formatChf(r.max3aChf)],
      [d.rowOrdTaxSave, formatChf(r.estimatedTaxSavingChf)],
      [d.rowRetroApplied, formatChf(r.appliedRetroChf)],
      [d.rowRetroTaxSave, formatChf(r.retroTaxSavingChf)],
      [d.rowTotalTaxSave, formatChf(r.totalAnnualTaxSavingChf)],
      [d.rowNetCost, formatChf(r.netOutOfPocketChf)],
      [d.rowPerAcct, formatChf(r.perAccountChf)],
      [d.rowLumpTax, formatChf(r.lumpSumTaxChf)],
      [d.rowStaggerTax, formatChf(r.staggeredTotalTaxChf)],
      [d.rowStaggerSave, formatChf(r.staggerTaxSavedChf)]
    ];
    shell.exportCsvFile('ch-pillar-3a-2026.csv', rows);
    showToast(d.csvDone);
  }

  function boot() {
    const relEl = document.getElementById('activeVersion');
    if (relEl && typeof RELEASE === 'string') relEl.textContent = RELEASE;

    const savedLang = storage.safeGet(STORAGE_KEYS.lang);
    const initialLang = (savedLang.ok && savedLang.value) ? normalizeLang(savedLang.value) : 'de-CH';

    const booted = storage.bootFromStorage();
    if (booted.restored && booted.runtime) runtime = booted.runtime;

    FIELD_IDS.forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', e => onFieldInput(id, e.target.value));
        el.addEventListener('change', e => onFieldInput(id, e.target.value));
      }
    });

    document.querySelectorAll('[data-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.preset;
        if (!PRESETS[key]) return;
        armUndo(runtime, drafts);
        runtime = { ...createDefaultState(), ...PRESETS[key] };
        drafts = {};
        if (storage.getState().storageOptIn) storage.writeStateV2(runtime, false);
        render();
      });
    });

    document.getElementById('resetBtn')?.addEventListener('click', () => {
      armUndo(runtime, drafts);
      runtime = createDefaultState();
      drafts = {};
      if (storage.getState().storageOptIn) storage.writeStateV2(runtime, false);
      render();
    });

    document.getElementById('langSelect')?.addEventListener('change', e => setLang(e.target.value, true));

    document.getElementById('saveToggle')?.addEventListener('change', e => {
      if (e.target.checked) {
        if (storage.getState().storageCorruptError) { e.target.checked = false; render(); return; }
        storage.setPendingClearConfirm(false);
        storage.writeStateV2(runtime, true);
      } else {
        e.target.checked = true;
        storage.setPendingClearConfirm(true);
      }
      render();
    });

    document.getElementById('clearSavedBtn')?.addEventListener('click', () => {
      storage.setPendingClearConfirm(true);
      render();
    });
    document.getElementById('confirmClearBtn')?.addEventListener('click', () => {
      storage.clearAllAppStorage();
      render();
    });
    document.getElementById('cancelClearBtn')?.addEventListener('click', () => {
      storage.setPendingClearConfirm(false);
      render();
    });

    const mBox = document.getElementById('manualCopyBox');
    const mArea = document.getElementById('manualCopyArea');
    document.getElementById('closeManualCopyBtn')?.addEventListener('click', () => {
      if (mBox) mBox.hidden = true;
      if (mArea) mArea.value = '';
    });

    document.getElementById('copyBtn')?.addEventListener('click', async () => {
      const text = buildSummaryText();
      if (!text) return;
      const ok = await shell.copyTextWithFallback(text, mBox, mArea);
      showToast(ok ? getDict().copied : getDict().copyFailed);
    });

    document.getElementById('csvBtn')?.addEventListener('click', exportCsv);

    document.getElementById('shareBtn')?.addEventListener('click', async () => {
      const url = shell.getCleanShareUrl('ch-pillar-3a', location);
      const ok = await shell.copyTextWithFallback(url, mBox, mArea);
      showToast(ok ? getDict().shared : getDict().copyFailed);
    });

    document.getElementById('printBtn')?.addEventListener('click', () => window.print());

    const dialog = document.getElementById('aboutDialog');
    document.getElementById('aboutBtn')?.addEventListener('click', () => dialog?.showModal?.());
    document.getElementById('closeAboutBtn')?.addEventListener('click', () => dialog?.close?.());

    window.addEventListener('storage', e => {
      if (storage.handleCrossTabStorageEvent(e)) render();
    });

    globalThis.webAppCanReload = () => {
      const st = storage.getState();
      return !st.dirtyUnsaved && !st.conflictPending && Object.keys(drafts).length === 0;
    };
    setLang(initialLang, false);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
