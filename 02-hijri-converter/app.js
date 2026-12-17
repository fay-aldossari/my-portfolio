/* =========================================================
 * Hijri <-> Gregorian converter + countdown to Saudi occasions
 * Uses the browser's built-in Umm al-Qura calendar via Intl —
 * no external libraries.
 * ========================================================= */

const dictionary = {
  ar: {
    title: "محوّل التاريخ الهجري",
    todayLabel: "تاريخ اليوم",
    tabG2H: "ميلادي ← هجري",
    tabH2G: "هجري ← ميلادي",
    gDateLabel: "اختر التاريخ الميلادي",
    day: "اليوم",
    month: "الشهر",
    year: "السنة",
    countdownTitle: "كم باقي على…",
    daysLeft: "يوم",
    today: "اليوم! 🎉",
    errHijri: "هذا التاريخ الهجري غير موجود",
    ramadan: "رمضان",
    eidFitr: "عيد الفطر",
    eidAdha: "عيد الأضحى",
    foundingDay: "يوم التأسيس",
    nationalDay: "اليوم الوطني",
    note: "التواريخ الهجرية حسب تقويم أم القرى، وقد تختلف المناسبات الدينية حسب رؤية الهلال.",
    footer: "مشروع تعليمي — HTML / CSS / JavaScript (Intl API)",
    months: ["محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة", "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"],
  },
  en: {
    title: "Hijri Date Converter",
    todayLabel: "Today",
    tabG2H: "Gregorian → Hijri",
    tabH2G: "Hijri → Gregorian",
    gDateLabel: "Pick a Gregorian date",
    day: "Day",
    month: "Month",
    year: "Year",
    countdownTitle: "Days until…",
    daysLeft: "days",
    today: "Today! 🎉",
    errHijri: "This Hijri date does not exist",
    ramadan: "Ramadan",
    eidFitr: "Eid al-Fitr",
    eidAdha: "Eid al-Adha",
    foundingDay: "Founding Day",
    nationalDay: "National Day",
    note: "Hijri dates follow the Umm al-Qura calendar; religious occasions may differ based on moon sighting.",
    footer: "Learning project — HTML / CSS / JavaScript (Intl API)",
    months: ["Muharram", "Safar", "Rabi' I", "Rabi' II", "Jumada I", "Jumada II", "Rajab", "Sha'ban", "Ramadan", "Shawwal", "Dhu al-Qi'dah", "Dhu al-Hijjah"],
  },
};

const i18n = createI18n(dictionary, onLanguageChange);
let mode = "g2h";

// One formatter that returns numeric Hijri parts (always Latin digits for parsing)
const hijriPartsFormatter = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", {
  day: "numeric", month: "numeric", year: "numeric", timeZone: "UTC",
});

/** Gregorian Date -> { day, month, year } in Hijri */
function toHijri(date) {
  const parts = hijriPartsFormatter.formatToParts(date);
  const get = (type) => parseInt(parts.find((p) => p.type === type).value, 10);
  return { day: get("day"), month: get("month"), year: get("year") };
}

/** Build a UTC date at midnight (avoids timezone surprises) */
function utcDate(y, m, d) { return new Date(Date.UTC(y, m, d)); }

function todayUTC() {
  const n = new Date();
  return utcDate(n.getFullYear(), n.getMonth(), n.getDate());
}

/**
 * Hijri -> Gregorian.
 * Hijri year H starts roughly around Gregorian year (H * 0.97 + 622).
 * We jump near the target and then walk day by day until the parts match.
 */
