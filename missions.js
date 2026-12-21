const taskChip = document.createElement("button");
taskChip.id = "taskChip";
taskChip.hidden = true;
taskChip.onclick = journal;
game.append(taskChip);
let taskPrompt = "",
  lastTaskTick = -1,
  catProgress = 1;
function objective() {
  return stories[activeQuest]?.steps[stages[activeQuest]];
}
function taskDistance() {
  const [x, z] = objective();
  return Math.hypot(player.x - x, player.y - z);
}
function journal() {
  if (eventMode !== 2 || rest) return;
  pauseWalk();
  titleText.textContent = "Jurnal misi";
  options.hidden = true;
  entries.hidden = false;
  const total = stories.reduce(
    (sum, q, i) => sum + (complete(i) ? q.drops : 0),
    0,
  );
  entries.innerHTML =
    '<div class="taleTotal"><span>' +
    stories.filter((q, i) => !q.hidden && complete(i)).length +
    " / " +
    stories.filter((q) => !q.hidden).length +
    " selesai</span><b>" +
    total +
    " Tetes Hujan</b></div>";
  stories.forEach((q, i) => {
    if (q.hidden) return;
    const done = complete(i),
      current = i === activeQuest,
      n = stages[i];
    const card = document.createElement("section");
    card.className = "taleCard" + (current ? " activeTale" : "");
    card.innerHTML =
      "<h3>" +
      q.title +
      "<small>" +
      (done ? "Selesai" : n + " / " + q.steps.length) +
      "</small></h3><p>" +
      (done ? q.ending : n || current ? q.steps[n][3] : q.intro) +
      '</p><div class="prize"><i style="background:#' +
      q.color.toString(16) +
      '"></i>Payung ' +
      q.prize +
      " · " +
      q.drops +
      " tetes</div>";
    const button = document.createElement("button");
    button.id = "track" + i;
    button.textContent = done
      ? "Pakai warna payung"
      : current
        ? "Ke tujuan"
        : n
          ? "Lanjutkan"
          : "Mulai misi";
    button.onclick = () => {
      panel.close();
      if (done) {
        savedLook = { ...savedLook, rain: 8 + i };
        let stored = true;
        try {
          localStorage.setItem(lookKey, JSON.stringify(savedLook));
        } catch {
          stored = false;
        }
        animateTraveler.dispose();
        animateTraveler = createTraveler(savedLook);
        updateGear();
        mirrorTick = -1;
        if (!umbrellaEnabled) umbrellaKey.click();
        say(
          stored
            ? "Payung " + q.prize + " dipakai"
            : "Warna berlaku selama sesi ini.",
        );
        return;
      }
      activeQuest = i;
      catProgress = 1;
      lastTaskTick = -1;
      const stored = saveJournal();
      guideTale();
      say(
        stored ? q.steps[n][3] : "Progres hanya berlaku selama sesi ini.",
        3000,
      );
    };
    const details = document.createElement("details");
    details.innerHTML = "<summary>Detail & hadiah</summary>";
    details.append(card.querySelector("p"), card.querySelector(".prize"));
    details.open = current;
    card.append(details, button);
    if (current) {
      const pause = document.createElement("button");
      pause.textContent = "Jeda misi";
      pause.onclick = () => {
        activeQuest = -1;
        saveJournal();
        journal();
      };
      card.append(pause);
    }
    entries.append(card);
  });
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
}
function guideTale() {
  const [x, z] = objective();
  if (activeQuest === 0 && stages[0] > 0 && !umbrellaEnabled) return;
  route(x, z);
  // Stop one walking tile short so the actor stays in front of the lens.
  if (
    (activeQuest === 1 || (activeQuest === 0 && stages[0] === 0)) &&
    path.length > 1 &&
    Math.hypot(path[1][0] - x, path[1][1] - z) < 1.6
  )
    path.shift();
  if (fps) {
    aim = Math.atan2(player.x - x, player.y - z);
    pitch = third ? -0.12 : activeQuest === 1 ? -0.24 : -0.04;
    path.arrive = () => {
      if (activeQuest === 1 || (activeQuest === 0 && stages[0] === 0)) {
        aim = Math.atan2(player.x - x, player.y - z) + (third ? -1.08 : 0);
        pitch =
          activeQuest === 1 ? (third ? -0.42 : -0.66) : third ? -0.23 : -0.32;
      }
      if (activeQuest === 2) {
        aim = 0;
        pitch = third ? -0.1 : 0.02;
      }
    };
  }
}
// Small actors share the existing instanced geometry and reflection pass.
const storyGroup = new T.Group();
cityGroup.add(storyGroup);
box(0, 0.54, 0, 0.44, 0.55, 0.29, 0x68bba9);
box(0, 1.09, 0, 0.4, 0.36, 0.38, 0xf3ae77);
box(0, 1.39, 0, 0.46, 0.14, 0.44, 0x36213b);
box(0, 1.01, -0.17, 0.46, 0.43, 0.14, 0x36213b);
for (const s of [-1, 1]) {
  box(0.11 * s, 1.23, 0.194, 0.046, 0.059, 0.02, ink);
  box(0.256 * s, 0.62, 0, 0.104, 0.424, 0.18, 0x68bba9);
  box(0.206 * s, 0.68, 0.17, 0.122, 0.108, 0.116, 0xffba92);
}
box(0, 0.688, 0.197, 0.358, 0.219, 0.047, white);
box(0, 0.77, 0.222, 0.068, 0.059, 0.02, 0xfa386b);
const nara = batch(storyGroup);
const naraFeet = [-1, 1].map((s) => {
  box(s * 0.11, -0.52, 0, 0.155, 0.54, 0.19, 0x403451);
  box(s * 0.11, -0.57, 0.04, 0.16, 0.082, 0.26, white);
  const foot = batch(nara);
  foot.position.y = 0.57;
  return foot;
});
box(0, 0.16, 0, 0.32, 0.24, 0.56, 0xffa84a);
box(0, 0.31, 0.25, 0.415, 0.306, 0.354, 0xffb451);
box(0, 0.16, 0.15, 0.22, 0.185, 0.24, white);
for (const s of [-1, 1]) {
  box(s * 0.148, 0.59, 0.25, 0.103, 0.136, 0.112, 0xf98b38);
  box(s * 0.109, 0.435, 0.435, 0.061, 0.064, 0.025, ink);
  for (const k of [-1, 1])
    box(s * 0.105, 0, k * 0.19, 0.083, 0.17, 0.11, white);
}
box(0, 0.384, 0.44, 0.065, 0.035, 0.02, 0xf25c74);
box(0, 0.27, -0.322, 0.085, 0.39, 0.08, 0xffaf46);
const starCat = batch(storyGroup);
for (const y of [-0.16, 0.16])
  box(0, y - 0.058, 0, 0.085, 0.115, 0.09, 0xffdf64);
