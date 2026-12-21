(() => {
  const translations = window.MAISON_TRANSLATIONS || {};
  const originalText = new WeakMap();
  const originalAttributes = new WeakMap();
  const originalTitle = document.title;
  let language = "en";

  try {
    if (localStorage.getItem("maison-language") === "da") language = "da";
  } catch {

  }

  // если датский, ищу строку в словаре
  function translate(text) {
    if (language !== "da") return text;
    if (Object.hasOwn(translations, text)) return translations[text];

    const count = text.match(/^(\d+) (matching )?pieces?$/);
    if (count) {
      return (
        count[1] +
        (count[2] ? " matchende" : "") +
        (count[1] === "1" ? " genstand" : " genstande")
      );
    }
    return text;
  }

  function formatPrice(price) {
    const locale = language === "da" ? "da-DK" : "en-IE";
    return (
      "€" +
      new Intl.NumberFormat(locale, {
        maximumFractionDigits: 0,
      }).format(price)
    );
  }

  window.maisonT = translate;
  window.maisonMoney = formatPrice;

  // прохожу по всему тексту страницы и меняю
  function applyLanguage() {
    document.documentElement.lang = language;
    document.title = originalTitle.split(" — ").map(translate).join(" — ");

    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
    );
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (
        !parent ||
        parent.closest(
          "script,style,[lang=ru],[data-cart-count],#cart-rows,#catalog-count,#filter-preview,[data-cart-message],[data-money]",
        )
      )
        continue;
      if (!originalText.has(node)) originalText.set(node, node.nodeValue);
      const original = originalText.get(node);
      const text = original.trim();
      if (text) node.nodeValue = original.replace(text, translate(text));
    }

    const attributes = ["placeholder", "aria-label", "alt", "title"];
    for (const element of document.querySelectorAll(
      "[placeholder],[aria-label],[alt],[title]",
    )) {
      if (!originalAttributes.has(element)) {
        originalAttributes.set(
          element,
          attributes.map((name) => [name, element.getAttribute(name)]),
        );
      }
      for (const [name, value] of originalAttributes.get(element)) {
        if (value !== null) element.setAttribute(name, translate(value));
      }
    }

    document.querySelectorAll("[data-language]").forEach((button) => {
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.language === language),
      );
    });
    document.querySelectorAll("[data-money]").forEach((element) => {
      element.textContent = formatPrice(Number(element.dataset.money));
    });
    document.dispatchEvent(new Event("maison:language"));
  }

  document.querySelectorAll("[data-language]").forEach((button) => {
    button.addEventListener("click", () => {
      language = button.dataset.language === "da" ? "da" : "en";
      try {
        localStorage.setItem("maison-language", language);
      } catch {}
      applyLanguage();
    });
  });
  applyLanguage();
})();
