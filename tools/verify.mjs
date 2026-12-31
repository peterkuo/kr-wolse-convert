import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const require = createRequire(import.meta.url);
const { messages, detectLanguage } = require('../locales.js');
const { LAW_META, statutoryCapOf, calculateConversion, isValidV2State, transformV1ToV2, projectV2ToV1 } = require('../app.js');
const { createCalculatorEngine } = await import('./calculator-kit/runtime/engine.mjs');
const { createRevisionSafeStorage } = require('../calc-kit.js');
const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('manual update instructions require a visible update control', () => {
  const page = read('index.html');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('KR region-limited UI supports Korean + English and falls back safely to English', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['en', 'ko']);
  const page = read('index.html');
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of Object.keys(messages.en)) assert.ok(t[field]?.trim(), lang + ' ' + field);
    for (const [, field] of page.matchAll(/data-(?:text|rich)="([^"]+)"/g)) assert.ok(t[field], lang + ' ' + field);
  }
  assert.equal(detectLanguage(['ko-KR']), 'ko');
  assert.equal(detectLanguage(['en-US']), 'en');
  assert.equal(detectLanguage(['zh-TW']), 'en');
  assert.equal(detectLanguage(['pl-PL', 'ko-KR']), 'en');
  assert.equal(detectLanguage([], 'ko'), 'ko');
});

test('conversion rate math, statutory cap, and loan comparison accuracy', () => {
  assert.equal(statutoryCapOf(3.25), 5.25);
  assert.equal(statutoryCapOf(8.5), 10);
  assert.equal(statutoryCapOf(0), 2);

  // Jeonse -> Wolse: 30,000만 - 5,000만 = 25,000만 @ 5.25% -> 109.375만원/월
  const j2w = calculateConversion({
    mode: 'j2w',
    jeonseDeposit: 30000,
    wolseDeposit: 5000,
    baseRate: 3.25,
    convRate: 5.25,
    loanRate: 3.8
  });
  assert.equal(j2w.statutoryCap, 5.25);
  assert.equal(j2w.diffDeposit, 25000);
  assert.ok(Math.abs(j2w.resultMonthlyRent - 109.375) < 1e-6);
  assert.equal(j2w.capExceeded, false);
  assert.equal(j2w.cheaper, 'jeonse');
  assert.ok(Math.abs(j2w.loanMonthlyCost - 79.1666667) < 1e-4);

  // Higher loan rate flips cheapest structure to Wolse
  const wolseWins = calculateConversion({
    mode: 'j2w',
    jeonseDeposit: 30000,
    wolseDeposit: 5000,
    baseRate: 3.25,
    convRate: 5.25,
    loanRate: 6.2
  });
  assert.equal(wolseWins.cheaper, 'wolse');

  // Wolse -> Jeonse: 5,000만 + 100만원/월 @ 5.00% -> 29,000만원
  const w2j = calculateConversion({
    mode: 'w2j',
    wolseDeposit: 5000,
    monthlyRent: 100,
    refJeonse: 30000,
    baseRate: 3.25,
    convRate: 5.0,
    loanRate: 3.8
  });
  assert.ok(Math.abs(w2j.equivJeonse - 29000) < 1e-6);
  assert.ok(Math.abs(w2j.actualRate - 4.8) < 1e-6);
  assert.equal(w2j.capExceeded, false);

  // Exceeding statutory cap detection (120만/월 on 25,000만 gap -> 5.76% > 5.25%)
  const overCap = calculateConversion({
    mode: 'w2j',
    wolseDeposit: 5000,
    monthlyRent: 120,
    refJeonse: 30000,
    baseRate: 3.25,
    convRate: 5.25,
    loanRate: 3.8
  });
  assert.ok(Math.abs(overCap.actualRate - 5.76) < 1e-6);
  assert.equal(overCap.capExceeded, true);
  assert.ok(Math.abs(overCap.excessMonthly - 10.625) < 1e-6);
});

