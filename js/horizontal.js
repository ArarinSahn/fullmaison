(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  document.querySelectorAll("[data-horizontal-track]").forEach((track) => {
    const region = track.closest("section"),
      prev = region.querySelector("[data-scroll-prev]"),
      next = region.querySelector("[data-scroll-next]"),
      progress = region.querySelector("[data-progress]");
    const children = [...track.children];
    let lastWheel = 0,
      wheelAccum = 0;
    // листаю на одну карточку
    function step(direction) {
      const first = children[0];
      if (!first) return;
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      const amount = first.getBoundingClientRect().width + gap;
      track.scrollBy({
        left: amount * direction,
        behavior: reduced.matches ? "auto" : "smooth",
      });
    }
    function update() {
      const max = Math.max(0, track.scrollWidth - track.clientWidth);
      if (prev) prev.disabled = track.scrollLeft <= 2;
      if (next) next.disabled = track.scrollLeft >= max - 2;
      if (progress) {
        progress.style.width = 100 / children.length + "%";
        progress.style.transform =
          "translateX(" +
          (max ? track.scrollLeft / max : 0) * (children.length - 1) * 100 +
          "%)";
      }
    }
    if (prev) prev.addEventListener("click", () => step(-1));
    if (next) next.addEventListener("click", () => step(1));
    track.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        step(e.key === "ArrowRight" ? 1 : -1);
      }
    });
    if (track.classList.contains("factory-track"))
      track.addEventListener(
        "wheel",
        (e) => {
          if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.ctrlKey) return;
          const max = track.scrollWidth - track.clientWidth;
          if (
            (e.deltaY > 0 && track.scrollLeft >= max - 2) ||
            (e.deltaY < 0 && track.scrollLeft <= 2)
          )
            return;
          e.preventDefault();
          wheelAccum += e.deltaY;
          if (
            Math.abs(wheelAccum) >= 30 &&
            performance.now() - lastWheel > 520
          ) {
            step(wheelAccum > 0 ? 1 : -1);
            lastWheel = performance.now();
            wheelAccum = 0;
          }
        },
        { passive: false },
      );
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    update();
  });
})();
(() => {
  // производство: крутишь вниз, а лента едет вбок (только широкий экран)
  const track = document.querySelector("[data-manufactory-track]");
  if (!track) return;
  const region = track.closest(".factory");
  const mode = matchMedia(
    "(min-width:901px) and (prefers-reduced-motion:no-preference)",
  );
  let distance = 0,
    pending = false;
  function draw() {
    pending = false;
    if (!mode.matches) return;
    const x = Math.max(
      0,
      Math.min(distance, -region.getBoundingClientRect().top),
    );
    track.style.transform = `translate3d(${-x}px,0,0)`;
  }
  function schedule() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(draw);
    }
  }
  function resize() {
    region.classList.toggle("is-scroll-story", mode.matches);
    if (!mode.matches) {
      region.style.height = "";
      track.style.transform = "";
      return;
    }
    distance = Math.max(0, track.scrollWidth - track.clientWidth);
    region.style.height = `${distance + window.innerHeight}px`;
    schedule();
  }
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", resize, { passive: true });
  mode.addEventListener("change", resize);
  resize();
})();
