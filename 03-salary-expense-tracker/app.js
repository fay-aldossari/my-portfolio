/* =========================================================
 * Salary Cycle Expense Tracker
 * The month runs from salary day (27th) to the 26th of the
 * next month — the way most salaried people in Saudi Arabia
 * actually think about their budget.
 * Data is saved in localStorage.
 * ========================================================= */

const SALARY_DAY = 27;
const STORAGE_KEY = "expense-tracker-v1";

const CATEGORIES = [
  { id: "food", color: "#0f7b4f" },
  { id: "transport", color: "#2f80ed" },
  { id: "bills", color: "#f2994a" },
  { id: "shopping", color: "#bb6bd9" },
  { id: "family", color: "#eb5757" },
  { id: "other", color: "#828282" },
];

const dictionary = {
  ar: {
    title: "متتبّع المصاريف من الراتب للراتب",
    cycleLabel: "الدورة الحالية",
    salaryLabel: "الراتب (ريال)",
    spentLabel: "المصروف",
    remainingLabel: "المتبقي",
    daysLeft: "باقي {n} يوم على الراتب — تقدر تصرف {x} يوميًا",
    addTitle: "إضافة مصروف",
    descLabel: "الوصف",
    descPh: "مثال: قهوة",
    amountLabel: "المبلغ (ريال)",
    categoryLabel: "التصنيف",
    dateLabel: "التاريخ",
    addBtn: "إضافة",
    byCategory: "حسب التصنيف",
    listTitle: "مصاريف الدورة",
    empty: "ما فيه مصاريف في هذي الدورة للحين.",
    delete: "حذف",
    errDesc: "اكتب وصف المصروف",
    errAmount: "أدخل مبلغًا صحيحًا",
    errDate: "التاريخ لازم يكون داخل الدورة الحالية",
    currency: "ر.س",
    footer: "مشروع تعليمي — HTML / CSS / JavaScript (localStorage)",
    food: "أكل ومطاعم",
    transport: "مواصلات وبنزين",
    bills: "فواتير",
    shopping: "تسوّق",
    family: "عائلة",
    other: "أخرى",
  },
  en: {
    title: "Payday-to-Payday Expense Tracker",
    cycleLabel: "Current cycle",
    salaryLabel: "Salary (SAR)",
    spentLabel: "Spent",
    remainingLabel: "Remaining",
    daysLeft: "{n} days until payday — you can spend {x} per day",
    addTitle: "Add expense",
    descLabel: "Description",
    descPh: "e.g. Coffee",
    amountLabel: "Amount (SAR)",
    categoryLabel: "Category",
    dateLabel: "Date",
    addBtn: "Add",
    byCategory: "By category",
    listTitle: "Expenses this cycle",
    empty: "No expenses in this cycle yet.",
    delete: "Delete",
    errDesc: "Enter a description",
    errAmount: "Enter a valid amount",
    errDate: "Date must be within the current cycle",
    currency: "SAR",
    footer: "Learning project — HTML / CSS / JavaScript (localStorage)",
    food: "Food & dining",
    transport: "Transport & fuel",
    bills: "Bills",
    shopping: "Shopping",
    family: "Family",
    other: "Other",
  },
};

const i18n = createI18n(dictionary, onLanguageChange);

/* ---------- State & storage ---------- */

let state = { salary: 10000, expenses: [] };

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.expenses)) state = saved;
  } catch (e) { /* first run or storage blocked */ }
}

function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
}

/* ---------- Salary cycle logic ---------- */

/** Returns { start, end } of the cycle that contains `date` */
function getCycle(date = new Date()) {
  const y = date.getFullYear();
  const m = date.getMonth();
  const start = date.getDate() >= SALARY_DAY ? new Date(y, m, SALARY_DAY) : new Date(y, m - 1, SALARY_DAY);
  const end = new Date(start.getFullYear(), start.getMonth() + 1, SALARY_DAY - 1);
  return { start, end };
}

