# HomeLender Loan Application — Form Wizard

A two-step loan application built with vanilla JavaScript and Vite. Progress is saved automatically, so applicants can close the tab and come back later.

## Setup

```bash
git clone <https://github.com/wynoami/form-wizard-assignment-wk-3-wd1250-wg.git>
cd loan-application
npm install
npm run dev        # starts the dev server at http://localhost:5173
npm run build      # production build into /dist
npm run preview    # serve the production build
```

Requires Node.js 20.19+ or 22.12+ (Vite's minimum).

## Project structure

```
src/
  main.js        Entry point — imports CSS and starts the wizard
  wizard.js      Controller — event handling, navigation, submit, cross-tab sync
  ui.js          DOM helpers — show steps, progress, errors, review summary
  validation.js  Pure validation rules (no DOM access)
  storage.js     localStorage wrapper with error handling
  utils.js       debounce, currency formatting, HTML escaping
  style.css      All styles (CSS variables, grid layout, responsive rules)
```

## Storage solution

- **localStorage** under one key, `homelender:loan-application`, holding JSON shaped like `{ step, data }`. I chose localStorage over sessionStorage because it survives closing the browser and is shared across tabs.
- **When it saves:** text fields save 300 ms after the user stops typing (debounced), so a word saves once instead of once per keystroke. Selects and radio buttons save right away. Any pending save is flushed before navigating or closing the tab.
- **When it restores:** on page load the saved values are put back into the form. If the user was on the Review step and the data is still valid, they go back to Review; otherwise they go to Step 1.
- **When it clears:** after a successful submit, the key is removed and the form is reset.
- **Error handling:** every storage call is wrapped in `try/catch`.
  - If storage is full (`QuotaExceededError`), a warning banner explains that progress can't be saved, and the data is kept in memory so the current session still works.
  - If storage is blocked (private mode, disabled cookies), a warning shows on load.
  - Corrupted JSON is ignored instead of crashing the app.
- **Cross-tab sync:** the `storage` event updates other open tabs when data changes. If one tab submits, the other tabs reset too.

## Design decisions and assumptions

- **Event delegation:** one listener per event type (`input`, `change`, `focusout`, `click`, `submit`) on the `<form>`, not one per field. I used `focusout` instead of `blur` because `blur` doesn't bubble.
- **When validation runs:** on blur for each field, live while fixing a field that already has an error, for the whole step when clicking **Next**, and again on **Submit** as a safety net.
- The `novalidate` attribute turns off the browser's built-in popups so custom, consistent error messages show instead.
- Address is split into street, city, state and ZIP so each part can be checked on its own.
- Phone accepts any formatting but must contain exactly 10 digits (US numbers).
- Loan amount accepts `250000`, `250,000` or `$250,000.00`, and must be greater than 0.
- Loan term uses radio buttons because there are only three fixed choices (15, 20, 30).
- Text shown on the review page is HTML-escaped to prevent script injection.
- The progress indicator says "Step X of 2", since the assignment defines two pages.

## Screenshots

| State | Screenshot |
| --- | --- |
| Initial | ![Initial](screenshots/01-initial.png) |
| Partially completed | ![Partial](screenshots/02-partial.png) |
| Validation errors | ![Errors](screenshots/03-errors.png) |
| Review step | ![Review](screenshots/04-review.png) |