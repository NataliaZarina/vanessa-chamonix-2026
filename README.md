# Vanessa Chamonix 2026 Guide

Mobile-first static guide for Vanessa's July 2026 Chamonix trip. The site is intentionally data-driven so the route, packing list, questions, and sources can be updated quickly as the firm confirms details.

## Run Locally

```bash
python3 -m http.server 4173
```

Then open `http://localhost:4173`.

## Edit Content

- `data/itinerary.json`: dates, bag moves, day-by-day instructions, TBC notes.
- `data/gear.json`: packing list, provided-vs-buy decisions, purchase options.
- `data/food.json`: vegetarian snack and fueling plan.
- `data/questions.json`: firm questions and status.
- `data/sources.json`: research sources and checked dates.

## Publish

This folder can be published directly with GitHub Pages. No build step is required.

Recommended Pages setting: deploy from the repository root on the default branch.
