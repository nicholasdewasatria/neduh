function receipt() {
  const [meal, price] = quest.meal || ["Nasi ayam", 15000];
  return (
    '<div class="stub">AYAM REMPAH · JAKAL<strong>Antrean 21</strong>' +
    escapeCity(meal) +
    " · " +
    rupiah(price) +
    "</div>"
  );
}
const campusMap =
  '<div class="plan" role="img" aria-label="Denah kampus, utara di atas. Loket di sebelah kiri selasar"><b>↑ U</b><div><span>Loket KTM</span><i></i><strong>Selasar<br>● Kamu</strong><i></i><span>Gerbang</span></div></div>';
let framingPhoto = false;
const photoFrame = document.createElement("div");
photoFrame.id = "photoFrame";
photoFrame.hidden = true;
photoFrame.innerHTML =
  '<span></span><button id="alignShot">Bidik otomatis</button>';
game.append(photoFrame);
$("alignShot").onclick = () => {
  if (!stageIs("photo")) return;
  aim += Math.atan2(
    Math.sin(photoSpots[quest.step][3] - aim),
    Math.cos(photoSpots[quest.step][3] - aim),
  );
  pitch = [0.19, 0.22, 0.17, 0.1, 0.12][quest.step];
};
function photoGuide(active) {
  const enabled =
    active &&
    !mounted &&
    stageIs("photo") &&
    distanceTo(missionPin) <= 2.65 &&
    !path.length;
  if (enabled !== framingPhoto) {
    framingPhoto = enabled;
    photoFrame.hidden = !enabled;
    game.classList.toggle("takingPhoto", enabled);
    if (enabled) {
      if (!fps || third) perspective(true);
      pitch = 0.12;
      note.hidden = true;
    }
  }
  if (!enabled) return;
  const delta = photoSpots[quest.step][3] - angle;
  const match = Math.abs(pitch) <= 0.57 && Math.cos(delta) >= 0.85;
  const label = match
    ? "✓ Siap dipotret"
    : Math.abs(pitch) > 0.57
      ? "Sejajarkan kamera"
      : Math.sin(delta) > 0
        ? "← Lihat ke kiri"
        : "Lihat ke kanan →";
  if (photoFrame.firstChild.textContent !== label)
    photoFrame.firstChild.textContent = label;
  photoFrame.classList.toggle("aligned", match);
  $("alignShot").hidden = match;
}
// One shared set of instanced props for both seats. No extra camera or render pass.
const tableRoot = new T.Group();
cityGroup.add(tableRoot);
tableRoot.visible = false;
box(0, 0.65, -1, 2.5, 0.11, 1.22, 0x985738);
for (let i = -4; i <= 4; i++)
  box(i * 0.28, 0.76, -1, 0.27, 0.012, 1.2, i % 2 ? 0xb3784a : 0xae7047);
for (const s of [-1, 1]) {
  box(s * 1.34, 0, -0.07, 0.14, 2.85, 3, 0x5c3744);
  box(s * 1.16, 0, -1.45, 0.08, 2.8, 0.1, ink);
  box(s * 0.99, 0.775, -1.26, 0.17, 0.22, 0.18, 0x795035);
  for (let i = 0; i < 3; i++)
    box(
      s * (0.94 + i * 0.062),
      0.96,
      -1.26,
      0.08,
      0.16 + i * 0.08,
      0.14,
      0x477346,
    );
}
box(0, 2.6, -0.4, 3, 0.2, 3, 0x774934);
box(0, 2.5, -1.5, 2.5, 0.04, 0.08, lamp);
batch(tableRoot);
box(0.25, 0.78, -0.93, 0.79, 0.055, 0.55, cream);
for (let i = -2; i <= 2; i++)
  box(0.12, 0.83, -0.93 + i * 0.05, 0.26 - 0.017 * i * i, 0.09, 0.06, white);
box(0.47, 0.84, -0.89, 0.24, 0.12, 0.22, 0xce692a);
box(0.56, 0.86, -1.05, 0.18, 0.08, 0.11, 0x6d9b46);
const dish = batch(tableRoot);
dish.position.x = -0.25;
box(-0.12, 0.78, -1.01, 0.74, 0.03, 0.5, blue);
box(-0.12, 0.81, -1.24, 0.74, 0.45, 0.04, ink);
box(-0.12, 0.84, -1.21, 0.68, 0.38, 0.02, 0x447f9a);
for (let i = 0; i < 3; i++)
  box(-0.12, 1.09 - i * 0.066, -1.19, 0.36 - i * 0.09, 0.024, 0.02, white);
