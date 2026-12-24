/* Automated QA & Regression Test Suite for Verlof Kaatje (run with: npm test / node test.js) */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const S = require('./schedule.js');

let passed = 0;
const queue = [];
function test(name, fn) {
  queue.push({ name, fn });
}

function makeDomEnv(store = {}) {
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  const ids = [...html.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
  const els = {};
  function makeEl(id) {
    return {
      id, textContent: '', innerHTML: '', value: '', hidden: false, disabled: false, style: {},
      classList: {
        _set: new Set(),
        add(c) { this._set.add(c); },
        remove(c) { this._set.delete(c); },
        toggle(c, force) {
          if (force === undefined) { if (this._set.has(c)) this._set.delete(c); else this._set.add(c); }
          else if (force) this._set.add(c);
          else this._set.delete(c);
        },
        contains(c) { return this._set.has(c); }
      },
      addEventListener(ev, fn) { this['_ev_' + ev] = fn; },
      setAttribute(k, v) { this['_attr_' + k] = v; },
      removeAttribute(k) { delete this['_attr_' + k]; },
      getAttribute(k) {
        if (this['_attr_' + k] !== undefined) return this['_attr_' + k];
        return k === 'data-i18n' ? 'remainingLeave' : (k === 'data-tab' ? 'calendar' : '');
      },
      focus() {},
      querySelectorAll() { return []; }
    };
  }
  for (const id of ids) els[id] = makeEl(id);

  const prev = {
    window: global.window,
    document: global.document,
    localStorage: global.localStorage,
    navigator: global.navigator,
    fetch: global.fetch
  };

  global.window = {
    addEventListener() {},
    location: { reload() {} },
    VERLOF_CONFIG: { supabaseUrl: 'https://demo.supabase.co', supabaseAnonKey: 'sb_publishable_test' },
    VerlofSchedule: S
  };
  global.localStorage = {
    getItem(k) { return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null; },
    setItem(k, v) { store[k] = String(v); },
    removeItem(k) { delete store[k]; }
  };
  Object.defineProperty(global, 'navigator', { value: {}, configurable: true });
  global.document = {
    documentElement: { lang: 'nl' },
    body: { classList: makeEl('body').classList },
    visibilityState: 'visible',
    activeElement: null,
    addEventListener() {},
    getElementById(id) { if (!els[id]) els[id] = makeEl(id); return els[id]; },
    querySelector(sel) { return makeEl(sel); },
    querySelectorAll() { return []; }
  };

  delete require.cache[require.resolve('./sync.js')];
  delete require.cache[require.resolve('./seed.js')];
  delete require.cache[require.resolve('./app.js')];
  require('./sync.js');
  require('./seed.js');
  require('./app.js');

  return {
    els,
    store,
    debug: global.window.VerlofAppDebug,
    cleanup() {
      global.window = prev.window;
      global.document = prev.document;
      global.localStorage = prev.localStorage;
      if (prev.navigator !== undefined) {
        Object.defineProperty(global, 'navigator', { value: prev.navigator, configurable: true });
      }
      global.fetch = prev.fetch;
    }
  };
}

async function runAll() {
  console.log('Running Verlof Kaatje QA Suite...\n');
  for (const t of queue) {
    await t.fn();
    passed++;
    console.log(`  ✓ ${t.name}`);
  }
  console.log(`\nALL ${passed} TESTS PASSED!`);
}

// 1. Schedule & Alternating Saturdays
test('Weekday schedule matches pharmacy contract (9 / 5.2 / 0 / 5.2 / 9 / 0)', () => {
  assert.strictEqual(S.getScheduledHours('2027-01-04'), 9.0);
  assert.strictEqual(S.getScheduledHours('2027-01-05'), 5.2);
  assert.strictEqual(S.getScheduledHours('2027-01-06'), 0.0);
  assert.strictEqual(S.getScheduledHours('2027-01-07'), 5.2);
  assert.strictEqual(S.getScheduledHours('2027-01-08'), 9.0);
  assert.strictEqual(S.getScheduledHours('2027-01-10'), 0.0);
});

test('Alternating Saturdays start on Jan 2, 2027 and stay accurate across DST & leap year 2028', () => {
  assert.strictEqual(S.isWorkingSaturday('2027-01-02'), true);
  assert.strictEqual(S.isWorkingSaturday('2027-01-09'), false);
  assert.strictEqual(S.isWorkingSaturday('2027-01-16'), true);
  assert.strictEqual(S.isWorkingSaturday('2027-03-27'), true);
  assert.strictEqual(S.isWorkingSaturday('2027-04-03'), false);
  assert.strictEqual(S.isWorkingSaturday('2027-04-10'), true);
  assert.strictEqual(S.isWorkingSaturday('2027-07-31'), true);
  assert.strictEqual(S.isWorkingSaturday('2027-08-14'), true);
  assert.strictEqual(S.isWorkingSaturday('2027-12-25'), false);
  assert.strictEqual(S.isWorkingSaturday('2028-01-01'), true);
  assert.strictEqual(S.isWorkingSaturday('2028-03-04'), false);
  assert.strictEqual(S.isWorkingSaturday('2028-03-11'), true);
  assert.strictEqual(S.getNextWorkingSaturday('2027-01-03'), '2027-01-16');
});

// 2. Belgian Public Holidays, Sunday Rule & Validation
test('All 10 official Belgian public holidays computed accurately for 2026, 2027, 2028 (NL/EN/FR)', () => {
  assert.strictEqual(S.getEasterSunday(2026), '2026-04-05');
  assert.strictEqual(S.getEasterSunday(2027), '2027-03-28');
  assert.strictEqual(S.getEasterSunday(2028), '2028-04-16');

  const h2027 = S.getBelgianHolidays(2027);
  assert.deepStrictEqual(h2027.map((h) => h.date), [
    '2027-01-01', '2027-03-29', '2027-05-01', '2027-05-06', '2027-05-17',
    '2027-07-21', '2027-08-15', '2027-11-01', '2027-11-11', '2027-12-25'
  ]);
  assert.ok(h2027.every((h) => h.nl && h.en && h.fr), 'Every holiday must have NL, EN, and FR labels');
});

test('Public holiday 3-way rule: work day = off, Sunday = recoverable, Wed/off-Sat = lost', () => {
  const jan1 = S.getDayInfo('2027-01-01');
  assert.strictEqual(jan1.isHolidayOnWorkDay, true);
  assert.strictEqual(jan1.isHolidayOnSunday, false);
  assert.strictEqual(jan1.leaveHoursRequired, 0);

  const aug15 = S.getDayInfo('2027-08-15');
  assert.strictEqual(aug15.isHolidayOnSunday, true);
  assert.strictEqual(aug15.isHolidayOnFreeDay, false);

  const jul21 = S.getDayInfo('2027-07-21');
  assert.strictEqual(jul21.isHolidayOnFreeDay, true);
  assert.strictEqual(jul21.isHolidayOnSunday, false);

  const may1 = S.getDayInfo('2027-05-01');
  assert.strictEqual(may1.isHolidayOnFreeDay, true);
  assert.strictEqual(may1.isHolidayOnSunday, false);
});

test('validateReplacementDate rejects Wed, Sun, holidays, invalid dates, and duplicates', () => {
  const existing = { '2027-08-20': { origDate: '2027-08-15' } };
  assert.strictEqual(S.validateReplacementDate('2027-08-15', '2027-02-30', S.DEFAULT_SCHEDULE, existing).ok, false);
  assert.strictEqual(S.validateReplacementDate('2027-08-15', '2027-08-18', S.DEFAULT_SCHEDULE, existing).reason, 'not_work_day'); // Wed
  assert.strictEqual(S.validateReplacementDate('2027-08-15', '2027-08-22', S.DEFAULT_SCHEDULE, existing).reason, 'not_work_day'); // Sun
  assert.strictEqual(S.validateReplacementDate('2027-08-15', '2027-11-11', S.DEFAULT_SCHEDULE, existing).reason, 'is_holiday');
  assert.strictEqual(S.validateReplacementDate('2027-11-01', '2027-08-20', S.DEFAULT_SCHEDULE, existing).reason, 'already_replaced');
  assert.strictEqual(S.validateReplacementDate('2027-08-15', '2027-08-20', S.DEFAULT_SCHEDULE, existing).ok, true); // editing self
  assert.strictEqual(S.validateReplacementDate('2027-08-15', '2027-08-23', S.DEFAULT_SCHEDULE, existing).ok, true); // Mon
});

test('Vacation range calculation skips Wed, Sun, off-Sat, holidays, and crosses Dec 31 -> Jan 1', () => {
  const replMap = { '2027-08-20': { origDate: '2027-08-15', nl: 'O.L.V. Hemelvaart', en: 'Assumption of Mary', fr: 'Assomption' } };
  const summer = S.calculateRange('2027-07-29', '2027-08-20', S.DEFAULT_SCHEDULE, replMap);
  assert.strictEqual(summer.workDaysCount, 15);
  assert.strictEqual(summer.totalHours, 97.4);
  assert.strictEqual(summer.holidayCount, 2);

  // Dec 30 2027 (Thu 5.2), Dec 31 (Fri 9.0), Jan 1 2028 (Sat holiday = 0), Jan 2 (Sun = 0), Jan 3 (Mon 9.0)
  const cross = S.calculateRange('2027-12-30', '2028-01-03', S.DEFAULT_SCHEDULE, {});
  assert.strictEqual(cross.workDaysCount, 3);
  assert.strictEqual(cross.totalHours, 23.2);
  assert.strictEqual(cross.holidayCount, 1);
});

// 3. Privacy, Security & AppSec Checks
test('Public seed.js contains ZERO personal holiday or overtime dates', () => {
  const prevWin = global.window;
  global.window = {};
  delete require.cache[require.resolve('./seed.js')];
  require('./seed.js');
  assert.strictEqual(global.window.VERLOF_SEED.years['2027'].leaves.length, 0);
  assert.strictEqual(global.window.VERLOF_SEED.years['2027'].overtime.length, 0);
  assert.strictEqual(global.window.VERLOF_SEED.years['2026'], undefined);
  global.window = prevWin;
});

test('index.html has strict CSP without unsafe-inline, allows pinch-zoom, and avoids inline styles', () => {
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  const appJs = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
  assert.ok(html.includes('Content-Security-Policy'), 'Missing CSP meta tag');
  assert.ok(html.includes("style-src 'self';"), 'CSP style-src should not allow unsafe-inline');
  assert.ok(!html.includes('style="'), 'index.html must not contain inline style attributes');
  assert.ok(!appJs.includes('style="'), 'app.js templates must not contain inline style attributes');
  assert.ok(!html.includes('user-scalable=no'), 'Viewport must allow pinch-to-zoom');
  assert.ok(html.includes('./icons/icon.svg'), 'Missing SVG app icon');
  assert.ok(!html.includes('woensdag, zondag of vrije zaterdag'), 'Stale Sunday rule copy must be removed from HTML');
});

test('supabase_schema.sql and migration revoke anon, enforce RLS, and set empty search_path', () => {
  for (const rel of ['supabase_schema.sql', 'migrations/001_initial_schema.sql']) {
    const sql = fs.readFileSync(path.join(__dirname, rel), 'utf8');
    assert.ok(/revoke all on public\.verlof_state from anon/i.test(sql), rel);
    assert.ok(/enable row level security/i.test(sql), rel);
    assert.ok(/auth\.uid\(\) = user_id/i.test(sql), rel);
    assert.ok(/set_verlof_updated_at/i.test(sql), rel);
    assert.ok(/set search_path = ''/i.test(sql), `Missing search_path hardening in ${rel}`);
  }
});

test('No hardcoded personal local paths remain in documentation', () => {
  const setup = fs.readFileSync(path.join(__dirname, 'SUPABASE_SETUP.md'), 'utf8');
  const readme = fs.readFileSync(path.join(__dirname, 'README.md'), 'utf8');
  assert.ok(!setup.includes('/home/'), 'SUPABASE_SETUP.md must not leak local paths');
  assert.ok(!readme.includes('toggle in the header'), 'README must reflect language toggle inside Settings');
});

// 4. DOM Boot, Default Date, Security, Cross-Year, Leave Types & Exports
test('App boots cleanly in Auth-Protected Cloud Mode on current month/year with 42-cell grid', () => {
  const env = makeDomEnv();
  try {
    assert.strictEqual(env.els['auth-gate'].hidden, false);
    assert.strictEqual(env.els['app'].hidden, true);
    const now = new Date();
    assert.strictEqual(env.debug.getCurrentView().year, now.getFullYear());
    assert.strictEqual(env.debug.getCurrentView().month, now.getMonth());
    const cellMatches = env.els['calendar-grid'].innerHTML.match(/data-date="/g) || [];
    assert.strictEqual(cellMatches.length, 42);
    assert.ok(env.els['calendar-grid'].innerHTML.includes('other-month'));
    assert.ok(env.els['calendar-grid'].innerHTML.includes('aria-label='));
  } finally {
    env.cleanup();
  }
});

test('validateBackupData rejects XSS/malformed payloads and accepts valid backups', () => {
  const env = makeDomEnv();
  try {
    const ok = {
      version: 2,
      lang: 'fr',
      schedule: S.DEFAULT_SCHEDULE,
      years: {
        '2027': {
          budget: 121,
          overtimeCarry: 2.5,
          holidayReplacements: { '2027-08-15': '2027-08-20' },
          leaves: [{ date: '2027-07-01', hours: 5.2, note: 'Test', type: 'adv' }],
          overtime: [{ id: 'ot-abc-123', date: '2027-07-02', hours: 3.5, note: 'Extra' }]
        }
      }
    };
    assert.strictEqual(env.debug.validateBackupData(ok), true);

    const badId = JSON.parse(JSON.stringify(ok));
    badId.years['2027'].overtime[0].id = 'x" onclick="alert(1)';
    assert.strictEqual(env.debug.validateBackupData(badId), false);

    const badDate = JSON.parse(JSON.stringify(ok));
    badDate.years['2027'].leaves[0].date = '2027-02-30';
    assert.strictEqual(env.debug.validateBackupData(badDate), false);

    const badHrs = JSON.parse(JSON.stringify(ok));
    badHrs.years['2027'].leaves[0].hours = 99;
    assert.strictEqual(env.debug.validateBackupData(badHrs), false);
  } finally {
    env.cleanup();
  }
});

test('Leave types only deduct statutory verlof from budget; cross-year replacements & mergeStates work', () => {
  const seedData = {
    version: 2,
    lang: 'nl',
    schedule: S.DEFAULT_SCHEDULE,
    years: {
      '2027': {
        budget: 121,
        overtimeCarry: 0,
        holidayReplacements: { '2027-08-15': '2028-01-03' },
        leaves: [
          { date: '2027-07-01', hours: 5.2, note: 'Vakantie' },
          { date: '2027-07-02', hours: 9.0, note: 'Ziek', type: 'ziekte' }
        ],
        overtime: [{ id: 'ot-1', date: '2027-07-05', hours: 2.0, note: '=SUM(A1)' }]
      }
    }
  };
  const env = makeDomEnv({ verlof_kaatje_data_v1: JSON.stringify(seedData) });
  try {
    const stats = env.debug.getYearStats(2027);
    assert.strictEqual(stats.used, 5.2, 'Sick leave must not deduct statutory leave budget');
    assert.strictEqual(stats.otherLeave, 9.0);
    assert.strictEqual(stats.remaining, 115.8);

    // Cross-year replacement from 2027 appears when reading 2028
    const repl2028 = env.debug.getReplacementForMap(2028);
    assert.ok(repl2028['2028-01-03'], '2027 Sunday holiday moved to 2028-01-03 must appear in 2028');
    assert.strictEqual(repl2028['2028-01-03'].origYear, 2027);

    // CSV uses NL comma decimal & neutralizes formula injection & includes replacement row
    const csv = env.debug.buildCSVContent(2027);
    assert.ok(csv.includes('115,8'), 'NL CSV should format decimals with comma');
    assert.ok(csv.includes('"\'=SUM(A1)"'), 'CSV must neutralize formula injection');
    assert.ok(csv.includes('Vervangingsfeestdag'), 'CSV should include Sunday replacement holidays');

    // ICS export contains valid VCALENDAR / VEVENT entries (RFC 5545 escapes commas)
    const ics = env.debug.buildICSContent(2027);
    assert.ok(ics.startsWith('BEGIN:VCALENDAR'));
    assert.ok(ics.includes('SUMMARY:Wettelijk verlof (-5\\,2 u)'));
    assert.ok(ics.includes('UID:worksat-2027-01-02@verlof-kaatje'));

    // Conflict merge unions leaves by date and overtime by id
    const cloud = JSON.parse(JSON.stringify(seedData));
    cloud.years['2027'].overtime.push({ id: 'ot-2', date: '2027-07-06', hours: 1.5, note: 'Cloud' });
    const local = JSON.parse(JSON.stringify(seedData));
    local.years['2027'].leaves.push({ date: '2027-07-08', hours: 5.2, note: 'Local' });
    const merged = env.debug.mergeStates(local, cloud);
    assert.strictEqual(merged.years['2027'].leaves.length, 3);
    assert.strictEqual(merged.years['2027'].overtime.length, 2);
  } finally {
    env.cleanup();
  }
});

test('iOS PWA status bar, body background, split manifest icons, and SW timeout + asset integrity', () => {
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(__dirname, 'styles.css'), 'utf8');
  const sw = fs.readFileSync(path.join(__dirname, 'sw.js'), 'utf8');
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, 'manifest.json'), 'utf8'));

  assert.ok(html.includes('content="black-translucent"'));
  assert.ok(/body\s*\{[\s\S]*?background:\s*#0f766e/.test(css));
  assert.ok(sw.includes('fetchWithTimeout(event.request)'));
  assert.ok(sw.includes('url.origin !== self.location.origin'));
  assert.ok(manifest.icons.some((i) => i.purpose === 'maskable'), 'Manifest must have dedicated maskable icon');
  assert.ok(manifest.icons.every((i) => i.purpose !== 'any maskable'), 'Icons must not combine any and maskable');

  const assetsMatch = sw.match(/const ASSETS = \[([\s\S]*?)\];/);
  assert.ok(assetsMatch, 'Could not parse ASSETS in sw.js');
  const assets = [...assetsMatch[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  for (const a of assets) {
    if (a === './') continue;
    assert.ok(fs.existsSync(path.join(__dirname, a)), `SW asset missing on disk: ${a}`);
  }
});

test('sync.js keeps session on transient 500 during refresh and clears on 401', async () => {
  const store = {};
  const prevLS = global.localStorage;
  const prevWin = global.window;
  const prevFetch = global.fetch;

  global.localStorage = {
    getItem(k) { return store[k] || null; },
    setItem(k, v) { store[k] = String(v); },
    removeItem(k) { delete store[k]; }
  };
  global.window = {
    VERLOF_CONFIG: { supabaseUrl: 'https://demo.supabase.co', supabaseAnonKey: 'sb_publishable_test' }
  };
  const expiredSession = JSON.stringify({
    access_token: 'old',
    refresh_token: 'rt-123',
    expires_at: Date.now() - 1000,
    user: { id: 'u1', email: 'test@example.be' }
  });

  try {
    delete require.cache[require.resolve('./sync.js')];
    require('./sync.js');

    store['verlof_kaatje_session_v1'] = expiredSession;
    global.fetch = async () => ({ ok: false, status: 500, json: async () => ({}) });
    let caught = null;
    try { await global.window.VerlofSync.pull(); } catch (e) { caught = e; }
    assert.ok(caught && caught.message === 'NETWORK_ERROR');
    assert.ok(store['verlof_kaatje_session_v1']);

    global.fetch = async () => ({ ok: false, status: 401, json: async () => ({}) });
    caught = null;
    try { await global.window.VerlofSync.pull(); } catch (e) { caught = e; }
    assert.ok(caught && caught.message === 'AUTH_REQUIRED');
    assert.strictEqual(store['verlof_kaatje_session_v1'], undefined);
  } finally {
    global.localStorage = prevLS;
    global.window = prevWin;
    global.fetch = prevFetch;
  }
});

test('Browsing an unvisited year does not mutate state or trigger a cloud push', () => {
  const env = makeDomEnv();
  try {
    const before = JSON.parse(env.store['verlof_kaatje_data_v1']);
    assert.strictEqual(before.years['2032'], undefined);
    for (let i = 0; i < 6; i++) env.els['btn-next-year']._ev_click();
    const after = JSON.parse(env.store['verlof_kaatje_data_v1']);
    assert.strictEqual(after.years['2032'], undefined);
    assert.strictEqual(env.store['verlof_kaatje_dirty_v1'], undefined);
  } finally {
    env.cleanup();
  }
});

test('Overview and calendar render accessible buttons, escaped attrs, and no native confirm()', () => {
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  const appJs = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
  assert.ok(!appJs.includes('<div class="entry-card"'));
  assert.ok(!appJs.includes('confirm('), 'Replace native confirm() with in-app sheet');
  assert.ok(appJs.includes('data-ot-id="${escapeHtml(item.id)}"'), 'OT ids must be escaped in HTML attributes');
  assert.ok(appJs.includes('data-del-ot="${escapeHtml(o.id)}"'), 'Delete OT ids must be escaped in HTML attributes');
  assert.ok(appJs.includes("setAttribute('aria-selected'"));
  assert.ok(html.includes('dot-leave-partial') && html.includes('dot-leave-ot'));
  assert.ok(html.includes('id="sr-announce"'));
});

runAll().catch((err) => {
  console.error('\nTEST FAILED:', err);
  process.exit(1);
});
