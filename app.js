/* Verlof Kaatje — Main App Controller */
(function () {
  'use strict';

  const STORAGE_KEY = 'verlof_kaatje_data_v1';
  const DIRTY_KEY = 'verlof_kaatje_dirty_v1';
  const LAST_SYNC_KEY = 'verlof_kaatje_last_sync_v1';
  const S = window.VerlofSchedule;
  const Sync = window.VerlofSync;

  const I18N = {
    nl: {
      appTitle: 'Verlof K',
      languageTitle: 'Taal',
      unit: 'u',
      remainingLeave: 'Resterend verlof',
      remainingOvertime: 'Resterend overuren',
      tapToManage: 'Tik voor overzicht ›',
      takeLeaveBtn: 'Verlof nemen',
      logOvertimeBtn: 'Overuren',
      tapDayHint: 'Tip: tik op een dag in de kalender om direct verlof of overuren in te vullen.',
      singleDay: '1 dag',
      multiDay: 'Meerdere dagen',
      pickDate: 'Kies datum',
      used: 'Opgenomen',
      budget: 'Totaal',
      overtime: 'Overuren',
      today: 'Vandaag',
      legLeave: 'Verlof',
      legLeavePartial: 'Deels verlof',
      legOtOff: 'Vrij (overuren)',
      legLeaveOt: 'Verlof + overuren',
      legOtAdd: '+ Overuren',
      legWorkSat: 'Werkzat.',
      legHolWork: 'Feestdag',
      legHolFree: 'Feestdag op vrije dag',
      legOvertime: 'Overuren',
      planVacation: 'Vakantie / reeks plannen',
      leaveHours: 'Verlofuren',
      addOvertime: 'Overuren toevoegen',
      holidayRuleNote: 'Valt een Belgische feestdag op woensdag of een vrije zaterdag, dan vervalt ze. Uitzondering: valt een feestdag op een zondag, dan mag ze op een andere werkdag worden opgenomen!',
      holidaySundayAlert: 'Belgische feestdag op een zondag — je mag deze vervangingsfeestdag op een andere werkdag opnemen!',
      holidayReplAlert: (name, origDate) => `Vervangingsfeestdag voor ${name} (${origDate}) — je bent automatisch vrij (0 u verlof).`,
      replDateLabel: 'Opnemen op (vervangingsdag)',
      saveRepl: 'Vervangingsdag opslaan',
      clearRepl: 'Vervangingsdag wissen',
      useSundayHol: (name) => `★ Vervangingsfeestdag: ${name} (0 u)`,
      replShort: '★ Verv.',
      holBadgeSundayPlanned: (dt) => `Verv. ${dt}`,
      holBadgeSundayOpen: 'Zondag · Te plannen',
      holSummary: (workCnt, savedH, sunCnt, freeCnt) =>
        `${workCnt} op werkdagen (${fmtH(savedH)} vrij) · ${sunCnt} op zondag (opneembaar) · ${freeCnt} op vrije dagen`,
      yearSettings: 'Jaarinstellingen',
      annualBudget: 'Jaarlijks verlofbudget (uren)',
      overtimeCarry: 'Overuren uit vorig jaar (uren)',
      workSchedule: 'Werkrooster (uren per dag)',
      mon: 'Maandag', tue: 'Dinsdag', wed: 'Woensdag', thu: 'Donderdag', fri: 'Vrijdag', workSat: 'Werkzaterdag',
      satAnchor: 'Startdatum om-de-week zaterdag',
      saveSettings: 'Instellingen opslaan',
      backupTitle: 'Back-up & Export',
      exportCsv: 'Exporteer jaar naar Excel (CSV)',
      exportJson: 'Download volledige back-up (JSON)',
      importJson: 'Herstel back-up (JSON)',
      resetSeed: 'Alle gegevens wissen',
      installTitle: 'Op je gsm installeren',
      installIos: '<strong>iPhone (Safari):</strong> Tik op het Deel-icoon onderaan en kies <em>Zet op beginscherm</em>.',
      installAndroid: '<strong>Android (Chrome):</strong> Tik op het menu (⋮) en kies <em>App installeren</em> of <em>Toevoegen aan startscherm</em>.',
      tabCalendar: 'Kalender',
      tabOverview: 'Overzicht',
      tabHolidays: 'Feestdagen',
      tabSettings: 'Instellingen',
      weekdaysShort: ['Ma', 'Di', 'Wo', 'Do', 'Vr', 'Za', 'Zo'],
      weekdaysLong: ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'],
      months: ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'],
      workDaySub: 'Werkdag',
      workSatSub: 'Werkzaterdag',
      freeDaySub: 'Vrije dag',
      freeSatSub: 'Vrije zaterdag',
      holidayWorkAlert: 'Belgische feestdag op een werkdag — je bent automatisch vrij (0 u verlof nodig).',
      holidayFreeAlert: 'Belgische feestdag op een vrije dag — deze vervalt en kan niet op een andere dag worden opgenomen.',
      fullDayLeave: 'Volledige dag verlof',
      updateLeave: 'Verlof aanpassen',
      partialHours: 'Of aangepast aantal uren (bv. halve dag)',
      noteOptional: 'Notitie (optioneel)',
      saveLeave: 'Verlof opslaan',
      removeLeave: 'Verlof verwijderen',
      otSectionTitle: 'Overuren op deze dag',
      otWorked: '+ Gewerkt',
      otTaken: '- Opgenomen',
      otHoursLabel: 'Aantal uren',
      saveOt: 'Overuren opslaan',
      delete: 'Verwijderen',
      cancel: 'Sluiten',
      startDate: 'Startdatum',
      endDate: 'Einddatum',
      bookRange: 'Vakantie inplannen',
      rangeEmpty: 'Kies een geldige periode.',
      rangeSummary: (days, hrs, hols, rem) =>
        `<div class="range-preview-total">${fmtH(hrs)} verlof (${days} werkdagen)</div>` +
        (hols > 0 ? `<div>Incl. ${hols} feestdag(en) (0 u aangerekend)</div>` : '') +
        `<div>Resterend na boeking: <strong>${fmtH(rem)}</strong></div>`,
      rangeSummaryMulti: (days, hrs, hols, perYearLines) =>
        `<div class="range-preview-total">${fmtH(hrs)} verlof (${days} werkdagen)</div>` +
        (hols > 0 ? `<div>Incl. ${hols} feestdag(en) (0 u aangerekend)</div>` : '') +
        perYearLines.map((l) => `<div>Resterend ${l.year}: <strong>${fmtH(l.rem)}</strong></div>`).join(''),
      daysCount: (n) => `${n} ${n === 1 ? 'dag' : 'dagen'}`,
      noLeaves: 'Nog geen verlofdagen gepland in dit jaar.',
      noOvertime: 'Nog geen overuren geregistreerd in dit jaar.',
      carryLabel: (h) => h !== 0 ? `Overdracht: ${h > 0 ? '+' : ''}${fmtH(h)}` : '',
      holBadgeWork: (h) => `Vrij (${fmtH(h)})`,
      holBadgeFree: 'Op vrije dag',
      toastSaved: 'Opgeslagen',
      toastDeleted: 'Verwijderd',
      toastSettingsSaved: 'Instellingen opgeslagen',
      toastRangeBooked: (n, h) => `${n} dagen gepland (-${fmtH(h)})`,
      toastImportOk: 'Back-up hersteld!',
      toastImportErr: 'Ongeldig back-upbestand',
      confirmReset: 'Alle wijzigingen wissen en opnieuw beginnen met een leeg overzicht?',
      partialTag: 'Deels',
      authSub: 'Log in om je verlofuren en overuren te bekijken en te synchroniseren.',
      emailLabel: 'E-mailadres',
      passwordLabel: 'Wachtwoord',
      signInBtn: 'Inloggen',
      signingIn: 'Bezig met inloggen...',
      authPrivacy: 'Privé & beveiligd — alleen zichtbaar na inloggen.',
      cloudSyncTitle: 'Cloud Sync & Privacy',
      syncNowBtn: 'Nu synchroniseren',
      signOutBtn: 'Uitloggen',
      syncLocalOnly: 'Lokale modus (opgeslagen op dit toestel). Vul config.js in met je Supabase gegevens voor privé-login en automatische sync tussen gsm’s.',
      syncConnected: (email, lastSync) =>
        `Ingelogd als ${email}. Wijzigingen synchroniseren automatisch.` + (lastSync ? ` Laatst gesynct: ${lastSync}.` : ''),
      bookedBanner: (h) => `✓ Verlof gepland op deze dag (-${fmtH(h)})`,
      syncDone: 'Gesynchroniseerd ✓',
      syncOffline: 'Offline — lokaal opgeslagen',
      syncLabel: 'Synchroniseren',
      syncLabelBusy: 'Bezig met synchroniseren',
      syncLabelError: 'Synchronisatie mislukt — tik om opnieuw te proberen',
      authFailed: 'Inloggen mislukt',
      otNotePlaceholder: 'Workshop, extra zaterdag...',
      rangeNotePlaceholder: 'Zomervakantie...',
      confirmSignOutDirty: 'Je hebt nog niet-gesynchroniseerde wijzigingen. Toch uitloggen?',
      updateReady: 'Update beschikbaar — wordt toegepast na sluiten'
    },
    en: {
      appTitle: 'Holiday K',
      languageTitle: 'Language',
      unit: 'h',
      remainingLeave: 'Remaining leave',
      remainingOvertime: 'Remaining overtime',
      tapToManage: 'Tap for details ›',
      takeLeaveBtn: 'Take leave',
      logOvertimeBtn: 'Overtime',
      tapDayHint: 'Tip: tap any day on the calendar to quickly log leave or overtime.',
      singleDay: 'Single day',
      multiDay: 'Date range',
      pickDate: 'Select date',
      used: 'Planned',
      budget: 'Budget',
      overtime: 'Overtime',
      today: 'Today',
      legLeave: 'Leave',
      legLeavePartial: 'Partial leave',
      legOtOff: 'Off (overtime)',
      legLeaveOt: 'Leave + overtime',
      legOtAdd: '+ Overtime',
      legWorkSat: 'Work Sat',
      legHolWork: 'Holiday',
      legHolFree: 'Holiday on free day',
      legOvertime: 'Overtime',
      planVacation: 'Plan vacation / range',
      leaveHours: 'Leave hours',
      addOvertime: 'Add overtime',
      holidayRuleNote: 'When a Belgian public holiday falls on a Wednesday or off-Saturday, it cannot be recovered. Exception: when it falls on a Sunday, it can be planned on another work day!',
      holidaySundayAlert: 'Belgian public holiday on a Sunday — you can plan this replacement holiday on another work day!',
      holidayReplAlert: (name, origDate) => `Replacement holiday for ${name} (${origDate}) — automatically off (0h leave).`,
      replDateLabel: 'Take on (replacement day)',
      saveRepl: 'Save replacement day',
      clearRepl: 'Clear replacement day',
      useSundayHol: (name) => `★ Replacement holiday: ${name} (0h)`,
      replShort: '★ Repl.',
      holBadgeSundayPlanned: (dt) => `Repl. ${dt}`,
      holBadgeSundayOpen: 'Sunday · Plan day',
      holSummary: (workCnt, savedH, sunCnt, freeCnt) =>
        `${workCnt} on work days (${fmtH(savedH)} off) · ${sunCnt} on Sunday (recoverable) · ${freeCnt} on free days`,
      yearSettings: 'Year settings',
      annualBudget: 'Annual leave budget (hours)',
      overtimeCarry: 'Overtime carry-over (hours)',
      workSchedule: 'Work schedule (hours per day)',
      mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', workSat: 'Working Sat',
      satAnchor: 'Alternating Saturday start date',
      saveSettings: 'Save settings',
      backupTitle: 'Backup & Export',
      exportCsv: 'Export year to Excel (CSV)',
      exportJson: 'Download full backup (JSON)',
      importJson: 'Restore backup (JSON)',
      resetSeed: 'Clear all data',
      installTitle: 'Install on your phone',
      installIos: '<strong>iPhone (Safari):</strong> Tap the Share button and choose <em>Add to Home Screen</em>.',
      installAndroid: '<strong>Android (Chrome):</strong> Tap the menu (⋮) and choose <em>Install app</em> or <em>Add to Home screen</em>.',
      tabCalendar: 'Calendar',
      tabOverview: 'Overview',
      tabHolidays: 'Holidays',
      tabSettings: 'Settings',
      weekdaysShort: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      weekdaysLong: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      workDaySub: 'Work day',
      workSatSub: 'Working Saturday',
      freeDaySub: 'Free day',
      freeSatSub: 'Free Saturday',
      holidayWorkAlert: 'Belgian public holiday on a work day — automatically off (0h leave used).',
      holidayFreeAlert: 'Belgian public holiday on a free day — cannot be taken on another day.',
      fullDayLeave: 'Full day leave',
      updateLeave: 'Update leave',
      partialHours: 'Or custom hours (e.g. half day)',
      noteOptional: 'Note (optional)',
      saveLeave: 'Save leave',
      removeLeave: 'Remove leave',
      otSectionTitle: 'Overtime on this day',
      otWorked: '+ Worked',
      otTaken: '- Taken off',
      otHoursLabel: 'Hours',
      saveOt: 'Save overtime',
      delete: 'Delete',
      cancel: 'Close',
      startDate: 'Start date',
      endDate: 'End date',
      bookRange: 'Book vacation',
      rangeEmpty: 'Select a valid date range.',
      rangeSummary: (days, hrs, hols, rem) =>
        `<div class="range-preview-total">${fmtH(hrs)} leave (${days} work days)</div>` +
        (hols > 0 ? `<div>Includes ${hols} public holiday(s) (0h used)</div>` : '') +
        `<div>Remaining after booking: <strong>${fmtH(rem)}</strong></div>`,
      rangeSummaryMulti: (days, hrs, hols, perYearLines) =>
        `<div class="range-preview-total">${fmtH(hrs)} leave (${days} work days)</div>` +
        (hols > 0 ? `<div>Includes ${hols} public holiday(s) (0h used)</div>` : '') +
        perYearLines.map((l) => `<div>Remaining ${l.year}: <strong>${fmtH(l.rem)}</strong></div>`).join(''),
      daysCount: (n) => `${n} ${n === 1 ? 'day' : 'days'}`,
      noLeaves: 'No leave days planned for this year yet.',
      noOvertime: 'No overtime entries for this year yet.',
      carryLabel: (h) => h !== 0 ? `Carry-over: ${h > 0 ? '+' : ''}${fmtH(h)}` : '',
      holBadgeWork: (h) => `Off (${fmtH(h)})`,
      holBadgeFree: 'On free day',
      toastSaved: 'Saved',
      toastDeleted: 'Removed',
      toastSettingsSaved: 'Settings saved',
      toastRangeBooked: (n, h) => `Booked ${n} days (-${fmtH(h)})`,
      toastImportOk: 'Backup restored!',
      toastImportErr: 'Invalid backup file',
      confirmReset: 'Reset all changes and restore default empty data?',
      partialTag: 'Partial',
      authSub: 'Sign in to view and sync your leave hours and overtime.',
      emailLabel: 'Email',
      passwordLabel: 'Password',
      signInBtn: 'Sign in',
      signingIn: 'Signing in...',
      authPrivacy: 'Private & secured — only visible after signing in.',
      cloudSyncTitle: 'Cloud Sync & Privacy',
      syncNowBtn: 'Sync now',
      signOutBtn: 'Sign out',
      syncLocalOnly: 'Local mode (saved on this device). Fill in config.js with your Supabase details for private login and live sync across phones.',
      syncConnected: (email, lastSync) =>
        `Signed in as ${email}. Changes sync automatically.` + (lastSync ? ` Last synced: ${lastSync}.` : ''),
      bookedBanner: (h) => `✓ Leave booked on this day (-${fmtH(h)})`,
      syncDone: 'Synced ✓',
      syncOffline: 'Offline — saved locally',
      syncLabel: 'Sync',
      syncLabelBusy: 'Syncing',
      syncLabelError: 'Sync failed — tap to retry',
      authFailed: 'Sign in failed',
      otNotePlaceholder: 'Workshop, extra Saturday...',
      rangeNotePlaceholder: 'Summer holiday...',
      confirmSignOutDirty: 'You have unsynced changes. Sign out anyway?',
      updateReady: 'Update ready — will apply when closed'
    }
  };

  let state = null;
  let currentYear = 2027;
  let currentMonth = 0; // 0-indexed (0 = Jan)
  let activeTab = 'calendar';
  let activeSubTab = 'leave';
  let toastTimer = null;
  let pushTimer = null;
  let pendingPush = localStorage.getItem(DIRTY_KEY) === '1';
  let lastFocusedEl = null;
  let pendingReload = false;

  function parseDec(val) {
    const n = parseFloat(String(val).replace(',', '.'));
    return Number.isFinite(n) ? n : NaN;
  }

  function makeOtId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return 'ot-' + crypto.randomUUID();
    }
    return 'ot-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
  }

  function setDirty(flag) {
    pendingPush = Boolean(flag);
    try {
      if (pendingPush) localStorage.setItem(DIRTY_KEY, '1');
      else localStorage.removeItem(DIRTY_KEY);
    } catch {}
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.years && parsed.schedule) return parsed;
      }
    } catch (e) {
      console.warn('Failed to load state, using seed', e);
    }
    const fresh = JSON.parse(JSON.stringify(window.VERLOF_SEED));
    saveState(fresh, true);
    return fresh;
  }

  function saveState(next, skipCloud) {
    if (next) state = next;
    state.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Could not persist state', e);
    }
    if (!skipCloud && Sync && Sync.isConfigured() && Sync.isSignedIn()) {
      scheduleCloudPush();
    }
  }

  function setSyncPill(mode) {
    const pill = document.getElementById('btn-sync-now');
    if (!pill) return;
    if (!Sync || !Sync.isConfigured() || !Sync.isSignedIn()) {
      pill.hidden = true;
      return;
    }
    pill.hidden = false;
    pill.classList.remove('syncing', 'error');
    if (mode === 'syncing') {
      pill.textContent = '↻ …';
      pill.classList.add('syncing');
      pill.setAttribute('aria-label', t('syncLabelBusy'));
      pill.title = t('syncLabelBusy');
    } else if (mode === 'error') {
      pill.textContent = '⚠';
      pill.classList.add('error');
      pill.setAttribute('aria-label', t('syncLabelError'));
      pill.title = t('syncLabelError');
    } else {
      pill.textContent = '✓';
      pill.setAttribute('aria-label', t('syncLabel'));
      pill.title = t('syncLabel');
    }
  }

  function scheduleCloudPush() {
    setDirty(true);
    setSyncPill('syncing');
    clearTimeout(pushTimer);
    pushTimer = setTimeout(() => {
      pushToCloud();
    }, 500);
  }

  function recordLastSync() {
    try {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      localStorage.setItem(LAST_SYNC_KEY, `${hh}:${mm}`);
    } catch {}
    updateAuthUI();
  }

  async function pushToCloud() {
    if (!Sync || !Sync.isConfigured() || !Sync.isSignedIn()) return;
    setSyncPill('syncing');
    try {
      await Sync.push(state);
      setDirty(false);
      setSyncPill('ok');
      recordLastSync();
    } catch (err) {
      if (err && err.message === 'AUTH_REQUIRED') {
        updateAuthUI();
      } else {
        setSyncPill('error');
      }
    }
  }

  async function syncFromCloud(showFeedback) {
    if (!Sync || !Sync.isConfigured() || !Sync.isSignedIn()) return;
    setSyncPill('syncing');
    try {
      const row = await Sync.pull();
      if (row && row.data && row.data.years && row.data.schedule) {
        const cloudTs = row.updated_at || row.data.updatedAt || '';
        const localTs = state.updatedAt || '';
        if (!pendingPush || cloudTs >= localTs) {
          state = row.data;
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
          setDirty(false);
          renderAll();
        } else {
          await Sync.push(state);
          setDirty(false);
        }
      } else {
        // First time syncing: seed cloud with current local state
        await Sync.push(state);
        setDirty(false);
      }
      setSyncPill('ok');
      recordLastSync();
      if (showFeedback) showToast(t('syncDone'));
    } catch (err) {
      if (err && err.message === 'AUTH_REQUIRED') {
        updateAuthUI();
      } else {
        setSyncPill('error');
        if (showFeedback) showToast(t('syncOffline'));
      }
    }
  }

  function updateAuthUI() {
    const configured = Boolean(Sync && Sync.isConfigured());
    const signedIn = Boolean(configured && Sync.isSignedIn());
    const gate = document.getElementById('auth-gate');
    const appEl = document.getElementById('app');
    const statusText = document.getElementById('sync-status-text');
    const accActions = document.getElementById('account-actions');

    if (configured && !signedIn) {
      gate.hidden = false;
      appEl.hidden = true;
    } else {
      gate.hidden = true;
      appEl.hidden = false;
    }

    if (statusText) {
      const lastSync = localStorage.getItem(LAST_SYNC_KEY) || '';
      statusText.textContent = signedIn
        ? t('syncConnected')(Sync.getUserEmail(), lastSync)
        : t('syncLocalOnly');
    }
    if (accActions) accActions.hidden = !signedIn;
    setSyncPill(signedIn ? 'ok' : '');
  }

  state = loadState();

  // Pure read: never mutates state or triggers a cloud push when merely browsing a year
  function getYearData(year) {
    const k = String(year);
    const existing = state.years[k];
    if (existing) {
      if (!existing.holidayReplacements) {
        return Object.assign({}, existing, { holidayReplacements: {} });
      }
      return existing;
    }
    return { budget: 121.0, overtimeCarry: 0.0, holidayReplacements: {}, leaves: [], overtime: [] };
  }

  // Call only when mutating a year's records
  function ensureYearData(year) {
    const k = String(year);
    if (!state.years[k]) {
      state.years[k] = { budget: 121.0, overtimeCarry: 0.0, holidayReplacements: {}, leaves: [], overtime: [] };
    } else if (!state.years[k].holidayReplacements) {
      state.years[k].holidayReplacements = {};
    }
    return state.years[k];
  }

  // Maps replacementDateISO -> { origDate, nl, en }
  function getReplacementForMap(year) {
    const yd = getYearData(year);
    const hMap = S.getHolidayMap(year);
    const map = {};
    const reps = yd.holidayReplacements || {};
    for (const origDate of Object.keys(reps)) {
      const targetDate = reps[origDate];
      if (targetDate && hMap[origDate]) {
        map[targetDate] = Object.assign({ origDate }, hMap[origDate]);
      }
    }
    return map;
  }

  function getReplacementForRange(startISO, endISO) {
    if (!startISO || !endISO) return {};
    const y1 = Number(startISO.slice(0, 4));
    const y2 = Number(endISO.slice(0, 4));
    const combined = {};
    for (let y = y1; y <= Math.min(y2, y1 + 2); y++) {
      Object.assign(combined, getReplacementForMap(y));
    }
    return combined;
  }

  function getUnplannedSundayHolidays(year) {
    const yd = getYearData(year);
    const reps = yd.holidayReplacements || {};
    const hMap = S.getHolidayMap(year);
    return S.getBelgianHolidays(year).filter((h) => {
      const info = S.getDayInfo(h.date, state.schedule, hMap);
      return info.isHolidayOnSunday && !reps[h.date];
    });
  }

  function fmtShortDate(iso) {
    const { m, d } = S.parseISO(iso);
    return `${d} ${t('months')[m - 1].slice(0, 3)}`;
  }

  function t(key) {
    const lang = state.lang || 'nl';
    return I18N[lang][key] !== undefined ? I18N[lang][key] : key;
  }

  function fmtNum(n) {
    const r = S.round1(n);
    const s = Number.isInteger(r) ? r.toFixed(1) : String(r);
    return (state.lang === 'nl') ? s.replace('.', ',') : s;
  }

  function fmtH(n) {
    return `${fmtNum(n)} ${t('unit')}`;
  }

  function fmtShortH(n) {
    const s = String(S.round1(n));
    return (state.lang === 'nl' ? s.replace('.', ',') : s) + t('unit');
  }

  function fmtDateNice(iso) {
    const { y, m, d } = S.parseISO(iso);
    const dow = S.getDayOfWeek(iso);
    const wd = t('weekdaysLong')[dow];
    const mo = t('months')[m - 1];
    return `${wd} ${d} ${mo} ${y}`;
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  // --- Calculations ---
  function getYearStats(year) {
    const yd = getYearData(year);
    const used = S.round1(yd.leaves.reduce((acc, item) => acc + Number(item.hours || 0), 0));
    const budget = Number(yd.budget || 0);
    const remaining = S.round1(budget - used);
    const carry = Number(yd.overtimeCarry || 0);
    let otEarned = carry > 0 ? carry : 0;
    let otTaken = carry < 0 ? Math.abs(carry) : 0;
    for (const item of yd.overtime) {
      const h = Number(item.hours || 0);
      if (h >= 0) otEarned = S.round1(otEarned + h);
      else otTaken = S.round1(otTaken + Math.abs(h));
    }
    const otSum = S.round1(otEarned - otTaken);
    return { budget, used, remaining, otSum, otEarned, otTaken };
  }

  // --- Rendering ---
  function applyI18n() {
    const lang = state.lang || 'nl';
    document.documentElement.lang = lang;
    document.title = t('appTitle');
    const nlBtn = document.getElementById('btn-lang-nl');
    const enBtn = document.getElementById('btn-lang-en');
    if (nlBtn) nlBtn.classList.toggle('active', lang === 'nl');
    if (enBtn) enBtn.classList.toggle('active', lang === 'en');
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const val = t(key);
      if (typeof val === 'string') {
        if (val.includes('<')) el.innerHTML = val;
        else el.textContent = val;
      }
    });
  }

  function renderHeader() {
    document.getElementById('current-year').textContent = currentYear;
    const stats = getYearStats(currentYear);
    const remEl = document.getElementById('stat-remaining');
    remEl.textContent = fmtH(stats.remaining);
    remEl.classList.toggle('negative', stats.remaining < 0);

    document.getElementById('stat-leave-sub').textContent =
      `${fmtNum(stats.used)} / ${fmtNum(stats.budget)} ${t('unit')} ${t('used').toLowerCase()}`;

    const otEl = document.getElementById('stat-overtime');
    const otPrefix = stats.otSum > 0 ? '+' : '';
    otEl.textContent = `${otPrefix}${fmtH(stats.otSum)}`;
    otEl.classList.toggle('negative', stats.otSum < 0);
    document.getElementById('stat-ot-sub').textContent =
      `+${fmtNum(stats.otEarned)} · -${fmtNum(stats.otTaken)} ${t('unit')}`;

    const pct = stats.budget > 0 ? Math.min(100, Math.max(0, (stats.used / stats.budget) * 100)) : 0;
    const fill = document.getElementById('balance-progress');
    fill.style.width = `${pct}%`;
    fill.classList.toggle('over', stats.remaining < 0);
  }

  function renderCalendar() {
    const monthNames = t('months');
    document.getElementById('month-title').textContent = `${monthNames[currentMonth]} ${currentYear}`;

    const wdRow = document.getElementById('weekdays-row');
    const sch = state.schedule || S.DEFAULT_SCHEDULE;
    const dowKeys = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
    wdRow.innerHTML = t('weekdaysShort')
      .map((w, idx) => `<div class="weekday-label ${!(Number(sch[dowKeys[idx]]) > 0) ? 'free-col' : ''}">${w}</div>`)
      .join('');

    const grid = document.getElementById('calendar-grid');
    const yearCache = {};
    function getMonthMeta(y) {
      if (!yearCache[y]) {
        const yd = getYearData(y);
        const leaveMap = {};
        for (const l of yd.leaves) leaveMap[l.date] = l;
        const otSumByDate = {};
        for (const o of yd.overtime) {
          otSumByDate[o.date] = S.round1((otSumByDate[o.date] || 0) + Number(o.hours || 0));
        }
        yearCache[y] = {
          leaveMap,
          otSumByDate,
          hMap: S.getHolidayMap(y),
          replMap: getReplacementForMap(y)
        };
      }
      return yearCache[y];
    }

    const firstISO = S.toISO(currentYear, currentMonth + 1, 1);
    const firstDow = new Date(Date.UTC(currentYear, currentMonth, 1)).getUTCDay(); // 0=Sun
    const offset = (firstDow + 6) % 7; // Monday = 0
    const startISO = S.addDaysISO(firstISO, -offset);

    const now = new Date();
    const todayISO = S.toISO(now.getFullYear(), now.getMonth() + 1, now.getDate());

    let html = '';
    for (let i = 0; i < 42; i++) {
      const iso = S.addDaysISO(startISO, i);
      const { y, m, d } = S.parseISO(iso);
      const isOtherMonth = (m !== currentMonth + 1 || y !== currentYear);
      const meta = getMonthMeta(y);
      const info = S.getDayInfo(iso, state.schedule, meta.hMap, meta.replMap);
      const leave = meta.leaveMap[iso];
      const hasOt = Object.prototype.hasOwnProperty.call(meta.otSumByDate, iso);
      const otNet = hasOt ? meta.otSumByDate[iso] : 0;

      const classes = ['day-cell'];
      let sub = '';

      if (isOtherMonth) classes.push('other-month');
      if (iso === todayISO) classes.push('is-today');

      const statusParts = [];
      if (leave && hasOt && otNet < 0) {
        classes.push('leave-and-ot');
        sub = `-${fmtShortH(S.round1(leave.hours + Math.abs(otNet)))}`;
        statusParts.push(`${t('legLeave')} -${fmtH(leave.hours)}, ${t('legOtOff')} ${fmtH(otNet)}`);
      } else if (leave) {
        const isPartial = info.scheduledHours > 0 && leave.hours < info.scheduledHours;
        classes.push(isPartial ? 'leave-partial' : 'leave-full');
        sub = `-${fmtShortH(leave.hours)}`;
        statusParts.push(`${isPartial ? t('legLeavePartial') : t('legLeave')} -${fmtH(leave.hours)}`);
      } else if (info.replacementFor) {
        classes.push('holiday-replacement');
        sub = t('replShort');
        statusParts.push(state.lang === 'nl' ? info.replacementFor.nl : info.replacementFor.en);
      } else if (hasOt) {
        classes.push(otNet < 0 ? 'ot-off' : 'ot-add');
        sub = `${otNet >= 0 ? '+' : ''}${fmtShortH(otNet)}`;
        statusParts.push(`${t('overtime')} ${otNet >= 0 ? '+' : ''}${fmtH(otNet)}`);
      } else if (info.isHolidayOnWorkDay) {
        classes.push('holiday-work');
        sub = '★';
        statusParts.push(state.lang === 'nl' ? info.holiday.nl : info.holiday.en);
      } else if (info.isHolidayOnSunday) {
        classes.push('holiday-sunday');
        sub = '★';
        statusParts.push(state.lang === 'nl' ? info.holiday.nl : info.holiday.en);
      } else if (info.isHolidayOnFreeDay) {
        classes.push('holiday-free');
        sub = '★';
        statusParts.push(state.lang === 'nl' ? info.holiday.nl : info.holiday.en);
      } else if (info.isWorkSat) {
        classes.push('work-sat');
        sub = fmtShortH(info.scheduledHours);
        statusParts.push(`${t('workSatSub')} ${fmtH(info.scheduledHours)}`);
      } else if (info.isWorkDay) {
        classes.push('work-day');
        sub = fmtShortH(info.scheduledHours);
        statusParts.push(`${t('workDaySub')} ${fmtH(info.scheduledHours)}`);
      } else {
        classes.push('free-day');
        statusParts.push(t('freeDaySub'));
      }
      if (hasOt && leave) {
        statusParts.push(`${t('overtime')} ${otNet >= 0 ? '+' : ''}${fmtH(otNet)}`);
      }
      const ariaLabel = `${fmtDateNice(iso)}${statusParts.length ? ', ' + statusParts.join(', ') : ''}`;

      html += `
        <button class="${classes.join(' ')}" data-date="${iso}" aria-label="${escapeHtml(ariaLabel)}" type="button">
          ${hasOt ? '<span class="ot-dot" aria-hidden="true"></span>' : ''}
          <span class="day-num">${d}</span>
          <span class="day-sub">${sub}</span>
        </button>
      `;
    }

    grid.innerHTML = html;
    grid.querySelectorAll('.day-cell[data-date]').forEach((btn) => {
      btn.addEventListener('click', () => openDaySheet(btn.getAttribute('data-date')));
    });
  }

  function renderOverview() {
    const yd = getYearData(currentYear);
    const hMap = S.getHolidayMap(currentYear);

    // Leaves list
    const sortedLeaves = [...yd.leaves].sort((a, b) => a.date.localeCompare(b.date));
    document.getElementById('leave-count-badge').textContent = t('daysCount')(sortedLeaves.length);
    const leaveList = document.getElementById('leave-list');

    if (sortedLeaves.length === 0) {
      leaveList.innerHTML = `<div class="empty-state">${t('noLeaves')}</div>`;
    } else {
      leaveList.innerHTML = sortedLeaves.map((item) => {
        const info = S.getDayInfo(item.date, state.schedule, hMap);
        const isPartial = info.scheduledHours > 0 && item.hours < info.scheduledHours;
        const subParts = [];
        if (isPartial) subParts.push(`${t('partialTag')} (${fmtH(item.hours)} / ${fmtH(info.scheduledHours)})`);
        if (item.note) subParts.push(escapeHtml(item.note));
        return `
          <button type="button" class="entry-card" data-open-date="${item.date}">
            <div class="entry-left">
              <span class="entry-title">${fmtDateNice(item.date)}</span>
              ${subParts.length ? `<span class="entry-sub">${subParts.join(' · ')}</span>` : ''}
            </div>
            <span class="entry-badge badge-leave">-${fmtH(item.hours)}</span>
          </button>
        `;
      }).join('');

      leaveList.querySelectorAll('[data-open-date]').forEach((el) => {
        el.addEventListener('click', () => openDaySheet(el.getAttribute('data-open-date')));
      });
    }

    // Overtime list
    document.getElementById('ot-carry-badge').textContent = t('carryLabel')(Number(yd.overtimeCarry || 0));
    const sortedOt = [...yd.overtime].sort((a, b) => a.date.localeCompare(b.date));
    const otList = document.getElementById('overtime-list');

    if (sortedOt.length === 0) {
      otList.innerHTML = `<div class="empty-state">${t('noOvertime')}</div>`;
    } else {
      otList.innerHTML = sortedOt.map((item) => {
        const pos = item.hours >= 0;
        const badgeCls = pos ? 'badge-ot-pos' : 'badge-ot-neg';
        const sign = pos ? '+' : '';
        return `
          <button type="button" class="entry-card" data-ot-id="${item.id}">
            <div class="entry-left">
              <span class="entry-title">${fmtDateNice(item.date)}</span>
              ${item.note ? `<span class="entry-sub">${escapeHtml(item.note)}</span>` : ''}
            </div>
            <span class="entry-badge ${badgeCls}">${sign}${fmtH(item.hours)}</span>
          </button>
        `;
      }).join('');

      otList.querySelectorAll('[data-ot-id]').forEach((el) => {
        el.addEventListener('click', () => {
          const id = el.getAttribute('data-ot-id');
          const entry = yd.overtime.find((o) => o.id === id);
          if (entry) openOvertimeSheet(entry);
        });
      });
    }
  }

  function renderHolidays() {
    const holidays = S.getBelgianHolidays(currentYear);
    const hMap = S.getHolidayMap(currentYear);
    const yd = getYearData(currentYear);
    const reps = yd.holidayReplacements || {};
    let workCnt = 0;
    let savedH = 0;
    let sunCnt = 0;
    let freeCnt = 0;

    const cards = holidays.map((h) => {
      const info = S.getDayInfo(h.date, state.schedule, hMap);
      const name = state.lang === 'nl' ? h.nl : h.en;
      let badge = '';
      if (info.isHolidayOnWorkDay) {
        workCnt++;
        savedH = S.round1(savedH + info.scheduledHours);
        badge = `<span class="entry-badge badge-hol-work">${t('holBadgeWork')(info.scheduledHours)}</span>`;
      } else if (info.isHolidayOnSunday) {
        sunCnt++;
        const replDate = reps[h.date];
        badge = replDate
          ? `<span class="entry-badge badge-hol-work">${t('holBadgeSundayPlanned')(fmtShortDate(replDate))}</span>`
          : `<span class="entry-badge badge-hol-sunday">${t('holBadgeSundayOpen')}</span>`;
      } else {
        freeCnt++;
        badge = `<span class="entry-badge badge-hol-free">${t('holBadgeFree')}</span>`;
      }

      return `
        <button type="button" class="entry-card" data-hol-date="${h.date}">
          <div class="entry-left">
            <span class="entry-title">${escapeHtml(name)}</span>
            <span class="entry-sub">${fmtDateNice(h.date)}</span>
          </div>
          ${badge}
        </button>
      `;
    }).join('');

    document.getElementById('holidays-summary').textContent = t('holSummary')(workCnt, savedH, sunCnt, freeCnt);
    const list = document.getElementById('holidays-list');
    list.innerHTML = cards;
    list.querySelectorAll('[data-hol-date]').forEach((el) => {
      el.addEventListener('click', () => openDaySheet(el.getAttribute('data-hol-date'), 'leave'));
    });
  }

  function renderSettings() {
    const yd = getYearData(currentYear);
    document.getElementById('input-budget').value = yd.budget;
    document.getElementById('input-ot-carry').value = yd.overtimeCarry || 0;
    document.getElementById('sch-mon').value = state.schedule.mon;
    document.getElementById('sch-tue').value = state.schedule.tue;
    document.getElementById('sch-wed').value = state.schedule.wed;
    document.getElementById('sch-thu').value = state.schedule.thu;
    document.getElementById('sch-fri').value = state.schedule.fri;
    document.getElementById('sch-sat').value = state.schedule.sat;
    document.getElementById('sch-sat-anchor').value = state.schedule.satAnchor || '2027-01-02';
  }

  function renderAll() {
    applyI18n();
    renderHeader();
    renderCalendar();
    renderOverview();
    renderHolidays();
    renderSettings();
  }

  // --- Bottom Sheet Helpers ---
  function openSheet(html) {
    lastFocusedEl = document.activeElement || null;
    document.getElementById('sheet-body').innerHTML = html;
    document.getElementById('sheet-backdrop').hidden = false;
    if (document.body && document.body.classList) document.body.classList.add('sheet-open');
    const closeBtn = document.getElementById('btn-close-sheet');
    if (closeBtn && typeof closeBtn.focus === 'function') closeBtn.focus();
  }

  function closeSheet() {
    document.getElementById('sheet-backdrop').hidden = true;
    if (document.body && document.body.classList) document.body.classList.remove('sheet-open');
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      try { lastFocusedEl.focus(); } catch {}
    }
    lastFocusedEl = null;
    if (pendingReload) {
      pendingReload = false;
      window.location.reload();
    }
  }

  const OT_PRESETS = [1, 2, 3.5, 3.8, 4, 5.2, 9];

  function openDaySheet(iso, initialTab) {
    const y = Number(iso.slice(0, 4));
    const yd = getYearData(y);
    const replMap = getReplacementForMap(y);
    const info = S.getDayInfo(iso, state.schedule, null, replMap);
    const existingLeave = yd.leaves.find((l) => l.date === iso);
    const dayOts = yd.overtime.filter((o) => o.date === iso);
    const unplannedSundays = getUnplannedSundayHolidays(y);
    // Default to overtime tab if it's a free day (and not a holiday) or if explicitly requested
    let sheetTab = initialTab || ((info.scheduledHours === 0 && !info.holiday) ? 'ot' : 'leave');
    let otSign = 1;

    let subtitle = '';
    if (info.isWorkSat) subtitle = `${t('workSatSub')} · ${fmtH(info.scheduledHours)}`;
    else if (info.scheduledHours > 0) subtitle = `${t('workDaySub')} · ${fmtH(info.scheduledHours)}`;
    else if (info.dow === 6) subtitle = `${t('freeSatSub')} · ${fmtH(0)}`;
    else subtitle = `${t('freeDaySub')} · ${fmtH(0)}`;

    let leaveSection = '';
    if (info.replacementFor) {
      const hName = state.lang === 'nl' ? info.replacementFor.nl : info.replacementFor.en;
      leaveSection = `
        <div class="alert-box alert-holiday">
          <strong>★ ${hName}</strong><br/>
          ${t('holidayReplAlert')(hName, fmtShortDate(info.replacementFor.origDate))}
        </div>
        <button id="btn-clear-this-repl" class="btn btn-danger-outline btn-block" type="button">${t('clearRepl')}</button>
      `;
    } else if (info.isHolidayOnWorkDay) {
      const hName = state.lang === 'nl' ? info.holiday.nl : info.holiday.en;
      leaveSection = `<div class="alert-box alert-holiday"><strong>★ ${hName}</strong><br/>${t('holidayWorkAlert')}</div>`;
    } else if (info.isHolidayOnSunday) {
      const hName = state.lang === 'nl' ? info.holiday.nl : info.holiday.en;
      const currentRepl = (yd.holidayReplacements && yd.holidayReplacements[iso]) || '';
      leaveSection = `
        <div class="alert-box alert-holiday">
          <strong>★ ${hName}</strong><br/>
          ${t('holidaySundayAlert')}
        </div>
        <div class="form-row">
          <label for="sheet-repl-date">${t('replDateLabel')}</label>
          <input id="sheet-repl-date" type="date" value="${currentRepl}" />
        </div>
        <div class="btn-stack" style="margin-top: 10px;">
          <button id="btn-save-repl" class="btn btn-primary btn-block" type="button">${t('saveRepl')}</button>
          ${currentRepl ? `<button id="btn-clear-repl" class="btn btn-danger-outline btn-block" type="button">${t('clearRepl')}</button>` : ''}
        </div>
      `;
    } else if (info.isHolidayOnFreeDay) {
      const hName = state.lang === 'nl' ? info.holiday.nl : info.holiday.en;
      leaveSection = `<div class="alert-box alert-free"><strong>★ ${hName}</strong><br/>${t('holidayFreeAlert')}</div>`;
    } else if (info.scheduledHours > 0) {
      const defH = existingLeave ? existingLeave.hours : info.scheduledHours;
      const halfH = S.round1(info.scheduledHours / 2);
      const sundayBtns = unplannedSundays.map((sh) => {
        const sName = state.lang === 'nl' ? sh.nl : sh.en;
        return `<button type="button" class="btn btn-outline btn-block" data-use-sunday="${sh.date}" style="border-color: #fda4af; color: #be123c; background: #fff1f2;">${t('useSundayHol')(sName)}</button>`;
      }).join('');
      leaveSection = `
        ${existingLeave ? `<div class="alert-box alert-booked">${t('bookedBanner')(existingLeave.hours)}</div>` : ''}
        <div class="btn-stack" style="margin-bottom: 12px;">
          <button id="btn-full-leave" class="btn btn-primary btn-block" type="button">
            ${t('fullDayLeave')} (-${fmtH(info.scheduledHours)})
          </button>
          ${sundayBtns}
        </div>
        <div class="form-row">
          <label for="sheet-leave-hours">${t('partialHours')}</label>
          <div class="chip-row">
            <button type="button" class="chip-btn" data-preset="${info.scheduledHours}">${fmtH(info.scheduledHours)}</button>
            <button type="button" class="chip-btn" data-preset="${halfH}">${fmtH(halfH)}</button>
            ${info.scheduledHours === 9 ? `<button type="button" class="chip-btn" data-preset="3.5">${fmtH(3.5)}</button><button type="button" class="chip-btn" data-preset="5.5">${fmtH(5.5)}</button>` : ''}
          </div>
          <input id="sheet-leave-hours" type="number" step="0.1" min="0.1" max="24" inputmode="decimal" value="${defH}" />
        </div>
        <div class="form-row">
          <label for="sheet-leave-note">${t('noteOptional')}</label>
          <input id="sheet-leave-note" type="text" value="${escapeHtml(existingLeave ? existingLeave.note || '' : '')}" />
        </div>
        <div class="btn-stack" style="margin-top: 10px;">
          <button id="btn-save-leave" class="btn btn-secondary btn-block" type="button">${t('saveLeave')}</button>
          ${existingLeave ? `<button id="btn-del-leave" class="btn btn-danger-outline btn-block" type="button">${t('removeLeave')}</button>` : ''}
        </div>
      `;
    } else {
      leaveSection = `<div class="alert-box alert-free">${subtitle}</div>`;
    }

    const existingOtHtml = dayOts.map((o) => `
      <button type="button" class="entry-card" style="margin-bottom: 8px; box-shadow: none; border: 1px solid var(--border);" data-del-ot="${o.id}">
        <div class="entry-left">
          <span class="entry-title">${o.hours >= 0 ? '+' : ''}${fmtH(o.hours)}</span>
          ${o.note ? `<span class="entry-sub">${escapeHtml(o.note)}</span>` : ''}
        </div>
        <span class="btn btn-sm btn-danger-outline">${t('delete')}</span>
      </button>
    `).join('');

    const otPresetsHtml = OT_PRESETS.map((v) =>
      `<button type="button" class="chip-btn" data-ot-preset="${v}">${fmtShortH(v)}</button>`
    ).join('');

    const otSection = `
      <div class="chip-row">
        <button id="day-ot-pos" type="button" class="chip-btn selected">${t('otWorked')}</button>
        <button id="day-ot-neg" type="button" class="chip-btn">${t('otTaken')}</button>
      </div>
      <div class="form-row">
        <label for="day-ot-hours">${t('otHoursLabel')}</label>
        <div class="chip-row">${otPresetsHtml}</div>
        <input id="day-ot-hours" type="number" step="0.1" min="0.1" max="24" inputmode="decimal" value="3.8" />
      </div>
      <div class="form-row">
        <label for="day-ot-note">${t('noteOptional')}</label>
        <input id="day-ot-note" type="text" placeholder="${escapeHtml(t('otNotePlaceholder'))}" />
      </div>
      <button id="btn-day-save-ot" class="btn btn-indigo btn-block" type="button" style="margin-top: 8px;">${t('saveOt')}</button>
      ${existingOtHtml ? `<div class="sheet-divider"></div>${existingOtHtml}` : ''}
    `;

    openSheet(`
      <h3 id="sheet-title" class="sheet-title">${fmtDateNice(iso)}</h3>
      <p class="sheet-subtitle">${subtitle}</p>
      <div class="segmented" role="tablist" style="margin-bottom: 14px;">
        <button id="sheet-tab-leave" type="button" role="tab" aria-selected="${sheetTab === 'leave'}" class="seg-btn ${sheetTab === 'leave' ? 'active' : ''}">${t('leaveHours')}</button>
        <button id="sheet-tab-ot" type="button" role="tab" aria-selected="${sheetTab === 'ot'}" class="seg-btn ${sheetTab === 'ot' ? 'active' : ''}">${t('overtime')}${dayOts.length ? ` (${dayOts.length})` : ''}</button>
      </div>
      <div id="sheet-pane-leave" class="subpanel ${sheetTab === 'leave' ? 'active' : ''}">${leaveSection}</div>
      <div id="sheet-pane-ot" class="subpanel ${sheetTab === 'ot' ? 'active' : ''}">${otSection}</div>
    `);

    const tabLeaveBtn = document.getElementById('sheet-tab-leave');
    const tabOtBtn = document.getElementById('sheet-tab-ot');
    const paneLeave = document.getElementById('sheet-pane-leave');
    const paneOt = document.getElementById('sheet-pane-ot');

    tabLeaveBtn.addEventListener('click', () => {
      tabLeaveBtn.classList.add('active'); tabOtBtn.classList.remove('active');
      tabLeaveBtn.setAttribute('aria-selected', 'true'); tabOtBtn.setAttribute('aria-selected', 'false');
      paneLeave.classList.add('active'); paneOt.classList.remove('active');
    });
    tabOtBtn.addEventListener('click', () => {
      tabOtBtn.classList.add('active'); tabLeaveBtn.classList.remove('active');
      tabOtBtn.setAttribute('aria-selected', 'true'); tabLeaveBtn.setAttribute('aria-selected', 'false');
      paneOt.classList.add('active'); paneLeave.classList.remove('active');
    });

    const fullBtn = document.getElementById('btn-full-leave');
    if (fullBtn) {
      fullBtn.addEventListener('click', () => {
        upsertLeave(y, iso, info.scheduledHours, document.getElementById('sheet-leave-note')?.value || '');
        closeSheet();
        renderAll();
        showToast(`${t('toastSaved')} (-${fmtH(info.scheduledHours)})`);
      });
    }

    // Sunday replacement holiday handlers
    const saveReplBtn = document.getElementById('btn-save-repl');
    if (saveReplBtn) {
      saveReplBtn.addEventListener('click', () => {
        const target = document.getElementById('sheet-repl-date').value;
        if (!target) return;
        const mutYd = ensureYearData(y);
        mutYd.holidayReplacements[iso] = target;
        // If there was leave booked on the target day, remove it so she isn't charged hours
        const targetYd = ensureYearData(Number(target.slice(0, 4)));
        targetYd.leaves = targetYd.leaves.filter((l) => l.date !== target);
        saveState();
        closeSheet();
        renderAll();
        showToast(t('toastSaved'));
      });
    }

    const clearReplBtn = document.getElementById('btn-clear-repl');
    if (clearReplBtn) {
      clearReplBtn.addEventListener('click', () => {
        const mutYd = ensureYearData(y);
        delete mutYd.holidayReplacements[iso];
        saveState();
        closeSheet();
        renderAll();
        showToast(t('toastDeleted'));
      });
    }

    const clearThisReplBtn = document.getElementById('btn-clear-this-repl');
    if (clearThisReplBtn && info.replacementFor) {
      clearThisReplBtn.addEventListener('click', () => {
        const mutYd = ensureYearData(y);
        delete mutYd.holidayReplacements[info.replacementFor.origDate];
        saveState();
        closeSheet();
        renderAll();
        showToast(t('toastDeleted'));
      });
    }

    document.querySelectorAll('[data-use-sunday]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const origDate = btn.getAttribute('data-use-sunday');
        const mutYd = ensureYearData(y);
        mutYd.holidayReplacements[origDate] = iso;
        mutYd.leaves = mutYd.leaves.filter((l) => l.date !== iso);
        saveState();
        closeSheet();
        renderAll();
        showToast(t('toastSaved'));
      });
    });

    document.querySelectorAll('[data-preset]').forEach((chip) => {
      chip.addEventListener('click', () => {
        document.getElementById('sheet-leave-hours').value = chip.getAttribute('data-preset');
      });
    });

    const saveBtn = document.getElementById('btn-save-leave');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        const hrs = parseFloat(String(document.getElementById('sheet-leave-hours').value).replace(',', '.'));
        if (!hrs || hrs <= 0) return;
        const note = document.getElementById('sheet-leave-note').value.trim();
        upsertLeave(y, iso, S.round1(hrs), note);
        closeSheet();
        renderAll();
        showToast(`${t('toastSaved')} (-${fmtH(hrs)})`);
      });
    }

    const delBtn = document.getElementById('btn-del-leave');
    if (delBtn) {
      delBtn.addEventListener('click', () => {
        const mutYd = ensureYearData(y);
        mutYd.leaves = mutYd.leaves.filter((l) => l.date !== iso);
        saveState();
        closeSheet();
        renderAll();
        showToast(t('toastDeleted'));
      });
    }

    // Inline Overtime handlers
    const posBtn = document.getElementById('day-ot-pos');
    const negBtn = document.getElementById('day-ot-neg');
    posBtn.addEventListener('click', () => { otSign = 1; posBtn.classList.add('selected'); negBtn.classList.remove('selected'); });
    negBtn.addEventListener('click', () => { otSign = -1; negBtn.classList.add('selected'); posBtn.classList.remove('selected'); });

    document.querySelectorAll('[data-ot-preset]').forEach((chip) => {
      chip.addEventListener('click', () => {
        document.getElementById('day-ot-hours').value = chip.getAttribute('data-ot-preset');
      });
    });

    document.getElementById('btn-day-save-ot').addEventListener('click', () => {
      const hrs = parseDec(document.getElementById('day-ot-hours').value);
      if (!hrs || hrs <= 0) return;
      const note = document.getElementById('day-ot-note').value.trim();
      const signed = S.round1(otSign * hrs);
      const mutYd = ensureYearData(y);
      mutYd.overtime.push({ id: makeOtId(), date: iso, hours: signed, note });
      saveState();
      closeSheet();
      renderAll();
      showToast(`${t('toastSaved')} (${signed >= 0 ? '+' : ''}${fmtH(signed)})`);
    });

    document.querySelectorAll('[data-del-ot]').forEach((el) => {
      el.addEventListener('click', () => {
        const id = el.getAttribute('data-del-ot');
        const mutYd = ensureYearData(y);
        mutYd.overtime = mutYd.overtime.filter((o) => o.id !== id);
        saveState();
        renderAll();
        openDaySheet(iso, 'ot');
        showToast(t('toastDeleted'));
      });
    });
  }

  function upsertLeave(year, iso, hours, note) {
    const yd = ensureYearData(year);
    const idx = yd.leaves.findIndex((l) => l.date === iso);
    if (idx >= 0) yd.leaves[idx] = { date: iso, hours, note };
    else yd.leaves.push({ date: iso, hours, note });
    saveState();
  }

  function openRangeSheet() {
    const defaultStart = S.toISO(currentYear, currentMonth + 1, 1);
    const defaultEnd = S.addDaysISO(defaultStart, 6);
    let mode = 'single';

    openSheet(`
      <h3 id="sheet-title" class="sheet-title">${t('takeLeaveBtn')}</h3>
      <div class="segmented" role="tablist" style="margin: 10px 0 14px;">
        <button id="lv-mode-single" type="button" role="tab" aria-selected="true" class="seg-btn active">${t('singleDay')}</button>
        <button id="lv-mode-range" type="button" role="tab" aria-selected="false" class="seg-btn">${t('multiDay')}</button>
      </div>
      <div id="lv-single-pane" class="subpanel active">
        <div class="form-row">
          <label for="single-date">${t('pickDate')}</label>
          <input id="single-date" type="date" value="${defaultStart}" />
        </div>
        <div id="single-day-info" class="range-preview"></div>
        <button id="btn-open-picked-day" class="btn btn-primary btn-block" type="button">${t('fullDayLeave')}</button>
      </div>
      <div id="lv-range-pane" class="subpanel">
        <div class="form-row">
          <label for="range-start">${t('startDate')}</label>
          <input id="range-start" type="date" value="${defaultStart}" />
        </div>
        <div class="form-row">
          <label for="range-end">${t('endDate')}</label>
          <input id="range-end" type="date" value="${defaultEnd}" />
        </div>
        <div class="form-row">
          <label for="range-note">${t('noteOptional')}</label>
          <input id="range-note" type="text" placeholder="${escapeHtml(t('rangeNotePlaceholder'))}" />
        </div>
        <div id="range-preview" class="range-preview"></div>
        <button id="btn-confirm-range" class="btn btn-primary btn-block" type="button">${t('bookRange')}</button>
      </div>
    `);

    const singleTab = document.getElementById('lv-mode-single');
    const rangeTab = document.getElementById('lv-mode-range');
    const singlePane = document.getElementById('lv-single-pane');
    const rangePane = document.getElementById('lv-range-pane');

    singleTab.addEventListener('click', () => {
      mode = 'single';
      singleTab.classList.add('active'); rangeTab.classList.remove('active');
      singleTab.setAttribute('aria-selected', 'true'); rangeTab.setAttribute('aria-selected', 'false');
      singlePane.classList.add('active'); rangePane.classList.remove('active');
    });
    rangeTab.addEventListener('click', () => {
      mode = 'range';
      rangeTab.classList.add('active'); singleTab.classList.remove('active');
      rangeTab.setAttribute('aria-selected', 'true'); singleTab.setAttribute('aria-selected', 'false');
      rangePane.classList.add('active'); singlePane.classList.remove('active');
    });

    // Single day picker logic
    const singleDateEl = document.getElementById('single-date');
    const singleInfoEl = document.getElementById('single-day-info');
    const singleBtn = document.getElementById('btn-open-picked-day');

    function updateSingle() {
      const iso = singleDateEl.value;
      if (!iso) return;
      const y = Number(iso.slice(0, 4));
      const info = S.getDayInfo(iso, state.schedule, null, getReplacementForMap(y));
      if (info.replacementFor) {
        const hName = state.lang === 'nl' ? info.replacementFor.nl : info.replacementFor.en;
        singleInfoEl.innerHTML = `<strong>★ ${hName}</strong> — ${t('holidayReplAlert')(hName, fmtShortDate(info.replacementFor.origDate))}`;
        singleBtn.disabled = true;
      } else if (info.isHolidayOnWorkDay) {
        const hName = state.lang === 'nl' ? info.holiday.nl : info.holiday.en;
        singleInfoEl.innerHTML = `<strong>★ ${hName}</strong> — ${t('holidayWorkAlert')}`;
        singleBtn.disabled = true;
      } else if (info.isHolidayOnSunday) {
        const hName = state.lang === 'nl' ? info.holiday.nl : info.holiday.en;
        singleInfoEl.innerHTML = `<strong>★ ${hName}</strong> — ${t('holidaySundayAlert')}`;
        singleBtn.disabled = true;
      } else if (info.isHolidayOnFreeDay) {
        const hName = state.lang === 'nl' ? info.holiday.nl : info.holiday.en;
        singleInfoEl.innerHTML = `<strong>★ ${hName}</strong> — ${t('holidayFreeAlert')}`;
        singleBtn.disabled = true;
      } else if (info.scheduledHours > 0) {
        const stats = getYearStats(y);
        const remAfter = S.round1(stats.remaining - info.scheduledHours);
        singleInfoEl.innerHTML = `<div class="range-preview-total">${fmtDateNice(iso)}</div><div>${fmtH(info.scheduledHours)} · ${t('remainingLeave')}: <strong>${fmtH(remAfter)}</strong></div>`;
        singleBtn.textContent = `${t('fullDayLeave')} (-${fmtH(info.scheduledHours)})`;
        singleBtn.disabled = false;
      } else {
        singleInfoEl.innerHTML = `${fmtDateNice(iso)} — ${t('freeDaySub')} (0 ${t('unit')})`;
        singleBtn.disabled = true;
      }
    }
    singleDateEl.addEventListener('change', updateSingle);
    updateSingle();

    singleBtn.addEventListener('click', () => {
      const iso = singleDateEl.value;
      const y = Number(iso.slice(0, 4));
      const info = S.getDayInfo(iso, state.schedule, null, getReplacementForMap(y));
      if (info.leaveHoursRequired > 0) {
        upsertLeave(y, iso, info.leaveHoursRequired, '');
        currentYear = y;
        currentMonth = Number(iso.slice(5, 7)) - 1;
        closeSheet();
        renderAll();
        showToast(`${t('toastSaved')} (-${fmtH(info.leaveHoursRequired)})`);
      }
    });

    // Multi-day range logic
    const startEl = document.getElementById('range-start');
    const endEl = document.getElementById('range-end');
    const prevEl = document.getElementById('range-preview');
    const confirmBtn = document.getElementById('btn-confirm-range');

    function updatePreview() {
      const s = startEl.value;
      const e = endEl.value;
      const res = S.calculateRange(s, e, state.schedule, getReplacementForRange(s, e));
      if (!s || !e || s > e || res.workDaysCount === 0) {
        prevEl.innerHTML = t('rangeEmpty');
        confirmBtn.disabled = true;
        return;
      }
      confirmBtn.disabled = false;
      const deltaByYear = {};
      for (const d of res.days) {
        if (d.leaveHoursRequired > 0) {
          const yr = Number(d.iso.slice(0, 4));
          const dy = getYearData(yr);
          const ex = dy.leaves.find((l) => l.date === d.iso);
          const existingHrs = ex ? Number(ex.hours || 0) : 0;
          deltaByYear[yr] = S.round1((deltaByYear[yr] || 0) + (d.leaveHoursRequired - existingHrs));
        }
      }
      const years = Object.keys(deltaByYear).map(Number).sort((a, b) => a - b);
      if (years.length > 1) {
        const perYearLines = years.map((yr) => ({
          year: yr,
          rem: S.round1(getYearStats(yr).remaining - deltaByYear[yr])
        }));
        prevEl.innerHTML = t('rangeSummaryMulti')(res.workDaysCount, res.totalHours, res.holidayCount, perYearLines);
      } else {
        const yr = years[0];
        const remAfter = S.round1(getYearStats(yr).remaining - deltaByYear[yr]);
        prevEl.innerHTML = t('rangeSummary')(res.workDaysCount, res.totalHours, res.holidayCount, remAfter);
      }
    }

    startEl.addEventListener('change', () => {
      if (endEl.value < startEl.value) endEl.value = startEl.value;
      updatePreview();
    });
    endEl.addEventListener('change', updatePreview);
    updatePreview();

    confirmBtn.addEventListener('click', () => {
      const res = S.calculateRange(startEl.value, endEl.value, state.schedule, getReplacementForRange(startEl.value, endEl.value));
      const note = document.getElementById('range-note').value.trim();
      for (const d of res.days) {
        if (d.leaveHoursRequired > 0) {
          const y = Number(d.iso.slice(0, 4));
          upsertLeave(y, d.iso, d.leaveHoursRequired, note);
        }
      }
      closeSheet();
      renderAll();
      showToast(t('toastRangeBooked')(res.workDaysCount, res.totalHours));
    });
  }

  function openOvertimeSheet(entry, isNew) {
    const editing = Boolean(entry && entry.id && !isNew);
    const now = new Date();
    const todayISO = S.toISO(now.getFullYear(), now.getMonth() + 1, now.getDate());
    const defaultDate = entry ? entry.date : (now.getFullYear() === currentYear ? todayISO : S.toISO(currentYear, currentMonth + 1, 1));
    const initialSign = entry && entry.hours < 0 ? -1 : 1;
    const initialAbs = entry ? Math.abs(entry.hours) : 3.8;
    let sign = initialSign;

    const otPresetsHtml = OT_PRESETS.map((v) =>
      `<button type="button" class="chip-btn" data-ot-preset="${v}">${fmtShortH(v)}</button>`
    ).join('');

    openSheet(`
      <h3 id="sheet-title" class="sheet-title">${t('addOvertime')}</h3>
      <div class="chip-row" style="margin-top: 10px;">
        <button id="ot-sign-pos" type="button" class="chip-btn ${sign > 0 ? 'selected' : ''}">${t('otWorked')}</button>
        <button id="ot-sign-neg" type="button" class="chip-btn ${sign < 0 ? 'selected' : ''}">${t('otTaken')}</button>
      </div>
      <div class="form-row">
        <label for="ot-date">${t('pickDate')}</label>
        <input id="ot-date" type="date" value="${defaultDate}" />
      </div>
      <div class="form-row">
        <label for="ot-hours">${t('otHoursLabel')}</label>
        <div class="chip-row">${otPresetsHtml}</div>
        <input id="ot-hours" type="number" step="0.1" min="0.1" inputmode="decimal" value="${initialAbs}" />
      </div>
      <div class="form-row">
        <label for="ot-note">${t('noteOptional')}</label>
        <input id="ot-note" type="text" placeholder="${escapeHtml(t('otNotePlaceholder'))}" value="${escapeHtml(entry ? entry.note || '' : '')}" />
      </div>
      <div class="btn-stack" style="margin-top: 12px;">
        <button id="btn-save-ot" class="btn btn-indigo btn-block" type="button">${t('saveOt')}</button>
        ${editing ? `<button id="btn-del-ot" class="btn btn-danger-outline btn-block" type="button">${t('delete')}</button>` : ''}
      </div>
    `);

    const posBtn = document.getElementById('ot-sign-pos');
    const negBtn = document.getElementById('ot-sign-neg');
    posBtn.addEventListener('click', () => { sign = 1; posBtn.classList.add('selected'); negBtn.classList.remove('selected'); });
    negBtn.addEventListener('click', () => { sign = -1; negBtn.classList.add('selected'); posBtn.classList.remove('selected'); });

    document.querySelectorAll('[data-ot-preset]').forEach((chip) => {
      chip.addEventListener('click', () => {
        document.getElementById('ot-hours').value = chip.getAttribute('data-ot-preset');
      });
    });

    document.getElementById('btn-save-ot').addEventListener('click', () => {
      const dt = document.getElementById('ot-date').value;
      const hrs = parseDec(document.getElementById('ot-hours').value);
      const note = document.getElementById('ot-note').value.trim();
      if (!dt || !hrs || hrs <= 0) return;
      const y = Number(dt.slice(0, 4));
      const yd = ensureYearData(y);
      const signedHrs = S.round1(sign * hrs);

      if (editing) {
        const oldY = Number(entry.date.slice(0, 4));
        const oldYd = ensureYearData(oldY);
        oldYd.overtime = oldYd.overtime.filter((o) => o.id !== entry.id);
        yd.overtime.push({ id: entry.id, date: dt, hours: signedHrs, note });
      } else {
        yd.overtime.push({ id: makeOtId(), date: dt, hours: signedHrs, note });
      }
      saveState();
      closeSheet();
      renderAll();
      showToast(`${t('toastSaved')} (${signedHrs >= 0 ? '+' : ''}${fmtH(signedHrs)})`);
    });

    const delBtn = document.getElementById('btn-del-ot');
    if (delBtn) {
      delBtn.addEventListener('click', () => {
        const oldY = Number(entry.date.slice(0, 4));
        const oldYd = ensureYearData(oldY);
        oldYd.overtime = oldYd.overtime.filter((o) => o.id !== entry.id);
        saveState();
        closeSheet();
        renderAll();
        showToast(t('toastDeleted'));
      });
    }
  }

  // --- Export / Import ---
  function sanitizeCsvCell(str) {
    let s = String(str || '').replace(/"/g, '""');
    // Prevent Excel CSV formula injection (=, +, -, @, tab, CR)
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return `"${s}"`;
  }

  function exportCSV() {
    const yd = getYearData(currentYear);
    const stats = getYearStats(currentYear);
    const lines = [
      `Verlof Kaatje ${currentYear}`,
      `Totaal verlofuren;${stats.budget}`,
      `Opgenomen verlofuren;${stats.used}`,
      `Resterend verlofuren;${stats.remaining}`,
      `Resterend overuren;${stats.otSum}`,
      '',
      'Type;Datum;Uren;Notitie'
    ];
    for (const l of [...yd.leaves].sort((a, b) => a.date.localeCompare(b.date))) {
      lines.push(`Verlof;${l.date};-${l.hours};${sanitizeCsvCell(l.note)}`);
    }
    for (const o of [...yd.overtime].sort((a, b) => a.date.localeCompare(b.date))) {
      lines.push(`Overuren;${o.date};${o.hours};${sanitizeCsvCell(o.note)}`);
    }
    downloadFile(`verlof-kaatje-${currentYear}.csv`, '\uFEFF' + lines.join('\n'), 'text/csv;charset=utf-8');
  }

  function exportJSON() {
    downloadFile(`verlof-kaatje-backup.json`, JSON.stringify(state, null, 2), 'application/json');
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  // --- Navigation & Events ---
  function switchTab(tab) {
    activeTab = tab;
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    document.getElementById(`view-${tab}`).classList.add('active');
    document.querySelectorAll('.nav-item').forEach((b) => {
      const isActive = b.getAttribute('data-tab') === tab;
      b.classList.toggle('active', isActive);
      if (isActive) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    });
  }

  function switchSubTab(sub) {
    activeSubTab = sub;
    const segLeave = document.getElementById('seg-leave');
    const segOt = document.getElementById('seg-overtime');
    segLeave.classList.toggle('active', sub === 'leave');
    segOt.classList.toggle('active', sub === 'overtime');
    if (typeof segLeave.setAttribute === 'function') segLeave.setAttribute('aria-selected', sub === 'leave' ? 'true' : 'false');
    if (typeof segOt.setAttribute === 'function') segOt.setAttribute('aria-selected', sub === 'overtime' ? 'true' : 'false');
    document.getElementById('panel-leave').classList.toggle('active', sub === 'leave');
    document.getElementById('panel-overtime').classList.toggle('active', sub === 'overtime');
  }

  function bindEvents() {
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
    });

    document.getElementById('card-leave-dash').addEventListener('click', () => {
      switchTab('overview');
      switchSubTab('leave');
    });

    document.getElementById('pill-overtime').addEventListener('click', () => {
      switchTab('overview');
      switchSubTab('overtime');
    });

    document.getElementById('seg-leave').addEventListener('click', () => switchSubTab('leave'));
    document.getElementById('seg-overtime').addEventListener('click', () => switchSubTab('overtime'));

    document.getElementById('btn-prev-year').addEventListener('click', () => {
      currentYear--;
      renderAll();
    });
    document.getElementById('btn-next-year').addEventListener('click', () => {
      currentYear++;
      renderAll();
    });

    document.getElementById('btn-prev-month').addEventListener('click', () => {
      currentMonth--;
      if (currentMonth < 0) { currentMonth = 11; currentYear--; }
      renderAll();
    });
    document.getElementById('btn-next-month').addEventListener('click', () => {
      currentMonth++;
      if (currentMonth > 11) { currentMonth = 0; currentYear++; }
      renderAll();
    });

    document.getElementById('btn-today').addEventListener('click', () => {
      const now = new Date();
      currentYear = now.getFullYear();
      currentMonth = now.getMonth();
      renderAll();
    });

    document.getElementById('btn-lang-nl').addEventListener('click', () => {
      if (state.lang === 'nl') return;
      state.lang = 'nl';
      saveState();
      renderAll();
    });
    document.getElementById('btn-lang-en').addEventListener('click', () => {
      if (state.lang === 'en') return;
      state.lang = 'en';
      saveState();
      renderAll();
    });

    document.getElementById('btn-open-range').addEventListener('click', openRangeSheet);
    document.getElementById('btn-open-range-2').addEventListener('click', openRangeSheet);
    document.getElementById('btn-quick-ot').addEventListener('click', () => openOvertimeSheet(null, true));
    document.getElementById('btn-add-ot').addEventListener('click', () => openOvertimeSheet(null, true));

    document.getElementById('sheet-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'sheet-backdrop') closeSheet();
    });
    const closeSheetBtn = document.getElementById('btn-close-sheet');
    if (closeSheetBtn) closeSheetBtn.addEventListener('click', closeSheet);
    document.addEventListener('keydown', (e) => {
      const backdrop = document.getElementById('sheet-backdrop');
      if (backdrop.hidden) return;
      if (e.key === 'Escape') {
        closeSheet();
        return;
      }
      if (e.key === 'Tab') {
        const sheet = document.getElementById('sheet-content');
        if (!sheet || typeof sheet.querySelectorAll !== 'function') return;
        const focusable = Array.from(sheet.querySelectorAll('button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'))
          .filter((el) => el.offsetParent !== null);
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    // Settings save
    document.getElementById('btn-save-settings').addEventListener('click', () => {
      const yd = ensureYearData(currentYear);
      const parsedBudget = parseDec(document.getElementById('input-budget').value);
      const parsedCarry = parseDec(document.getElementById('input-ot-carry').value);
      yd.budget = Number.isFinite(parsedBudget) && parsedBudget >= 0 ? parsedBudget : 121;
      yd.overtimeCarry = Number.isFinite(parsedCarry) ? parsedCarry : 0;
      const schVal = (id) => {
        const v = parseDec(document.getElementById(id).value);
        return Number.isFinite(v) && v >= 0 ? v : 0;
      };
      state.schedule = {
        mon: schVal('sch-mon'),
        tue: schVal('sch-tue'),
        wed: schVal('sch-wed'),
        thu: schVal('sch-thu'),
        fri: schVal('sch-fri'),
        sat: schVal('sch-sat'),
        sun: 0,
        satAnchor: document.getElementById('sch-sat-anchor').value || '2027-01-02'
      };
      saveState();
      renderAll();
      showToast(t('toastSettingsSaved'));
    });

    document.getElementById('btn-export-csv').addEventListener('click', exportCSV);
    document.getElementById('btn-export-json').addEventListener('click', exportJSON);

    document.getElementById('input-import-json').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (
            !parsed ||
            typeof parsed !== 'object' ||
            !parsed.years || typeof parsed.years !== 'object' || Array.isArray(parsed.years) ||
            !parsed.schedule || typeof parsed.schedule !== 'object'
          ) {
            throw new Error('bad');
          }
          for (const yr of Object.keys(parsed.years)) {
            const yObj = parsed.years[yr];
            if (!yObj || !Array.isArray(yObj.leaves) || !Array.isArray(yObj.overtime)) {
              throw new Error('bad year');
            }
          }
          saveState(parsed);
          renderAll();
          showToast(t('toastImportOk'));
        } catch {
          showToast(t('toastImportErr'));
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    document.getElementById('btn-reset-seed').addEventListener('click', () => {
      if (!confirm(t('confirmReset'))) return;
      const fresh = JSON.parse(JSON.stringify(window.VERLOF_SEED));
      fresh.lang = state.lang;
      saveState(fresh);
      renderAll();
      showToast(t('toastSaved'));
    });

    // Touch swipe on calendar for month navigation
    let touchStartX = 0;
    const calCard = document.querySelector('.calendar-card');
    calCard.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    calCard.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 55) {
        if (dx < 0) document.getElementById('btn-next-month').click();
        else document.getElementById('btn-prev-month').click();
      }
    }, { passive: true });

    // Auth & Cloud Sync events
    const authForm = document.getElementById('auth-form');
    if (authForm) {
      authForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('auth-email').value;
        const pass = document.getElementById('auth-password').value;
        const errEl = document.getElementById('auth-error');
        const submitBtn = document.getElementById('btn-auth-submit');
        errEl.hidden = true;
        submitBtn.disabled = true;
        submitBtn.textContent = t('signingIn');
        try {
          await Sync.signIn(email, pass);
          document.getElementById('auth-password').value = '';
          updateAuthUI();
          await syncFromCloud(false);
          renderAll();
        } catch (err) {
          errEl.textContent = (err && err.message) || t('authFailed');
          errEl.hidden = false;
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = t('signInBtn');
        }
      });
    }

    const syncBtn = document.getElementById('btn-sync-now');
    if (syncBtn) syncBtn.addEventListener('click', () => syncFromCloud(true));

    const manualSyncBtn = document.getElementById('btn-manual-sync');
    if (manualSyncBtn) manualSyncBtn.addEventListener('click', () => syncFromCloud(true));

    const signOutBtn = document.getElementById('btn-sign-out');
    if (signOutBtn) {
      signOutBtn.addEventListener('click', async () => {
        if (pendingPush && !confirm(t('confirmSignOutDirty'))) return;
        await Sync.signOut();
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(LAST_SYNC_KEY);
        setDirty(false);
        state = JSON.parse(JSON.stringify(window.VERLOF_SEED));
        updateAuthUI();
        renderAll();
      });
    }

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && Sync && Sync.isConfigured() && Sync.isSignedIn()) {
        syncFromCloud(false);
      }
    });
    window.addEventListener('online', () => {
      if (Sync && Sync.isConfigured() && Sync.isSignedIn()) {
        if (pendingPush) pushToCloud();
        else syncFromCloud(false);
      }
    });
  }

  // Register Service Worker for offline PWA support + seamless auto-update
  if ('serviceWorker' in navigator) {
    let swReloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (swReloaded) return;
      const backdrop = document.getElementById('sheet-backdrop');
      if (backdrop && !backdrop.hidden) {
        pendingReload = true;
        showToast(t('updateReady'));
        return;
      }
      swReloaded = true;
      window.location.reload();
    });
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  bindEvents();
  updateAuthUI();
  renderAll();
  if (Sync && Sync.isConfigured() && Sync.isSignedIn()) {
    syncFromCloud(false);
  }
})();
