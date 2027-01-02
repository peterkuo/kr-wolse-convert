'use strict';

const CalculatorKitRuntime = (typeof CalculatorKit !== 'undefined')
  ? CalculatorKit
  : (typeof require === 'function' ? require('./calc-kit.js') : null);
const CalculatorDescriptorPayload = (typeof CalculatorDescriptor !== 'undefined')
  ? CalculatorDescriptor
  : (typeof require === 'function' ? require('./calc-descriptor.js') : null);

if (!CalculatorKitRuntime || !CalculatorDescriptorPayload) {
  throw new Error('Missing calculator-kit runtime or descriptor payload for kr-wolse-convert');
}

const LAW_META = Object.freeze({
  region: 'KR',
  jurisdiction: 'KR-National',
  taxYear: 2026,
  effectiveFrom: '2020-09-29',
  effectiveTo: '2026-12-31',
  reviewDue: '2027-01-01',
  authority: 'Ministry of Government Legislation (국가법령정보센터) · Bank of Korea (한국은행)',
  officialUrl: 'https://www.law.go.kr/법령/주택임대차보호법/제7조의2',
  checkedAt: '2026-12-31',
  timeZone: 'Asia/Seoul'
});

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 2,
  mode: 'j2w',
  jeonseDeposit: 30000,
  wolseDeposit: 5000,
  monthlyRent: 110,
  refJeonse: 30000,
  baseRate: 3.25,
  convRate: 5.25,
  loanRate: 3.8
});

const calcEngine = CalculatorKitRuntime.createCalculatorEngine(CalculatorDescriptorPayload);
const DEFAULT_EVAL_DATE = LAW_META.effectiveTo;

