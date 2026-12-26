'use strict';

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  mode: 'j2w',
  jeonseDeposit: 30000,
  wolseDeposit: 5000,
  monthlyRent: 110,
  refJeonse: 30000,
  baseRate: 3.25,
  convRate: 5.25,
  loanRate: 3.8
});

function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function clampNum(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function statutoryCapOf(baseRate) {
  const cleanBase = clampNum(baseRate, 0, 20, DEFAULT_STATE.baseRate);
  return Math.min(10, Math.max(0, round2(cleanBase + 2)));
}

function calculateConversion(raw) {
  const mode = raw?.mode === 'w2j' ? 'w2j' : 'j2w';
  const jeonseDeposit = clampNum(raw?.jeonseDeposit, 0, 10000000, DEFAULT_STATE.jeonseDeposit);
  const wolseDeposit = clampNum(raw?.wolseDeposit, 0, 10000000, DEFAULT_STATE.wolseDeposit);
  const monthlyRent = clampNum(raw?.monthlyRent, 0, 100000, DEFAULT_STATE.monthlyRent);
  const refJeonse = clampNum(raw?.refJeonse, 0, 10000000, 0);
  const baseRate = clampNum(raw?.baseRate, 0, 20, DEFAULT_STATE.baseRate);
  const statutoryCap = statutoryCapOf(baseRate);
  const convRate = clampNum(raw?.convRate, 0, 30, statutoryCap);
  const loanRate = clampNum(raw?.loanRate, 0, 30, DEFAULT_STATE.loanRate);

  let diffDeposit = 0;
  let resultMonthlyRent = 0;
  let equivJeonse = wolseDeposit;
  let actualRate = convRate;
  let capMonthlyRent = 0;
  let capExceeded = false;
  let excessMonthly = 0;
  let hasRateAudit = false;

  if (mode === 'j2w') {
    diffDeposit = Math.max(0, jeonseDeposit - wolseDeposit);
    resultMonthlyRent = (diffDeposit * (convRate / 100)) / 12;
    capMonthlyRent = (diffDeposit * (statutoryCap / 100)) / 12;
    capExceeded = diffDeposit > 0 && convRate > statutoryCap + 1e-9;
    excessMonthly = capExceeded ? Math.max(0, resultMonthlyRent - capMonthlyRent) : 0;
    actualRate = convRate;
    hasRateAudit = diffDeposit > 0;
  } else {
    const rateFactor = convRate / 100;
    equivJeonse = rateFactor > 0 ? wolseDeposit + (monthlyRent * 12) / rateFactor : wolseDeposit;
    resultMonthlyRent = monthlyRent;
    if (refJeonse > wolseDeposit) {
      diffDeposit = refJeonse - wolseDeposit;
      actualRate = ((monthlyRent * 12) / diffDeposit) * 100;
      capMonthlyRent = (diffDeposit * (statutoryCap / 100)) / 12;
      capExceeded = actualRate > statutoryCap + 1e-9;
      excessMonthly = capExceeded ? Math.max(0, monthlyRent - capMonthlyRent) : 0;
      hasRateAudit = true;
    } else {
      diffDeposit = Math.max(0, equivJeonse - wolseDeposit);
      actualRate = convRate;
      capMonthlyRent = (diffDeposit * (statutoryCap / 100)) / 12;
      capExceeded = diffDeposit > 0 && convRate > statutoryCap + 1e-9;
      excessMonthly = 0;
      hasRateAudit = false;
    }
  }

  const loanMonthlyCost = (diffDeposit * (loanRate / 100)) / 12;
  const wolseMonthlyCost = mode === 'j2w' ? resultMonthlyRent : monthlyRent;
  const monthlyDiff = wolseMonthlyCost - loanMonthlyCost;
  const cheaper = Math.abs(monthlyDiff) < 0.05 ? 'tie' : monthlyDiff > 0 ? 'jeonse' : 'wolse';
  const monthlySavings = Math.abs(monthlyDiff);
  const annualSavings = monthlySavings * 12;
  const breakevenRate = diffDeposit > 0 ? (wolseMonthlyCost * 12 / diffDeposit) * 100 : 0;

  return {
    mode,
    jeonseDeposit,
    wolseDeposit,
    monthlyRent,
    refJeonse,
    baseRate,
    statutoryCap,
    convRate,
    loanRate,
    diffDeposit,
    resultMonthlyRent,
    equivJeonse,
    actualRate,
    capMonthlyRent,
    capExceeded,
    excessMonthly,
    hasRateAudit,
    loanMonthlyCost,
    wolseMonthlyCost,
    cheaper,
    monthlySavings,
    annualSavings,
    breakevenRate
  };
}

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);
  const langStorageKey = 'kr-wolse-convert.language';
  const stateStorageKey = 'kr-wolse-convert.state.v1';
  const language = el('language');
  const dialog = document.querySelector('dialog');
  const toast = el('toast');
  const toastText = el('toastText');
  const toastUndo = el('toastUndo');
  let toastTimer = 0;
  let undoCallback = null;

  function showToast(message, durationMs = 1800, onUndo = null) {
    if (!toast || !toastText) return;
    clearTimeout(toastTimer);
    undoCallback = typeof onUndo === 'function' ? onUndo : null;
    toastText.textContent = String(message ?? '');
    if (toastUndo) toastUndo.hidden = !undoCallback;
    if (typeof toast.showPopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      try { toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    toastTimer = setTimeout(() => hideToast(), durationMs);
  }

  function hideToast() {
    if (!toast) return;
    clearTimeout(toastTimer);
    undoCallback = null;
    if (toastUndo) toastUndo.hidden = true;
    toast.classList.remove('show');
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }

  if (toastUndo) {
    toastUndo.onclick = () => {
      const fn = undoCallback;
      hideToast();
      if (fn) fn();
    };
  }

  window.addEventListener('error', () => {
    const b = el('errorBanner');
    if (b) b.hidden = false;
  });
  window.addEventListener('unhandledrejection', () => {
    const b = el('errorBanner');
    if (b) b.hidden = false;
  });
  if (el('btnRecover')) {
    el('btnRecover').onclick = () => {
      try {
        localStorage.removeItem(stateStorageKey);
        localStorage.removeItem(langStorageKey);
      } catch {}
      choice = undefined;
      state = { ...DEFAULT_STATE };
      syncInputsFromState();
      translate();
      el('errorBanner').hidden = true;
    };
  }

  let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
  try { choice ||= matchLanguage(localStorage.getItem(langStorageKey)); } catch {}
  el('version').textContent = (typeof RELEASE === 'string' ? RELEASE : 'v001') + ' · Beta';
  language.add(new Option('', 'auto'));
  for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

  function activeLang() {
    return choice || detectLanguage(navigator.languages, navigator.language);
  }

  function formatRich(node, text) {
    node.textContent = '';
    const parts = String(text ?? '').split(/(\*\*[^*]+\*\*)/g);
    for (const part of parts) {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        const strong = document.createElement('strong');
        strong.textContent = part.slice(2, -2);
        node.append(strong);
      } else if (part) {
        node.append(document.createTextNode(part));
      }
    }
  }

  function formatMan(man, lang) {
    const rounded = Math.round(man * 10) / 10;
    const isWhole = Math.abs(rounded - Math.round(rounded)) < 0.05;
    if (lang === 'ko') {
      const wholeMan = Math.round(man);
      if (wholeMan >= 10000) {
        const eok = Math.floor(wholeMan / 10000);
        const rem = wholeMan % 10000;
        return rem > 0 ? `${eok.toLocaleString('ko-KR')}억 ${rem.toLocaleString('ko-KR')}만원` : `${eok.toLocaleString('ko-KR')}억원`;
      }
      return (isWhole ? Math.round(rounded).toLocaleString('ko-KR') : rounded.toFixed(1)) + '만원';
    }
    const krw = Math.round(man * 10000);
    if (krw >= 100000000) {
      return '₩' + (krw / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    }
    if (krw >= 1000000) {
      return '₩' + (krw / 1000000).toFixed(2).replace(/\.?0+$/, '') + 'M';
    }
    return '₩' + krw.toLocaleString('en-US');
  }

  function formatMonthlyMan(man, lang) {
    const rounded = Math.round(man * 10) / 10;
    const numStr = Math.abs(rounded - Math.round(rounded)) < 0.05
      ? Math.round(rounded).toLocaleString(lang === 'ko' ? 'ko-KR' : 'en-US')
      : rounded.toFixed(1);
    return lang === 'ko' ? `${numStr}만원` : `${numStr} (10K ₩)`;
  }

  function formatWon(man, lang) {
    const won = Math.round(man * 10000);
    return won.toLocaleString(lang === 'ko' ? 'ko-KR' : 'en-US');
  }

  function tpl(str, vars) {
    return String(str ?? '').replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : ''));
  }

  function loadState() {
    let loaded = { ...DEFAULT_STATE };
    try {
      const saved = localStorage.getItem(stateStorageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          loaded = {
            schemaVersion: 1,
            mode: parsed.mode === 'w2j' ? 'w2j' : 'j2w',
            jeonseDeposit: clampNum(parsed.jeonseDeposit, 0, 10000000, DEFAULT_STATE.jeonseDeposit),
            wolseDeposit: clampNum(parsed.wolseDeposit, 0, 10000000, DEFAULT_STATE.wolseDeposit),
            monthlyRent: clampNum(parsed.monthlyRent, 0, 100000, DEFAULT_STATE.monthlyRent),
            refJeonse: clampNum(parsed.refJeonse, 0, 10000000, DEFAULT_STATE.refJeonse),
            baseRate: clampNum(parsed.baseRate, 0, 20, DEFAULT_STATE.baseRate),
            convRate: clampNum(parsed.convRate, 0, 30, DEFAULT_STATE.convRate),
            loanRate: clampNum(parsed.loanRate, 0, 30, DEFAULT_STATE.loanRate)
          };
        }
      }
    } catch {}

    if (location.hash && location.hash.length > 1) {
      const hp = new URLSearchParams(location.hash.slice(1));
      if (hp.has('mode') || hp.has('j') || hp.has('d') || hp.has('m')) {
        const m = hp.get('mode');
        if (m === 'j2w' || m === 'w2j') loaded.mode = m;
        if (hp.has('j')) loaded.jeonseDeposit = clampNum(hp.get('j'), 0, 10000000, loaded.jeonseDeposit);
        if (hp.has('d')) loaded.wolseDeposit = clampNum(hp.get('d'), 0, 10000000, loaded.wolseDeposit);
        if (hp.has('m')) loaded.monthlyRent = clampNum(hp.get('m'), 0, 100000, loaded.monthlyRent);
        if (hp.has('rj')) loaded.refJeonse = clampNum(hp.get('rj'), 0, 10000000, loaded.refJeonse);
        if (hp.has('b')) loaded.baseRate = clampNum(hp.get('b'), 0, 20, loaded.baseRate);
        if (hp.has('r')) loaded.convRate = clampNum(hp.get('r'), 0, 30, loaded.convRate);
        if (hp.has('l')) loaded.loanRate = clampNum(hp.get('l'), 0, 30, loaded.loanRate);
      }
    }
    return loaded;
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(stateStorageKey, JSON.stringify({ ...state, schemaVersion: 1 }));
    } catch {}
  }

  function syncInputsFromState() {
    el('jeonseInput').value = String(state.jeonseDeposit);
    el('depositInput').value = String(state.wolseDeposit);
    el('rentInput').value = String(state.monthlyRent);
    el('refJeonseInput').value = state.refJeonse ? String(state.refJeonse) : '';
    el('baseRateInput').value = String(state.baseRate);
    el('convRateInput').value = String(state.convRate);
    el('loanRateInput').value = String(state.loanRate);
  }

  function render() {
    const lang = activeLang();
    const t = messages[lang] || messages.en;
    const res = calculateConversion(state);

    el('modeJ2W').setAttribute('aria-selected', String(res.mode === 'j2w'));
    el('modeW2J').setAttribute('aria-selected', String(res.mode === 'w2j'));
    el('jeonseField').hidden = res.mode !== 'j2w';
    el('rentField').hidden = res.mode !== 'w2j';
    el('refJeonseField').hidden = res.mode !== 'w2j';

    el('jeonseSub').textContent = formatMan(res.jeonseDeposit, lang) + ' (' + tpl(t.exactWon, { won: formatWon(res.jeonseDeposit, lang) }) + ')';
    el('depositSub').textContent = formatMan(res.wolseDeposit, lang) + ' (' + tpl(t.exactWon, { won: formatWon(res.wolseDeposit, lang) }) + ')';
    el('rentSub').textContent = tpl(t.exactWon, { won: formatWon(res.monthlyRent, lang) }) + ' ' + t.perMonth;
    el('refJeonseSub').textContent = res.refJeonse > 0 ? formatMan(res.refJeonse, lang) : t.refJeonseHint;
    el('capFormula').textContent = tpl(t.capFormula, { cap: res.statutoryCap.toFixed(2) });
    el('convRateSub').textContent = res.convRate > res.statutoryCap + 1e-9
      ? tpl(t.capExceeded, { cap: res.statutoryCap.toFixed(2), excess: '' }).split('·')[0].trim()
      : '';

    const capEl = el('capStatus');
    capEl.className = 'cap-status';

    if (res.mode === 'j2w') {
      el('heroLabel').textContent = t.heroLabelJ2W;
      el('heroValue').textContent = formatMonthlyMan(res.resultMonthlyRent, lang) + ' ' + t.perMonth;
      el('heroSub').textContent = tpl(t.exactWon, { won: formatWon(res.resultMonthlyRent, lang) }) +
        ' ' + t.perMonth + ' · ' + tpl(t.annualLabel, { annual: formatMan(res.resultMonthlyRent * 12, lang) });
      if (res.diffDeposit <= 0) {
        capEl.textContent = t.capNotApplicable;
        capEl.classList.add('is-neutral');
      } else if (res.capExceeded) {
        capEl.textContent = tpl(t.capExceeded, {
          cap: res.statutoryCap.toFixed(2),
          excess: formatMonthlyMan(res.excessMonthly, lang)
        });
        capEl.classList.add('is-warn');
      } else {
        capEl.textContent = tpl(t.capWithin, { cap: res.statutoryCap.toFixed(2) });
      }
    } else {
      el('heroLabel').textContent = t.heroLabelW2J;
      el('heroValue').textContent = formatMan(res.equivJeonse, lang);
      el('heroSub').textContent = tpl(t.exactWon, { won: formatWon(res.equivJeonse, lang) }) +
        ' · ' + tpl(t.actualRateSummary, { rate: res.actualRate.toFixed(2) });
      if (res.hasRateAudit) {
        if (res.capExceeded) {
          capEl.textContent = tpl(t.capExceeded, {
            cap: res.statutoryCap.toFixed(2),
            excess: formatMonthlyMan(res.excessMonthly, lang)
          });
          capEl.classList.add('is-warn');
        } else {
          capEl.textContent = tpl(t.capWithin, { cap: res.statutoryCap.toFixed(2) }) +
            ' (' + tpl(t.actualRateSummary, { rate: res.actualRate.toFixed(2) }) + ')';
        }
      } else {
        capEl.textContent = tpl(t.capWithin, { cap: res.statutoryCap.toFixed(2) });
        if (res.capExceeded) {
          capEl.textContent = tpl(t.capExceeded, {
            cap: res.statutoryCap.toFixed(2),
            excess: formatMonthlyMan(res.monthlyRent - res.capMonthlyRent, lang)
          });
          capEl.classList.add('is-warn');
        }
      }
    }

    el('compareDiffHint').textContent = tpl(t.compareDiffHint, { diff: formatMan(res.diffDeposit, lang) });
    el('costJeonse').textContent = formatMonthlyMan(res.loanMonthlyCost, lang) + ' ' + t.perMonth;
    el('costWolse').textContent = formatMonthlyMan(res.wolseMonthlyCost, lang) + ' ' + t.perMonth;

    const maxCost = Math.max(res.loanMonthlyCost, res.wolseMonthlyCost, 0.01);
    el('barJeonse').style.width = Math.round((res.loanMonthlyCost / maxCost) * 100) + '%';
    el('barWolse').style.width = Math.round((res.wolseMonthlyCost / maxCost) * 100) + '%';

    const verdictEl = el('verdictBanner');
    verdictEl.className = 'verdict-banner';
    if (res.cheaper === 'jeonse') {
      verdictEl.textContent = tpl(t.verdictJeonse, {
        save: formatMonthlyMan(res.monthlySavings, lang),
        annualSave: formatMan(res.annualSavings, lang)
      });
    } else if (res.cheaper === 'wolse') {
      verdictEl.classList.add('is-wolse');
      verdictEl.textContent = tpl(t.verdictWolse, {
        save: formatMonthlyMan(res.monthlySavings, lang),
        annualSave: formatMan(res.annualSavings, lang)
      });
    } else {
      verdictEl.classList.add('is-tie');
      verdictEl.textContent = t.verdictTie;
    }
    el('breakevenLine').textContent = tpl(t.breakevenLine, { rate: res.breakevenRate.toFixed(2) });
  }

  function translate() {
    const code = activeLang();
    const t = messages[code] || messages.en;
    document.documentElement.lang = code;
    document.documentElement.dir = 'ltr';
    document.title = t.appTitle;
    language.options[0].textContent = t.auto;
    language.value = choice || 'auto';
    for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', t[id]);
    for (const node of document.querySelectorAll('[data-text]')) {
      const val = t[node.dataset.text];
      if (val !== undefined) node.textContent = val;
    }
    for (const node of document.querySelectorAll('[data-rich]')) {
      const val = t[node.dataset.rich];
      if (val !== undefined) formatRich(node, val);
    }
    const fb = el('feedback');
    if (fb) {
      const ver = typeof RELEASE === 'string' ? RELEASE : '';
      const params = new URLSearchParams({ app: 'kr-wolse-convert', v: ver, lang: code });
      fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
    }
    render();
  }

  language.onchange = () => {
    choice = matchLanguage(language.value);
    try {
      if (choice) localStorage.setItem(langStorageKey, choice);
      else localStorage.removeItem(langStorageKey);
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

  document.addEventListener('keydown', e => {
    if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const tag = document.activeElement?.tagName;
      if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT' && !dialog.open) {
        e.preventDefault();
        dialog.showModal();
      }
    }
  });

  function bindNumberInput(id, key, min, max) {
    const input = el(id);
    input.addEventListener('input', () => {
      const raw = input.value.trim();
      state[key] = raw === '' ? 0 : clampNum(raw, min, max, 0);
      saveState();
      render();
    });
  }

  bindNumberInput('jeonseInput', 'jeonseDeposit', 0, 10000000);
  bindNumberInput('depositInput', 'wolseDeposit', 0, 10000000);
  bindNumberInput('rentInput', 'monthlyRent', 0, 100000);
  bindNumberInput('refJeonseInput', 'refJeonse', 0, 10000000);
  bindNumberInput('loanRateInput', 'loanRate', 0, 30);

  el('baseRateInput').addEventListener('input', () => {
    const raw = el('baseRateInput').value.trim();
    const prevCap = statutoryCapOf(state.baseRate);
    state.baseRate = raw === '' ? 0 : clampNum(raw, 0, 20, 0);
    if (Math.abs(state.convRate - prevCap) < 1e-6) {
      state.convRate = statutoryCapOf(state.baseRate);
      el('convRateInput').value = String(state.convRate);
    }
    saveState();
    render();
  });

  el('convRateInput').addEventListener('input', () => {
    const raw = el('convRateInput').value.trim();
    state.convRate = raw === '' ? 0 : clampNum(raw, 0, 30, 0);
    saveState();
    render();
  });

  el('btnApplyCap').onclick = () => {
    state.convRate = statutoryCapOf(state.baseRate);
    el('convRateInput').value = String(state.convRate);
    saveState();
    render();
  };

  el('modeJ2W').onclick = () => {
    if (state.mode === 'j2w') return;
    state.mode = 'j2w';
    saveState();
    render();
  };

  el('modeW2J').onclick = () => {
    if (state.mode === 'w2j') return;
    state.mode = 'w2j';
    saveState();
    render();
  };

  el('btnExample').onclick = () => {
    const lang = activeLang();
    const t = messages[lang] || messages.en;
    state = {
      ...DEFAULT_STATE,
      mode: state.mode,
      jeonseDeposit: 30000,
      wolseDeposit: 5000,
      monthlyRent: 115,
      refJeonse: 30000,
      baseRate: 3.25,
      convRate: 5.25,
      loanRate: 3.8
    };
    syncInputsFromState();
    saveState();
    render();
    showToast(t.exampleLoaded);
  };

  el('btnReset').onclick = () => {
    const lang = activeLang();
    const t = messages[lang] || messages.en;
    const prev = { ...state };
    state = { ...DEFAULT_STATE };
    syncInputsFromState();
    saveState();
    render();
    showToast(t.resetDone, 4000, () => {
      state = prev;
      syncInputsFromState();
      saveState();
      render();
    });
  };

  function buildShareText() {
    const lang = activeLang();
    const t = messages[lang] || messages.en;
    const res = calculateConversion(state);
    const params = new URLSearchParams({
      mode: res.mode,
      j: String(res.jeonseDeposit),
      d: String(res.wolseDeposit),
      m: String(res.monthlyRent),
      rj: String(res.refJeonse),
      b: String(res.baseRate),
      r: String(res.convRate),
      l: String(res.loanRate)
    });
    const shareUrl = location.protocol === 'file:'
      ? 'https://peterkuo.github.io/kr-wolse-convert/#' + params.toString()
      : location.origin + location.pathname + '#' + params.toString();

    const mainLine = res.mode === 'j2w'
      ? `${t.heroLabelJ2W}: ${formatMonthlyMan(res.resultMonthlyRent, lang)} ${t.perMonth} (${t.convRateLabel} ${res.convRate.toFixed(2)}%)`
      : `${t.heroLabelW2J}: ${formatMan(res.equivJeonse, lang)} (${t.actualRateSummary.replace('{rate}', res.actualRate.toFixed(2))})`;

    return [
      `[${t.appTitle}]`,
      mainLine,
      `${t.compareJeonse}: ${formatMonthlyMan(res.loanMonthlyCost, lang)} ${t.perMonth} (${res.loanRate.toFixed(2)}%)`,
      `${t.compareWolse}: ${formatMonthlyMan(res.wolseMonthlyCost, lang)} ${t.perMonth}`,
      el('verdictBanner').textContent,
      shareUrl
    ].join('\n');
  }

  el('btnShare').onclick = async () => {
    const lang = activeLang();
    const t = messages[lang] || messages.en;
    const summary = buildShareText();
    if (navigator.share) {
      try {
        await navigator.share({ title: t.appTitle, text: summary });
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(summary);
      showToast(t.copied);
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = summary;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.append(ta);
        ta.select();
        const ok = document.execCommand('copy');
        ta.remove();
        showToast(ok ? t.copied : t.copyFailed);
      } catch {
        showToast(t.copyFailed);
      }
    }
  };

  syncInputsFromState();
  translate();
}

if (typeof module !== 'undefined') {
  module.exports = { DEFAULT_STATE, statutoryCapOf, calculateConversion };
}
