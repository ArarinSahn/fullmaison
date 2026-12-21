(() => {
  const triggers = new WeakMap();
  // открыть окно и запомнить кнопку, чтобы вернуть фокус
  function open(dialog, trigger) {
    if (!(dialog instanceof HTMLDialogElement) || dialog.open) return;
    triggers.set(dialog, trigger);
    dialog.showModal();
    document.body.classList.add("modal-open");
  }
  document.querySelectorAll("dialog").forEach((dialog) => {
    dialog.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && dialog.open) {
        event.preventDefault();
        dialog.close();
      }
    });
    dialog.addEventListener("close", () => {
      if (!document.querySelector("dialog[open]"))
        document.body.classList.remove("modal-open");
      const trigger = triggers.get(dialog);
      if (trigger && document.contains(trigger)) trigger.focus();
    });
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      )
        dialog.close();
    });
    dialog
      .querySelectorAll("[data-close-dialog]")
      .forEach((button) =>
        button.addEventListener("click", () => dialog.close()),
      );
  });
  document
    .querySelectorAll("[data-member-open]")
    .forEach((button) =>
      button.addEventListener("click", () =>
        open(document.getElementById("member-info"), button),
      ),
    );
  // меню закрывается по клику мимо и по Esc
  document.querySelectorAll(".menu_member").forEach((menu) => {
    document.addEventListener("pointerdown", (e) => {
      if (menu.open && !menu.contains(e.target)) menu.open = false;
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menu.open) {
        menu.open = false;
        menu.querySelector("summary").focus();
      }
    });
  });
  window.maisonOpenDialog = open;
})();
