(() => {
  const localeKey = "rp-locale";
  const titles = {
    terms: "termsTitle",
    privacy: "privacyTitle",
    refund: "refundTitle",
  };
  const page = location.pathname.split("/").pop().replace(".html", "");
  const supported = ["ar", "en"];
  let locale = localStorage.getItem(localeKey) || "ar";

  async function render() {
    const dictionaries = await Promise.all(supported.map((language) =>
      fetch(new URL(`locales/${language}.json`, location.href)).then((response) => response.json())
    ));
    const values = Object.fromEntries(supported.map((language, index) => [language, dictionaries[index]]));
    const t = (key) => key.split(".").reduce((value, part) => value?.[part], values[locale]) ?? key;
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
    document.title = `${t(`legal.${titles[page]}`)} | Red Power`;
    document.getElementById("legalTitle").textContent = t(`legal.${titles[page]}`);
    document.getElementById("legalPlaceholder").textContent = t("legal.placeholder");
    document.getElementById("backLabel").textContent = locale === "ar" ? "العودة للرئيسية" : "Back to home";
    document.getElementById("languageToggle").textContent = locale === "ar" ? "English" : "العربية";
    document.getElementById("languageToggle").setAttribute("aria-label", locale === "ar" ? "English" : "العربية");
    document.body.classList.add("ready");
  }

  document.getElementById("languageToggle").addEventListener("click", () => {
    locale = locale === "ar" ? "en" : "ar";
    localStorage.setItem(localeKey, locale);
    render();
  });
  render().catch(() => document.getElementById("legalPlaceholder").textContent = "Please reload the page.");
})();
