(() => {
  const svg = (d) =>
    '<svg aria-hidden="true" viewBox="0 0 24 24">' + d + "</svg>";
  startMenu.insertAdjacentHTML("afterbegin", '<div class="drops"></div>');
  const go = $("startFPS");
  go.autofocus = true;
  go.innerHTML = svg('<path d="M4 2v20l17-10z"/>') + "Play";
  $("venues").append($("switcher"), $("appPanel"));
  const spin = $("spin"),
    tray = document.createElement("div");
  tray.id = "lens";
  tray.hidden = true;
  function icon(el, name, d) {
    el.innerHTML = svg(d);
    el.title = name;
    el.setAttribute("aria-label", name);
  }
  function key(parent, id, name, d, fn) {
    const b = document.createElement("button");
    b.id = id;
    icon(b, name, d);
    b.onclick = fn;
    parent.append(b);
    return b;
  }
  icon(
    $("sprintKey"),
    "Lari",
    '<circle cx="16" cy="4" r="2"/><path d="M4 10l4-3 6 1 3 5 4-1M13 8l-4 6 6 2-1 6M9 14l-3 5H2"/>',
  );
  const toggle = key(
    spin,
    "lensBtn",
    "Kamera",
    '<path d="M4 7h3l2-3h6l2 3h3q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V9q0-2 2-2Z"/><circle cx="12" cy="13" r="4"/>',
    () => open(tray.hidden),
  );
  spin.append(tray);
  const eyeBtn = key(
    tray,
    "first",
    "Pandangan orang pertama",
    '<path d="M1.5 12Q12 -4 22.5 12Q12 28 1.5 12Z"/><circle cx="12" cy="12" r="3"/>',
    () => select(true),
  );
  const cube = key(
    tray,
    "above",
    "Pandangan dari atas",
    '<path d="M12 2 22 7.5V17L12 22 2 17V7.5ZM2 7.5 12 13 22 7.5M12 13V22"/>',
    () => select(false),
  );
  tray.append(document.createElement("i"));
  const left = key(
    tray,
    "ccw",
    "Putar kiri",
    '<path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/>',
    () => turn(-1),
  );
  const right = key(
    tray,
    "cw",
    "Putar kanan",
    '<path d="M21 4v6h-6M21 10a9 9 0 1 0-2 8"/>',
    () => turn(1),
  );
  key(
    tray,
    "less",
    "Perkecil",
    '<path d="M5 12h14"/>',
    () => (zoom.value = Math.max(55, +zoom.value - 10)),
  );
  key(
    tray,
    "normal",
    "Reset zoom",
    '<circle cx="12" cy="12" r="7"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
    () => (zoom.value = 100),
  );
  key(
    tray,
    "more",
    "Perbesar",
    '<path d="M5 12h14M12 5v14"/>',
    () => (zoom.value = Math.min(170, +zoom.value + 10)),
  );
  function sync() {
    eyeBtn.setAttribute("aria-pressed", fps);
    cube.setAttribute("aria-pressed", !fps);
    left.hidden = right.hidden = fps;
    eyeBtn.hidden =
      cube.hidden =
      tray.querySelector("i").hidden =
        eventMode !== 2;
  }
  function select(value) {
    if (value !== fps) {
      perspective(value);
      zoom.value = 100;
    }
    sync();
  }
  function open(on) {
    tray.hidden = !on;
    toggle.setAttribute("aria-expanded", on);
    sync();
  }
  open(false);
  new MutationObserver(sync).observe(switchView, { childList: true });
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (!spin.contains(e.target)) open(false);
    },
    true,
  );
  window.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape" && !tray.hidden) {
        e.stopImmediatePropagation();
        open(false);
        toggle.focus();
      }
    },
    true,
  );
})();