box(0, -0.063, 0, 0.323, 0.126, 0.1, 0xffdb48);
box(0, -0.113, 0, 0.194, 0.226, 0.149, white);
const questStar = batch(storyGroup);
let lastSpecial = false;
function paintSpecialTrain() {
  const special = midnight();
  if (lastSpecial === special) return;
  lastSpecial = special;
  ledStatus = "";
  const palette = new Map([
    [0xf4ecde, 0x4656aa],
    [0xe44a23, 0x79ffff],
    [0xed6226, 0x5142c3],
    [0xffde83, 0x7ffaff],
    [0xffedbc, 0xbaf2ff],
    [0xd64720, 0xa88afa],
  ]);
  coachParts.forEach((part, i) =>
    express.setColorAt(
      i,
      new T.Color(special ? (palette.get(part[6]) ?? part[6]) : part[6]),
    ),
  );
  express.instanceColor.needsUpdate = true;
}
function doorReady() {
  return railTime >= 16.35 && railTime < 31 && railActive;
}
function taskFrame(dt, distance) {
  taskPrompt = "";
  const active = activeQuest >= 0 && eventMode === 2 && !stall.open && !rest;
  if (taskChip.hidden === active) taskChip.hidden = !active;
  storyGroup.visible = active;
  if (!active) return;
  const [x, z, label] = objective(),
    dist = taskDistance(),
    n = stages[activeQuest];
  const escort = activeQuest === 0 && n > 0;
  const blocked = escort && !umbrellaEnabled;
  if (t - lastTaskTick > 0.2 || lastTaskTick < 0) {
    lastTaskTick = t;
    const goal = blocked
      ? "Buka payung"
      : midnight() && !doorReady() && dist < 2
        ? railStatus()
        : label;
    const text = "✦ " + goal + " · " + Math.round(dist) + " m";
    if (taskChip.textContent !== text) taskChip.textContent = text;
  }
  nara.visible = activeQuest === 0 && (escort || dist < 30);
  if (nara.visible) {
    const dir = distance > 0.001 ? heading : angle + Math.PI;
    const xx = escort
      ? player.x + 0.48 * Math.cos(angle) - 0.19 * Math.sin(angle)
      : x;
    const zz = escort
      ? player.y - 0.48 * Math.sin(angle) - 0.19 * Math.cos(angle)
      : z;
    nara.position.set(xx, onPavement(xx, zz) ? 0.225 : 0.03, zz);
    nara.rotation.y = escort ? dir : Math.atan2(player.x - x, player.y - z);
    naraFeet[0].rotation.x =
      distance > 0.001 && escort ? 0.47 * Math.sin(player.phase) : 0;
    naraFeet[1].rotation.x = -naraFeet[0].rotation.x;
  }
  starCat.visible = activeQuest === 1 && dist < 36;
  if (starCat.visible) {
    const [a, b] = stories[1].steps[Math.max(0, n - 1)];
    if (
      !panel.open &&
      catProgress < 1 &&
      Math.hypot(player.x - starCat.position.x, player.y - starCat.position.z) <
        8
    )
      catProgress = Math.min(1, catProgress + dt * 0.54);
    const px = a + (x - a) * catProgress,
      pz = b + (z - b) * catProgress;
    starCat.position.set(
      px,
      (onPavement(px, pz) ? 0.23 : 0.04) +
        (catProgress < 1 ? 0.08 * Math.abs(Math.sin(t * 12)) : 0),
      pz,
    );
    starCat.rotation.y =
      catProgress < 1
        ? Math.atan2(x - a, z - b)
        : Math.atan2(player.x - x, player.y - z);
  }
  questStar.visible = dist < 42 && (dist > 1 || starCat.visible);
  questStar.position.set(x, 1.85 + 0.14 * Math.sin(t * 3), z);
  if (starCat.visible) {
    questStar.position.copy(starCat.position);
    questStar.position.y += 0.99 + 0.1 * Math.sin(4 * t);
  }
  questStar.rotation.y = t * 2;
  if (blocked) taskPrompt = "Buka payung";
  else if (dist < 1.65 && catProgress >= 1)
    taskPrompt = midnight() && !doorReady() ? "Cek kereta 00:00" : label;
}
function taskAction() {
  if (!taskPrompt || activeQuest < 0) return false;
  if (activeQuest === 0 && stages[0] > 0 && !umbrellaEnabled) {
    taskPrompt = "";
    umbrellaKey.click();
    guideTale();
    return true;
  }
  if (taskDistance() >= 1.65) return false;
  if (midnight() && !doorReady()) {
    say("Tunggu pintu terbuka. " + railStatus());
    return true;
  }
  const i = activeQuest,
    q = stories[i];
  pauseWalk();
  taskPrompt = "";
  lastTaskTick = -1;
  stages[i]++;
  chime(true);
  if (complete(i)) {
    payment(100000, q.title);
    activeQuest = -1;
    const saved = saveJournal();
    say(
      q.ending +
        "  +" +
        q.drops +
        " Tetes Hujan · Payung " +
        q.prize +
        (saved ? "" : " · Sesi ini saja"),
      5400,
    );
    return true;
  }
  if (i === 1) catProgress = 0;
  if (midnight()) {
    railTime = 0;
    railPhase = -1;
    paIndex = -1;
    silencePA();
  }
  const saved = saveJournal();
  const step = stages[i];
  const message = [
    [
      "",
      "Nara: Boleh ikut sampai stasiun? Surat ini tak boleh basah.",
      "Nara: Itu pintu stasiunnya!",
    ],
    [
      "",
      "Ikuti si kucing ke arah timur.",
      "Satu bintang lagi. Ikuti ekornya!",
      "Bintangnya siap pulang.",
    ],
    [
      "",
      "Di balik tiket tertera 00:00. Cari bangku peron.",
      "23:59 · Tunggu kereta biru di belakang garis kuning.",
    ],
  ][i][step];
  say(saved ? message : "Progres hanya berlaku selama sesi ini.", 2800);
  guideTale();
  return true;
}