function toISO(d) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function parseISO(s) {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function inCycle(dateStr, cycle) {
  const d = parseISO(dateStr);
  return d >= cycle.start && d <= cycle.end;
}

/* ---------- Formatting ---------- */

const locale = () => (i18n.lang === "ar" ? "ar-SA" : "en-US");
const money = (v) => v.toLocaleString(locale(), { maximumFractionDigits: 2 }) + " " + i18n.t("currency");
const shortDate = (d) => d.toLocaleDateString(locale() + (i18n.lang === "ar" ? "-u-ca-gregory" : ""), { day: "numeric", month: "short" });

/* ---------- Rendering ---------- */

function render() {
  const cycle = getCycle();
  const expenses = state.expenses
    .filter((e) => inCycle(e.date, cycle))
    .sort((a, b) => b.date.localeCompare(a.date));

  const spent = expenses.reduce((sum, e) => sum + e.amount, 0);
  const remaining = state.salary - spent;

  // Summary
  document.getElementById("cycleRange").textContent = `${shortDate(cycle.start)} – ${shortDate(cycle.end)}`;
  document.getElementById("spent").textContent = money(spent);
  const remEl = document.getElementById("remaining");
  remEl.textContent = money(remaining);
  remEl.style.color = remaining < 0 ? "var(--danger)" : "";

  // Progress bar
  const pct = state.salary > 0 ? Math.min((spent / state.salary) * 100, 100) : 0;
  const bar = document.getElementById("progressBar");
  bar.style.width = pct + "%";
  bar.classList.toggle("over", spent > state.salary);

  // Days left + daily allowance
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const daysLeft = Math.round((cycle.end - today) / 86400000) + 1;
  const perDay = Math.max(remaining, 0) / Math.max(daysLeft, 1);
  document.getElementById("daysLeft").textContent = i18n
    .t("daysLeft")
    .replace("{n}", daysLeft.toLocaleString(locale()))
    .replace("{x}", money(perDay));

  renderChart(expenses, spent);
  renderList(expenses);
}

function renderChart(expenses, total) {
  const chart = document.getElementById("chart");
  chart.innerHTML = "";
  CATEGORIES.forEach((cat) => {
    const sum = expenses.filter((e) => e.category === cat.id).reduce((s, e) => s + e.amount, 0);
    if (sum === 0) return;
    const row = document.createElement("div");
    row.className = "chart-row";
    row.innerHTML = `<span></span><div class="chart-track"><div class="chart-fill"></div></div><span class="chart-value"></span>`;
    row.children[0].textContent = i18n.t(cat.id);
    const fill = row.querySelector(".chart-fill");
    fill.style.width = (sum / total) * 100 + "%";
    fill.style.background = cat.color;
    row.querySelector(".chart-value").textContent = money(sum);
    chart.appendChild(row);
  });
}

function renderList(expenses) {
  const list = document.getElementById("list");
  list.innerHTML = "";
  document.getElementById("empty").hidden = expenses.length > 0;

  expenses.forEach((e) => {
    const cat = CATEGORIES.find((c) => c.id === e.category) || CATEGORIES[CATEGORIES.length - 1];
    const li = document.createElement("li");
    li.className = "item";
    li.innerHTML = `
      <span class="dot"></span>
      <div class="item-main"><div class="item-desc"></div><div class="item-meta"></div></div>
      <span class="item-amount"></span>
      <button class="delete-btn">✕</button>`;
    li.querySelector(".dot").style.background = cat.color;
    li.querySelector(".item-desc").textContent = e.desc; // textContent = safe from HTML injection
    li.querySelector(".item-meta").textContent = `${i18n.t(cat.id)} · ${shortDate(parseISO(e.date))}`;
    li.querySelector(".item-amount").textContent = money(e.amount);
    const del = li.querySelector(".delete-btn");
    del.title = i18n.t("delete");
    del.addEventListener("click", () => removeExpense(e.id));
    list.appendChild(li);
  });
}

function renderCategoryOptions() {
  const select = document.getElementById("category");
  const current = select.value;
  select.innerHTML = "";
  CATEGORIES.forEach((c) => {
    const opt = document.createElement("option");
    opt.value = c.id;
    opt.textContent = i18n.t(c.id);
    select.appendChild(opt);
  });
  if (current) select.value = current;
}

/* ---------- Actions ---------- */

function addExpense(expense) {
  state.expenses.push(expense);
  save();
  render();
}

function removeExpense(id) {
  state.expenses = state.expenses.filter((e) => e.id !== id);
  save();
  render();
}

document.getElementById("expenseForm").addEventListener("submit", (ev) => {
  ev.preventDefault();
  const err = document.getElementById("error");
  err.textContent = "";

  const desc = document.getElementById("desc").value.trim();
  const amount = parseFloat(document.getElementById("amount").value);
  const category = document.getElementById("category").value;
  const date = document.getElementById("date").value;

  if (!desc) return (err.textContent = i18n.t("errDesc"));
  if (!amount || amount <= 0) return (err.textContent = i18n.t("errAmount"));
  if (!date || !inCycle(date, getCycle())) return (err.textContent = i18n.t("errDate"));

  addExpense({ id: Date.now().toString(36), desc, amount, category, date });
  ev.target.reset();
  document.getElementById("date").value = toISO(new Date());
});

document.getElementById("salary").addEventListener("input", (ev) => {
  state.salary = Math.max(parseFloat(ev.target.value) || 0, 0);
  save();
  render();
});

function onLanguageChange(lang) {
  document.getElementById("langBtn").textContent = lang === "ar" ? "English" : "العربية";
  document.getElementById("error").textContent = "";
  renderCategoryOptions();
  render();
}

document.getElementById("langBtn").addEventListener("click", i18n.toggle);

/* ---------- Init ---------- */
load();
document.getElementById("salary").value = state.salary;
document.getElementById("date").value = toISO(new Date());
i18n.apply();
