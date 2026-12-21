(() => {
  // ключи для sessionStorage и код входа
  const MEMBER_KEY = "maison-member-session-v2";
  const APPLICATION_KEY = "maison-application-state";
  const ORDER_KEY = "maison-order-status";
  const ACCESS_CODE = "MAISON2026";
  const root = document.documentElement;

  function getStatus(key) {
    try {
      return sessionStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function setStatus(key, value) {
    try {
      if (value === null) sessionStorage.removeItem(key);
      else sessionStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  }

  function isMember() {
    return getStatus(MEMBER_KEY) === "approved";
  }

  function validCode(code) {
    return code === ACCESS_CODE;
  }

  function markPending() {
    return setStatus(APPLICATION_KEY, "pending");
  }

  function markOrderReceived() {
    return isMember() && setStatus(ORDER_KEY, "received");
  }

  function clearOrderReceipt() {
    return setStatus(ORDER_KEY, null);
  }

  function enter(code) {
    if (!validCode(code)) return false;
    if (!setStatus(MEMBER_KEY, "approved")) return false;
    setStatus(APPLICATION_KEY, null);
    return isMember();
  }

  function signOut() {
    setStatus(MEMBER_KEY, null);
    setStatus(APPLICATION_KEY, null);
    clearOrderReceipt();
    root.removeAttribute("data-member-authorized");
  }

  // не пускаем на закрытые страницы без входа. защита только для учебы, код виден тут же
  function guard() {
    const privatePage = root.hasAttribute("data-member-only");
    const page = location.pathname.split("/").pop();
    if (privatePage && !isMember()) {
      root.removeAttribute("data-member-authorized");
      location.replace("login.html");
      return;
    }

    if (
      page === "application-received.html" &&
      getStatus(APPLICATION_KEY) !== "pending"
    ) {
      location.replace("application.html");
      return;
    }
    if (
      page === "acquisition-received.html" &&
      getStatus(ORDER_KEY) !== "received"
    ) {
      location.replace("account.html");
      return;
    }
    if (privatePage) root.setAttribute("data-member-authorized", "");
  }

  // отдаю функции наружу для других скриптов
  window.maisonAccess = {
    isMember,
    validCode,
    markPending,
    markOrderReceived,
    clearOrderReceipt,
    enter,
    signOut,
  };
  guard();

  window.addEventListener("pageshow", guard);
  document.addEventListener("DOMContentLoaded", () => {
    if (!isMember()) return;
    document.querySelectorAll('a[href="login.html"]').forEach((link) => {
      if (!link.closest("main.access-page")) link.href = "club.html";
    });
  });
})();
