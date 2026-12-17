/* =========================================================
 * End of Service Award Calculator
 * Based on the general rule in the Saudi Labor Law:
 *  - Half a month's wage for each of the first 5 years
 *  - A full month's wage for each year after that
 *  - On resignation: <2 yrs = 0, 2–5 yrs = 1/3, 5–10 yrs = 2/3, 10+ yrs = full
 * ========================================================= */

const dictionary = {
  ar: {
    title: "حاسبة مكافأة نهاية الخدمة",
    formTitle: "بيانات الموظف",
    salaryLabel: "آخر راتب شهري (ريال)",
    salaryPh: "مثال: 12000",
    reasonLabel: "سبب انتهاء العلاقة",
    reasonTermination: "إنهاء من صاحب العمل",
    reasonContractEnd: "انتهاء مدة العقد",
    reasonResignation: "استقالة",
    startLabel: "تاريخ بداية العمل",
    endLabel: "تاريخ نهاية العمل",
    calcBtn: "احسب المكافأة",
    resultTitle: "المكافأة التقديرية",
    serviceLabel: "مدة الخدمة",
    years: "سنة",
    fullAward: "المكافأة الكاملة",
    ratioLabel: "النسبة المستحقة",
    first5: "أول 5 سنوات (نصف راتب لكل سنة)",
    after5: "ما بعد 5 سنوات (راتب كامل لكل سنة)",
    currency: "ريال",
    errSalary: "أدخل راتبًا صحيحًا أكبر من صفر",
    errDates: "أدخل تاريخي البداية والنهاية",
    errOrder: "تاريخ النهاية لازم يكون بعد تاريخ البداية",
    disclaimer: "النتيجة تقديرية لأغراض توضيحية، وقد تختلف حسب العقد والحالات الخاصة.",
    footer: "مشروع تعليمي — HTML / CSS / JavaScript",
  },
  en: {
    title: "End of Service Award Calculator",
    formTitle: "Employee details",
    salaryLabel: "Last monthly salary (SAR)",
    salaryPh: "e.g. 12000",
    reasonLabel: "Reason for leaving",
    reasonTermination: "Terminated by employer",
    reasonContractEnd: "Contract ended",
    reasonResignation: "Resignation",
    startLabel: "Start date",
    endLabel: "End date",
    calcBtn: "Calculate",
    resultTitle: "Estimated award",
    serviceLabel: "Service period",
    years: "years",
    fullAward: "Full award",
    ratioLabel: "Entitled share",
    first5: "First 5 years (half salary / year)",
    after5: "After 5 years (full salary / year)",
    currency: "SAR",
    errSalary: "Enter a valid salary greater than zero",
    errDates: "Enter both start and end dates",
    errOrder: "End date must be after start date",
    disclaimer: "This is an estimate for illustration only and may differ by contract and special cases.",
    footer: "Learning project — HTML / CSS / JavaScript",
  },
};

const i18n = createI18n(dictionary, onLanguageChange);
const form = document.getElementById("calcForm");
const errorEl = document.getElementById("error");
const resultEl = document.getElementById("result");
let lastResult = null; // keep last result so we can re-render on language change

/**
 * Service length in years (decimal), e.g. 3.5 years.
 * Count whole calendar years first, then add the leftover days / 365.
 * (Dividing by 365.25 directly gives tiny errors like 10.0014 years.)
 */
function getServiceYears(start, end) {
  let years = 0;
  let cursor = new Date(start);
  while (true) {
    const next = new Date(cursor);
    next.setFullYear(next.getFullYear() + 1);
    if (next > end) break;
    cursor = next;
    years++;
  }
  const leftoverDays = (end - cursor) / (24 * 60 * 60 * 1000);
  return years + leftoverDays / 365;
}

/** Ratio of the full award the employee gets, based on reason and years */
function getEntitlementRatio(reason, years) {
  if (reason !== "resignation") return 1;
  if (years < 2) return 0;
  if (years < 5) return 1 / 3;
  if (years < 10) return 2 / 3;
  return 1;
}

/** Core calculation — pure function, easy to test */
function calculateAward(salary, years, reason) {
  const first5Years = Math.min(years, 5);
  const remainingYears = Math.max(years - 5, 0);

  const first5Amount = first5Years * (salary / 2);
  const afterAmount = remainingYears * salary;
  const fullAward = first5Amount + afterAmount;
  const ratio = getEntitlementRatio(reason, years);

  return { years, first5Amount, afterAmount, fullAward, ratio, final: fullAward * ratio };
}

function formatMoney(value) {
  const locale = i18n.lang === "ar" ? "ar-SA" : "en-US";
  return value.toLocaleString(locale, { maximumFractionDigits: 2 }) + " " + i18n.t("currency");
}

function formatRatio(ratio) {
  const map = { 0: "0%", 1: "100%" };
  if (map[ratio] !== undefined) return map[ratio];
  return ratio === 1 / 3 ? "⅓" : "⅔";
}

function render(r) {
  document.getElementById("amount").textContent = formatMoney(r.final);
  const rows = [
    [i18n.t("serviceLabel"), r.years.toLocaleString(i18n.lang === "ar" ? "ar-SA" : "en-US", { maximumFractionDigits: 2 }) + " " + i18n.t("years")],
    [i18n.t("first5"), formatMoney(r.first5Amount)],
    [i18n.t("after5"), formatMoney(r.afterAmount)],
    [i18n.t("fullAward"), formatMoney(r.fullAward)],
    [i18n.t("ratioLabel"), formatRatio(r.ratio)],
  ];
  const box = document.getElementById("breakdown");
  box.innerHTML = "";
  rows.forEach(([label, value]) => {
    const row = document.createElement("div");
    row.className = "breakdown-row";
    row.innerHTML = `<span></span><strong></strong>`;
    row.querySelector("span").textContent = label;
    row.querySelector("strong").textContent = value;
    box.appendChild(row);
  });
  resultEl.hidden = false;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  errorEl.textContent = "";

  const salary = parseFloat(document.getElementById("salary").value);
  const reason = document.getElementById("reason").value;
  const startVal = document.getElementById("startDate").value;
  const endVal = document.getElementById("endDate").value;

  // Validation
  if (!salary || salary <= 0) return (errorEl.textContent = i18n.t("errSalary"));
  if (!startVal || !endVal) return (errorEl.textContent = i18n.t("errDates"));
  const start = new Date(startVal);
  const end = new Date(endVal);
  if (end <= start) return (errorEl.textContent = i18n.t("errOrder"));

  lastResult = calculateAward(salary, getServiceYears(start, end), reason);
  render(lastResult);
});

function onLanguageChange(lang) {
  document.getElementById("langBtn").textContent = lang === "ar" ? "English" : "العربية";
  errorEl.textContent = "";
  if (lastResult) render(lastResult);
}

document.getElementById("langBtn").addEventListener("click", i18n.toggle);
i18n.apply();
