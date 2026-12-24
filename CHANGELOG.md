# Changelog

All notable changes to **Verlof Kaatje** are documented here.

## 2.0.0 — 2026-12-24
### Security & Reliability
- Tightened CSP by removing `'unsafe-inline'` from `style-src` and replacing inline styles with CSS classes and native `<progress>` elements.
- Escaped all IDs, dates, and labels in rendered HTML attributes (fixing potential XSS via crafted backup imports).
- Added strict JSON backup validation (`validateBackupData`) checking dates, numeric bounds, IDs, leave types, and replacement mappings.
- Hardened `set_verlof_updated_at()` in SQL with explicit `set search_path = ''` and added `migrations/001_initial_schema.sql`.
- Replaced client vs. server timestamp comparison in cloud sync with server-assigned `updated_at` tracking and an in-app **Conflict Resolution sheet** (smart merge / keep local / keep cloud).

### Domain & Features
- Added **leave categories** (`verlof`, `adv`, `ziekte`, `klein_verlet`, `onbetaald`); only statutory leave (`verlof`) deducts from the annual budget.
- Added **French (`FR`)** localization alongside **Dutch (`NL`)** and **English (`EN`)**.
- Defaulted initial calendar view to **today's month/year** instead of hardcoded January 2027.
- Fixed cross-year Sunday replacement holiday visibility and deletion.
- Added strict validation for Sunday replacement target dates (must be a work day, not already a holiday, not double-booked).
- Added 1-tap **overtime rollover** button from previous year in Settings.
- Added compact **insights strip** (next working Saturday, next planned leave, Q4 burn-rate reminder) and collapsible **monthly bar chart** in Overview.
- Added **`.ics` calendar export** (working Saturdays, planned leave, and replacement holidays).
- Fixed Belgian/French **CSV export** to use comma decimal separators, weekday + category columns, and replacement holiday rows.
- Replaced native `confirm()` popups with in-app confirmation sheets, including partial-leave overwrite warnings.
- Added inline validation error messages on leave, overtime, and replacement forms.

### Mobile, PWA & Accessibility
- Added vertical-scroll guard to calendar horizontal touch swipe.
- Split `manifest.json` `any` and `maskable` icons and added `icons/icon-maskable.svg` with Android adaptive safe-zone padding.
- Added a 2.5s network timeout fallback in `sw.js` (`verlof-kaatje-v22`) for weak mobile networks.
- Improved contrast and added non-color cues (diagonal stripes for free-day holidays, `½` prefix for partial leave).
- Added screen-reader `aria-live` announcements (`#sr-announce`) on month/year switches and saves.
- Removed dead CSS selectors and updated docs (`README.md`, `SUPABASE_SETUP.md`) to remove local paths and match the current UI.

### DevOps & QA
- Added `package.json` (`npm run check`, `npm test`), expanded CI workflow with syntax + SW asset checks, and added JSDoc comments across `schedule.js` and `sync.js`.
- Expanded `test.js` to cover security, validation, cross-year replacements, conflict merge, leave types, CSV/ICS exports, and SW asset integrity.
