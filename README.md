# media-insights-app

**Brand Media Performance** dashboard.

A static dashboard showing **ROAS**, **Spend** and **Impressions** for brand media, with a brand filter and breakdowns by campaign and channel.

> **All data in this repo is fictitious.** Brand names, campaign names and every number in `data/brand_campaign_media_sample.csv` were generated for demonstration.

New here? Start with [CONTRIBUTING.md](CONTRIBUTING.md): how we work, step by step, with a glossary.

## What it shows

- **Brand filter:** All Brands, Brand 1, Brand 2, Brand 3. The choice updates the whole page and is kept in the URL (`?brand=Brand%202`).
- **Summary sentence** for the last 4 weeks, written from the data.
- **Headline cards:** ROAS, Spend and Impressions for the last 4 weeks, the change from the 4 weeks before, and a weekly trend line with hover values.
- **By campaign:** ROAS, Spend and Impressions for Campaigns 1–3 of each brand.
- **By channel:** Spend, Impressions, CPM, Revenue and ROAS.

## Run it locally

The page loads the CSV with `fetch`, so it needs to be served over HTTP rather than opened as a file:

```bash
npm start
```

Then open http://localhost:8080. (`npm start` runs `python3 -m http.server 8080`; any static server works.)

## Tests

The metric logic lives in `src/metrics.js` with no browser dependencies, so it's tested directly with Node's built-in test runner (Node 18+):

```bash
npm test
```

## Project layout

```
index.html                 Page markup
src/styles.css             Styles, with light and dark themes
src/metrics.js             Pure calculations (KPIs, weekly, by campaign, by channel)
src/app.js                 Loads the CSV, wires the filter, renders cards, charts and tables
data/brand_campaign_media_sample.csv   Fictitious weekly data
test/metrics.test.js       Unit tests for metrics.js
```

## Data format

One row per week × brand × campaign × channel:

| Column | Type | Example |
| --- | --- | --- |
| `week_start` | date, `YYYY-MM-DD` (Monday) | `2026-11-23` |
| `brand` | text | `Brand 1` |
| `campaign` | text | `Campaign 2` |
| `channel` | text | `Meta` |
| `spend` | number, USD | `5123.40` |
| `revenue` | number, USD (attributed) | `17420.10` |
| `impressions` | integer | `540112` |

To use real data, replace the CSV with an export in this shape. If the brand list changes, update the `<select>` options in `index.html`.

## Definitions

- **ROAS** = revenue ÷ spend, over the period shown (not an average of weekly ROAS).
- **CPM** = spend ÷ impressions × 1,000.
- **Last 4 weeks** = the latest 4 `week_start` values in the data; changes compare with the 4 weeks before.

## Dependencies

- [d3 v7.9.0](https://d3js.org/), loaded from cdnjs. No build step.
