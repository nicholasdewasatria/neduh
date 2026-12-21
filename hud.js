const drawer = $("drawer"),
  rate = $("rate");
const drawerButton = $("drawerButton"),
  playlist = $("playlist");
icon("drawerButton", "M3 4h18v3H3zm0 7h18v3H3zm0 7h18v3H3z");
icon(
  "playlist",
  "M9 5h6V3h7v14h-2v2h-5v-2h-2v-4h2v-2h4V7l-8 2v10H9v2H4v-2H2v-4h2v-2h5z",
);
playlist.setAttribute("aria-label", "Musik");
playlist.title = "Musik";
song.hidden = true;
queue.querySelector(".row").after(music);
music.append(" Putar / jeda");
const actions = $("actions");
function action(id, label, fn, shape) {
  const b = $(id) || document.createElement("button");
  b.id = id;
  actions.append(b);
  if (shape) icon(id, shape);
  b.append(label);
  b.onclick = () => {
    drawer.close();
    fn();
  };
  return b;
}
const journalKeyButton = action(
  "questKey",
  "Jurnal misi",
  journal,
  "M3 2H21V22H3ZM6 5V19H18V5ZM8 8H16V10H8ZM8 13H14V15H8Z",
);
const mapKey = action(
  "mapKey",
  "Peta kota",
  mapOpen,
  "M1 5l7-3 8 3 7-3v17l-7 3-8-3-7 3z M4 7v11l3-1V6zm6-1v11l5 2V8zm8 2v10l2-1V7z",
);
action(
  "lookKey",
  "Karakter",
  openLook,
  "M8 2H16V4H18V10H16V12H8V10H6V4H8ZM4 14H20V16H22V22H2V16H4Z",
);
action("book", "Buku kenangan", agenda);
const umbrellaKey = action(
  "umbrellaKey",
  "Payung",
  () => {
    umbrellaEnabled = !umbrellaEnabled;
    try {
      localStorage.setItem("neduh.umbrella", umbrellaEnabled ? "on" : "off");
    } catch {}
    syncUmbrella();
    mirrorTick = -1;
    say(
      !umbrellaEnabled
        ? "Payung ditutup"
        : carryingUmbrella()
          ? "Payung dibuka"
          : "Payung aktif saat di luar",
      1300,
    );
  },
  "M11 1h2v2h4v2h3v3h2v3h1v3h-4v-2h-4v2h-2v6h-2v2H7v-2H5v-3h2v2h4v-5H9v-2H5v2H1v-3h1V8h2V5h3V3h4Z",
);
umbrellaKey.setAttribute("role", "switch");
const umbrellaState = document.createElement("span");
umbrellaState.setAttribute("aria-hidden", "true");
umbrellaKey.append(umbrellaState);
function syncUmbrella() {
  umbrellaKey.setAttribute("aria-checked", String(umbrellaEnabled));
  umbrellaState.textContent = umbrellaEnabled ? "ON" : "OFF";
}
syncUmbrella();

action(
  "eventKey",
  "Event",
  showVenues,
  "M3 5h3V2h3v3h6V2h3v3h3v17H3zm3 6v8h12v-8zM8 13h4v4H8z",
);
action(
  "musicKey",
  "Musik",
  showSongs,
  playlist.firstChild.firstChild.getAttribute("d"),
);
action("idle", "Mode santai", relax);
action("full", "Layar penuh", full.onclick);
action("settings", "Pengaturan", () => menu(true));
action(
  "homeKey",
  "Menu utama",
  () => {
    setChallenge(false);
    leaveCampaign();
    home();
  },
  "M2 10h3V7h3V4h3V2h2v2h3v3h3v3h3v3h-3v9h-5v-8h-4v8H5v-9H2z",
);
drawerButton.onclick = () => {
  pauseWalk();
  mapKey.hidden = journalKeyButton.hidden = eventMode !== 2;
  edanKey.hidden = eventMode !== 2 || introActive();
  journalKeyButton.hidden ||= introActive();
  $("lookKey").hidden = sprint;
  drawer.showModal();
  drawer.scrollTop = 0;
};
$("dismiss").onclick = () => drawer.close();
drawer.onclick = (e) => {
  if (e.target === drawer && e.clientX < drawer.getBoundingClientRect().left)
    drawer.close();
};
place.onclick = () =>
  mounted ? undefined : eventMode === 2 ? mapOpen() : showVenues();

