# HELP Technologies — 60-Second Contractor Front Desk

Live sales demo for HELP Technologies. A contractor picks a trade, types a company name and city, then watches a missed call or a dead quote turn into a booked appointment.

## What the demo does

- Five trade skins: HVAC, Roofing, Solar & Battery, Electrical, Plumbing
- Instant rebrand of texts, estimates, calendar, and proposal
- Mode A: missed-call rescue with SMS thread, intake score, approval gate, and booking
- Mode B: 30-day dead-quote revival sequence and recovery booking
- ROI calculator for leaked and recovered revenue
- Branded proposal checkout saved to the app database

All homeowner records are fictional. The simulation engine runs locally with no paid APIs.

## Local development

```bash
npm install
env -u DATABASE_URL npm run dev
```

```bash
npm test
npm run lint
env -u DATABASE_URL npm run build
```

When `DATABASE_URL` is unset, proposals are stored in a local PGlite database under `.pglite/`.
