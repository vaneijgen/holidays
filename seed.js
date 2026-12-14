/* Privacy-safe default template (no personal leave dates stored in the public repo).
   Import your personal backup JSON from Instellingen -> Herstel back-up (JSON) after signing in. */
window.VERLOF_SEED = {
  version: 1,
  lang: 'nl',
  schedule: {
    mon: 9.0,
    tue: 5.2,
    wed: 0.0,
    thu: 5.2,
    fri: 9.0,
    sat: 3.5,
    sun: 0.0,
    satAnchor: '2027-01-02'
  },
  years: {
    '2027': {
      budget: 121.0,
      overtimeCarry: 0.0,
      holidayReplacements: {},
      leaves: [],
      overtime: []
    }
  }
};
