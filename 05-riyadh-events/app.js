/* =========================================================
 * What's On in Riyadh — events guide
 * Filters (date range, area, type, free only) + favourites
 * saved in localStorage. Data lives in data.js.
 * ========================================================= */

const FAV_KEY = "riyadh-events-favs";
const WHEN_IDS = ["any", "today", "weekend", "week", "month"];
const AREA_IDS = ["all", "north", "south", "east", "west", "center"];
const TYPE_IDS = ["all", "family", "culture", "sports", "food"];

const dictionary = {
  ar: {
    title: "وش فيه بالرياض؟",
    allEvents: "كل الفعاليات",
    favorites: "مفضلتي",
    whenLabel: "متى؟",
    areaLabel: "المنطقة",
    typeLabel: "النوع",
    freeOnly: "المجانية فقط",
    any: "أي وقت", today: "اليوم", weekend: "هالويكند", week: "هالأسبوع", month: "هالشهر",
    all: "الكل", north: "الشمال", south: "الجنوب", east: "الشرق", west: "الغرب", center: "الوسط",
    family: "عائلي", culture: "ثقافي", sports: "رياضي", food: "أكل",
    free: "مجاني",
    happeningNow: "قائم الآن",
    currency: "ر.س",
    daysCount: "{n} أيام",
    emptyAll: "ما فيه فعاليات تطابق الفلاتر 🤷",
    emptyFav: "ما أضفت شي للمفضلة للحين — اضغط ♡ على أي فعالية",
    addFav: "أضف للمفضلة",
    removeFav: "أزل من المفضلة",
    footer: "مشروع تعليمي — الفعاليات تجريبية وغير حقيقية",
  },
  en: {
    title: "What's On in Riyadh?",
    allEvents: "All events",
    favorites: "My favourites",
    whenLabel: "When?",
    areaLabel: "Area",
    typeLabel: "Type",
    freeOnly: "Free only",
    any: "Any time", today: "Today", weekend: "This weekend", week: "This week", month: "This month",
    all: "All", north: "North", south: "South", east: "East", west: "West", center: "Center",
    family: "Family", culture: "Culture", sports: "Sports", food: "Food",
    free: "Free",
    happeningNow: "Happening now",
    currency: "SAR",
    daysCount: "{n} days",
    emptyAll: "No events match your filters 🤷",
    emptyFav: "No favourites yet — tap ♡ on any event",
    addFav: "Add to favourites",
    removeFav: "Remove from favourites",
    footer: "Learning project — sample, fictional events",
  },
};

const i18n = createI18n(dictionary, onLanguageChange);
const state = { view: "all", when: "any", area: "all", type: "all", freeOnly: false, favs: loadFavs() };

