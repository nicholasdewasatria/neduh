// A match borrows the existing renderer. The city, quest state and parked bike stay put.
const sportsSave = (historyBike.sports ??= {
  best: {},
  owned: [],
  kit: {},
  wins: 0,
  perfect: 0,
  played: 0,
});
const gyms = [
  {
    name: "GOR Jakal",
    area: "Kostan Ungu",
    pin: [ridge(-630) - 4, -630],
    yaw: Math.PI / 2,
  },
  {
    name: "Lapangan UII",
    area: "Kampus UII",
    pin: [campusX - 14, campusZ + 4],
    yaw: Math.PI,
    hoop: true,
  },
  {
    name: "Street Basket",
    area: "Jakal",
    pin: [ridge(-612) + 4, -612],
    yaw: -Math.PI / 2,
    hoop: true,
  },
  {
    name: "Badminton Tugu",
    area: "AM Sangaji",
    pin: [-5, -31],
    yaw: Math.PI / 2,
  },
];
for (const g of gyms) gps_points.push([...g.pin, g.name, g.hoop ? "◎" : "◇"]);
const sportDialog = document.createElement("dialog");
sportDialog.id = "sportsPanel";
const sportUI = document.createElement("section");
sportUI.id = "sportsUI";
sportUI.innerHTML =
  '<button id="sportPause" aria-label="Jeda">Ⅱ</button><div id="sportBar"></div><div id="sportHint"></div><div id="sportFlash"></div><div id="sportMeter"><i></i><b></b></div><div id="sportPad"></div>';
const sportPrompt = document.createElement("button");
sportPrompt.id = "sportPrompt";
sportPrompt.hidden = true;
game.append(sportDialog, sportUI, sportPrompt);
let sportFromWorld = false,
  gymSelected = gyms[0],
  sportGame = null,
  clubNear = null,
  clubSound = 0;
