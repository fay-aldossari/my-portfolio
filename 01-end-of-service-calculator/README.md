# End of Service Award Calculator

A bilingual (Arabic / English) calculator that estimates the end-of-service award under the general rule of the Saudi Labor Law.

## Features
- Calculates the award from last salary, start/end dates and reason for leaving
- Applies the resignation ratios (0, ⅓, ⅔, full) based on years of service
- Shows a clear breakdown: first 5 years vs. years after
- Full Arabic (RTL) and English (LTR) support with a one-click switch
- Input validation with friendly error messages
- Responsive design for mobile and desktop

## Tech
HTML5 · CSS3 (custom properties, grid) · Vanilla JavaScript · `Intl` number formatting

## Run
Open `index.html` in any browser — no build step needed.

## Project structure
```
index.html   → page layout
style.css    → page-specific styles
base.css     → shared design system (colors, cards, forms)
i18n.js      → tiny translation helper (AR/EN + RTL/LTR)
app.js       → calculation logic and rendering
```

> Results are estimates for illustration only.

![screenshot](screenshot.png)