for (let i = 0; i < 4; i++)
  box(-0.12, 0.816, -1.1 + i * 0.065, 0.61, 0.008, 0.045, dark);
box(0.32, 0.79, -0.88, 0.31, 0.018, 0.22, cream);
box(0.32, 0.81, -0.88, 0.27, 0.01, 0.17, 0xd68556);
box(0.32, 0.82, -0.88, 0.027, 0.01, 0.13, white);
box(-0.48, 0.79, -0.88, 0.19, 0.19, 0.19, cream);
box(-0.48, 0.98, -0.88, 0.16, 0.01, 0.16, 0x523728);
const laptop = batch(tableRoot);
let tableMode = "",
  tableStart = 0;
const tableAction = document.createElement("button");
tableAction.id = "tableAction";
tableAction.hidden = true;
game.append(tableAction);
function chooseSeat() {
  cityPanel(
    "Pilih tempat duduk",
    "<p>Buka laptop untuk tersambung ke WiFi kedai.</p>",
  );
  cityChoice("Dekat jendela", () => startTable(true, 1), true);
  cityChoice("Sudut kedai", () => startTable(true, -1));
}
function startTable(coffee, side = 1) {
  panel.close();
  pauseWalk();
  perspective(true);
  if (!rest) relax();
  tableMode = coffee ? "coffee" : "meal";
  tableStart = t;
  const z = coffee ? -1548 : -1578;
  seatView = { x: ridge(z) + 7.49, z: z + side * 0.98 };
  aim = angle = Math.PI / 2 + side * 0.12;
  pitch = -0.42;
  tableRoot.position.set(seatView.x, 0, seatView.z);
  tableRoot.rotation.y = aim;
  tableRoot.visible = true;
  dish.visible = !coffee;
  laptop.visible = coffee;
  tableAction.hidden = false;
  note.hidden = true;
  brief.hidden = navHelp.hidden = true;
  tableAction.textContent = coffee
    ? "Buka laptop · WiFi"
    : "Selesai makan · Ke UII";
  tableAction.onclick = () => {
    if (stageIs("wifi")) performStep("wifi");
    else if (stageIs("postcard")) performStep("postcard");
    else {
      leaveTable();
      say("Ikuti arah menuju gerbang UII");
    }
  };
}
function tableFrame() {
  if (!tableMode) return;
  const f = clamp((t - tableStart) / 0.85, 0, 1);
  dish.position.z = -((1 - f) ** 2) * 0.65;
  laptop.position.y = -(1 - f) * 0.14;
  if (stageIs("postcard") && tableAction.textContent !== "Ambil kartu pos")
    tableAction.textContent = "Ambil kartu pos";
}
function leaveTable() {
  if (!tableMode) return;
  tableMode = "";
  tableAction.hidden = true;
  tableRoot.visible = false;
  if (rest) relax();
  seatView = null;
  pitch = 0;
}

let finaleAt = null,
  finaleHeight = 1.4,
  finaleNote = 0;
const finaleOverlay = document.createElement("div");
finaleOverlay.id = "finaleOverlay";
finaleOverlay.innerHTML =
  "<strong>NEDUH</strong><span>Gardu Pandang · Kaliurang</span>";
game.append(finaleOverlay);
const finaleMelody = [
  220, 330, 440, 494, 370, 330, 294, 247, 330, 440, 659, 494, 440,
];
function beginFinale() {
  pauseWalk();
  finaleAt = t;
  finaleNote = 0;
  game.classList.add("finale");
}
function finaleFrame() {
  if (finaleAt === null) return;
  const elapsed = t - finaleAt;
  if (finaleNote < finaleMelody.length && elapsed >= finaleNote * 0.68)
    bikeTone(finaleMelody[finaleNote++], 2.2, 0.035);
  const sweep = matchMedia("(prefers-reduced-motion: reduce)").matches
    ? 0.5
    : 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, elapsed / 10));
  angle = aim = Math.PI / 2 - 0.28 + sweep * 0.56;
  pitch = -0.13 - 0.06 * sweep;
  finaleHeight = 1.39 + 2.7 * sweep;
  if (elapsed >= 6) finaleOverlay.classList.add("title");
  if (elapsed >= 10) {
    finaleAt = null;
    game.classList.remove("finale");
    finaleOverlay.classList.remove("title");
    showFreeRoam();
    angle = aim;
    checkpoint();
  }
}