test('one portable file with same version and full license', () => {
  const html = read('offline.html');
  assert.equal(html, offlineHTML(), 'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  assert.match(read('version.js').trim(), /^const RELEASE = 'v(?:\d{3}|[1-9]\d{3,})';$/);
  assert.ok(html.includes(read('version.js').trim()));
  assert.equal(html.split("<a id=\"moreApps\" href=\"https://peterkuo.github.io/webApps/\" target=\"_blank\" rel=\"noopener noreferrer\">Web Apps ↗</a>").length, 2);
  const stripped = html.replace("<a id=\"moreApps\" href=\"https://peterkuo.github.io/webApps/\" target=\"_blank\" rel=\"noopener noreferrer\">Web Apps ↗</a>", '').replace(/<a id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?[^"]*" target="_blank" rel="noopener noreferrer" data-text="feedback">[^<]*<\/a>/g, '');
  assert.doesNotMatch(stripped, /(?:href|src)\s*=|goatcounter|google-site-verification/i);
  assert.match(html, /id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?app=[^"&]+&amp;lang=en"/);
  assert.doesNotMatch(read('style.css'), /@import\b|url\(/i);
  assert.match(read('index.html'), /href="\.\/offline.html" download=/);
});

test('keyboard shortcuts trigger the download link', () => {
  let keydown, calls = 0;
  runInNewContext(read('download.js'), {
    document: {
      addEventListener(type, fn) { if (type === 'keydown') keydown = fn; },
      getElementById(id) { assert.equal(id, 'offline'); return { click() { calls++; } }; }
    }
  });
  for (const [ctrlKey, metaKey] of [[false, true], [true, false], [false, false]]) {
    keydown({ ctrlKey, metaKey, key: 's', cancelable: true, preventDefault() {} });
  }
  assert.equal(calls, 2);
});

test('cache and home screen assets are local', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url), url);
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope, './');
  assert.equal(manifest.start_url, './');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);
});

