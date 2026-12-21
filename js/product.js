(() => {
  const page = document.querySelector("[data-product-price]");
  if (!page) return;
  const input = document.getElementById("product-quantity");
  const minus = document.querySelector("[data-quantity-minus]");
  const plus = document.querySelector("[data-quantity-plus]");
  const buy = document.querySelector("[data-acquisition-open]");
  const toast = document.getElementById("cart-toast");
  let timer = 0;
  // кол-во всегда от 1 до 10
  const normalize = (value) => {
    const n = Number(value);
    return Number.isFinite(n) ? Math.min(10, Math.max(1, Math.trunc(n))) : 1;
  };
  function update(commit = false) {
    const value = normalize(input.value);
    if (commit) input.value = String(value);
    minus.disabled = value <= 1;
    plus.disabled = value >= 10;
    return value;
  }
  minus.addEventListener("click", () => {
    input.value = String(normalize(input.value) - 1);
    update(true);
  });
  plus.addEventListener("click", () => {
    input.value = String(normalize(input.value) + 1);
    update(true);
  });
  input.addEventListener("input", () => update());
  input.addEventListener("change", () => update(true));
  // кнопка купить + всплывашка
  buy.addEventListener("click", () => {
    const result = window.maisonCart.add(page.dataset.productId, update(true));
    const t = window.maisonT || ((s) => s);
    toast.querySelector("[data-cart-message]").textContent = t(
      !result.saved
        ? "Storage unavailable. Open the site with Live Server."
        : result.added === 0
          ? "Quantity limit reached."
          : "Added to your order list.",
    );
    toast.querySelector("a").hidden = !result.saved;
    toast.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => {
      toast.hidden = true;
    }, 5500);
  });
  update(true);

  // галерея: миниатюры, стрелки, свайп
  for (const gallery of document.querySelectorAll("[data-gallery]")) {
    const slides = [...gallery.querySelectorAll("[data-gallery-slide]")];
    const viewport = gallery.querySelector(".gallery__viewport");
    const strip = gallery.querySelector("[data-gallery-thumbnails]");
    const position = gallery.querySelector("[data-gallery-position]");
    const previous = gallery.querySelector("[data-gallery-prev]");
    const next = gallery.querySelector("[data-gallery-next]");
    if (
      !slides.length ||
      !viewport ||
      !strip ||
      !position ||
      !previous ||
      !next
    )
      continue;

    let active = 0;
    let startX = 0;
    let startY = 0;

    const thumbnails = slides.map((slide, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "gallery__thumb";
      const photo = slide.querySelector(
        ".gallery__image, .gallery__archive",
      );
      if (photo) {
        const preview = photo.cloneNode(true);

        const images = preview.matches("img")
          ? [preview]
          : [...preview.querySelectorAll("img")];
        images.forEach((image) => {
          image.alt = "";
          image.loading = "lazy";
        });
        button.append(preview);
      }
      button.addEventListener("click", () => show(index));
      strip.append(button);
      return button;
    });

    function updateLabels() {
      const label = window.maisonT ? window.maisonT("Photo") : "Photo";
      thumbnails.forEach((button, index) => {
        button.setAttribute("aria-label", label + " " + (index + 1));
      });
    }

    function show(index) {
      active = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        slide.hidden = i !== active;
      });
      thumbnails.forEach((button, i) => {
        button.setAttribute("aria-pressed", String(i === active));
      });
      position.textContent = active + 1 + " / " + slides.length;

      const current = thumbnails[active];
      const thumb = current.getBoundingClientRect();
      const bounds = strip.getBoundingClientRect();
      if (thumb.top < bounds.top) strip.scrollTop -= bounds.top - thumb.top + 4;
      if (thumb.bottom > bounds.bottom)
        strip.scrollTop += thumb.bottom - bounds.bottom + 4;
    }

    previous.hidden = next.hidden = slides.length < 2;
    gallery.classList.toggle("gallery_single", slides.length < 2);
    strip.parentElement.hidden = slides.length < 2;
    next.addEventListener("click", () => show(active + 1));
    previous.addEventListener("click", () => show(active - 1));
    gallery.addEventListener("keydown", (event) => {
      if (
        !["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"].includes(event.key)
      )
        return;
      event.preventDefault();
      show(active + (["ArrowDown", "ArrowRight"].includes(event.key) ? 1 : -1));
    });
    viewport.addEventListener(
      "touchstart",
      (event) => {
        startX = event.changedTouches[0].clientX;
        startY = event.changedTouches[0].clientY;
      },
      { passive: true },
    );
    viewport.addEventListener(
      "touchend",
      (event) => {
        const x = event.changedTouches[0].clientX - startX;
        const y = event.changedTouches[0].clientY - startY;
        if (Math.abs(y) > 45 && Math.abs(y) > Math.abs(x) * 1.3) {
          show(active + (y < 0 ? 1 : -1));
        }
      },
      { passive: true },
    );

    document.addEventListener("maison:language", updateLabels);
    updateLabels();
    show(0);
  }
})();