/* ---------- Dates ---------- */

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}
function addDays(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

// Turn relative sample data into real dates once
const today = startOfToday();
const events = EVENTS.map((e) => {
  const start = addDays(today, e.inDays);
  return { ...e, start, end: addDays(start, e.days - 1) };
});

/** Date range [from, to] for a "when" option */
function getRange(when) {
  switch (when) {
    case "today": return [today, today];
    case "weekend": {
      // Saudi weekend = Friday (5) & Saturday (6)
      const daysToFri = (5 - today.getDay() + 7) % 7;
      const fri = today.getDay() === 6 ? addDays(today, -1) : addDays(today, daysToFri);
      return [fri, addDays(fri, 1)];
    }
    case "week": return [today, addDays(today, 6)];
    case "month": return [today, addDays(today, 29)];
    default: return [today, addDays(today, 3650)];
  }
}

/** Two ranges overlap if one starts before the other ends */
const overlaps = (aStart, aEnd, bStart, bEnd) => aStart <= bEnd && bStart <= aEnd;

/* ---------- Favourites ---------- */

function loadFavs() {
  try { return new Set(JSON.parse(localStorage.getItem(FAV_KEY)) || []); } catch (e) { return new Set(); }
}
function saveFavs() {
  try { localStorage.setItem(FAV_KEY, JSON.stringify([...state.favs])); } catch (e) { /* ignore */ }
}
function toggleFav(id) {
  state.favs.has(id) ? state.favs.delete(id) : state.favs.add(id);
  saveFavs();
  render();
}

/* ---------- Filtering ---------- */

function getVisibleEvents() {
  const [from, to] = getRange(state.when);
  return events
    .filter((e) => state.view === "all" || state.favs.has(e.id))
    .filter((e) => overlaps(e.start, e.end, from, to))
    .filter((e) => state.area === "all" || e.area === state.area)
    .filter((e) => state.type === "all" || e.type === state.type)
    .filter((e) => !state.freeOnly || e.price === 0)
    .sort((a, b) => a.start - b.start);
}

/* ---------- Rendering ---------- */

const loc = () => (i18n.lang === "ar" ? "ar-SA-u-ca-gregory" : "en-GB");
const num = (n) => n.toLocaleString(i18n.lang === "ar" ? "ar-SA" : "en-US");

function render() {
  const list = getVisibleEvents();
  const box = document.getElementById("events");
  box.innerHTML = "";
  document.getElementById("favCount").textContent = state.favs.size;

  const empty = document.getElementById("empty");
  empty.hidden = list.length > 0;
  empty.textContent = i18n.t(state.view === "fav" ? "emptyFav" : "emptyAll");

  list.forEach((e) => {
    const isFav = state.favs.has(e.id);
    const isNow = e.start <= today && e.end >= today;
    const card = document.createElement("article");
    card.className = "event";
    card.innerHTML = `
      <div class="date-box"><div class="date-day"></div><div class="date-month"></div></div>
      <div>
        <div class="event-title"></div>
        <div class="event-meta place"></div>
        <div class="event-meta time"></div>
        <div class="tags"></div>
      </div>
      <button class="fav-btn"></button>`;

    card.querySelector(".date-day").textContent = e.start.toLocaleDateString(loc(), { day: "numeric" });
    card.querySelector(".date-month").textContent = e.start.toLocaleDateString(loc(), { month: "short" });
    card.querySelector(".event-title").textContent = `${e.emoji} ${e.name[i18n.lang]}`;
    card.querySelector(".place").textContent = `📍 ${e.place[i18n.lang]} · ${i18n.t(e.area)}`;
    // The time text is always English ("4:00 PM"), so isolate it in its own LTR <bdi>
    // otherwise mixing it with Arabic text scrambles the order in RTL.
    const timeEl = card.querySelector(".time");
    timeEl.textContent = "🕒 ";
    const bdi = document.createElement("bdi");
    bdi.dir = "ltr";
    bdi.textContent = e.time;
    timeEl.appendChild(bdi);
    if (e.days > 1) {
      timeEl.append(" · " + i18n.t("daysCount").replace("{n}", num(e.days)));
    }

    const tags = card.querySelector(".tags");
    const addTag = (text, cls = "") => {
      const t = document.createElement("span");
      t.className = "tag " + cls;
      t.textContent = text;
      tags.appendChild(t);
    };
    if (isNow) addTag(i18n.t("happeningNow"), "now");
    addTag(i18n.t(e.type));
    addTag(e.price === 0 ? i18n.t("free") : `${num(e.price)} ${i18n.t("currency")}`, e.price === 0 ? "free" : "");

    const btn = card.querySelector(".fav-btn");
    btn.textContent = isFav ? "❤️" : "♡";
    btn.classList.toggle("active", isFav);
    btn.title = i18n.t(isFav ? "removeFav" : "addFav");
    btn.setAttribute("aria-label", btn.title);
    btn.addEventListener("click", () => toggleFav(e.id));

    box.appendChild(card);
  });
}

function fillSelect(id, options, current) {
  const select = document.getElementById(id);
  select.innerHTML = "";
  options.forEach((opt) => {
    const o = document.createElement("option");
    o.value = opt;
    o.textContent = i18n.t(opt);
    select.appendChild(o);
  });
  select.value = current;
}

/* ---------- Events ---------- */

document.querySelectorAll(".view-tab").forEach((tab) =>
  tab.addEventListener("click", () => {
    document.querySelectorAll(".view-tab").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    state.view = tab.dataset.view;
    render();
  })
);
["when", "area", "type"].forEach((id) =>
  document.getElementById(id).addEventListener("change", (e) => { state[id] = e.target.value; render(); })
);
document.getElementById("freeOnly").addEventListener("change", (e) => { state.freeOnly = e.target.checked; render(); });
document.getElementById("langBtn").addEventListener("click", i18n.toggle);

function onLanguageChange(lang) {
  document.getElementById("langBtn").textContent = lang === "ar" ? "English" : "العربية";
  fillSelect("when", WHEN_IDS, state.when);
  fillSelect("area", AREA_IDS, state.area);
  fillSelect("type", TYPE_IDS, state.type);
  render();
}

i18n.apply();
