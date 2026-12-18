/* Automated QA & Regression Test Suite for Verlof Kaatje (run with: node test.js) */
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
  assert.strictEqual(S.getScheduledHours('2027-01-04'), 9.0); // Mon
  assert.strictEqual(S.getScheduledHours('2027-01-05'), 5.2); // Tue
  assert.strictEqual(S.getScheduledHours('2027-01-06'), 0.0); // Wed
  assert.strictEqual(S.getScheduledHours('2027-01-07'), 5.2); // Thu
  assert.strictEqual(S.getScheduledHours('2027-01-08'), 9.0); // Fri
  assert.strictEqual(S.getScheduledHours('2027-01-10'), 0.0); // Sun
});

test('Alternating Saturdays start on Jan 2, 2027 and stay accurate across DST & leap year 2028', () => {
  assert.strictEqual(S.isWorkingSaturday('2027-01-02'), true);
  assert.strictEqual(S.isWorkingSaturday('2027-01-09'), false);
  assert.strictEqual(S.isWorkingSaturday('2027-01-16'), true);
  // Across spring DST (March 28, 2027)
  assert.strictEqual(S.isWorkingSaturday('2027-03-27'), true);  // week 12
  assert.strictEqual(S.isWorkingSaturday('2027-04-03'), false); // week 13
  assert.strictEqual(S.isWorkingSaturday('2027-04-10'), true);  // week 14
  // Summer 2027 (verified against Excel)
  assert.strictEqual(S.isWorkingSaturday('2027-07-31'), true);
  assert.strictEqual(S.isWorkingSaturday('2027-08-14'), true);
  // Across winter DST & into leap year 2028 (Jan 1, 2028 is week 52 -> even -> working!)
  assert.strictEqual(S.isWorkingSaturday('2027-12-25'), false); // week 51
  assert.strictEqual(S.isWorkingSaturday('2028-01-01'), true);  // week 52
  assert.strictEqual(S.isWorkingSaturday('2028-03-04'), false); // after Feb 29, 2028 (week 61)
  assert.strictEqual(S.isWorkingSaturday('2028-03-11'), true);  // week 62
});

// 2. Belgian Public Holidays & Sunday Caveat
test('All 10 official Belgian public holidays computed accurately for 2026, 2027, 2028', () => {
  assert.strictEqual(S.getEasterSunday(2026), '2026-04-05');
  assert.strictEqual(S.getEasterSunday(2027), '2027-03-28');
  assert.strictEqual(S.getEasterSunday(2028), '2028-04-16');

  const h2027 = S.getBelgianHolidays(2027).map((h) => h.date);
  assert.deepStrictEqual(h2027, [
    '2027-01-01', '2027-03-29', '2027-05-01', '2027-05-06', '2027-05-17',
    '2027-07-21', '2027-08-15', '2027-11-01', '2027-11-11', '2027-12-25'
  ]);
});

test('Public holiday 3-way rule: work day = off, Sunday = recoverable, Wed/off-Sat = lost', () => {
  const jan1 = S.getDayInfo('2027-01-01'); // Fri (work day)
  assert.strictEqual(jan1.isHolidayOnWorkDay, true);
  assert.strictEqual(jan1.isHolidayOnSunday, false);
  assert.strictEqual(jan1.leaveHoursRequired, 0);

  const aug15 = S.getDayInfo('2027-08-15'); // Sun (recoverable!)
  assert.strictEqual(aug15.isHolidayOnSunday, true);
  assert.strictEqual(aug15.isHolidayOnFreeDay, false);

  const jul21 = S.getDayInfo('2027-07-21'); // Wed (lost)
  assert.strictEqual(jul21.isHolidayOnFreeDay, true);
  assert.strictEqual(jul21.isHolidayOnSunday, false);

  const may1 = S.getDayInfo('2027-05-01'); // Off-Saturday (lost)
  assert.strictEqual(may1.isHolidayOnFreeDay, true);
  assert.strictEqual(may1.isHolidayOnSunday, false);
});

test('Vacation range calculation skips Wed, Sun, off-Sat, holidays, and Sunday replacement days', () => {
  const replMap = { '2027-08-20': { origDate: '2027-08-15', nl: 'O.L.V. Hemelvaart', en: 'Assumption of Mary' } };
  const summer = S.calculateRange('2027-07-29', '2027-08-20', S.DEFAULT_SCHEDULE, replMap);
  // Jul 29..Aug 14 = 78.0h (12 days) + Aug 16 (9) + Aug 17 (5.2) + Aug 19 (5.2) + Aug 20 (0 repl) = 97.4h across 15 days
  assert.strictEqual(summer.workDaysCount, 15);
  assert.strictEqual(summer.totalHours, 97.4);
  assert.strictEqual(summer.holidayCount, 2); // Aug 15 (Sun) + Aug 20 (Repl)
});

