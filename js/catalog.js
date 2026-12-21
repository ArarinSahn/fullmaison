(() => {
  const drawer = document.getElementById("catalog-filters");
  const form = document.getElementById("filter-form");
  const grid = document.getElementById("catalog-grid");
  const sort = document.getElementById("catalog-sort");
  const count = document.getElementById("catalog-count");
  const preview = document.getElementById("filter-preview");
  const empty = document.getElementById("catalog-empty");
  const opener = document.querySelector("[data-filter-open]");
  if (!drawer || !form || !grid || !sort || !count || !preview || !opener)
    return;
  const cards = [...grid.querySelectorAll(".card")];
  const clearButtons = [...document.querySelectorAll("[data-clear-filters]")];
  let applied = { search: "", material: [], finish: [], price: "all" };
  const blank = () => ({ search: "", material: [], finish: [], price: "all" });
  // что выбрано в фильтрах
  function readForm() {
    const data = new FormData(form);
    const price = String(data.get("price") || "all");
    return {
      search: String(data.get("search") || "")
        .trim()
        .toLowerCase(),
      material: data.getAll("material").map(String),
      finish: data.getAll("finish").map(String),
      price: ["all", "under500", "500to1500", "over1500"].includes(price)
        ? price
        : "all",
    };
  }
  function restore() {
    form.elements.search.value = applied.search;
    form.elements.price.value = applied.price;
    form.querySelectorAll("input[type=checkbox]").forEach((input) => {
      input.checked = (applied[input.name] || []).includes(input.value);
    });
  }
  // подходит ли карточка под фильтр
  function matches(card, filter) {
    const price = Number(card.dataset.price);
    const priceMatch =
      filter.price === "all" ||
      (filter.price === "under500" && price < 500) ||
      (filter.price === "500to1500" && price >= 500 && price <= 1500) ||
      (filter.price === "over1500" && price > 1500);
    return (
      priceMatch &&
      (!filter.search ||
        card.dataset.name.toLowerCase().includes(filter.search)) &&
      (!filter.material.length ||
        filter.material.includes(card.dataset.material)) &&
      (!filter.finish.length || filter.finish.includes(card.dataset.finish))
    );
  }
  const t = (s) => (window.maisonT ? window.maisonT(s) : s);
  const label = (n) => t(n + (n === 1 ? " piece" : " pieces"));
  function updatePreview() {
    const draft = readForm();
    const length = cards.filter((card) => matches(card, draft)).length;
    preview.textContent = t(
      length + " matching " + (length === 1 ? "piece" : "pieces"),
    );
  }
  // сортировка + прячу лишнее
  function render() {
    const ordered = [...cards];
    if (sort.value === "price-low")
      ordered.sort((a, b) => Number(a.dataset.price) - Number(b.dataset.price));
    else if (sort.value === "price-high")
      ordered.sort((a, b) => Number(b.dataset.price) - Number(a.dataset.price));
    else if (sort.value === "name")
      ordered.sort((a, b) => a.dataset.name.localeCompare(b.dataset.name));
    else
      ordered.sort(
        (a, b) => Number(a.dataset.position) - Number(b.dataset.position),
      );
    let visible = 0;
    for (const card of ordered) {
      card.hidden = !matches(card, applied);
      if (!card.hidden) visible++;
      grid.append(card);
    }
    count.textContent = label(visible);
    empty.hidden = visible !== 0;
    const active = Boolean(
      applied.search ||
        applied.material.length ||
        applied.finish.length ||
        applied.price !== "all",
    );
    for (const button of clearButtons)
      if (!empty.contains(button)) button.hidden = !active;
  }
  opener.addEventListener("click", () => {
    restore();
    updatePreview();
    window.maisonOpenDialog(drawer, opener);
  });
  form.addEventListener("input", updatePreview);
  form.addEventListener("change", updatePreview);
  form.addEventListener("reset", (event) => {
    event.preventDefault();
    form.elements.search.value = "";
    form.elements.price.value = "all";
    form.querySelectorAll("input[type=checkbox]").forEach((input) => {
      input.checked = false;
    });
    updatePreview();
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    applied = readForm();
    render();
    drawer.close();
  });
  sort.addEventListener("change", render);
  drawer.addEventListener("close", restore);
  clearButtons.forEach((button) =>
    button.addEventListener("click", () => {
      applied = blank();
      restore();
      render();
    }),
  );
  document.addEventListener("maison:language", () => {
    render();
    updatePreview();
  });
  render();
})();