test('Help distinguishes browser and installed updates from fixed offline files', () => {
  const page = read('index.html');
  const file = read('offline.html');
  assert.match(page, /id="update".*data-text="checkUpdate"/);
  assert.match(page, /id="update"[\s\S]*?data-text="browserUpdates"[\s\S]*?id="offline"[\s\S]*?data-text="downloadHelp"/);
  assert.match(file, /data-text="fixedVersion"/);
  assert.doesNotMatch(file, /data-text="updates"|serviceWorker|location\.reload|id="offline"|id="update"|\bfetch\(/);
  for (const t of Object.values(messages)) {
    for (const key of ['checking', 'latest', 'updated', 'updateFailed', 'checkUpdate']) assert.ok(t[key]?.trim());
    assert.ok(t.updates.includes(t.checkUpdate) && t.downloadHelp.includes('HTML'));
    assert.ok(t.updates && t.browserUpdates && t.updates !== t.browserUpdates && t.fixedVersion.includes('HTML'));
  }
  assert.match(page, /<dialog\b(?:(?!<\/dialog>)[\s\S])*id="update"/);
});

test('a download keeps the blank HTML for the displayed release', async () => {
  const file = read('offline.html');
  for (const match of [true, false]) {
    const link = { href: './offline.html' };
    const urls = [];
    runInNewContext(read('version.js') + '\n' + read('download.js'), {
      document: { getElementById: () => link, addEventListener() {} },
      installedMode: true,
      window: { caches: {} },
      navigator: { serviceWorker: { ready: Promise.resolve({ scope: 'https://example.org/app/' }) } },
      caches: {
        match: async (url, options) => {
          assert.equal(options.cacheName, 'webapp:https://example.org/app/:manual');
          return new Response(match ? file : file.replace(read('version.js').trim(), "const RELEASE = 'other';"));
        }
      },
      URL: { createObjectURL(blob) { urls.push(blob); return 'blob:snapshot'; } }
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(link.href, match ? 'blob:snapshot' : './offline.html');
    if (match) assert.equal(await urls[0].text(), file);
  }
});

test('opening and worker replacement keep the installed release until a manual request', async () => {
  const events = {}, calls = [], replies = [];
  let online = 2, installed = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const cache = {
    match: async () => version(installed),
    addAll: async requests => {
      calls.push('install');
      assert.ok(requests.length > 5);
      if (online === 4) throw Error('incomplete download');
      installed = online;
    }
  };
  const self = {
    registration: { scope: 'https://example.org/app/' },
    addEventListener(type, fn) { events[type] = fn; }, skipWaiting() {}, clients: { claim() {} }
  };
  runInNewContext(read('sw.js'), {
    self, Request: class {},
    caches: { open: async () => cache, keys: async () => ['webapp:https://example.org/other/:manual'] },
    fetch: async url => { calls.push(url); return version(online); }
  });
  let ready;
  const event = { waitUntil(p) { ready = p; }, ports: [{ postMessage: n => replies.push(n) }] };
  for (const stage of ['install', 'activate']) {
    events[stage](event);
    await ready;
  }
  assert.deepEqual(calls, []);
  for (online of [2, 3, 4]) {
    events.message({ ...event, data: 'check-and-update' });
    await ready;
  }
  assert.deepEqual(calls, ['./version.js', './version.js', 'install', './version.js', 'install']);
  assert.deepEqual(replies, [2, 3, null]);
  assert.equal(installed, 3);
});

test('only a click checks for updates and active input prevents a reload', async () => {
  for (const busy of [false, true]) {
    let checks = 0, reloads = 0;
    const hint = { dataset: { text: 'browserUpdates' } };
    const elements = { update: {}, updateStatus: { dataset: {} }, language: { addEventListener() {} } };
    const document = {
      documentElement: { lang: 'en' },
      visibilityState: 'visible',
      activeElement: { tagName: busy ? 'INPUT' : 'BODY' },
      getElementById: id => elements[id],
      querySelector: q => q === '[data-text="browserUpdates"]' ? hint : q === 'dialog' ? { open: true } : null
    };
    const active = {
      postMessage(message, [port]) {
        assert.equal(message, 'check-and-update');
        checks++;
        port.postMessage(10);
      }
    };
    const navigator = { standalone: true, serviceWorker: { controller: active, register: async () => ({}), ready: Promise.resolve({ active }) } };
    runInNewContext(read('site.js'), {
      document, navigator, messages, RELEASE: 'v009',
      matchLanguage: () => null, URLSearchParams, MessageChannel, setTimeout, clearTimeout,
      location: { protocol: 'https:', search: '', reload: () => reloads++ }
    });
    assert.equal(hint.dataset.text, 'updates');
    assert.equal(hint.textContent, messages.en.updates);
    assert.equal(checks, 0);
    await elements.update.onclick();
    assert.equal(checks, 1);
    assert.equal(reloads, busy ? 0 : 1);
    assert.equal(elements.updateStatus.textContent, messages.en.updated);
  }
});

test('reserve extra space below the top inset', () => {
  assert.match(read('index.html'), /viewport-fit=cover/);
  const css = read('style.css');
  assert.match(css, /calc\(env\(safe-area-inset-top,\s*0px\) \+ var\(--top-gap\)\)/);
  assert.match(css, /--top-gap:\s*[1-9]\d*px/);
});

test('localized public directory names (all 18 languages)', () => {
  const names = JSON.parse(read('tools/directory-names.json'));
  assert.equal(Object.keys(names).length, 18);
  validateDirectoryNames(names, 'kr-wolse-convert');
});

test('browser launches advance independently from installed windows, including offline retries', async () => {
  const scope = 'https://example.org/app/';
  const events = {}, state = { manual: 1, browser: 1 };
  let online = 2, checks = 0, broken = false;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key => ({
      match: async () => version(state[mode(key)]),
      addAll: async () => { if (broken) throw Error('offline'); state[mode(key)] = online; }
    }),
    match: async (file, { cacheName }) => new Response('<head></head><script src="./app.js"></script>' + state[mode(cacheName)])
  };
  const self = { registration: { scope }, addEventListener(k, fn) { events[k] = fn; } };
  runInNewContext(read('sw.js'), {
    self, caches, Request: class {}, Response, URL, setTimeout, clearTimeout,
    fetch: async () => { checks++; return version(online); }
  });
  async function open(search) {
    let result;
    events.fetch({ request: { url: scope + search, mode: 'navigate', method: 'GET' }, respondWith(p) { result = p; } });
    return (await result).text();
  }
  assert.match(await open('?lang=ko'), /navigator.standalone/);
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 0);
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 1);
  online = 3; broken = true;
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 2);
  broken = false;
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 2);
  assert.match(await open('?__launch=browser'), /__assets=browser.*3$/);
  assert.deepEqual(state, { manual: 1, browser: 3 });
});