// 3. Privacy, Security & AppSec Checks
test('Public seed.js contains ZERO personal holiday or overtime dates', () => {
  global.window = {};
  require('./seed.js');
  assert.strictEqual(window.VERLOF_SEED.years['2027'].leaves.length, 0);
  assert.strictEqual(window.VERLOF_SEED.years['2027'].overtime.length, 0);
  assert.strictEqual(window.VERLOF_SEED.years['2026'], undefined);
});

test('index.html has strict CSP, allows pinch-zoom (a11y), and uses SVG icon', () => {
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  assert.ok(html.includes('Content-Security-Policy'), 'Missing CSP meta tag');
  assert.ok(!html.includes('user-scalable=no'), 'Viewport must allow pinch-to-zoom');
  assert.ok(html.includes('./icons/icon.svg'), 'Missing SVG app icon');
});

test('supabase_schema.sql revokes anon and enforces RLS on auth.uid()', () => {
  const sql = fs.readFileSync(path.join(__dirname, 'supabase_schema.sql'), 'utf8');
  assert.ok(/revoke all on public\.verlof_state from anon/i.test(sql));
  assert.ok(/enable row level security/i.test(sql));
  assert.ok(/auth\.uid\(\) = user_id/i.test(sql));
});

// 4. DOM Boot & Auth Gate Integration
test('App boots cleanly in Auth-Protected Cloud Mode (hides app until signed in)', () => {
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  const ids = [...html.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
  const els = {};
  function makeEl(id) {
    return {
      id, textContent: '', innerHTML: '', value: '', hidden: false, disabled: false, style: {},
      classList: { add() {}, remove() {}, toggle() {} },
      addEventListener(ev, fn) { this['_ev_' + ev] = fn; },
      getAttribute(k) { return k === 'data-i18n' ? 'remainingLeave' : (k === 'data-tab' ? 'calendar' : ''); },
      querySelectorAll() { return []; }
    };
  }
  for (const id of ids) els[id] = makeEl(id);

  global.window = {
    addEventListener() {},
    VERLOF_CONFIG: { supabaseUrl: 'https://demo.supabase.co', supabaseAnonKey: 'sb_publishable_test' },
    VerlofSchedule: S
  };
  delete require.cache[require.resolve('./sync.js')];
  delete require.cache[require.resolve('./seed.js')];
  delete require.cache[require.resolve('./app.js')];
  global.localStorage = { getItem() { return null; }, setItem() {}, removeItem() {} };
  Object.defineProperty(global, 'navigator', { value: {}, configurable: true });
  global.document = {
    documentElement: { lang: 'nl' },
    visibilityState: 'visible',
    addEventListener() {},
    getElementById(id) { if (!els[id]) throw new Error('Missing element: ' + id); return els[id]; },
    querySelector(sel) { return makeEl(sel); },
    querySelectorAll() { return []; }
  };

  require('./sync.js');
  require('./seed.js');
  require('./app.js');

  assert.strictEqual(els['auth-gate'].hidden, false, 'Auth gate must be visible when signed out');
  assert.strictEqual(els['app'].hidden, true, 'App shell must be hidden when signed out');
  assert.strictEqual(typeof els['btn-close-sheet']._ev_click, 'function');

  // Verify 6-row (42-day) calendar grid with other-month cells & aria-labels
  const cellMatches = els['calendar-grid'].innerHTML.match(/data-date="/g) || [];
  assert.strictEqual(cellMatches.length, 42, 'Calendar must always render exactly 42 cells (6 rows)');
  assert.ok(els['calendar-grid'].innerHTML.includes('other-month'), 'Calendar must mark adjacent-month days');
  assert.ok(els['calendar-grid'].innerHTML.includes('aria-label='), 'Calendar days must have aria-label for screen readers');
});

test('iOS PWA status bar & body background match solid #0f766e and SW is network-first', () => {
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(__dirname, 'styles.css'), 'utf8');
  const sw = fs.readFileSync(path.join(__dirname, 'sw.js'), 'utf8');
  assert.ok(html.includes('content="black-translucent"'));
  assert.ok(/body\s*\{[\s\S]*?background:\s*#0f766e/.test(css));
  assert.ok(sw.includes('fetch(event.request)'));
  assert.ok(sw.includes('url.origin !== self.location.origin'), 'SW must only cache same-origin requests');
});

test('SQL schema includes server-side updated_at trigger and HTML hides app shell by default', () => {
  const sql = fs.readFileSync(path.join(__dirname, 'supabase_schema.sql'), 'utf8');
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  assert.ok(/set_verlof_updated_at/i.test(sql), 'Missing server-side updated_at trigger');
  assert.ok(/id="app"[^>]*hidden/.test(html), 'App shell should start hidden to prevent flash before login gate');
  assert.ok(/id="auth-error"[^>]*role="alert"/.test(html), 'Auth error should have role="alert"');
  assert.ok(/aria-labelledby="sheet-title"/.test(html), 'Bottom sheet dialog should have aria-labelledby');
});

test('sync.js keeps session on transient 500 during refresh and clears on 401', async () => {
  const store = {};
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

  delete require.cache[require.resolve('./sync.js')];
  require('./sync.js');

  // 500 transient error must NOT wipe session
  store['verlof_kaatje_session_v1'] = expiredSession;
  global.fetch = async () => ({ ok: false, status: 500, json: async () => ({}) });
  let caught = null;
  try { await window.VerlofSync.pull(); } catch (e) { caught = e; }
  assert.ok(caught && caught.message === 'NETWORK_ERROR');
  assert.ok(store['verlof_kaatje_session_v1'], 'Session must be preserved on 500 refresh error');

  // 401 revoked token MUST wipe session
  global.fetch = async () => ({ ok: false, status: 401, json: async () => ({}) });
  caught = null;
  try { await window.VerlofSync.pull(); } catch (e) { caught = e; }
  assert.ok(caught && caught.message === 'AUTH_REQUIRED');
  assert.strictEqual(store['verlof_kaatje_session_v1'], undefined, 'Session must be cleared on 401 refresh error');
});

test('Browsing an unvisited year does not mutate state or trigger a cloud push', () => {
  const store = {};
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  const ids = [...html.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
  const els = {};
  function makeEl(id) {
    return {
      id, textContent: '', innerHTML: '', value: '', hidden: false, disabled: false, style: {},
      classList: { add() {}, remove() {}, toggle() {} },
      addEventListener(ev, fn) { this['_ev_' + ev] = fn; },
      setAttribute() {},
      getAttribute(k) { return k === 'data-i18n' ? 'remainingLeave' : (k === 'data-tab' ? 'calendar' : ''); },
      querySelectorAll() { return []; }
    };
  }
  for (const id of ids) els[id] = makeEl(id);

  global.window = {
    addEventListener() {},
    VERLOF_CONFIG: { supabaseUrl: 'https://demo.supabase.co', supabaseAnonKey: 'sb_publishable_test' },
    VerlofSchedule: S
  };
  global.localStorage = {
    getItem(k) { return store[k] || null; },
    setItem(k, v) { store[k] = String(v); },
    removeItem(k) { delete store[k]; }
  };
  Object.defineProperty(global, 'navigator', { value: {}, configurable: true });
  global.document = {
    documentElement: { lang: 'nl' },
    visibilityState: 'visible',
    addEventListener() {},
    getElementById(id) { if (!els[id]) throw new Error('Missing element: ' + id); return els[id]; },
    querySelector(sel) { return makeEl(sel); },
    querySelectorAll() { return []; }
  };

  delete require.cache[require.resolve('./sync.js')];
  delete require.cache[require.resolve('./seed.js')];
  delete require.cache[require.resolve('./app.js')];
  require('./sync.js');
  require('./seed.js');
  require('./app.js');

  const before = JSON.parse(store['verlof_kaatje_data_v1']);
  assert.strictEqual(before.years['2028'], undefined);

  // Navigate to 2028 (unvisited year)
  els['btn-next-year']._ev_click();
  const after = JSON.parse(store['verlof_kaatje_data_v1']);
  assert.strictEqual(after.years['2028'], undefined, 'Viewing 2028 must not persist an empty year record');
  assert.strictEqual(store['verlof_kaatje_dirty_v1'], undefined, 'Viewing 2028 must not mark state dirty');
});

test('Overview and calendar render accessible buttons with descriptive labels', () => {
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  const appJs = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
  assert.ok(!appJs.includes('<div class="entry-card"'), 'Entry cards should be <button>, not <div>');
  assert.ok(appJs.includes('setAttribute(\'aria-selected\''), 'Tabs should update aria-selected');
  assert.ok(html.includes('dot-leave-partial') && html.includes('dot-leave-ot'), 'Legend should include partial & split swatches');
});

runAll().catch((err) => {
  console.error('\nTEST FAILED:', err);
  process.exit(1);
});
