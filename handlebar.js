// Compact controls keep the steering area clear on small screens.
let rearView = false,
  highBeam = false,
  blinkSide = 0,
  camBank = 0,
  rideFov = 0,
  previousGear = 0;
const roadTools = document.createElement("div");
roadTools.id = "roadTools";
roadTools.innerHTML =
  '<button id="extrasBike" aria-label="Kontrol motor" aria-expanded="false">•••</button><div id="toolRow" hidden><button id="leftBlink" aria-label="Sein kiri">◀</button><button id="rightBlink" aria-label="Sein kanan">▶</button><button id="beamSwitch">Jauh</button><button id="toot">Klakson</button><button id="rear">Belakang</button></div>';
bikeHud.append(roadTools);
$("toolRow").insertAdjacentHTML(
  "afterbegin",
  '<button id="rideRoute">Auto Ride</button><button id="rideMissions">Misi</button>',
);
$("rideRoute").onclick = () => {
  if (runBike) return;
  $("toolRow").hidden = true;
  $("extrasBike").setAttribute("aria-expanded", "false");
  gas = brake = rearView = false;
  rideMenu();
  $("cruiseOptions").open = true;
};
$("rideMissions").onclick = () => {
  if (runBike) return;
  $("toolRow").hidden = true;
  $("extrasBike").setAttribute("aria-expanded", "false");
  gas = brake = rearView = false;
  pauseWalk();
  titleText.textContent = "Misi EDAN";
  options.hidden = true;
  entries.hidden = false;
  entries.innerHTML = '<div id="routesList"></div>';
  journeyMenu(true);
  cityChoices();
  panel.showModal();
  panel.scrollTop = 0;
};
$("extrasBike").onclick = () => {
  const row = $("toolRow");
  $("rideRoute").hidden = $("rideMissions").hidden = !!runBike;
  row.hidden = !row.hidden;
  $("extrasBike").setAttribute("aria-expanded", String(!row.hidden));
};
$("beamSwitch").onclick = () => {
  highBeam = !highBeam;
  $("beamSwitch").textContent = highBeam ? "Dekat" : "Jauh";
};
$("leftBlink").onclick = () => (blinkSide = blinkSide === 1 ? 0 : 1);
$("rightBlink").onclick = () => (blinkSide = blinkSide === -1 ? 0 : -1);
$("rear").onpointerdown = (e) => {
  e.currentTarget.setPointerCapture(e.pointerId);
  rearView = true;
};
$("rear").onlostpointercapture =
  $("rear").onpointercancel =
  $("rear").onpointerup =
    () => (rearView = false);
$("rear").oncontextmenu = (e) => e.preventDefault();
function bikeTone(f, duration, level) {
  if (!ac || !playing) return;
  const osc = ac.createOscillator(),
    env = ac.createGain();
  osc.type = "triangle";
  osc.frequency.value = f;
  const now = ac.currentTime;
  env.gain.setValueAtTime(0.001, now);
  env.gain.linearRampToValueAtTime(level, now + 0.018);
  env.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(env).connect(chimeBus);
  osc.start();
  osc.stop(now + duration + 0.01);
}
$("toot").onclick = () => {
  bikeTone(420, 0.46, 0.37);
  bikeTone(526, 0.43, 0.22);
};
const kickstand = (() => {
  box(0, -0.36, 0, 0.041, 0.38, 0.055, slate);
  const k = batch(byson.chassis);
  k.position.set(0.18, 0.36, -0.22);
  k.rotation.z = 0.46;
  return k;
})();
const indicators = [-1, 1].map((side) => {
  box(0.155 * side, 0.529, -0.889, 0.077, 0.06, 0.019, 0xffdf47);
  box(0.156 * side, 0.819, 0.695, 0.07, 0.064, 0.019, 0xffdf47);
  return batch(byson.chassis);
});
box(0, 0.662, -0.868, 0.245, 0.092, 0.016, 0xff483c);
const redStop = batch(byson.chassis);
function roadControls(dt) {
  const k = 1 - Math.exp(-dt * 6);
  camBank += ((mounted ? leanBike * 0.18 : 0) - camBank) * k;
  rideFov += ((mounted ? Math.abs(speedBike) * 0.55 : 0) - rideFov) * k;
  kickstand.visible = !mounted;
  redStop.visible = mounted && !!(brake || keys.s || keys.arrowdown);
  indicators.forEach((light, i) => {
    const active = mounted && blinkSide === (i ? 1 : -1) && t % 1 < 0.52;
    light.visible = active;
    $(i ? "leftBlink" : "rightBlink").classList.toggle("flashing", active);
  });
  if (!mounted) return;
  const front = roadLight.children[0];
  front.scale.y = highBeam ? 1.6 : 1;
  front.position.z = highBeam ? 5.26 : 3.65;
  front.material.opacity = highBeam ? 0.46 : 0.24;
  roadLight.children[1].material.opacity = redStop.visible ? 0.94 : 0.42;
  const gear = Math.floor(Math.abs(speedBike) / 3.4);
  if (gear !== previousGear) {
    bikeTone(gear > previousGear ? 107 : 76, 0.14, 0.12);
    previousGear = gear;
  }
}
