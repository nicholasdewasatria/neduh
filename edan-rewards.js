// Collectibles use independent unlocks so a later slower ride cannot revoke them.
const paints = [
  ["Black Fighter", 0x191b24, "Bawaan", () => true],
  ["Merah", 0xc52f38, "2.000 poin", () => historyBike.high >= 2000],
  ["Midnight Purple", 0x703bc8, "3 gerbang rahasia", () => historyBike.secret],
  [
    "Golden Edition",
    0xf5ab31,
    "Semua pencapaian",
    () =>
      historyBike.high >= 2000 &&
      historyBike.clean &&
      historyBike.secret &&
      historyBike.fast > 0,
  ],
];
function styleBike(gear = locker.gear) {
  selectMotor(gear.motor);
  if (activeMotor.id !== "edan") gear = {};
  const i = gear.factory ? 0 : historyBike.paint;
  const dye = stockParts.find((p) => p.id === gear.paint);
  const shade = dye
    ? dye.color
    : paints[i]?.[3]()
      ? paints[i][1]
      : paints[0][1];
  for (const index of byson.paint)
    byson.body.setColorAt(index, new T.Color(shade));
  byson.body.instanceColor.needsUpdate = true;
  tuneBike(gear);
  const retro = historyBike.clean && historyBike.retro;
  byson.helmet.setColorAt(0, new T.Color(retro ? 0xf8deab : blackBike));
  byson.helmet.setColorAt(1, new T.Color(retro ? 0xe49a45 : edgeBike));
  byson.helmet.setColorAt(3, new T.Color(retro ? 0xbc4031 : 0xffc343));
  byson.helmet.instanceColor.needsUpdate = true;
  mirrorTick = -1;
}
function garage() {
  const section = document.createElement("div");
  section.id = "garage";
  section.innerHTML =
    "<h3>Garasi EDAN</h3><p>Finish untuk menyimpan lokasi parkir. Jaket riding terbuka di Karakter pada 1.500 poin. Buka semua warna, raih putaran bersih dan tamatkan Midnight Challenge untuk Golden Edition.</p>";
  if (activeMotor.id !== "edan")
    section.innerHTML =
      "<h3>" +
      activeMotor.name +
      "</h3><p>Pilih EDAN di Garasi menu utama untuk memakai cat misi.</p>";
  else
    paints.forEach(([label, color, hint, earned], index) => {
      const btn = document.createElement("button");
      btn.innerHTML =
        '<span><i style="background:#' +
        color.toString(16) +
        '"></i>' +
        label +
        "</span><small></small>";
      btn.disabled = !earned();
      btn.querySelector("small").textContent = btn.disabled
        ? hint
        : !locker.gear.paint && (historyBike.paint || 0) === index
          ? "Dipakai"
          : "Pakai";
      btn.onclick = () => {
        historyBike.paint = index;
        delete locker.gear.paint;
        refresh();
      };
      section.append(btn);
    });
  const helmet = document.createElement("button");
  helmet.disabled = !historyBike.clean;
  helmet.innerHTML =
    "Helm retro <small>" +
    (helmet.disabled
      ? "Tanpa benturan"
      : historyBike.retro
        ? "Aktif"
        : "Nonaktif") +
    "</small>";
  helmet.onclick = () => {
    historyBike.retro = !historyBike.retro;
    refresh();
  };
  section.append(helmet);
  function refresh() {
    styleBike();
    saveBike();
    const scroll = panel.scrollTop;
    section.remove();
    garage();
    panel.scrollTop = scroll;
  }
  $("garageBox").append(section);
}
function restorePark() {
  const p = historyBike.park;
  if (!historyBike.map13 && historyBike.compactJakal && Array.isArray(p))
    relocateJakal(p);
  historyBike.map13 = true;
  if (!historyBike.compactJakal) {
    if (Array.isArray(p) && p[1] < -166) {
      const point = compactJakal(p[0], p[1]);
      if (free(...point)) [p[0], p[1]] = point;
    }
    historyBike.compactJakal = true;
  }
  if (Array.isArray(p) && p[1] > 178 && p[1] < 211 && !free(p[0], p[1])) {
    p[0] = 0;
    p[1] = 190;
  }
  if (Array.isArray(p) && p[1] < -166 && !free(p[0], p[1]))
    [p[0], p[1]] = projectOldStop(p[1]);
  if (
    (historyBike.wins || historyBike.medals?.parked) &&
    Array.isArray(p) &&
    p.length === 3 &&
    p.every(Number.isFinite) &&
    free(p[0], p[1])
  ) {
    [bikePin.x, bikePin.z, bikeYaw] = p;
  }
}
restorePark();
// A blue rider leads an optional detour down the western avenue.
const hiddenGates = [-14, -23, -34];
const lostRoad = new T.Group();
cityGroup.add(lostRoad);
for (const x of hiddenGates) {
  for (const side of [-1, 1]) {
    box(x, 0.01, side * 2.75, 0.12, 3.65, 0.12, 0x419bff);
    box(x, 0.03, side * 2.75, 0.56, 0.22, 0.56, 0x99ffff);
    box(x, 3.66, side * 2.48, 0.16, 0.24, 0.68, 0x6dbaff);
  }
  box(x, 3.87, 0, 0.12, 0.12, 4.6, 0x7effff);
  for (let i = 0; i < 10; i++)
    box(x + i * 0.62, 0.037, 0, 0.22, 0.027, 0.053, 0x5ebfff);
}
batch(lostRoad);
for (const end of [-1, 1]) {
  box(0.65 * end, 0.04, 0, 0.52, 0.52, 0.18, 0x3a54ab);
  box(0.65 * end, 0.16, 0, 0.28, 0.28, 0.2, 0x64edff);
}
box(0, 0.4, 0, 1.45, 0.35, 0.37, 0x408bec);
box(0.56, 0.67, 0, 0.38, 0.11, 0.41, 0x8dfbff);
box(0, 0.73, 0, 0.41, 0.57, 0.48, 0x224aa1);
box(-0.09, 1.29, 0, 0.46, 0.43, 0.5, 0x408bec);
box(-0.29, 1.44, 0, 0.09, 0.16, 0.52, 0xabffff);
const blueRider = batch(lostRoad);
lostRoad.visible = false;
let secret = null;
function startSecret() {
  secret = { index: 0, x: -8, nextNote: 0, beat: 0 };
  lostRoad.visible = true;
  view.animate?.(
    [
      { filter: "brightness(1)" },
      { filter: "brightness(.48)" },
      { filter: "brightness(1)" },
    ],
    { duration: 930 },
  );
  say(
    "00:00 · Belok ke barat mengikuti motor biru, atau langsung pulang.",
    3800,
  );
}
function hideSecret() {
  secret = null;
  lostRoad.visible = false;
}
function secretTick(dt) {
  if (!mounted) {
    if (secret) hideSecret();
    return;
  }
  if (
    !runBike &&
    !secret &&
    Math.floor((1350 + t / 60) % 1440) === 0 &&
    Math.hypot(player.x, player.y) < 9 &&
    !historyBike.secret
  )
    startSecret();
  if (!secret) return;
  const { index } = secret;
  const next = hiddenGates[index];
  if (Math.hypot(player.x, player.y) > 48 || player.y > 9 || player.x > 6) {
    hideSecret();
    return;
  }
  secret.x = Math.min(
    secret.x,
    Math.max(next - 0.9, player.x - 6, secret.x - 4.2 * dt),
  );
  blueRider.position.set(secret.x, 0.12 + Math.sin(t * 4) * 0.065, 0);
  if (t >= secret.nextNote && playing && ac && chimeBus) {
    const voice = ac.createOscillator(),
      gain = ac.createGain();
    voice.frequency.value = [329.63, 493.88, 659.25, 587.33, 493.88, 392][
      secret.beat++ % 6
    ];
    gain.gain.setValueAtTime(0.001, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.17, ac.currentTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 1.6);
    voice.connect(gain).connect(chimeBus);
    voice.start();
    voice.stop(ac.currentTime + 1.65);
    secret.nextNote = t + 0.58;
  }
  if (Math.hypot(player.x - next, player.y) < 2.75) {
    secret.index++;
    chime(true);
    if (secret.index === 3) {
      historyBike.secret = true;
      saveBike();
      if (runBike) runBike.points += 300;
      say(
        "Jalan yang Hilang · Midnight Purple terbuka" +
          (runBike ? " · +300" : ""),
        3000,
      );
      hideSecret();
    } else say("Jalan yang Hilang · " + secret.index + " / 3", 950);
  }
}
