# Hijri Date Converter

Convert between Hijri (Umm al-Qura) and Gregorian dates, with live countdowns to Saudi occasions.

## Features
- Today's date in Hijri and Gregorian
- Gregorian → Hijri and Hijri → Gregorian conversion with validation (e.g. day 30 in a 29-day month)
- Countdown cards for Ramadan, Eid al-Fitr, Eid al-Adha, Founding Day and National Day, sorted by nearest
- Arabic (RTL) / English (LTR) switch
- No external libraries — uses the browser's built-in `Intl.DateTimeFormat` with the `islamic-umalqura` calendar

## Tech
HTML5 · CSS3 · Vanilla JavaScript · `Intl` API

## Run
Open `index.html` in any browser.

> Religious occasions may differ from the calendar based on moon sighting.

![screenshot](screenshot.png)