const clubPlays = [[], []];
function clubTitle(g) {
  return g.hoop ? "Basket" : "Badminton";
}
function clubMenu(title, sub, actions, back, detail = "") {
  pauseWalk();
  sportDialog.innerHTML =
    '<div class="clubHead"><span>NEDUH &nbsp; / &nbsp; AFTER CLASS</span><button id="clubBack" aria-label="Kembali">×</button></div><h2>' +
    title +
    "</h2><p>" +
    sub +
    "</p>" +
    detail +
    '<section class="clubGrid"></section>';
  for (const [id, text, desc, act] of actions) {
    const el = document.createElement("button");
    el.id = id;
    el.innerHTML =
      "<span>" + text + "</span>" + (desc ? "<small>" + desc + "</small>" : "");
    el.onclick = act;
    sportDialog.querySelector("section").append(el);
  }
  $("clubBack").onclick = back;
  sportDialog.oncancel = (e) => {
    e.preventDefault();
    back();
  };
  if (!sportDialog.open) sportDialog.showModal();
  sportDialog.scrollTop = 0;
}
function closeClub() {
  sportDialog.close();
  pauseWalk();
  if (!sportFromWorld && !startMenu.open) startMenu.showModal();
  wakeHUD();
}
function clubHome() {
  sportFromWorld = false;
  startMenu.close();
  clubMenu(
    "Mini Game",
    "Saldo " + pointsText(balancePts()) + " poin",
    [
      ["onlineHub", "Mabar online", "Buat / gabung room", () => roomMenu()],
      [
        "playRace",
        "Midnight Racing",
        "7 mode · Motor",
        () => {
          sportDialog.close();
          raceLobby();
        },
      ],
      [
        "playBadminton",
        "Badminton",
        "GOR Jakal · Tugu",
        () => clubPick(gyms[0]),
      ],
      ["playBasket", "Basket", "Kampus UII · Jakal", () => clubPick(gyms[1])],
      [
        "clubDaily",
        "Tantangan harian",
        "Midnight Racing · " + dailyCount() + "/3",
        () => {
          sportDialog.close();
          careerPage();
        },
      ],
      ...clubExtras(),
    ],
    closeClub,
  );
}
startMini.onclick = clubHome;
function clubExtras() {
  const day = sportsDay();
  return [
    [
      "clubStore",
      "Sports Shop",
      "Jersey · Raket · Bola",
      () => sportsShop(clubHome),
    ],
    [
      "clubAwards",
      "Prestasi olahraga",
      "Harian · " + (+day.bird + +day.hoop) + "/2",
      () => clubAwards(clubHome),
    ],
  ];
}
function clubPick(g) {
  gymSelected = g;
  const actions = clubPlays[g.hoop ? 1 : 0].map((m) => [
    "sport-" + m.id,
    m.name,
    m.info + (sportsSave.best[m.id] ? " · Rekor " + sportsSave.best[m.id] : ""),
    () => enterCourt(g, m),
  ]);
  if (!sportFromWorld)
    actions.splice(g.hoop ? 1 : 0, 0, [
      "sport-online",
      "Mabar online",
      g.hoop ? "5v5 · Versus / satu tim" : "Duel 1v1",
      () => roomMenu(),
    ]);
  actions.push([
    "watchCourt",
    "Duduk di bangku",
    "Tonton latihan · Nikmati hujan",
    () => enterCourt(g, null),
  ]);
  if (sportFromWorld)
    actions.push([
      "clubStore",
      "Sports Shop",
      "Saldo " + pointsText(balancePts()),
      () => sportsShop(() => clubPick(g)),
    ]);
  if (!sportFromWorld) {
    const other = gyms.find((o) => !!o.hoop === !!g.hoop && o !== g);
    actions.push([
      "switchGym",
      "Ganti lapangan",
      other.name,
      () => clubPick(other),
    ]);
  }
  clubMenu(
    clubTitle(g),
    g.name +
      " · " +
      g.area +
      "<br><small>" +
      (g.hoop
        ? touch
          ? "Tahan, geser untuk membidik, lalu lepas saat hijau."
          : "Tahan Spasi, bidik dengan ← → dan lepas saat hijau."
        : touch
          ? "Ketuk saat hijau. Tahan untuk smash. Geser ↑ lob, ↓ drop, ← → arah."
          : "Spasi pukul · S smash · ← → smash terarah · ↑ lob · ↓ drop.") +
      "</small>",
    actions,
    sportFromWorld ? closeClub : clubHome,
  );
}
function clubApproach() {
  clubNear = null;
  const town =
    eventMode === 2 &&
    !runBike &&
    !cruise &&
    !rest &&
    !startMenu.open &&
    !sportDialog.open &&
    !drawer.open &&
    !panel.open &&
    !wardrobe.open &&
    !stall.open &&
    !venues.open &&
    !queue.open &&
    !tableMode &&
    !introActive();
  for (const g of gyms) {
    const d = town ? distanceTo(g.pin) : 999;
    if (d < 55 && !g.arch) buildArch(g);
    if (g.arch) {
      g.arch.visible = d < 55;
      if (d < 24) g.ball.position.y = 1 + 0.86 * Math.abs(Math.sin(t * 2.6));
    }
    if (d < 12 && !mounted && t > clubSound) {
      bikeTone(g.hoop ? 114 : 630, 0.085, 0.032);
      clubSound = t + (g.hoop ? 0.66 : 1.16);
    }
    if (d < 4.4 && !mounted) clubNear = g;
  }
  sportPrompt.hidden = !clubNear;
  if (clubNear && sportPrompt.textContent !== "Main · " + clubNear.name)
    sportPrompt.textContent = "Main · " + clubNear.name;
}
sportPrompt.onclick = () => {
  if (!clubNear) return;
  sportFromWorld = true;
  clubPick(clubNear);
};
function buildArch(g) {
  const arch = (g.arch = new T.Group());
  cityGroup.add(arch);
  const [x, z] = g.pin;
  arch.position.set(
    x - 2.45 * Math.sin(g.yaw),
    elevation(z) + 0.12,
    z - 2.45 * Math.cos(g.yaw),
  );
  arch.rotation.y = g.yaw;
  const c = g.hoop ? 0xec7345 : 0x29baac;
  for (const side of [-1, 1]) {
    box(side * 1.85, 0, 0, 0.18, 3.56, 0.25, ink);
    box(side * 1.85, 0.12, 0.16, 0.09, 2.66, 0.065, c);
  }
  box(0, 3.43, 0, 4.25, 0.14, 1.15, c);
  box(0, 3.32, 0.43, 3.8, 0.08, 0.13, lamp);
  box(0, 0, -0.7, 3.8, 0.12, 2.65, 0x283956);
  box(0, 0.12, 0.54, 2.55, 0.04, 0.1, c);
  box(0, 0.1, -1.12, 3.72, 3.24, 0.15, 0x162440);
  for (let j = 0; j < 7; j++)
    box(-1.54 + j * 0.51, 0.19, -1, 0.05, 2.62, 0.06, 0x34647a);
  box(-0.96, 0.42, -0.36, 1.62, 0.13, 0.44, 0xc07642);
  for (const a of [-1.44, -0.48]) box(a, 0.07, -0.36, 0.12, 0.36, 0.3, slate);
  clubFan(1.26, 0.13, -0.5, c);
  for (const s of [-1, 1]) {
    box(-2.69 + s * 0.54, 0.07, 0.04, 0.44, 0.55, 0.22, ink);
    box(-2.69 + s * 0.54, 0.18, 0.09, 0.22, 0.24, 0.16, slate);
  }
  box(-2.69, 0.49, 0, 1.14, 0.37, 0.39, c);
  box(-2.84, 0.84, 0, 0.76, 0.15, 0.39, ink);
  box(-1.99, 0.67, 0, 0.13, 0.53, 0.21, ink);
  box(-1.96, 0.87, 0.07, 0.28, 0.19, 0.2, lamp);
  if (g.hoop) {
    box(0, 1.98, -0.9, 1.36, 0.8, 0.1, cream);
    box(0, 2.1, -0.65, 0.62, 0.06, 0.48, 0xff6928);
  } else {
    for (let j = 0; j < 6; j++)
      box(-0.42, 1.2 + j * 0.07, -0.58, 1.92, 0.02, 0.04, 0x7cbdca);
    box(-0.42, 1.68, -0.58, 2, 0.04, 0.04, cream);
  }
  batch(arch);
  const label = clubLabel(arch, g.name.toUpperCase(), 3.62, 0.53);
  label.position.set(0, 2.97, 0.28);
  box(0, 0, 0, 0.17, 0.17, 0.17, g.hoop ? 0xff8034 : white);
  g.ball = batch(arch);
  g.ball.position.x = 0.69;
}
function clubFan(x, y, z, shirt) {
  box(x, y, z, 0.43, 0.68, 0.28, ink);
  box(x, y + 0.68, z, 0.57, 0.56, 0.34, shirt);
  box(x, y + 1.24, z, 0.43, 0.43, 0.42, 0xd1946c);
  box(x, y + 1.6, z, 0.48, 0.17, 0.44, 0x232039);
  for (const s of [-1, 1])
    box(x + s * 0.13, y + 1.41, z + 0.22, 0.056, 0.06, 0.04, ink);
}
function clubLabel(parent, text, w, h) {
  const sheet = document.createElement("canvas");
  sheet.width = 512;
  sheet.height = 96;
  const ctx = sheet.getContext("2d");
  ctx.fillStyle = "#0f1d37";
  ctx.fillRect(0, 0, 512, 96);
  ctx.fillStyle = "#fff3b5";
  ctx.textAlign = "center";
  ctx.font = "900 53px system-ui";
  ctx.fillText(text, 256, 68, 476);
  const map = new T.CanvasTexture(sheet);
  map.colorSpace = T.SRGBColorSpace;
  const board = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map }),
  );
  parent.add(board);
  return board;
}
function enterCourt(g, mode) {
  pauseWalk();
  sportDialog.close();
  if (!playing && !sportFromWorld) toggleAudio();
  game.classList.add("onCourt");
  sportPrompt.hidden = true;
  const a = (sportGame = {
    g,
    mode,
    clock: 0,
    paused: false,
    hold: null,
    scene: new T.Scene(),
    camera: new T.PerspectiveCamera(46, 1, 0.1, 95),
  });
  a.scene.background = new T.Color(g.hoop ? 0x101b39 : 0x172340);
  a.scene.fog = new T.Fog(0x15254b, 17, 49);
  sportUI.className = mode ? "playing" : "watching";
  $("sportMeter").hidden = false;
  $("sportPause").textContent = mode ? "Ⅱ" : "‹";
  for (const id of ["sportFlash", "sportHint", "sportPad", "sportBar"])
    $(id).textContent = "";
  if (mode?.id === "five") buildFive(a);
  else buildCourt(a);
  if (mode) mode.start(a);
  else {
    $("sportBar").textContent = g.name;
    $("sportHint").textContent = "Ketuk untuk kembali";
  }
}
function leaveCourt() {
  const a = sportGame;
  if (!a) return;
  a.dispose?.();
  a.scene.traverse((p) => {
    if (p.isInstancedMesh) p.dispose();
    if (p.geometry && p.geometry !== cube) p.geometry.dispose();
    if (p.material && p.material !== material) {
      p.material.map?.dispose();
      p.material.dispose();
    }
  });
  sportGame = null;
  game.classList.remove("onCourt");
  mirrorTick = -1;
  pauseWalk();
  sportDialog.close();
}
function quitCourt() {
  leaveCourt();
  clubPick(gymSelected);
}
function pauseSport() {
  const a = sportGame;
  if (!a || a.paused || a.done) return;
  if (a.online) return leaveMatch();
  if (!a.mode) return quitCourt();
  a.cancel?.();
  a.paused = true;
  a.hold = null;
  clubMenu(
    "Jeda",
    a.mode.name,
    [
      [
        "sportResume",
        "Lanjut",
        "",
        () => {
          a.paused = false;
          sportDialog.close();
        },
      ],
      [
        "sportRetry",
        "Ulangi",
        "",
        () => {
          leaveCourt();
          enterCourt(a.g, a.mode);
        },
      ],
      ["sportExit", "Keluar", "", quitCourt],
    ],
    () => {
      a.paused = false;
      sportDialog.close();
    },
  );
}
$("sportPause").onclick = pauseSport;
document.addEventListener("visibilitychange", () => {
  if (document.hidden && sportGame?.mode && !sportGame.online) pauseSport();
});
window.addEventListener(
  "keydown",
  (e) => {
    if (sportDialog.open) {
      e.stopImmediatePropagation();
      return;
    }
    if (!sportGame) {
      if (
        clubNear &&
        !e.repeat &&
        e.key.toLowerCase() === "e" &&
        !document.querySelector("dialog[open]")
      ) {
        e.stopImmediatePropagation();
        sportPrompt.click();
      }
      return;
    }
    e.stopImmediatePropagation();
    if (e.repeat) return;
    if (e.key === "Escape") e.preventDefault();
    if (e.key === "Escape" || e.key.toLowerCase() === "p") pauseSport();
    else if (!sportGame.mode) quitCourt();
    else sportGame.key?.(e.key.toLowerCase());
  },
  true,
);
sportUI.onpointerdown = (e) => {
  if (
    e.target.closest("button") ||
    !sportGame ||
    sportGame.paused ||
    sportGame.done
  )
    return;
  if (!sportGame.mode) return quitCourt();
  if (sportGame.hold) return;
  sportUI.setPointerCapture(e.pointerId);
  sportGame.hold = {
    x: e.clientX,
    y: e.clientY,
    t: sportGame.clock,
    id: e.pointerId,
  };
  sportGame.down?.();
};
sportUI.onpointermove = (e) => {
  if (sportGame?.hold?.id === e.pointerId)
    sportGame.drag?.(
      e.clientX - sportGame.hold.x,
      e.clientY - sportGame.hold.y,
    );
};
sportUI.onpointerup = (e) => {
  const a = sportGame,
    h = a?.hold;
  if (!h || h.id !== e.pointerId) return;
  a.hold = null;
  a.release?.(e.clientX - h.x, e.clientY - h.y, a.clock - h.t);
};
sportUI.onpointercancel = () => {
  if (sportGame) {
    sportGame.hold = null;
    sportGame.cancel?.();
  }
};
function sportFrame(dt) {
  const a = sportGame;
  if (a.paused || a.done) return;
  a.clock += dt;
  if (a.camera.aspect !== W / H || !a.cameraReady) {
    a.cameraReady = true;
    a.camera.aspect = W / H;
    a.camera.fov = clamp(45 / (W / H), 42, 75);
    a.camera.updateProjectionMatrix();
  }
  if (a.mode) sportTick(a, dt);
  else trainCourt(a, dt);
  if (!a.g.hoop && a.clock > (a.roofAt ?? 0)) {
    a.roofAt = a.clock + 0.21 + Math.random() * 0.56;
    sportNoise("roof");
  }
  if (a.fans) for (const fan of a.fans) fan.rotation.z = a.clock * 3.6;
  if (a.rain) a.rain.position.y = -((a.clock * 6) % 4);
  cutaway.value.z = 0;
  renderer.render(a.scene, a.camera);
}
