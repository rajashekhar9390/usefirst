# Repository Guidelines

## Layout

UseFirst is an offline household pantry planner. Open `index.html` directly in a modern browser. Keep application rules in `pantry.js`, browser interactions in `app.js`, and visual design in `style.css` and `art.js`. The app must work without downloads or a build step.

## Engineering

Use plain JavaScript, two spaces, named functions and short modules. Keep the calculation layer independent of DOM and storage. Use ISO calendar dates for comparisons, integer paise for price, and a positive integer count in the selected unit. Preserve batch IDs even when two items share a name. Never present a target date as a guarantee that food is safe.

## Verification

Run `node --test` with Node 22 or newer. Cover date boundaries, invalid input, partial portions, linked plans and backups in `pantry.test.js`. For interface changes, try sample and empty kitchens at desktop and phone widths. Check keyboard focus, undo, reload and offline startup. Run `node check.js` before publishing.

## Privacy and contributions

Do not commit real pantry exports, local screenshots containing personal data, credentials or private submission material. Use invented fixtures. Do not send kitchen data to a remote API. Describe changes with a short imperative commit subject. In pull requests explain the user-visible effect and include validation results. Include a screenshot for interface changes when it helps reviewers.
