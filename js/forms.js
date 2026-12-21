(() => {
  document
    .querySelectorAll("form button[type=submit]")
    .forEach((b) => (b.disabled = false));
  const normalize = (v) => v.trim().normalize("NFC").toLocaleLowerCase();
  // список стран на 3 языках, чтобы проверять поле страны
  const countries = new Set();
  for (const locale of ["en", "da", "ru"]) {
    const names = new Intl.DisplayNames([locale], {
      type: "region",
      fallback: "none",
    });
    for (const code of "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW".split(
      " ",
    )) {
      const name = names.of(code);
      if (name) countries.add(normalize(name));
    }
  }
  const person = (v) =>
    v.length >= 2 &&
    v.length <= 50 &&
    /^\p{L}[\p{L}\p{M}]*(?:[ ’'‐-][\p{L}\p{M}]+)*$/u.test(v);

  // телефон с плюсом, 8-15 цифр
  const phone = (v) => {
    if (
      v.length > 30 ||
      !/^\+[1-9]\d*(?:[ -]?\(\d+\)[ -]?\d+)?(?:[ -]\d+)*$/.test(v) ||
      !/\d$/.test(v)
    )
      return false;
    const digits = v.replace(/\D/g, "");
    if (digits.length < 8 || digits.length > 15 || /^(\d)\1+$/.test(digits))
      return false;
    if (/^45/.test(digits))
      return digits.length === 10 && !/^(\d)\1+$/.test(digits.slice(2));
    if (/^[17]/.test(digits))
      return digits.length === 11 && !/^(\d)\1+$/.test(digits.slice(1));
    return true;
  };
  const invalidPhoneInput = (v) =>
    /[^+0-9 ()-]/.test(v) ||
    v.replace(/\D/g, "").length > 15 ||
    v.length > 30 ||
    v.slice(1).includes("+");
  const email = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  const website = (v) => {
    try {
      const u = new URL(/^https?:\/\//i.test(v) ? v : "https://" + v);
      return (
        !/\s/.test(v) &&
        !u.username &&
        !u.password &&
        u.hostname.includes(".") &&
        /^https?:$/.test(u.protocol) &&
        !(/^[a-z][a-z0-9+.-]*:/i.test(v) && !/^https?:/i.test(v))
      );
    } catch {
      return false;
    }
  };
  // поле: [проверка, ошибка en, ошибка da]
  const rules = {
    surname: [
      person,
      "Enter a valid surname (2–50 letters).",
      "Indtast et gyldigt efternavn (2–50 bogstaver).",
    ],
    firstname: [
      person,
      "Enter a valid first name (2–50 letters).",
      "Indtast et gyldigt fornavn (2–50 bogstaver).",
    ],
    "contact-person": [
      person,
      "Enter a valid contact name.",
      "Indtast et gyldigt kontaktnavn.",
    ],
    phone: [
      phone,
      "Enter an international phone number, e.g. +45 12 34 56 78 (8–15 digits).",
      "Indtast et internationalt telefonnummer, f.eks. +45 12 34 56 78 (8–15 cifre).",
    ],
    "direct-phone": [
      phone,
      "Enter an international phone number, e.g. +45 12 34 56 78 (8–15 digits).",
      "Indtast et internationalt telefonnummer, f.eks. +45 12 34 56 78 (8–15 cifre).",
    ],
    email: [
      email,
      "Enter a valid email address.",
      "Indtast en gyldig e-mailadresse.",
    ],
    "corporate-email": [
      email,
      "Enter a valid email address.",
      "Indtast en gyldig e-mailadresse.",
    ],
    "login-email": [
      email,
      "Enter a valid email address.",
      "Indtast en gyldig e-mailadresse.",
    ],
    country: [
      (v) => countries.has(normalize(v)),
      "Enter a valid country name.",
      "Indtast et gyldigt landenavn.",
    ],
    invitation: [
      (v) => /^[A-Za-z0-9-]{3,32}$/.test(v),
      "Use 3–32 letters, digits or hyphens.",
      "Brug 3–32 bogstaver, cifre eller bindestreger.",
    ],
    motivation: [
      (v) => v.length >= 10 && v.length <= 1000,
      "Enter 10–1000 characters.",
      "Indtast 10–1000 tegn.",
    ],
    company: [
      (v) => v.length >= 2 && v.length <= 100 && /[\p{L}\p{N}]/u.test(v),
      "Enter a valid company name (2–100 characters).",
      "Indtast et gyldigt virksomhedsnavn (2–100 tegn).",
    ],
    position: [
      (v) => v.length >= 2 && v.length <= 80 && /\p{L}/u.test(v),
      "Enter a valid position (2–80 characters).",
      "Indtast en gyldig stilling (2–80 tegn).",
    ],
    website: [
      website,
      "Enter a valid website address.",
      "Indtast en gyldig webadresse.",
    ],
    "access-code": [
      (v) => window.maisonAccess.validCode(v),
      "The access code is incorrect.",
      "Adgangskoden er forkert.",
    ],
  };
  // одна проверка на все формы
  function bindValidation(form, success) {
    form.noValidate = true;
    const controls = [...form.querySelectorAll("input,textarea")].filter(
      (el) => el.type !== "radio" || el.required,
    );
    const touched = new Set();
    const errors = new Map();
    const lang = () => (document.documentElement.lang === "da" ? 2 : 1);
    controls.forEach((el, i) => {
      let error = el.id && document.getElementById(el.id + "-error");
      if (!error) {
        error = document.createElement("span");
        error.id = form.id + "-validation-" + i;
        error.className = "field__error";
        error.hidden = true;
        (el.type === "radio"
          ? el.closest("fieldset")
          : el.closest(".field,label") || el
        ).after(error);
      }
      error.setAttribute("aria-live", "polite");
      errors.set(el, error);
      el.setAttribute(
        "aria-describedby",
        [el.getAttribute("aria-describedby"), error.id]
          .filter(Boolean)
          .join(" "),
      );
    });
    function validate(el) {
      const error = errors.get(el);
      let message = "";
      const v = el.value.trim(),
        rule = rules[el.id];
      if (!el.matches(":disabled")) {
        if (el.type === "radio") {
          if (!form.querySelector('input[name="industry"]:checked'))
            message = lang() === 2 ? "Vælg en branche." : "Select an industry.";
        } else if (el.type === "checkbox") {
          if (el.required && !el.checked)
            message =
              lang() === 2
                ? "Bekræft venligst dette punkt."
                : "Please confirm this statement.";
        } else if (el.required && !v)
          message =
            lang() === 2
              ? "Dette felt er påkrævet."
              : "This field is required.";
        else if (v && rule && !rule[0](el.type === "password" ? el.value : v))
          message = rule[lang()];
        else if (!el.validity.valid)
          message =
            lang() === 2
              ? "Kontrollér feltets værdi."
              : "Check the value of this field.";
      }
      error.textContent = message;
      error.hidden = !message;
      el.setAttribute("aria-invalid", String(!!message));
      return !message;
    }
    controls.forEach((el) => {
      el.addEventListener("blur", () => {
        if (!el.matches(":disabled")) {
          touched.add(el);
          validate(el);
        }
      });
      el.addEventListener("input", () => {
        if (
          touched.has(el) ||
          (el.type === "tel" && invalidPhoneInput(el.value))
        ) {
          touched.add(el);
          validate(el);
        }
      });
    });
    form.addEventListener("change", () => {
      controls
        .filter((el) => el.type === "radio" || el.type === "checkbox")
        .forEach((el) => {
          if (touched.has(el)) validate(el);
        });
    });
    document.addEventListener("maison:language", () =>
      touched.forEach(validate),
    );
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const invalid = controls
        .filter((el) => !el.matches(":disabled"))
        .filter((el) => {
          touched.add(el);
          return !validate(el);
        });
      if (invalid.length) {
        invalid[0].focus();
        return;
      }
      success();
    });
    return () =>
      controls
        .filter((el) => el.matches(":disabled"))
        .forEach((el) => {
          touched.delete(el);
          validate(el);
        });
  }
  // заявка: переключение частное лицо / компания
  const application = document.getElementById("membership-form");
  if (application) {
    const clearInactive = bindValidation(application, () => {
      if (!window.maisonAccess.markPending()) {
        const error = document.getElementById("application-storage-error");
        error.textContent =
          document.documentElement.lang === "da"
            ? "Lagring er ikke tilgængelig. Åbn webstedet med Live Server."
            : "Storage is unavailable. Please open the website using Live Server.";
        error.hidden = false;
        return;
      }
      application.reset();
      location.href = "application-received.html";
    });
    const choices = [...document.querySelectorAll("[data-application-kind]")];
    const panels = [...document.querySelectorAll("[data-application-panel]")];
    choices.forEach((button) =>
      button.addEventListener("click", () => {
        choices.forEach((b) =>
          b.setAttribute("aria-pressed", String(b === button)),
        );
        panels.forEach((p) => {
          p.hidden =
            p.dataset.applicationPanel !== button.dataset.applicationKind;
          p.disabled = p.hidden;
        });
        clearInactive();
      }),
    );
  }
  const login = document.getElementById("login-form");
  if (login)
    bindValidation(login, () => {
      if (
        !window.maisonAccess.enter(document.getElementById("access-code").value)
      ) {
        const message = document.getElementById("login-storage-error");
        message.hidden = false;
        message.textContent =
          document.documentElement.lang === "da"
            ? "Tillad sessionslagring for at fortsætte."
            : "Allow session storage to continue.";
        return;
      }
      login.reset();
      location.replace("club.html");
    });
  const reset = document.getElementById("reset-form");
  if (reset)
    reset.addEventListener("submit", (event) => {
      event.preventDefault();
      reset.reset();
      document.getElementById("reset-message").hidden = false;
    });
})();

// эффект: буква появляется в поле при наборе
const inkMeasure = document.createElement("canvas").getContext("2d");
document.addEventListener("input", (event) => {
  const control = event.target;
  if (
    !control.matches("input.field__control") ||
    control.type === "password" ||
    event.isComposing ||
    event.inputType !== "insertText" ||
    !event.data ||
    [...event.data].length !== 1 ||
    !inkMeasure ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  const end = control.selectionEnd ?? control.value.length;
  const start = end - event.data.length;
  if (start < 0 || control.value.slice(start, end) !== event.data) return;
  const field = control.closest(".field");
  const style = getComputedStyle(control);
  inkMeasure.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const offset =
    inkMeasure.measureText(control.value.slice(0, start)).width -
    control.scrollLeft;
  const x =
    control.offsetLeft +
    parseFloat(style.borderLeftWidth) +
    parseFloat(style.paddingLeft) +
    offset;
  if (
    x < control.offsetLeft + 8 ||
    x > control.offsetLeft + control.clientWidth - 12
  )
    return;
  const glyph = document.createElement("span");
  glyph.className = "field__ink";
  glyph.setAttribute("aria-hidden", "true");
  glyph.textContent = event.data;
  glyph.style.left = `${x}px`;
  glyph.style.top = `${control.offsetTop + (control.offsetHeight - 20) / 2}px`;
  glyph.style.font = `${style.fontWeight} ${style.fontSize}/20px ${style.fontFamily}`;
  field.append(glyph);
  glyph.addEventListener("animationend", () => glyph.remove(), { once: true });
  setTimeout(() => glyph.remove(), 500);
});