function fromHijri(hDay, hMonth, hYear) {
  const approxYear = Math.floor(hYear * 0.970229 + 621.5643);
  let d = utcDate(approxYear, 0, 1);
  d.setUTCDate(d.getUTCDate() - 30);
  for (let i = 0; i < 450; i++) {
    const h = toHijri(d);
    if (h.year === hYear && h.month === hMonth && h.day === hDay) return d;
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return null; // date doesn't exist (e.g. 30th of a 29-day month)
}

/** Next Gregorian date that matches a Hijri month/day, starting from today */
function nextHijriOccurrence(hMonth, hDay) {
  const d = todayUTC();
  for (let i = 0; i < 400; i++) {
    const h = toHijri(d);
    if (h.month === hMonth && h.day === hDay) return new Date(d);
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return null;
}

/** Next occurrence of a fixed Gregorian date (month is 0-based) */
function nextGregorianOccurrence(month, day) {
  const today = todayUTC();
  let d = utcDate(today.getUTCFullYear(), month, day);
  if (d < today) d = utcDate(today.getUTCFullYear() + 1, month, day);
  return d;
}

function daysBetween(a, b) { return Math.round((b - a) / 86400000); }

function formatHijri(h) {
  const monthName = i18n.t("months")[h.month - 1];
  const num = (n) => n.toLocaleString(i18n.lang === "ar" ? "ar-SA" : "en-US", { useGrouping: false });
  return `${num(h.day)} ${monthName} ${num(h.year)} ${i18n.lang === "ar" ? "هـ" : "AH"}`;
}

function formatGregorian(date) {
  return date.toLocaleDateString(i18n.lang === "ar" ? "ar-SA-u-ca-gregory" : "en-GB", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  });
}

/* ---------- Rendering ---------- */

function renderToday() {
  const t = todayUTC();
  document.getElementById("todayHijri").textContent = formatHijri(toHijri(t));
  document.getElementById("todayGreg").textContent = formatGregorian(t);
}

function renderMonthOptions() {
  const select = document.getElementById("hMonth");
  const selected = select.value || "1";
  select.innerHTML = "";
  i18n.t("months").forEach((name, i) => {
    const opt = document.createElement("option");
    opt.value = i + 1;
    opt.textContent = name;
    select.appendChild(opt);
  });
  select.value = selected;
}

function convert() {
  const out = document.getElementById("converted");
  const err = document.getElementById("error");
  err.textContent = "";
  out.textContent = "";

  if (mode === "g2h") {
    const val = document.getElementById("gDate").value;
    if (!val) return;
    const [y, m, d] = val.split("-").map(Number);
    out.textContent = formatHijri(toHijri(utcDate(y, m - 1, d)));
  } else {
    const d = parseInt(document.getElementById("hDay").value, 10);
    const m = parseInt(document.getElementById("hMonth").value, 10);
    const y = parseInt(document.getElementById("hYear").value, 10);
    if (!d || !m || !y) return;
    const result = fromHijri(d, m, y);
    if (!result) return (err.textContent = i18n.t("errHijri"));
    out.textContent = formatGregorian(result);
  }
}

function renderCountdowns() {
  const today = todayUTC();
  const events = [
    { key: "ramadan", date: nextHijriOccurrence(9, 1) },
    { key: "eidFitr", date: nextHijriOccurrence(10, 1) },
    { key: "eidAdha", date: nextHijriOccurrence(12, 10) },
    { key: "foundingDay", date: nextGregorianOccurrence(1, 22) }, // 22 Feb
    { key: "nationalDay", date: nextGregorianOccurrence(8, 23) }, // 23 Sep
  ]
    .filter((e) => e.date)
    .sort((a, b) => a.date - b.date);

  const box = document.getElementById("events");
  box.innerHTML = "";
  events.forEach((e) => {
    const days = daysBetween(today, e.date);
    const card = document.createElement("div");
    card.className = "event";
    card.innerHTML = `<div class="event-name"></div><div class="event-days"></div><div class="event-date"></div>`;
    card.querySelector(".event-name").textContent = i18n.t(e.key);
    card.querySelector(".event-days").textContent =
      days === 0 ? i18n.t("today") : `${days.toLocaleString(i18n.lang === "ar" ? "ar-SA" : "en-US")} ${i18n.t("daysLeft")}`;
    card.querySelector(".event-date").textContent = formatGregorian(e.date);
    box.appendChild(card);
  });
}

function onLanguageChange(lang) {
  document.getElementById("langBtn").textContent = lang === "ar" ? "English" : "العربية";
  renderToday();
  renderMonthOptions();
  renderCountdowns();
  convert();
}

/* ---------- Events ---------- */

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    mode = tab.dataset.mode;
    document.getElementById("g2hPanel").hidden = mode !== "g2h";
    document.getElementById("h2gPanel").hidden = mode !== "h2g";
    convert();
  });
});

["gDate", "hDay", "hMonth", "hYear"].forEach((id) =>
  document.getElementById(id).addEventListener("input", convert)
);
document.getElementById("langBtn").addEventListener("click", i18n.toggle);

// Defaults: today's date in both inputs
const t = todayUTC();
document.getElementById("gDate").value = t.toISOString().slice(0, 10);
const th = toHijri(t);
document.getElementById("hDay").value = th.day;
document.getElementById("hYear").value = th.year;
i18n.apply();
document.getElementById("hMonth").value = th.month;
convert();
