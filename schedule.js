/* Schedule & Belgian Public Holiday Engine for Verlof Kaatje */
(function (global) {
  'use strict';

  const DEFAULT_SCHEDULE = {
    mon: 9.0,
    tue: 5.2,
    wed: 0.0,
    thu: 5.2,
    fri: 9.0,
    sat: 3.5,
    sun: 0.0,
    satAnchor: '2027-01-02' // Every other Saturday starting Jan 2, 2027
  };

  function pad2(n) {
    return n < 10 ? '0' + n : '' + n;
  }

  function toISO(year, month1, day) {
    return `${year}-${pad2(month1)}-${pad2(day)}`;
  }

  function parseISO(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return { y, m, d };
  }

  function utcMs(y, m1, d) {
    return Date.UTC(y, m1 - 1, d);
  }

  function addDaysISO(iso, days) {
    const { y, m, d } = parseISO(iso);
    const dt = new Date(Date.UTC(y, m - 1, d + days));
    return toISO(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
  }

  function getDayOfWeek(iso) {
    const { y, m, d } = parseISO(iso);
    return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0=Sun..6=Sat
  }

  // Anonymous Gregorian algorithm for Easter Sunday
  function getEasterSunday(year) {
    const a = year % 19;
    const b = Math.floor(year / 100);
    const c = year % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31); // 3=March, 4=April
    const day = ((h + l - 7 * m + 114) % 31) + 1;
    return toISO(year, month, day);
  }

  function getBelgianHolidays(year) {
    const easter = getEasterSunday(year);
    return [
      { date: `${year}-01-01`, nl: 'Nieuwjaar', en: "New Year's Day" },
      { date: addDaysISO(easter, 1), nl: 'Paasmaandag', en: 'Easter Monday' },
      { date: `${year}-05-01`, nl: 'Dag van de Arbeid', en: 'Labour Day' },
      { date: addDaysISO(easter, 39), nl: 'O.H. Hemelvaart', en: 'Ascension Day' },
      { date: addDaysISO(easter, 50), nl: 'Pinkstermaandag', en: 'Whit Monday' },
      { date: `${year}-07-21`, nl: 'Nationale Feestdag', en: 'Belgian National Day' },
      { date: `${year}-08-15`, nl: 'O.L.V. Hemelvaart', en: 'Assumption of Mary' },
      { date: `${year}-11-01`, nl: 'Allerheiligen', en: "All Saints' Day" },
      { date: `${year}-11-11`, nl: 'Wapenstilstand', en: 'Armistice Day' },
      { date: `${year}-12-25`, nl: 'Kerstmis', en: 'Christmas Day' }
    ];
  }

  function getHolidayMap(year) {
    const map = {};
    for (const h of getBelgianHolidays(year)) {
      map[h.date] = h;
    }
    return map;
  }

  function isWorkingSaturday(iso, schedule) {
    const sch = schedule || DEFAULT_SCHEDULE;
    if (getDayOfWeek(iso) !== 6) return false;
    if (!sch.sat || sch.sat <= 0) return false;
    const anchor = parseISO(sch.satAnchor || DEFAULT_SCHEDULE.satAnchor);
    const cur = parseISO(iso);
    const diffDays = Math.round((utcMs(cur.y, cur.m, cur.d) - utcMs(anchor.y, anchor.m, anchor.d)) / 86400000);
    // Use floor division by 7 so anchor date (even if user picks a non-Sat) defines alternating weeks
    const diffWeeks = Math.floor(diffDays / 7);
    return ((diffWeeks % 2) + 2) % 2 === 0;
  }

  // Raw scheduled work hours for a date (ignoring holidays)
  function getScheduledHours(iso, schedule) {
    const sch = schedule || DEFAULT_SCHEDULE;
    const dow = getDayOfWeek(iso);
    switch (dow) {
      case 0: return Number(sch.sun) || 0;
      case 1: return Number(sch.mon) || 0;
      case 2: return Number(sch.tue) || 0;
      case 3: return Number(sch.wed) || 0;
      case 4: return Number(sch.thu) || 0;
      case 5: return Number(sch.fri) || 0;
      case 6: return isWorkingSaturday(iso, sch) ? (Number(sch.sat) || 0) : 0;
      default: return 0;
    }
  }

  // Complete day info combining schedule + Belgian public holiday rule
  // Rule: Holiday on work day = free (0h leave).
  //       Holiday on Sunday = recoverable replacement holiday (can be planned on another day).
  //       Holiday on Wednesday or off-Saturday = lost (not recoverable).
  function getDayInfo(iso, schedule, holidayMap, replacementForMap) {
    const sch = schedule || DEFAULT_SCHEDULE;
    const year = Number(iso.slice(0, 4));
    const hMap = holidayMap || getHolidayMap(year);
    const dow = getDayOfWeek(iso);
    const scheduledHours = round1(getScheduledHours(iso, sch));
    const holiday = hMap[iso] || null;
    const replacementFor = (replacementForMap && replacementForMap[iso]) || null;
    const isWorkSat = dow === 6 && scheduledHours > 0;
    const isHolidayOnWorkDay = Boolean(holiday && scheduledHours > 0);
    const isHolidayOnSunday = Boolean(holiday && dow === 0 && scheduledHours === 0);
    const isHolidayOnFreeDay = Boolean(holiday && scheduledHours === 0 && dow !== 0);
    // Effective hours she would need to take as leave to be off on this day
    const leaveHoursRequired = (holiday || replacementFor) ? 0 : scheduledHours;

    return {
      iso,
      dow,
      scheduledHours,
      leaveHoursRequired,
      isWorkSat,
      holiday,
      replacementFor,
      isHolidayOnWorkDay,
      isHolidayOnSunday,
      isHolidayOnFreeDay,
      isWorkDay: scheduledHours > 0 && !holiday && !replacementFor,
      isFreeDay: scheduledHours === 0
    };
  }

  function calculateRange(startISO, endISO, schedule, replacementForMap) {
    if (!startISO || !endISO || startISO > endISO) {
      return { days: [], totalHours: 0, workDaysCount: 0, holidayCount: 0 };
    }
    const holidayCache = {};
    const days = [];
    let cur = startISO;
    let totalHours = 0;
    let workDaysCount = 0;
    let holidayCount = 0;
    let guard = 0;

    while (cur <= endISO && guard < 400) {
      const y = Number(cur.slice(0, 4));
      if (!holidayCache[y]) holidayCache[y] = getHolidayMap(y);
      const info = getDayInfo(cur, schedule, holidayCache[y], replacementForMap);
      days.push(info);
      if (info.leaveHoursRequired > 0) {
        totalHours = round1(totalHours + info.leaveHoursRequired);
        workDaysCount++;
      } else if (info.holiday || info.replacementFor) {
        holidayCount++;
      }
      cur = addDaysISO(cur, 1);
      guard++;
    }

    return { days, totalHours: round1(totalHours), workDaysCount, holidayCount };
  }

  function round1(n) {
    return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
  }

  const api = {
    DEFAULT_SCHEDULE,
    toISO,
    parseISO,
    addDaysISO,
    getDayOfWeek,
    getEasterSunday,
    getBelgianHolidays,
    getHolidayMap,
    isWorkingSaturday,
    getScheduledHours,
    getDayInfo,
    calculateRange,
    round1
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    global.VerlofSchedule = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
