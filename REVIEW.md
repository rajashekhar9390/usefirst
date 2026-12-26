# Release review

## Decisions from the first pass

- Keep the target date on each purchase. Sorting by the item's name would hide a second purchase with an earlier date.
- Charge a portion against the remaining cost. Three single pieces from a ₹10 batch allocate 333, 334 and 333 paise. A double log after the last piece must fail.
- Validate every imported collection, not just its version. A test caught a string accepted as the sample flag. The reader now requires a boolean when the flag is present.
- Show a persistent session-only message if saving fails. A short notification can disappear before the user realizes they need an export.
- Render names as escaped text. Accept only known units, storage locations and log categories. Use an explicit confirmation before replacing a kitchen.

## Reproduce the browser checks

1. Open the release in Chrome with networking disabled. Try window widths of 1366, 390 and 320 pixels. The sample lists seven batches, three due soon.
2. Filter by **Due soon** and search for baby spinach. Log 50 g of 150 g. Verify 100 g remains, then undo.
3. Start an empty kitchen. Add three tomatoes worth ₹20.50 in total. Include them in a meal, reload and find the plan again.
4. Log one tomato as wasted. Look for ₹6.83 in History and ₹13.67 remaining in Kitchen.
5. Download a backup. Clear the sample data. Restoring an invalid JSON object must fail without changing anything. Restore the valid file and verify two tomatoes remain.
6. Try the keyboard. Escape should dismiss a dialog without saving.

## Limits

Use one tab at a time. There is no merge between simultaneous edits. Switching browser, profile or file path may change which local data is accessible. Export before moving. Browser checks used Chrome emulation, not physical phones.
