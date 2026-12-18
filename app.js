(() => {
  const supported = ["ar", "en"];
  const state = { locale: localStorage.getItem("rp-locale") || "ar" };
  const numberFormat = (value, locale) => new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-US").format(value);

  async function start() {
    const [config, catalog, dictionaries] = await Promise.all([
      fetch(new URL("static-config.json", location.href)).then((response) => response.json()),
      fetch(new URL("data/packages.global.json", location.href)).then((response) => response.json()),
      Promise.all(supported.map((locale) =>
        fetch(new URL(`locales/${locale}.json`, location.href)).then((response) => response.json())
      )),
    ]);
    const translations = Object.fromEntries(supported.map((locale, index) => [locale, dictionaries[index]]));
    const t = (key) => key.split(".").reduce((value, part) => value?.[part], translations[state.locale]) ?? key;
    const localWhatsapp = `https://wa.me/${config.whatsappNumber}`;
    const localeNumber = (value) => new Intl.NumberFormat(state.locale === "ar" ? "ar-EG" : "en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
    const savedWizard = (() => {
      try {
        return JSON.parse(localStorage.getItem("rp-wizard-v1") || "{}");
      } catch {
        return {};
      }
    })();
    const wizard = {
      playerId: typeof savedWizard.playerId === "string" ? savedWizard.playerId : "",
      uc: Number.isInteger(savedWizard.uc) ? savedWizard.uc : 0,
      payment: typeof savedWizard.payment === "string" ? savedWizard.payment : "vodafone",
      selectedPackage: null,
    };
    const playerField = document.getElementById("playerId");
    const packageStep = document.getElementById("packageStep");
    const paymentStep = document.getElementById("paymentStep");
    const paymentDetails = document.getElementById("paymentDetails");
    const lookupResult = document.getElementById("lookupResult");
    playerField.value = wizard.playerId;

    function persistWizard() {
      localStorage.setItem("rp-wizard-v1", JSON.stringify({
        playerId: wizard.playerId,
        uc: wizard.uc,
        payment: wizard.payment,
      }));
    }

    function openWizard() {
      const section = document.getElementById("topup");
      section.hidden = false;
      renderWizard();
      section.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      playerField.focus({ preventScroll: true });
    }

    function renderPackages() {
      const grid = document.getElementById("packageGrid");
      grid.replaceChildren();
      catalog.slice().sort((a, b) => a.uc - b.uc).forEach((item) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = `package-option${wizard.uc === item.uc ? " selected" : ""}`;
        card.setAttribute("aria-pressed", String(wizard.uc === item.uc));
        const art = document.createElement("span");
        const tier = item.uc <= 30 ? 1 : item.uc <= 60 ? 2 : item.uc <= 600 ? 3 : item.uc <= 3000 ? 4 : item.uc <= 6000 ? 5 : 6;
        art.className = `uc-icon tier-${tier}`;
        art.setAttribute("aria-hidden", "true");
        for (let coin = 0; coin < tier; coin += 1) {
          const layer = document.createElement("i");
          layer.style.top = `${27 - coin * 4}px`;
          art.append(layer);
        }
        const coinLabel = document.createElement("b");
        coinLabel.textContent = "UC";
        art.append(coinLabel);
        const title = document.createElement("strong");
        title.textContent = `${numberFormat(item.uc, state.locale)} UC`;
        const bonus = document.createElement("span");
        bonus.className = "package-bonus";
        bonus.textContent = item.bonus > 0
          ? t("wizard.bonus").replace("{amount}", numberFormat(item.bonus, state.locale))
          : t("wizard.tier");
        const percentage = document.createElement("small");
        percentage.className = "package-percent";
        percentage.textContent = item.bonus > 0
          ? `${t("wizard.bonusPercent")} ${Math.round(item.bonus / item.uc * 100)}%`
          : "\u00a0";
        const price = document.createElement("span");
        price.className = "package-price";
        price.textContent = `${localeNumber(item.priceEGP)} EGP`;
        card.append(art, title, bonus, percentage, price);
        if (item.popular) {
          const badge = document.createElement("span");
          badge.className = "popular-badge";
          badge.textContent = t("wizard.popular");
          card.append(badge);
        }
        card.addEventListener("click", () => {
          wizard.uc = item.uc;
          wizard.selectedPackage = item;
          persistWizard();
          renderWizard();
        });
        grid.append(card);
      });
    }

    function renderPaymentOptions() {
      const list = document.getElementById("wizardPayments");
      list.replaceChildren();
      config.paymentMethods.forEach((method) => {
        const option = document.createElement("button");
        option.type = "button";
        option.className = `wizard-payment${wizard.payment === method.key ? " selected" : ""}`;
        option.setAttribute("aria-pressed", String(wizard.payment === method.key));
        const name = document.createElement("strong");
        name.textContent = t(`payment.${method.key}`);
        const fee = document.createElement("span");
        fee.textContent = method.feeEGP
          ? `+${numberFormat(method.feeEGP, state.locale)} EGP`
          : t("payment.free");
        option.append(name, fee);
        option.addEventListener("click", () => {
          wizard.payment = method.key;
          persistWizard();
          renderWizard();
        });
        list.append(option);
      });
    }

    function renderWizard() {
      playerField.placeholder = t("staticWizard.playerPlaceholder");
      const isPlayerIdValid = /^\d{5,20}$/.test(wizard.playerId);
      packageStep.hidden = !isPlayerIdValid;
      paymentStep.hidden = !wizard.selectedPackage;
      paymentDetails.hidden = !wizard.selectedPackage;
      document.getElementById("packagesNeedId").hidden = isPlayerIdValid;
      renderPackages();
      renderPaymentOptions();
      if (!wizard.selectedPackage) return;
      const method = config.paymentMethods.find((item) => item.key === wizard.payment) || config.paymentMethods[0];
      const number = config.paymentNumbers[method.key] || "";
      const total = window.RedPowerMoney.calculateTotalCents(wizard.selectedPackage.priceEGP, method.feeEGP) / 100;
      document.getElementById("paymentNumber").textContent = number;
      document.getElementById("summaryPackage").textContent =
        `${numberFormat(wizard.selectedPackage.uc, state.locale)} UC${wizard.selectedPackage.bonus ? ` + ${numberFormat(wizard.selectedPackage.bonus, state.locale)}` : ""}`;
      document.getElementById("summaryFee").textContent =
        method.feeEGP ? `${localeNumber(method.feeEGP)} EGP` : t("payment.free");
      document.getElementById("summaryTotal").textContent = `${localeNumber(total)} EGP`;
      document.getElementById("sendAmount").textContent = `${localeNumber(total)} EGP`;
    }

    function render() {
      document.documentElement.lang = state.locale;
      document.documentElement.dir = state.locale === "ar" ? "rtl" : "ltr";
      document.title = t("meta.title");
      document.querySelector('meta[name="description"]').content = t("meta.description");
      document.querySelectorAll("[data-i18n]").forEach((node) => {
        node.textContent = t(node.dataset.i18n);
      });
      document.querySelectorAll("[data-i18n-html]").forEach((node) => {
        node.innerHTML = t(node.dataset.i18nHtml).replaceAll("\n", "<br>");
      });
      const toggle = document.getElementById("languageToggle");
      toggle.textContent = t("nav.language");
      toggle.setAttribute("aria-label", t("nav.language"));
      document.querySelector(".main-nav").setAttribute("aria-label", t("nav.contact"));
      document.getElementById("menuToggle").setAttribute("aria-label", t("nav.topup"));
      document.getElementById("notifyKorea").href = `${localWhatsapp}?text=${encodeURIComponent(t("version.notify"))}`;
      document.getElementById("contactWhatsapp").href = `${localWhatsapp}?text=${encodeURIComponent(t("contact.text"))}`;
      document.getElementById("footerWhatsapp").href = localWhatsapp;
      document.getElementById("footerWhatsapp").textContent = `${t("contact.button")} ↗`;
      document.getElementById("floatingWhatsapp").href = localWhatsapp;
      document.getElementById("contactNumber").textContent = config.whatsappDisplayNumber;
      document.getElementById("packagesNeedId").textContent = t("staticWizard.packagesNeedId");
      renderPayments(config.paymentMethods);
      renderFaq();
      renderWizard();
    }

    function renderPayments(methods) {
      const strip = document.getElementById("paymentStrip");
      strip.replaceChildren();
      methods.forEach((method) => {
        const card = document.createElement("article");
        card.className = "payment-item";
        const title = document.createElement("strong");
        title.textContent = t(`payment.${method.key}`);
        const fee = document.createElement("span");
        fee.className = method.feeEGP === 0 ? "payment-fee free" : "payment-fee";
        fee.textContent = method.feeEGP === 0
          ? t("payment.free")
          : `${t("payment.fee")} +${numberFormat(method.feeEGP, state.locale)} EGP`;
        card.append(title, fee);
        strip.append(card);
      });
    }

    function renderFaq() {
      document.querySelectorAll(".faq-list details").forEach((item) => {
        const summary = item.querySelector("summary");
        if (!summary.querySelector(".faq-indicator")) {
          const indicator = document.createElement("span");
          indicator.className = "faq-indicator";
          indicator.setAttribute("aria-hidden", "true");
          indicator.textContent = "+";
          summary.append(indicator);
        }
      });
    }

    document.getElementById("languageToggle").addEventListener("click", () => {
      state.locale = state.locale === "ar" ? "en" : "ar";
      localStorage.setItem("rp-locale", state.locale);
      render();
    });
    document.getElementById("menuToggle").addEventListener("click", (event) => {
      const isOpen = document.body.classList.toggle("menu-open");
      event.currentTarget.setAttribute("aria-expanded", String(isOpen));
    });
    document.querySelectorAll(".main-nav a").forEach((link) => {
      link.addEventListener("click", () => document.body.classList.remove("menu-open"));
    });
    document.getElementById("globalVersion").addEventListener("click", () => {
      wizard.selectedPackage = /^\d{5,20}$/.test(wizard.playerId)
        ? catalog.find((item) => item.uc === wizard.uc) || null
        : null;
      openWizard();
    });
    playerField.addEventListener("input", () => {
      wizard.playerId = playerField.value.replace(/\D/g, "").slice(0, 20);
      playerField.value = wizard.playerId;
      wizard.uc = 0;
      wizard.selectedPackage = null;
      lookupResult.textContent = "";
      persistWizard();
      renderWizard();
    });
    document.getElementById("verifyPlayer").addEventListener("click", () => {
      lookupResult.textContent = t(/^\d{5,20}$/.test(wizard.playerId) ? "staticWizard.lookupFailed" : "staticWizard.packagesNeedId");
      lookupResult.classList.toggle("warning", /^\d{5,20}$/.test(wizard.playerId));
    });
    document.getElementById("copyPayment").addEventListener("click", async () => {
      const number = document.getElementById("paymentNumber").textContent;
      try {
        await navigator.clipboard.writeText(number);
        document.getElementById("copyPayment").textContent = t("staticWizard.copied");
      } catch {
        document.getElementById("formError").textContent = t("staticWizard.copyError");
      }
    });
    document.getElementById("staticOrderForm").addEventListener("submit", (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const error = document.getElementById("formError");
      const screenshot = document.getElementById("paymentScreenshot").files[0];
      error.textContent = "";
      if (!screenshot || !screenshot.type.startsWith("image/")) {
        error.textContent = t("wizard.imageRequired");
        return;
      }
      if (screenshot.size > 5 * 1024 * 1024) {
        error.textContent = t("staticWizard.imageAttach");
        return;
      }
      const method = config.paymentMethods.find((item) => item.key === wizard.payment);
      const item = wizard.selectedPackage;
      const total = window.RedPowerMoney.calculateTotalCents(item.priceEGP, method.feeEGP) / 100;
      const reference = `RPQ-${new Date().toISOString().slice(2, 10).replaceAll("-", "")}-${Math.floor(1000 + Math.random() * 9000)}`;
      const tval = (id) => form.elements.namedItem(id).value.trim();
      const lines = [
        t("staticWizard.orderMessagePrefix"),
        `${t("staticWizard.refSummary")}: ${reference}`,
        `${t("staticWizard.playerSummary")}: ${wizard.playerId}`,
        `${t("staticWizard.package")}: ${item.uc} UC${item.bonus ? ` + ${item.bonus}` : ""}`,
        `${t("staticWizard.paymentSummary")}: ${t(`payment.${method.key}`)}`,
        `${t("staticWizard.paymentNumber")}: ${config.paymentNumbers[method.key]}`,
        `${t("staticWizard.sendAmount")}: ${localeNumber(total)} EGP`,
        `${t("staticWizard.txSummary")}: ${tval("transactionRef")}`,
        `${t("staticWizard.sender")}: ${tval("senderInfo")}`,
        `${t("staticWizard.name")}: ${tval("customerName") || "—"}`,
        `${t("staticWizard.whatsapp")}: ${tval("whatsapp")}`,
        t("staticWizard.imageAttach"),
      ];
      window.open(`${localWhatsapp}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener,noreferrer");
      error.textContent = t("wizard.successText");
      persistWizard();
    });
    document.getElementById("year").textContent = new Date().getFullYear();
    render();
    document.body.classList.add("ready");
  }

  start().catch(() => {
    document.body.classList.add("load-failed");
  });
})();