let frames = 0,
  sampleStart = performance.now(),
  lastInput = sampleStart,
  faded = false;
function wakeHUD(event) {
  // Ignore hover events generated when the element beneath the cursor fades.
  if (
    event?.type === "pointermove" &&
    !event.movementX &&
    !event.movementY &&
    !event.buttons
  )
    return;
  if (cruise && rideQuiet) rideDisplay(false);
  lastInput = performance.now();
  if (faded) {
    faded = false;
    game.classList.remove("faded");
  }
}
for (const name of [
  "pointerdown",
  "pointerup",
  "pointercancel",
  "pointermove",
  "keydown",
  "wheel",
  "close",
  "visibilitychange",
])
  document.addEventListener(name, wakeHUD, { capture: true, passive: true });
document.addEventListener("visibilitychange", () => {
  frames = 0;
  sampleStart = performance.now();
});
function updateHUD(now) {
  frames++;
  if (now - sampleStart >= 1000) {
    const text = Math.round((frames * 1000) / (now - sampleStart)) + " FPS";
    if (rate.textContent !== text) rate.textContent = text;
    sampleStart = now;
    frames = 0;
  }
  if (cruise) {
    if (
      pointer ||
      lookDrag ||
      fingers.size ||
      rearView ||
      keys.b ||
      panel.open ||
      drawer.open ||
      queue.open ||
      venues.open ||
      document.hidden
    )
      lastInput = now;
    else if (!rideQuiet && now - lastInput >= 3000) rideDisplay(true);
    return;
  }
  if (
    pointer ||
    lookDrag ||
    path.length ||
    mounted ||
    sprint ||
    (activeQuest >= 0 && eventMode === 2) ||
    keys.w ||
    keys.a ||
    keys.s ||
    keys.d ||
    keys.arrowup ||
    keys.arrowdown ||
    keys.arrowleft ||
    keys.arrowright
  )
    lastInput = now;
  if (
    !faded &&
    !missionPin &&
    now - lastInput >= 5000 &&
    !drawer.open &&
    !startMenu.open &&
    !panel.open &&
    !queue.open &&
    !venues.open &&
    !stall.open &&
    !resultBox.open
  ) {
    faded = true;
    game.classList.add("faded");
  }
}

function releaseStick() {
  pad.classList.remove("moving", "fast");
  running = false;
  $("knob").style.transform = "";
}
function beginTouch(e) {
  if (e.pointerType !== "touch") return false;
  view.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId, [e.offsetX, e.offsetY]);
  if (fingers.size > 2 || pinch) return true;
  if (fingers.size !== 2) return false;
  const [a, b] = fingers.values();
  // Keep simultaneous move and look independent on opposite sides.
  if (fps && a[0] <= W * 0.42 !== b[0] <= W * 0.42) return false;
  pinch = {
    center: (a[0] + b[0]) / 2,
    yaw: aim,
    gap: Math.hypot(a[0] - b[0], a[1] - b[1]),
    zoom: +zoom.value,
  };
  pointer = lookDrag = null;
  stick = [0, 0];
  releaseStick();
  return true;
}
function zoomTouch(e) {
  const pt = fingers.get(e.pointerId);
  if (!pt) return false;
  pt[0] = e.offsetX;
  pt[1] = e.offsetY;
  if (!pinch) return false;
  if (fingers.size === 2) {
    const [a, b] = fingers.values();
    if (!fps)
      aim =
        pinch.yaw -
        (((a[0] + b[0]) / 2 - pinch.center) * Math.PI) / Math.max(180, W * 0.6);
    zoom.value = clamp(
      pinch.zoom + (Math.hypot(a[0] - b[0], a[1] - b[1]) - pinch.gap) * 0.45,
      fps ? 85 : 55,
      fps ? 150 : 170,
    );
  }
  return true;
}
function finishTouch(e) {
  fingers.delete(e.pointerId);
  if (!fingers.size) pinch = null;
}