function clampNum(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function manToKrwString(man) {
  return CalculatorKitRuntime.roundMajorNumberToMinorBigInt(man, 4, 'HALF_UP').toString();
}

function rateToPctString(pct) {
  const minor = CalculatorKitRuntime.roundMajorNumberToMinorBigInt(pct, 2, 'HALF_UP');
  return CalculatorKitRuntime.formatMinorToDecimalString(minor, 2, '.');
}

function krwToMan(krwBig) {
  return Number(krwBig) / 10000;
}

function getReviewStatus(now = new Date()) {
  const check = CalculatorKitRuntime.checkLawReviewDue(LAW_META, now);
  return { due: Boolean(check.due), localDate: check.localDate || null, reviewDue: LAW_META.reviewDue };
}

function statutoryCapOf(baseRate) {
  const cleanBase = clampNum(baseRate, 0, 20, DEFAULT_STATE.baseRate);
  const res = calcEngine.evaluate({
    mode: 'j2w',
    jeonseDepositKrw: '0',
    wolseDepositKrw: '0',
    monthlyRentKrw: '0',
    refJeonseKrw: '0',
    bokBaseRatePct: rateToPctString(cleanBase),
    convRatePct: '0.00',
    loanRatePct: '0.00'
  }, { evaluationDate: DEFAULT_EVAL_DATE });
  if (!res.actionsAllowed) return Math.min(10, Math.max(0, cleanBase + 2));
  return Number(res.snapshot.outputs.statutoryCapBps) / 100;
}

function calculateConversion(raw) {
  const mode = raw?.mode === 'w2j' ? 'w2j' : 'j2w';
  const jeonseDeposit = clampNum(raw?.jeonseDeposit, 0, 10000000, DEFAULT_STATE.jeonseDeposit);
  const wolseDeposit = clampNum(raw?.wolseDeposit, 0, 10000000, DEFAULT_STATE.wolseDeposit);
  const monthlyRent = clampNum(raw?.monthlyRent, 0, 100000, DEFAULT_STATE.monthlyRent);
  const refJeonse = clampNum(raw?.refJeonse, 0, 10000000, 0);
  const baseRate = clampNum(raw?.baseRate, 0, 20, DEFAULT_STATE.baseRate);
  const fallbackCap = statutoryCapOf(baseRate);
  const convRate = clampNum(raw?.convRate, 0, 30, fallbackCap);
  const loanRate = clampNum(raw?.loanRate, 0, 30, DEFAULT_STATE.loanRate);

  const engineInput = {
    mode,
    jeonseDepositKrw: manToKrwString(jeonseDeposit),
    wolseDepositKrw: manToKrwString(wolseDeposit),
    monthlyRentKrw: manToKrwString(monthlyRent),
    refJeonseKrw: manToKrwString(refJeonse),
    bokBaseRatePct: rateToPctString(baseRate),
    convRatePct: rateToPctString(convRate),
    loanRatePct: rateToPctString(loanRate)
  };

  const evalRes = calcEngine.evaluate(engineInput, { evaluationDate: DEFAULT_EVAL_DATE });
  if (!evalRes.actionsAllowed || !evalRes.snapshot) {
    throw new Error('Calculation engine rejected input: ' + (evalRes.reason || evalRes.status));
  }
  const o = evalRes.snapshot.outputs;
  const reviewNotice = getReviewStatus();

  return {
    mode,
    jeonseDeposit,
    wolseDeposit,
    monthlyRent,
    refJeonse,
    baseRate,
    statutoryCap: Number(o.statutoryCapBps) / 100,
    statutoryCapBps: o.statutoryCapBps.toString(),
    convRate,
    loanRate,
    diffDeposit: krwToMan(o.diffDepositKrw),
    diffDepositKrw: o.diffDepositKrw.toString(),
    resultMonthlyRent: krwToMan(o.resultMonthlyRentKrw),
    resultMonthlyRentKrw: o.resultMonthlyRentKrw.toString(),
    equivJeonse: krwToMan(o.equivJeonseKrw),
    equivJeonseKrw: o.equivJeonseKrw.toString(),
    actualRate: Number(o.actualRateBps) / 100,
    actualRateBps: o.actualRateBps.toString(),
    capMonthlyRent: krwToMan(o.capMonthlyRentKrw),
    capMonthlyRentKrw: o.capMonthlyRentKrw.toString(),
    capExceeded: Boolean(o.capExceeded),
    excessMonthly: krwToMan(o.excessMonthlyKrw),
    excessMonthlyKrw: o.excessMonthlyKrw.toString(),
    hasRateAudit: Boolean(o.hasRateAudit),
    loanMonthlyCost: krwToMan(o.loanMonthlyCostKrw),
    loanMonthlyCostKrw: o.loanMonthlyCostKrw.toString(),
    wolseMonthlyCost: krwToMan(o.wolseMonthlyCostKrw),
    wolseMonthlyCostKrw: o.wolseMonthlyCostKrw.toString(),
    cheaper: o.cheaperCode,
    monthlySavings: krwToMan(o.monthlySavingsKrw),
    monthlySavingsKrw: o.monthlySavingsKrw.toString(),
    annualSavings: krwToMan(o.annualSavingsKrw),
    annualSavingsKrw: o.annualSavingsKrw.toString(),
    breakevenRate: Number(o.breakevenRateBps) / 100,
    breakevenRateBps: o.breakevenRateBps.toString(),
    ruleSetId: evalRes.ruleSetId,
    reviewNotice
  };
}

function normalizeStateFields(raw, base = DEFAULT_STATE) {
  return {
    schemaVersion: 2,
    mode: raw?.mode === 'w2j' ? 'w2j' : 'j2w',
    jeonseDeposit: clampNum(raw?.jeonseDeposit, 0, 10000000, base.jeonseDeposit),
    wolseDeposit: clampNum(raw?.wolseDeposit, 0, 10000000, base.wolseDeposit),
    monthlyRent: clampNum(raw?.monthlyRent, 0, 100000, base.monthlyRent),
    refJeonse: clampNum(raw?.refJeonse, 0, 10000000, base.refJeonse),
    baseRate: clampNum(raw?.baseRate, 0, 20, base.baseRate),
    convRate: clampNum(raw?.convRate, 0, 30, base.convRate),
    loanRate: clampNum(raw?.loanRate, 0, 30, base.loanRate)
  };
}

function isValidV2State(s) {
  return Boolean(
    s &&
    typeof s === 'object' &&
    s.schemaVersion === 2 &&
    (s.mode === 'j2w' || s.mode === 'w2j') &&
    Number.isFinite(s.jeonseDeposit) && s.jeonseDeposit >= 0 && s.jeonseDeposit <= 10000000 &&
    Number.isFinite(s.wolseDeposit) && s.wolseDeposit >= 0 && s.wolseDeposit <= 10000000 &&
    Number.isFinite(s.monthlyRent) && s.monthlyRent >= 0 && s.monthlyRent <= 100000 &&
    Number.isFinite(s.refJeonse) && s.refJeonse >= 0 && s.refJeonse <= 10000000 &&
    Number.isFinite(s.baseRate) && s.baseRate >= 0 && s.baseRate <= 20 &&
    Number.isFinite(s.convRate) && s.convRate >= 0 && s.convRate <= 30 &&
    Number.isFinite(s.loanRate) && s.loanRate >= 0 && s.loanRate <= 30
  );
}

function transformV1ToV2(v1) {
  if (!v1 || typeof v1 !== 'object') return null;
  return normalizeStateFields(v1, DEFAULT_STATE);
}

function projectV2ToV1(v2) {
  if (!isValidV2State(v2)) return { lossless: false, v1State: null };
  return {
    lossless: true,
    v1State: {
      schemaVersion: 1,
      mode: v2.mode,
      jeonseDeposit: v2.jeonseDeposit,
      wolseDeposit: v2.wolseDeposit,
      monthlyRent: v2.monthlyRent,
      refJeonse: v2.refJeonse,
      baseRate: v2.baseRate,
      convRate: v2.convRate,
      loanRate: v2.loanRate
    }
  };
}

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);
  const langStorageKey = 'kr-wolse-convert.language';
  const stateV1StorageKey = 'kr-wolse-convert.state.v1';
  const stateV2StorageKey = 'kr-wolse-convert.state.v2';
  const allowedHashKeys = ['mode', 'j', 'd', 'm', 'rj', 'b', 'r', 'l'];
  const language = el('language');
  const dialog = document.querySelector('dialog');
  const toast = el('toast');
  const toastText = el('toastText');
  const toastUndo = el('toastUndo');
  let toastTimer = 0;
  let undoCallback = null;

  const storageCtrl = CalculatorKitRuntime.createRevisionSafeStorage({
    appId: 'kr-wolse-convert',
    legacyKey: stateV1StorageKey,
    v2Key: stateV2StorageKey,
    targetSchemaVersion: 2,
    defaultState: DEFAULT_STATE,
    validateV2: isValidV2State,
    transformV1ToV2,
    projectV2ToV1
  });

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
        localStorage.removeItem(stateV2StorageKey);
        localStorage.removeItem(stateV2StorageKey + '.lock');
        localStorage.removeItem(stateV2StorageKey + '.mirror');
        localStorage.removeItem(stateV1StorageKey);
        localStorage.removeItem(langStorageKey);
      } catch {}
      choice = undefined;
      storageCtrl.load();
      state = { ...DEFAULT_STATE };
      syncInputsFromState();
      translate();
      el('errorBanner').hidden = true;
    };
  }

  let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
  try { choice ||= matchLanguage(localStorage.getItem(langStorageKey)); } catch {}
  el('version').textContent = (typeof RELEASE === 'string' ? RELEASE : 'v003') + ' · Beta';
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
    const loadedInfo = storageCtrl.load();
    let loaded = normalizeStateFields(loadedInfo.state, DEFAULT_STATE);

    if (location.hash && location.hash.length > 1) {
      const parsedHash = CalculatorKitRuntime.parseStrictScenarioHash(location.hash, allowedHashKeys);
      const hp = parsedHash.status === 'valid'
        ? parsedHash.params
        : null;
      if (hp && (hp.mode !== undefined || hp.j !== undefined || hp.d !== undefined || hp.m !== undefined)) {
        if (hp.mode === 'j2w' || hp.mode === 'w2j') loaded.mode = hp.mode;
        if (hp.j !== undefined) loaded.jeonseDeposit = clampNum(hp.j, 0, 10000000, loaded.jeonseDeposit);
        if (hp.d !== undefined) loaded.wolseDeposit = clampNum(hp.d, 0, 10000000, loaded.wolseDeposit);
        if (hp.m !== undefined) loaded.monthlyRent = clampNum(hp.m, 0, 100000, loaded.monthlyRent);
        if (hp.rj !== undefined) loaded.refJeonse = clampNum(hp.rj, 0, 10000000, loaded.refJeonse);
        if (hp.b !== undefined) loaded.baseRate = clampNum(hp.b, 0, 20, loaded.baseRate);
        if (hp.r !== undefined) loaded.convRate = clampNum(hp.r, 0, 30, loaded.convRate);
        if (hp.l !== undefined) loaded.loanRate = clampNum(hp.l, 0, 30, loaded.loanRate);
      }
    }
    return loaded;
  }

  let state = loadState();
  let notifiedConflict = false;

  function saveState() {
    const res = storageCtrl.save(normalizeStateFields(state, DEFAULT_STATE));
    if (res?.conflict && !notifiedConflict) {
      notifiedConflict = true;
      const lang = activeLang();
      const t = messages[lang] || messages.en;
      showToast(t.storageConflict, 3000);
    }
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

    const reviewBanner = el('lawReviewBanner');
    if (reviewBanner) {
      reviewBanner.hidden = !res.reviewNotice.due;
      reviewBanner.textContent = res.reviewNotice.due
        ? tpl(t.lawReviewDue, { date: res.reviewNotice.reviewDue })
        : '';
    }

    el('modeJ2W').setAttribute('aria-selected', String(res.mode === 'j2w'));
    el('modeW2J').setAttribute('aria-selected', String(res.mode === 'w2j'));
    el('jeonseField').hidden = res.mode !== 'j2w';
    el('rentField').hidden = res.mode !== 'w2j';
    el('refJeonseField').hidden = res.mode !== 'w2j';

    const displayExcess = res.mode === 'w2j' && !res.hasRateAudit
      ? Math.max(0, res.monthlyRent - res.capMonthlyRent)
      : res.excessMonthly;

    el('jeonseSub').textContent = formatMan(res.jeonseDeposit, lang) + ' (' + tpl(t.exactWon, { won: formatWon(res.jeonseDeposit, lang) }) + ')';
    el('depositSub').textContent = formatMan(res.wolseDeposit, lang) + ' (' + tpl(t.exactWon, { won: formatWon(res.wolseDeposit, lang) }) + ')';
    el('rentSub').textContent = tpl(t.exactWon, { won: formatWon(res.monthlyRent, lang) }) + ' ' + t.perMonth;
    el('refJeonseSub').textContent = res.refJeonse > 0 ? formatMan(res.refJeonse, lang) : t.refJeonseHint;
    el('capFormula').textContent = tpl(t.capFormula, { cap: res.statutoryCap.toFixed(2) });
    el('convRateSub').textContent = res.convRate > res.statutoryCap + 1e-9
      ? tpl(t.capExceeded, { cap: res.statutoryCap.toFixed(2), excess: formatMonthlyMan(displayExcess, lang) })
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
            excess: formatMonthlyMan(displayExcess, lang)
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
    const copyRes = await CalculatorKitRuntime.copyTextWithFallback(summary);
    showToast(copyRes?.ok ? t.copied : t.copyFailed);
  };

  syncInputsFromState();
  translate();
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    DEFAULT_STATE,
    statutoryCapOf,
    calculateConversion,
    isValidV2State,
    transformV1ToV2,
    projectV2ToV1
  };
}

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

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined' || typeof document.getElementById !== 'function') return;
  function getFields() {
    var form = (document.querySelector && (document.querySelector('main form') || document.querySelector('form') || document.querySelector('main'))) || document.body;
    if (!form || typeof form.querySelectorAll !== 'function') return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el || !el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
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
    if (typeof location === 'undefined') return;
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
        if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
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
      var card = typeof v.closest === 'function' ? v.closest('.kpi, .kpi-card, .metric, div') : null;
      var lblEl = card && typeof card.querySelector === 'function' ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1 && typeof document.querySelectorAll === 'function') {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol || '');
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = (document.documentElement && document.documentElement.lang) || 'en';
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
    if (!btn || typeof btn.addEventListener !== 'function') return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      try {
        btn.disabled = !!copyBtn.disabled;
        new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
          .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
      } catch (_) {}
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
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
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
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
      if (typeof area.focus === 'function') area.focus();
      if (typeof area.select === 'function') area.select();
    }
  }
  try {
    if (document.readyState === 'loading' && typeof document.addEventListener === 'function') {
      document.addEventListener('DOMContentLoaded', initShareResult);
    } else {
      initShareResult();
    }
  } catch (_) {}
})();
