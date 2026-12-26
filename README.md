# UseFirst

An offline pantry and meal planner for households. See which groceries need attention, plan meals around them and track the purchase value of what you use or discard.

## Run in a browser

1. [Download the project ZIP](https://github.com/rajashekhar9390/usefirst/archive/refs/heads/main.zip) and extract the entire folder.
2. Double-click `index.html` in the extracted folder. Use a current Chrome or Edge browser. Keep the JavaScript and CSS files beside it.
3. Try the sample kitchen or choose **Start my kitchen** to clear the examples. No account, server or installation is required.

## Try it in a minute

- Select **Due soon**. The sample displays spinach, tomatoes and curd. This filter includes overdue items and the next two days.
- Log 50 g of the 150 g of spinach as **Used**. The batch now has 100 g worth ₹30 left. See the ₹15 entry in **History** or click **Undo**.
- Select **Plan a meal** and choose available batches. The plan leaves quantities unchanged until you log a portion. Finishing a batch removes it from linked meals.
- Select **Kitchen data** to download or restore a JSON backup. Restoring replaces the current kitchen.

## Data and limits

Each batch has a personal target date. Follow the food label for safety. Prices use Indian rupees for the entire remaining batch. Use whole units such as grams or ml. The weekly report sums logged purchase values, so a missing price contributes zero.

The app stores data in this browser with no telemetry or sync. Local file storage varies by browser and path. Use one tab and export regularly, especially before moving the app or clearing site data. If storage fails, a session-only warning appears. Backups are plain JSON. Keep them private.

## Test and package

For development only, use Node.js 22 or newer in the extracted folder. No npm install is necessary.

```sh
node --test
node check.js
```

The first command runs the in-memory tests. The second runs those tests, checks scripts, embeds the styles and artwork, and generates the single-file release at `dist/UseFirst.html`. Open it directly. The generated file is a separate location, so use a backup to transfer your kitchen.

See [the plan](PLAN.md), [release checks](REVIEW.md) and [contributor guide](AGENTS.md).
