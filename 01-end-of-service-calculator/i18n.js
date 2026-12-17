/**
 * Tiny i18n helper: switches between Arabic (RTL) and English (LTR).
 * - Elements with data-i18n="key" get their text from the dictionary.
 * - Elements with data-i18n-placeholder="key" get their placeholder.
 * - The chosen language is remembered in localStorage.
 */
function createI18n(dictionary, onChange) {
  let lang = "ar";
  try { lang = localStorage.getItem("lang") || "ar"; } catch (e) { /* storage blocked */ }

  function t(key) {
    return (dictionary[lang] && dictionary[lang][key]) || key;
  }

  function apply() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });
    if (onChange) onChange(lang);
  }

  function toggle() {
    lang = lang === "ar" ? "en" : "ar";
    try { localStorage.setItem("lang", lang); } catch (e) { /* ignore */ }
    apply();
  }

  return { t, apply, toggle, get lang() { return lang; } };
}
