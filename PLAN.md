# UseFirst · design brief

## Understand

At dinner time the food bought last week can be invisible behind today's groceries. Two packets of the same ingredient can have different dates. A shopping list alone cannot answer “Which packet should I use today?” or show the cost of throwing half a packet away.

## Plan

- Track each purchase as a separate batch. A target date is a personal reminder, never a food safety assessment.
- Prioritize by days remaining, using the household's calendar date. Keep overdue entries visible for review.
- Group batches into dated meal plans. Planning does not consume food. Log the amount actually used or discarded separately.
- Split the price of a batch across partial entries in integer paise. The final portion gets the remaining value.
- Store data in one browser. Allow a JSON backup, validated restore and a fresh start. No sign-in, server, or telemetry.
- Provide a small optional sample kitchen so a reviewer can try a complete workflow without entering personal data.

## Acceptance checks

1. Two purchases with the same name stay separate across a month boundary.
2. A plan survives a refresh. Fully using one linked item removes just that item from the plan.
3. Overdrawing stock or importing malformed data leaves the pantry intact.
4. Partial use and disposal reconcile to the purchase price. Undo restores the previous state.
5. A phone and a desktop can both add food, plan a meal and inspect history.
6. A downloaded copy runs without a build, network or package installation.

## Boundaries

No automated shelf-life estimates, recipe generation, cloud sync or user accounts. The report displays the purchase value of portions actually logged, not estimated savings.
