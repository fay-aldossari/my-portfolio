/* =========================================================
 * Productive Families Directory
 * Search + filter (category, city) + sort over a product list,
 * with a details dialog. Data lives in data.js.
 * ========================================================= */

const CATEGORY_IDS = ["all", "food", "fashion", "home", "beauty"];
const CITY_IDS = ["all", "riyadh", "jeddah", "dammam", "qassim", "abha"];
const SORT_IDS = ["rating", "priceAsc", "priceDesc"];

const dictionary = {
  ar: {
    title: "دليل الأسر المنتجة",
    heroText: "منتجات بيتية من أسر سعودية منتجة — ادعم المحلي 💚",
    searchPh: "ابحث عن منتج أو بائع…",
    all: "الكل", food: "أكل", fashion: "أزياء", home: "منزل", beauty: "عناية",
    allCities: "كل المدن", riyadh: "الرياض", jeddah: "جدة", dammam: "الدمام", qassim: "القصيم", abha: "أبها",
    rating: "الأعلى تقييمًا", priceAsc: "السعر: من الأقل", priceDesc: "السعر: من الأعلى",
    count: "{n} منتج",
    empty: "ما لقينا منتجات تطابق بحثك 🔍",
    currency: "ر.س",
    footer: "مشروع تعليمي — بيانات تجريبية وأسماء وهمية",
  },
  en: {
    title: "Productive Families Directory",
    heroText: "Home-made products from Saudi productive families — support local 💚",
    searchPh: "Search products or sellers…",
    all: "All", food: "Food", fashion: "Fashion", home: "Home", beauty: "Care",
    allCities: "All cities", riyadh: "Riyadh", jeddah: "Jeddah", dammam: "Dammam", qassim: "Qassim", abha: "Abha",
    rating: "Top rated", priceAsc: "Price: low to high", priceDesc: "Price: high to low",
    count: "{n} products",
    empty: "No products match your search 🔍",
    currency: "SAR",
    footer: "Learning project — sample data, fictional names",
  },
};

const i18n = createI18n(dictionary, onLanguageChange);

// Single source of truth for the UI
const filters = { query: "", category: "all", city: "all", sort: "rating" };

/* ---------- Filtering logic (pure) ---------- */

function normalize(text) {
  // lowercase + unify common Arabic letter variants so "اسوارة" finds "أسوارة"
  return text.toLowerCase().replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
}

function getVisibleProducts() {
  const q = normalize(filters.query.trim());
  const lang = i18n.lang;

  const result = PRODUCTS.filter((p) => {
    const matchesQuery =
      !q || normalize(p.name[lang]).includes(q) || normalize(p.seller[lang]).includes(q);
    const matchesCategory = filters.category === "all" || p.category === filters.category;
    const matchesCity = filters.city === "all" || p.city === filters.city;
    return matchesQuery && matchesCategory && matchesCity;
  });

  const sorters = {
    rating: (a, b) => b.rating - a.rating,
    priceAsc: (a, b) => a.price - b.price,
    priceDesc: (a, b) => b.price - a.price,
  };
  return result.sort(sorters[filters.sort]);
}

/* ---------- Rendering ---------- */

const money = (v) => v.toLocaleString(i18n.lang === "ar" ? "ar-SA" : "en-US") + " " + i18n.t("currency");

function renderChips() {
  const box = document.getElementById("categoryChips");
  box.innerHTML = "";
  CATEGORY_IDS.forEach((id) => {
    const chip = document.createElement("button");
    chip.className = "chip" + (filters.category === id ? " active" : "");
    chip.textContent = i18n.t(id);
    chip.addEventListener("click", () => {
      filters.category = id;
      renderChips();
      renderGrid();
    });
    box.appendChild(chip);
  });
}

function fillSelect(select, ids, labelFor, current) {
  select.innerHTML = "";
  ids.forEach((id) => {
    const opt = document.createElement("option");
    opt.value = id;
    opt.textContent = labelFor(id);
    select.appendChild(opt);
  });
  select.value = current;
}

function renderGrid() {
  const items = getVisibleProducts();
  const grid = document.getElementById("grid");
  grid.innerHTML = "";
  document.getElementById("empty").hidden = items.length > 0;
  document.getElementById("count").textContent = i18n
    .t("count")
    .replace("{n}", items.length.toLocaleString(i18n.lang === "ar" ? "ar-SA" : "en-US"));

  items.forEach((p) => {
    const card = document.createElement("article");
    card.className = "product";
    card.tabIndex = 0;
    card.innerHTML = `
      <div class="product-img"></div>
      <div class="product-body">
        <div class="product-name"></div>
        <div class="product-seller"></div>
        <div class="product-footer"><span class="price"></span><span class="rating"></span></div>
      </div>`;
    card.querySelector(".product-img").textContent = p.emoji;
    card.querySelector(".product-name").textContent = p.name[i18n.lang];
    card.querySelector(".product-seller").textContent = `${p.seller[i18n.lang]} · ${i18n.t(p.city)}`;
    card.querySelector(".price").textContent = money(p.price);
    card.querySelector(".rating").textContent = "★ " + p.rating;
    card.addEventListener("click", () => openDetails(p));
    card.addEventListener("keydown", (e) => { if (e.key === "Enter") openDetails(p); });
    grid.appendChild(card);
  });
}

function openDetails(p) {
  const lang = i18n.lang;
  document.getElementById("dEmoji").textContent = p.emoji;
  document.getElementById("dName").textContent = p.name[lang];
  document.getElementById("dSeller").textContent = p.seller[lang];
  document.getElementById("dDesc").textContent = p.desc[lang];
  document.getElementById("dPrice").textContent = money(p.price);
  document.getElementById("dCity").textContent = i18n.t(p.city);
  document.getElementById("dialog").showModal();
}

/* ---------- Events ---------- */

let searchTimer;
document.getElementById("search").addEventListener("input", (e) => {
  // debounce: wait until the user stops typing for 200ms
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    filters.query = e.target.value;
    renderGrid();
  }, 200);
});
document.getElementById("city").addEventListener("change", (e) => { filters.city = e.target.value; renderGrid(); });
document.getElementById("sort").addEventListener("change", (e) => { filters.sort = e.target.value; renderGrid(); });
document.getElementById("closeDialog").addEventListener("click", () => document.getElementById("dialog").close());
document.getElementById("langBtn").addEventListener("click", i18n.toggle);

function onLanguageChange(lang) {
  document.getElementById("langBtn").textContent = lang === "ar" ? "English" : "العربية";
  renderChips();
  fillSelect(document.getElementById("city"), CITY_IDS, (id) => i18n.t(id === "all" ? "allCities" : id), filters.city);
  fillSelect(document.getElementById("sort"), SORT_IDS, (id) => i18n.t(id), filters.sort);
  renderGrid();
}

i18n.apply();
