/* Schedule & Belgian Public Holiday Engine for Verlof Kaatje */
(function (global) {
  'use strict';

  /** Default pharmacy contract schedule (editable in Settings). */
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

  /** Supported leave categories. Only 'verlof' deducts from the annual statutory budget. */
  const LEAVE_TYPES = ['verlof', 'adv', 'ziekte', 'klein_verlet', 'onbetaald'];

  function pad2(n) {
    return n < 10 ? '0' + n : '' + n;
  }

  /**
   * Formats year, 1-indexed month, and day as an ISO date string (YYYY-MM-DD).
   * @param {number} year
   * @param {number} month1
   * @param {number} day
   * @returns {string}
   */
  function toISO(year, month1, day) {
    return `${year}-${pad2(month1)}-${pad2(day)}`;
  }

  /**
   * Parses an ISO date string into numeric parts.
   * @param {string} iso
   * @returns {{y: number, m: number, d: number}}
   */
  function parseISO(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return { y, m, d };
  }

  /**
   * Checks whether a string is a valid calendar ISO date (YYYY-MM-DD).
   * Rejects impossible dates like 2027-02-30.
   * @param {unknown} iso
   * @returns {boolean}
   */
  function isValidISO(iso) {
    if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
    const { y, m, d } = parseISO(iso);
    if (m < 1 || m > 12 || d < 1 || d > 31) return false;
    const dt = new Date(Date.UTC(y, m - 1, d));
    return (
      dt.getUTCFullYear() === y &&
      dt.getUTCMonth() + 1 === m &&
      dt.getUTCDate() === d
    );
  }

  function utcMs(y, m1, d) {
    return Date.UTC(y, m1 - 1, d);
  }

  /**
   * Adds (or subtracts) whole calendar days in UTC, safe across DST and leap years.
   * @param {string} iso
   * @param {number} days
   * @returns {string}
   */
  function addDaysISO(iso, days) {
    const { y, m, d } = parseISO(iso);
    const dt = new Date(Date.UTC(y, m - 1, d + days));
    return toISO(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
  }

  /**
   * Returns day of week in UTC (0 = Sunday .. 6 = Saturday).
   * @param {string} iso
   * @returns {number}
   */
  function getDayOfWeek(iso) {
    const { y, m, d } = parseISO(iso);
    return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  }

  /**
   * Computes Easter Sunday (ISO date) using the Anonymous Gregorian algorithm.
   * @param {number} year
   * @returns {string}
   */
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

  /**
   * Returns all 10 official Belgian public holidays for a given year (NL, EN, FR).
   * @param {number} year
   * @returns {Array<{date: string, nl: string, en: string, fr: string}>}
   */
  function getBelgianHolidays(year) {
    const easter = getEasterSunday(year);
    return [
      { date: `${year}-01-01`, nl: 'Nieuwjaar', en: "New Year's Day", fr: 'Nouvel An' },
      { date: addDaysISO(easter, 1), nl: 'Paasmaandag', en: 'Easter Monday', fr: 'Lundi de Pâques' },
      { date: `${year}-05-01`, nl: 'Dag van de Arbeid', en: 'Labour Day', fr: 'Fête du Travail' },
      { date: addDaysISO(easter, 39), nl: 'O.H. Hemelvaart', en: 'Ascension Day', fr: 'Ascension' },
      { date: addDaysISO(easter, 50), nl: 'Pinkstermaandag', en: 'Whit Monday', fr: 'Lundi de Pentecôte' },
      { date: `${year}-07-21`, nl: 'Nationale Feestdag', en: 'Belgian National Day', fr: 'Fête nationale' },
      { date: `${year}-08-15`, nl: 'O.L.V. Hemelvaart', en: 'Assumption of Mary', fr: 'Assomption' },
      { date: `${year}-11-01`, nl: 'Allerheiligen', en: "All Saints' Day", fr: 'Toussaint' },
      { date: `${year}-11-11`, nl: 'Wapenstilstand', en: 'Armistice Day', fr: 'Armistice' },
      { date: `${year}-12-25`, nl: 'Kerstmis', en: 'Christmas Day', fr: 'Noël' }
    ];
  }

  /**
   * Returns a date-keyed lookup map of Belgian public holidays for a year.
   * @param {number} year
   * @returns {Object<string, {date: string, nl: string, en: string, fr: string}>}
   */
  function getHolidayMap(year) {
    const map = {};
    for (const h of getBelgianHolidays(year)) {
      map[h.date] = h;
    }
    return map;
  }

  /**
   * Returns true if the given ISO date is an alternating working Saturday.
   * @param {string} iso
   * @param {object} [schedule]
   * @returns {boolean}
   */
  function isWorkingSaturday(iso, schedule) {
    const sch = schedule || DEFAULT_SCHEDULE;
    if (getDayOfWeek(iso) !== 6) return false;
    if (!sch.sat || sch.sat <= 0) return false;
    const anchorStr = isValidISO(sch.satAnchor) ? sch.satAnchor : DEFAULT_SCHEDULE.satAnchor;
    const anchor = parseISO(anchorStr);
    const cur = parseISO(iso);
    const diffDays = Math.round((utcMs(cur.y, cur.m, cur.d) - utcMs(anchor.y, anchor.m, anchor.d)) / 86400000);
    // Use floor division by 7 so anchor date (even if user picks a non-Sat) defines alternating weeks
    const diffWeeks = Math.floor(diffDays / 7);
    return ((diffWeeks % 2) + 2) % 2 === 0;
  }

  /**
   * Finds the next working Saturday on or after `fromISO` (within 28 days).
   * Returns null if Saturdays are disabled (0 h).
   * @param {string} fromISO
   * @param {object} [schedule]
   * @returns {string|null}
   */
  function getNextWorkingSaturday(fromISO, schedule) {
    const sch = schedule || DEFAULT_SCHEDULE;
    if (!sch.sat || Number(sch.sat) <= 0 || !isValidISO(fromISO)) return null;
    for (let i = 0; i < 28; i++) {
      const iso = addDaysISO(fromISO, i);
      if (isWorkingSaturday(iso, sch)) return iso;
    }
    return null;
  }

  /**
   * Returns raw scheduled work hours for a date, ignoring holidays.
   * @param {string} iso
   * @param {object} [schedule]
   * @returns {number}
   */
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

  /**
   * Combines weekly schedule, Belgian public holiday rules, and replacement days.
   * Rule: Holiday on work day = free (0 h leave).
   *       Holiday on Sunday = recoverable replacement holiday (can be planned on another work day).
   *       Holiday on Wednesday or off-Saturday = non-recoverable.
   * @param {string} iso
   * @param {object} [schedule]
   * @param {object} [holidayMap]
   * @param {object} [replacementForMap]
   */
  function getDayInfo(iso, schedule, holidayMap, replacementForMap) {
    const sch = schedule || DEFAULT_SCHEDULE;
    const year = Number(iso.slice(0, 4));
    const hMap = holidayMap || getHolidayMap(year);
    const dow = getDayOfWeek(iso);
    const scheduledHours = round2(getScheduledHours(iso, sch));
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

  /**
   * Validates whether a target date can be used as a replacement for a Sunday public holiday.
   * @param {string} origDate ISO date of the Sunday holiday being replaced
   * @param {string} targetISO ISO date chosen as replacement day
   * @param {object} [schedule]
   * @param {object} [replacementForMap] Combined map of targetISO -> { origDate, ... }
   * @returns {{ok: boolean, reason?: 'invalid_date'|'is_holiday'|'not_work_day'|'already_replaced'}}
   */
  function validateReplacementDate(origDate, targetISO, schedule, replacementForMap) {
    if (!isValidISO(targetISO)) return { ok: false, reason: 'invalid_date' };
    const targetYear = Number(targetISO.slice(0, 4));
    const hMap = getHolidayMap(targetYear);
    if (hMap[targetISO]) return { ok: false, reason: 'is_holiday' };
    const existing = replacementForMap && replacementForMap[targetISO];
    if (existing && existing.origDate !== origDate) {
      return { ok: false, reason: 'already_replaced' };
    }
    const scheduledHours = round2(getScheduledHours(targetISO, schedule));
    if (scheduledHours <= 0) return { ok: false, reason: 'not_work_day' };
    return { ok: true };
  }

  /**
   * Calculates total required leave hours and day breakdown across an inclusive date range.
   * Automatically skips free days, public holidays, and planned Sunday replacement days.
   * @param {string} startISO
   * @param {string} endISO
   * @param {object} [schedule]
   * @param {object} [replacementForMap]
   */
  function calculateRange(startISO, endISO, schedule, replacementForMap) {
    if (!startISO || !endISO || !isValidISO(startISO) || !isValidISO(endISO) || startISO > endISO) {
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
        totalHours = round2(totalHours + info.leaveHoursRequired);
        workDaysCount++;
      } else if (info.holiday || info.replacementFor) {
        holidayCount++;
      }
      cur = addDaysISO(cur, 1);
      guard++;
    }

    return { days, totalHours: round2(totalHours), workDaysCount, holidayCount };
  }

  /**
   * Rounds a number to 2 decimal places to avoid floating-point drift (e.g. 5.2 + 5.2).
   * @param {number} n
   * @returns {number}
   */
  function round2(n) {
    return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
  }

  const api = {
    DEFAULT_SCHEDULE,
    LEAVE_TYPES,
    toISO,
    parseISO,
    isValidISO,
    addDaysISO,
    getDayOfWeek,
    getEasterSunday,
    getBelgianHolidays,
    getHolidayMap,
    isWorkingSaturday,
    getNextWorkingSaturday,
    getScheduledHours,
    getDayInfo,
    validateReplacementDate,
    calculateRange,
    round2,
    round1: round2 // Backwards-compatible alias
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    global.VerlofSchedule = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
