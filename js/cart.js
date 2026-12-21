(() => {
  const products = new Map(
    (window.MAISON_PRODUCTS || []).map((p) => [p.id, p]),
  );
  const key = "maison-acquisition-session-v2";
  const countLimit = 10;
  const translate = (s) => (window.maisonT ? window.maisonT(s) : s);
  // читаю список и отсекаю мусор, вдруг в хранилище что-то левое
  function read() {
    try {
      const data = JSON.parse(sessionStorage.getItem(key) || "[]");
      if (!Array.isArray(data)) return [];
      const safe = new Map();
      for (const row of data.slice(0, 100)) {
        if (
          !row ||
          !products.has(row.id) ||
          !Number.isInteger(row.quantity) ||
          row.quantity < 1
        )
          continue;
        safe.set(
          row.id,
          Math.min(countLimit, (safe.get(row.id) || 0) + row.quantity),
        );
      }
      return [...safe].map(([id, quantity]) => ({ id, quantity }));
    } catch {
      return [];
    }
  }
  function save(items) {
    try {
      sessionStorage.setItem(key, JSON.stringify(items));
      return true;
    } catch {
      return false;
    }
  }
  function notify() {
    updateBadge();
    document.dispatchEvent(new Event("maison:cart"));
  }
  // добавить товар, больше 10 штук нельзя
  function add(id, qty) {
    if (!products.has(id) || !Number.isInteger(qty) || qty < 1)
      return { saved: false, added: 0 };
    const items = read(),
      row = items.find((r) => r.id === id);
    const prev = row ? row.quantity : 0,
      next = Math.min(countLimit, prev + qty);
    if (row) row.quantity = next;
    else items.push({ id, quantity: next });
    const saved = save(items);
    if (saved) notify();
    return { saved, added: saved ? next - prev : 0 };
  }
  // поменять кол-во, 0 = удалить
  function set(id, qty) {
    const items = read(),
      row = items.find((r) => r.id === id);
    if (!row || !Number.isInteger(qty)) return false;
    const updated =
      qty <= 0
        ? items.filter((r) => r.id !== id)
        : items.map((r) =>
            r.id === id ? { id, quantity: Math.min(countLimit, qty) } : r,
          );
    const saved = save(updated);
    if (saved) notify();
    return saved;
  }
  function clear() {
    try {
      sessionStorage.removeItem(key);
    } catch {}
    notify();
  }
  // цифра возле корзины
  function updateBadge() {
    const n = read().reduce((s, r) => s + r.quantity, 0);
    document.querySelectorAll("[data-cart-count]").forEach((b) => {
      b.textContent = n;
      b.hidden = n === 0;
    });
  }
  window.maisonCart = { add, set, read, clear };
  updateBadge();
  window.addEventListener("storage", (e) => {
    if (e.key === key || e.key === null) notify();
  });
  document.querySelectorAll("[data-sign-out]").forEach((a) =>
    a.addEventListener("click", () => {
      clear();
      window.maisonAccess?.signOut();
    }),
  );
  const body = document.getElementById("cart-rows");
  if (!body) return;
  const empty = document.getElementById("cart-empty"),
    content = document.getElementById("cart-content"),
    subtotal = document.getElementById("cart-subtotal");
  function money(n) {
    return window.maisonMoney
      ? window.maisonMoney(n)
      : "€" +
          new Intl.NumberFormat("en-IE", { maximumFractionDigits: 0 }).format(
            n,
          );
  }
  function node(tag, text, cls) {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  }

  function photo(p) {
    const frame = node("div", undefined, "photo");
    const img = node("img", undefined, "photo__img");
    img.src = "assets/images/products/" + p.id + "-order.webp";
    img.alt = "";
    img.width = 360;
    img.height = 360;
    img.loading = "lazy";
    frame.append(img);
    return frame;
  }
  function control(label, aria, click, disabled = false) {
    const b = node("button", label);
    b.type = "button";
    b.setAttribute("aria-label", translate(aria));
    b.disabled = disabled;
    b.addEventListener("click", () => click());
    return b;
  }
  // рисую таблицу заново после каждого изменения
  function render() {
    const active = document.activeElement,
      focusId = active?.dataset?.cartFocus;
    const items = read();
    body.replaceChildren();
    empty.hidden = items.length > 0;
    content.hidden = items.length === 0;
    let total = 0;
    for (const row of items) {
      const p = products.get(row.id),
        tr = node("tr"),
        product = node("td"),
        a = node("a", undefined, "order-product");
      a.href = p.url;
      a.append(photo(p), node("span", p.name));
      product.append(a);
      const qty = node("td"),
        controls = node("div", undefined, "cart-qty");
      qty.dataset.label = translate("Quantity");
      const decrease = control(
          "−",
          "Decrease quantity",
          () => set(p.id, row.quantity - 1),
          row.quantity === 1,
        ),
        increase = control(
          "+",
          "Increase quantity",
          () => set(p.id, row.quantity + 1),
          row.quantity === 10,
        );
      decrease.dataset.cartFocus = p.id + "-minus";
      increase.dataset.cartFocus = p.id + "-plus";
      controls.append(decrease, node("span", row.quantity), increase);
      qty.append(controls);
      const remove = node("td"),
        removeButton = control("×", "Remove product", () => set(p.id, 0));
      removeButton.className = "cart-remove";
      remove.append(removeButton);
      total += p.price * row.quantity;
      const price = node("td", money(p.price)),
        sum = node("td", money(p.price * row.quantity));
      price.dataset.label = translate("Price");
      sum.dataset.label = translate("Total");
      tr.append(product, price, qty, sum, remove);
      body.append(tr);
    }
    subtotal.value = money(total);
    subtotal.textContent = money(total);
    if (focusId) {
      const replacement = [...body.querySelectorAll("[data-cart-focus]")].find(
        (b) => b.dataset.cartFocus === focusId,
      );
      if (replacement && !replacement.disabled)
        replacement.focus({ preventScroll: true });
    }
  }
  document.addEventListener("maison:cart", render);
  document.addEventListener("maison:language", render);
  document
    .getElementById("request-acquisition")
    .addEventListener("click", (event) => {
      if (!read().length || !window.maisonAccess.markOrderReceived()) return;
      if (!save([])) {
        window.maisonAccess.clearOrderReceipt();
        return;
      }
      event.currentTarget.disabled = true;
      notify();
      location.href = "acquisition-received.html";
    });
  render();
})();
