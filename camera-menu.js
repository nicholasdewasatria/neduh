(() => {
  const svg = (d) =>
    '<svg aria-hidden="true" viewBox="0 0 24 24">' + d + "</svg>";
  startMenu.insertAdjacentHTML("afterbegin", '<div class="drops"></div>');
  const go = $("startFPS");
  go.autofocus = true;
  go.innerHTML = svg('<path d="M4 2v20l17-10z"/>') + "Naik EDAN";
  const walking = go.onclick;
  const choices = document.createElement("div");
  choices.id = "startChoices";
  go.before(choices);
  choices.innerHTML =
    '<span>Auto Ride · Kaliurang</span><button id="walkTugu">Jalan kaki di Tugu</button>';
  $("walkTugu").before(go);
  $("walkTugu").onclick = walking;
  go.onclick = () => {
    casualRideMode = true;
    $("startTown").click();
    bikePin.z = -2480;
    bikePin.x = ridge(-2480) - 2;
    startCruise(0, 6.4, true);
  };
  $("venues").append($("switcher"), $("appPanel"));
})();
// Capture only the outgoing frame, while the WebGL buffer is still valid.
let switchPending = false,
  outgoing = null,
  fadingLayer = null;
function switchAfterDraw() {
  if (outgoing) {
    const layer = outgoing;
    outgoing = null;
    const fade = layer.animate(
      [
        { opacity: 1, transform: "scale(1)" },
        { opacity: 0, transform: fps ? "scale(1.13)" : "scale(.91)" },
      ],
      { duration: 480, easing: "ease-in-out", fill: "forwards" },
    );
    fadingLayer = layer;
    fade.onfinish = () => {
      layer.remove();
      if (fadingLayer === layer) fadingLayer = null;
    };
  }
  if (!switchPending) return;
  switchPending = false;
  if (eventMode !== 2 || rest || document.querySelector("dialog[open]")) return;
  fadingLayer?.remove();
  fadingLayer = null;
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches && view.animate) {
    const layer = document.createElement("canvas");
    layer.width = view.width;
    layer.height = view.height;
    layer.setAttribute("aria-hidden", "true");
    layer.className = "viewFade";
    const ctx = layer.getContext("2d", { alpha: false });
    if (ctx) {
      ctx.drawImage(view, 0, 0);
      view.after(layer);
      outgoing = layer;
    }
  }
  if (mounted) {
    perspective(true, false, true, !third);
    pitch = third ? -0.23 : -0.19;
  } else perspective(!third, false, true, fps && !third);
  zoom.value = 100;
  say(third ? "Third Person" : fps ? "First Person" : "Isometric", 1500);
}
function resetView() {
  zoom.value = 100;
  aim =
    eventMode === 2
      ? fps || W < H
        ? Math.atan2(player.x, player.y)
        : 0.69
      : 0.13;
  if (fps) pitch = third ? -0.085 : tuguPitch();
  mirrorTick = -1;
}
switchView.innerHTML =
  '<svg aria-hidden="true" viewBox="0 0 24 24">' +
  '<path fill="currentColor" fill-rule="evenodd" d="M2 6h13v2h2v2h2V8h2V6h2v12h-2v-2h-2v-2h-2v2h-2v2H2zm3 3v6h9V9z"/><path fill="#ffcf71" d="M4 2h10V0h2v2h2v2h-2v2h-2V4H4zm16 20H10v2H8v-2H6v-2h2v-2h2v2h10z"/></svg>';
let held = false,
  holdTimer;
switchView.oncontextmenu = (e) => e.preventDefault();
switchView.onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0) return;
  held = false;
  switchView.setPointerCapture(e.pointerId);
  holdTimer = setTimeout(() => {
    held = true;
    resetView();
    say("Kamera direset", 1200);
  }, 550);
};
switchView.onpointercancel =
  switchView.onpointerup =
  switchView.onlostpointercapture =
    () => clearTimeout(holdTimer);
switchView.onclick = (e) => {
  if (held && e.detail) {
    held = false;
    return;
  }
  switchPending = !switchPending;
};
