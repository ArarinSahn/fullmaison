(() => {
  const root = document.documentElement;
  const scene = document.querySelector(".scene");
  const stage = document.querySelector(".stage");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = window.matchMedia("(max-width: 760px)");
  const short = window.matchMedia("(max-height: 500px)");
  const clamp = (n) => Math.min(1, Math.max(0, n));
  const smooth = (n) => {
    n = clamp(n);
    return n * n * (3 - 2 * n);
  };
  let active = false;
  let frame = 0;
  // анимация шара. progress от 0 до 1 = сколько прокрутили
  function update() {
    frame = 0;
    if (!active) return;
    const bounds = scene.getBoundingClientRect();
    const span = Math.max(1, scene.offsetHeight - stage.offsetHeight);
    const progress = clamp(-bounds.top / span);
    const approach = smooth(progress / 0.4);
    const opening = smooth((progress - 0.38) / 0.45);
    const show = smooth((progress - 0.57) / 0.29);
    const finish = smooth((progress - 0.76) / 0.24);
    const orbit = Math.sin(approach * Math.PI);
    const isMobile = mobile.matches;
    const visible = bounds.bottom > 0 && bounds.top < window.innerHeight;
    stage.classList.toggle("scene-opening", progress > 0.38);
    const values = {
      "--intro-opacity": (1 - smooth((progress - 0.1) / 0.3)).toFixed(3),
      "--ball-x": (isMobile ? 50 : 72 - 22 * approach).toFixed(2) + "%",
      "--ball-y": (isMobile ? 67 - 15 * approach : 51).toFixed(2) + "%",
      "--ball-scale": (
        1 +
        0.14 * approach +
        (isMobile ? 1.45 : 1.22) * opening
      ).toFixed(3),
      "--badge-x": (50 - 14 * orbit).toFixed(2) + "%",
      "--badge-y": (52 - 6 * orbit).toFixed(2) + "%",
      "--badge-rotation": (-12 + 142 * approach).toFixed(2) + "deg",
      "--badge-scale": (1 - 0.16 * orbit).toFixed(3),
      "--badge-opacity": (1 - smooth((progress - 0.39) / 0.17)).toFixed(3),
      "--light-x": (31 - 11 * orbit + 7 * opening).toFixed(2) + "%",
      "--light-y": (19 + 10 * orbit).toFixed(2) + "%",
      "--aperture": (94 * opening).toFixed(2) + "%",
      "--shell-opacity": (1 - 0.9 * finish).toFixed(3),
      "--reveal-opacity": show.toFixed(3),
      "--reveal-y": (20 * (1 - show)).toFixed(2) + "px",
      "--shadow-opacity": (0.6 * (1 - opening)).toFixed(3),
      "--progress": (100 * progress).toFixed(1) + "%",
      "--glint-state": visible && progress < 0.7 ? "running" : "paused",
    };
    for (const [key, value] of Object.entries(values))
      stage.style.setProperty(key, value);
  }
  function schedule() {
    if (active && !frame) frame = requestAnimationFrame(update);
  }
  // выключаю анимацию, если просят меньше движения или экран низкий
  function configure() {
    active = !reduced.matches && !short.matches;
    root.classList.toggle("motion-enabled", active);
    if (!active) {
      if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      stage.removeAttribute("style");
      stage.classList.remove("scene-opening");
    } else schedule();
  }
  [reduced, mobile, short].forEach((q) =>
    q.addEventListener("change", configure),
  );
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", configure, { passive: true });
  configure();
})();