test('one public GoatCounter visit, isolated from private URLs and offline use', () => {
  const entry = 'https://peterkuo.github.io/kr-wolse-convert/';
  const code = read('site.js').split('// Count public page visits only.')[1].split('// End page count.')[0];
  function simulate(url, online = true, frame = false) {
    const hits = [], handlers = new Set();
    const document = {
      visibilityState: 'hidden', title: 'private',
      addEventListener: (_, fn) => handlers.add(fn),
      removeEventListener: (_, fn) => handlers.delete(fn)
    };
    const self = {};
    runInNewContext(code.slice(code.indexOf('\n')), {
      location: new URL(url), navigator: { onLine: online }, window: { self, top: frame ? {} : self },
      document, fetch: (u, options) => { hits.push([new URL(u), options]); return Promise.reject(Error('blocked')); }
    });
    assert.equal(hits.length, 0);
    document.visibilityState = 'visible';
    for (let i = 0; i < 2; i++) for (const fn of handlers) fn();
    return hits;
  }
  for (const suffix of ['?lang=ko&room=private#private', 'index.html']) {
    const hits = simulate(entry + suffix);
    assert.equal(hits.length, 1);
    const [[u, options]] = hits;
    assert.equal(u.origin + u.pathname, 'https://taione.goatcounter.com/count');
    assert.deepEqual([...u.searchParams.keys()], ['p', 't', 'rnd']);
    assert.equal(u.searchParams.get('p'), '/kr-wolse-convert/');
    assert.equal(u.searchParams.get('t'), 'kr-wolse-convert');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.referrerPolicy, 'origin');
  }
  for (const addr of ['file:///kr-wolse-convert/index.html', 'http://localhost/kr-wolse-convert/',
    'https://example.org/kr-wolse-convert/', entry + 'other.html', entry + 'offline.html', entry + 'nested/']) {
    assert.equal(simulate(addr).length, 0);
  }
  assert.equal(simulate(entry, false).length, 0);
  assert.equal(simulate(entry, true, true).length, 0);
});

