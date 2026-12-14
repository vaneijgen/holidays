# Verlof Kaatje

A lightweight, mobile-first Progressive Web App (PWA) for iOS and Android built with love for my wife, **Kaatje**, to replace her yearly Excel leave spreadsheet and make planning her pharmacy holidays and overtime effortless.

---

## Why I Built This

Tracking part-time pharmacy hours in Belgium in a spreadsheet gets tedious fast — especially with different hours per weekday, alternating working Saturdays, partial leave days, overtime earned/taken, and Belgian public holiday rules. This app puts everything in one clean, private, phone-friendly place that works offline and stays synced between our phones.

---

## Key Features

### Live Balance Dashboard
- **Remaining Leave (`Resterend verlof`):** Tracks her **121 hours/year** annual budget (configurable per year) with a live used/remaining breakdown and progress bar.
- **Remaining Overtime (`Resterend overuren`):** Equal-sized card showing her live overtime balance with earned (`+`) vs. taken (`-`) totals.

### Pharmacy Work Schedule & Alternating Saturdays
- Pre-configured for her exact weekly schedule (editable anytime in **Instellingen**):
  - **Monday & Friday:** `9.0 h`
  - **Tuesday & Thursday:** `5.2 h`
  - **Wednesday & Sunday:** Free (`0 h`)
  - **Every other Saturday:** `3.5 h` (anchored on **Saturday, January 2, 2027**) — highlighted in amber on the calendar so working Saturdays are always visible at a glance.

### Belgian Public Holidays (with Sunday Exception)
- Dynamically computes all **10 official Belgian public holidays** for any year (including Easter Monday, Ascension Day, and Whit Monday):
  - **Falls on a work day:** Automatically marked off (`0 h` leave needed).
  - **Falls on a Sunday:** Recoverable replacement holiday (*vervangingsfeestdag*) — can be planned on any other work day with 1 tap (`0 h` leave).
  - **Falls on Wednesday or a free Saturday:** Marked as non-recoverable (cannot be taken on another day).

### Fast 1–2 Tap Leave & Overtime Logging
- **Consistent 6-row calendar:** Swipe left/right between months with adjacent-month days softly muted for smooth visual flow.
- **Tap any day:** Instant bottom sheet with **`Verlof` | `Overuren`** tabs:
  - 1-tap full-day leave (auto-fills `9.0 h`, `5.2 h`, or `3.5 h`) or quick partial-day hours + optional note.
  - 1-tap overtime logging (`+ Gewerkt` / `- Opgenomen`) with common hour presets (`1u`, `2u`, `3,5u`, `3,8u`, `4u`, `5,2u`, `9u`).
- **Vacation Range Planner (`＋ Verlof nemen`):** Book a single day or a multi-day vacation — automatically skips Wednesdays, Sundays, off-Saturdays, Belgian public holidays, and planned Sunday replacement holidays.
- **Clear Color Coding:**
  - **Emerald green:** Leave taken
  - **Solid purple:** Day off taken with overtime
  - **Green + purple split:** Day covered by both leave and overtime
  - **Light purple:** Extra overtime worked
  - **Coral / Rose:** Belgian public holiday or Sunday replacement day
  - **Amber:** Working Saturday (`3.5 h`)

### Bilingual, Offline-Ready & Private
- **Dutch & English (`NL` / `EN`)** 1-tap toggle in the header.
- **Private Cloud Sync:** Protected by a login gate and Supabase PostgreSQL **Row-Level Security (RLS)** with public signups disabled — **zero personal holiday dates** are stored in this public repository.
- **Offline-first PWA:** Works without signal and automatically syncs when back online.
- **Backup & Export:** Export any year to **Excel (CSV)** or download/restore a full **JSON backup**.

---

## Installing on iPhone & Android

1. Open the app URL in **Safari** (iPhone) or **Chrome** (Android) and sign in.
2. **iPhone:** Tap the **Share** button → **Add to Home Screen** (*Zet op beginscherm*).
3. **Android:** Tap the menu (**⋮**) → **Install app** (*App installeren*).

---

## Tech Stack & Project Structure

Zero frameworks, zero build step (~130 KB total):

- `index.html` — App shell, login gate, and PWA metadata
- `styles.css` — Mobile-first responsive UI & iOS/Android safe-area styling
- `schedule.js` — Work schedule, alternating Saturdays, and Belgian holiday engine
- `app.js` — Calendar, range planner, overtime tracker, i18n, and export/import
- `sync.js` & `config.js` — Lightweight Supabase Auth + offline-safe cloud sync
- `sw.js` & `manifest.json` — Network-first Service Worker and PWA manifest
- `supabase_schema.sql` & `SUPABASE_SETUP.md` — Private RLS database schema & setup guide
- `test.js` — Automated regression test suite (`node test.js`)

---

## Running Locally & Tests

```bash
# Run automated QA tests (schedule, holidays, Sunday rule, privacy & auth gate)
node test.js

# Preview locally
python3 -m http.server 8090
```