test('history stays on demand, separate from offline files and automatic upgrades', () => {
  const page = read('index.html'), worker = read('sw.js');
  assert.match(page, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="versions"[\s\S]*?<\/dialog>/);
  assert.match(page, /src="\.\/versions\.js"/);
  assert.ok(worker.includes("'./versions.js'"));
  assert.doesNotMatch(worker, /\.\/history\//);
  assert.doesNotMatch(read('offline.html'), /id="versions"|\.\/history\/|src="\.\/versions\.js"/);
  for (const t of Object.values(messages)) {
    for (const key of ['pastTitle', 'pastCurrent', 'pastHint', 'openPast', 'savePast', 'pastAll',
      'pastLoading', 'pastEmpty', 'pastUnavailable']) assert.ok(t[key]?.trim(), key);
  }
});

test('archive index is complete, newest first, with isolated, fixed, licensed copies', () => {
  const rows = JSON.parse(read('history/index.json'));
  const blocked = JSON.parse(read('tools/blocked-versions.json'));
  assert.ok(Array.isArray(rows) && Array.isArray(blocked));
  const files = ['index.json'];
  let previous = Infinity;
  for (const version of blocked) assert.match(version, /^v\d{3,}$/);
  for (const { version, date, commit } of rows) {
    assert.match(version, /^v\d{3,}$/);
    assert.ok(!blocked.includes(version), version + ' is blocked');
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(commit, /^[0-9a-f]{40}$/);
    const number = Number(version.slice(1));
    assert.ok(number > 0 && number < previous);
    previous = number;
    const file = version + '.html';
    files.push(file);
    const html = read('history/' + file);
    assert.ok(html.includes("const RELEASE = '" + version + "';"));
    assert.match(html, /Content-Security-Policy.*default-src 'none'/);
    assert.match(html, /MIT License/);
    assert.doesNotMatch(html, /serviceWorker|goatcounter|indexedDB|sessionStorage|\bfetch\s*\(/i);
    for (const call of html.matchAll(/localStorage\.\w+\((.*)/g)) {
      assert.ok(call[1].startsWith("'archive:kr-wolse-convert:" + version + ":' + "), file);
    }
  }
  assert.deepEqual(readdirSync('history').sort(), files.sort());
});

test('archive builder refuses networked, unlicensed or unsupported storage copies', () => {
  const html = read('offline.html'), license = read('LICENSE');
  const version = html.match(/const RELEASE = '(v\d+)';/)[1];
  assert.match(fixedHTML(html, version, license), /Content-Security-Policy/);
  assert.throws(() => fixedHTML(html + 'fetch(url)', version, license));
  assert.throws(() => fixedHTML(html, version, ''));
  assert.throws(() => fixedHTML(html + 'localStorage.clear()', version, license));
});

test('preview server allows every local asset referenced by index.html and sw.js', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) files.add(url);
  for (const f of files) {
    if (f === './') continue;
    const rel = f.replace(/^\.\//, '');
    assert.ok(isAllowedPreviewFile(rel), 'preview.mjs must allow ' + rel);
  }
});

test('qr.js helper must be called directly instead of QrEncode.encodeQR', () => {
  if (!existsSync('qr.js')) return;
  const targets = ['index.html', ...readdirSync('.').filter(f => f.endsWith('.js') && f !== 'qr.js')];
  for (const file of targets) {
    assert.doesNotMatch(read(file), /\bQrEncode\.encodeQR\b/, file + ' must call QrEncode(url, ...) directly');
  }
});

test('interactive controls with ids in index.html are wired in scripts', () => {
  const html = read('index.html');
  const scripts = readdirSync('.').filter(f => f.endsWith('.js') && f !== 'sw.js').map(read).join('\n');
  const dialogFormCloseIds = new Set(
    [...html.matchAll(/<form[^>]*method="dialog"[^>]*>[\s\S]*?<\/form>/gi)]
      .flatMap(m => [...m[0].matchAll(/<button\b[^>]*\bid="([^"]+)"/gi)].map(b => b[1]))
  );
  for (const [, tag, id] of html.matchAll(/<(button|select|input)\b[^>]*\bid="([^"]+)"/gi)) {
    if (dialogFormCloseIds.has(id)) continue;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wired = new RegExp(`(['"\`#])${escaped}\\b`).test(scripts);
    assert.ok(wired, `Orphan <${tag} id="${id}"> in index.html is never referenced by any script`);
  }
});

test('LAW_META matches descriptor and LAW-SPEC reviewDue contract', () => {
  const descriptor = JSON.parse(read('tools/calculator-kit/descriptor.json'));
  for (const key of ['region', 'taxYear', 'effectiveFrom', 'reviewDue', 'authority', 'officialUrl', 'timeZone']) {
    assert.equal(LAW_META[key], descriptor.LAW_META[key], `LAW_META.${key} drift`);
  }
  assert.equal(LAW_META.region, 'KR');
  assert.equal(LAW_META.reviewDue, '2027-01-01');
  assert.match(read('docs/LAW-SPEC.md'), /2027-01-01/);
});

test('calculator-kit deterministic engine satisfies all independent Oracle cases', () => {
  const descriptor = JSON.parse(read('tools/calculator-kit/descriptor.json'));
  const oracles = JSON.parse(read('tools/oracles/index.json'));
  const engine = createCalculatorEngine(descriptor);
  assert.ok(oracles.cases.length >= 13);
  for (const oc of oracles.cases) {
    const res = engine.evaluate(oc.input, oc.evaluationDate ? { evaluationDate: oc.evaluationDate } : {});
    assert.equal(res.actionsAllowed, true, oc.id + ' failed');
    for (const [k, exp] of Object.entries(oc.expected)) {
      const got = typeof res.snapshot.outputs[k] === 'bigint'
        ? res.snapshot.outputs[k].toString()
        : res.snapshot.outputs[k];
      assert.deepEqual(got, exp, `${oc.id}.${k}`);
    }
  }
});

test('non-destructive v1 to v2 migration with lossless v1 rollback mirror', () => {
  const map = new Map();
  const adapter = {
    get: k => (map.has(k) ? map.get(k) : null),
    set: (k, v) => { map.set(k, String(v)); return true; },
    remove: k => { map.delete(k); return true; }
  };
  map.set('kr-wolse-convert.state.v1', JSON.stringify({
    schemaVersion: 1, mode: 'w2j', jeonseDeposit: 40000, wolseDeposit: 8000,
    monthlyRent: 130, refJeonse: 40000, baseRate: 3.25, convRate: 5.25, loanRate: 4.1
  }));
  const ctrl = createRevisionSafeStorage({
    appId: 'kr-wolse-convert',
    legacyKey: 'kr-wolse-convert.state.v1',
    v2Key: 'kr-wolse-convert.state.v2',
    targetSchemaVersion: 2,
    defaultState: { schemaVersion: 2, mode: 'j2w', jeonseDeposit: 30000, wolseDeposit: 5000, monthlyRent: 110, refJeonse: 30000, baseRate: 3.25, convRate: 5.25, loanRate: 3.8 },
    validateV2: isValidV2State,
    transformV1ToV2,
    projectV2ToV1,
    adapter
  });
  const first = ctrl.load();
  assert.equal(first.status, 'migrated-v1-to-v2');
  assert.equal(first.state.mode, 'w2j');
  assert.equal(first.state.jeonseDeposit, 40000);
  const saved = ctrl.save({ ...first.state, loanRate: 4.5 });
  assert.equal(saved.saved, true);
  assert.equal(saved.mirrorSaved, true);
  const v1Mirrored = JSON.parse(map.get('kr-wolse-convert.state.v1'));
  assert.equal(v1Mirrored.loanRate, 4.5);
});
