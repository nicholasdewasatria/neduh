// A closed sprint along the same street centreline as free roam.
const raceBook = (historyBike.jakalRace ??= {
  total: 0,
  high: 0,
  fast: 0,
  wins: 0,
});
historyBike.midnight ??= { xp: migrateXP(raceBook.total) };
const startMini = document.createElement("button");
startMini.id = "miniGames";
startMini.innerHTML =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 2h2v20H3zm4 1h14v13H7zm0 0v4h5V3zm9 0v4h5V3zm-4 4v5h4V7zm-5 5v4h5v-4zm9 0v4h5v-4z" fill-rule="evenodd"/></svg>Mini Game';
$("startFPS").after(startMini);
const racePanel = document.createElement("section");
racePanel.id = "racePanel";
startMenu.append(racePanel);
const raceHUD = document.createElement("div");
raceHUD.id = "raceHUD";
raceHUD.innerHTML =
  '<div class="raceLine"><button id="racePause" aria-label="Jeda balapan">Ⅱ</button><strong id="racePlace"></strong><span id="raceTime"></span><b id="raceScore"></b></div><div id="raceTrack"><i></i></div><div id="raceCall"></div><div id="laneGuide" aria-hidden="true"><i></i><i></i><i></i></div><div id="raceAlert"></div><div id="raceFeedback"></div><button id="boostRace" aria-label="Nitro" disabled><b>⚡</b><span>0%</span><i></i></button><div id="raceCount"></div><div id="raceLane"><button aria-label="Pindah kiri" id="laneLeft">◀</button><button aria-label="Pindah kanan" id="laneRight">▶</button></div>';
game.append(raceHUD);
const raceClock = (seconds) =>
  displayTime(seconds) + "." + String(Math.floor(seconds * 10) % 10);
function raceScreen(title, body, actions) {
  startMenu.classList.add("raceOpen");
  racePanel.innerHTML =
    '<div class="raceKicker">MIDNIGHT RACING &nbsp; / &nbsp; ' +
    activeMotor.name +
    "</div><h2>" +
    title +
    "</h2>" +
    body;
  for (const [id, label, click] of actions) {
    const b = document.createElement("button");
    b.id = id;
    b.textContent = label;
    b.onclick = click;
    racePanel.append(b);
  }
  if (!startMenu.open) startMenu.showModal();
  racePanel.scrollTop = 0;
  racePanel.querySelector("button").focus({ preventScroll: true });
}
const miniModes = [
  {
    id: "sprint",
    title: "Sprint Jakal",
    path: "Kentungan → UII",
    from: -171,
    to: campusZ,
    limit: 75,
    lanes: [-1, 1, 0, -1, 0, 1, -1, 1],
    record: raceBook,
  },
  {
    id: "downhill",
    title: "Downhill Kaliurang",
    path: "Kaliurang → Pos Pinus",
    from: -2590,
    to: -1586,
    limit: 95,
    lanes: [1, 0, -1, 1, 0, -1, 0, 1, -1, 1, 0, -1],
    record: (historyBike.downhillRace ??= { high: 0, fast: 0, wins: 0 }),
  },
  {
    id: "time",
    title: "Time Attack",
    path: "UII → Kentungan",
    from: campusZ,
    to: -171,
    limit: 45,
    lanes: [0, 1, -1, 0, -1, 1, 0, 1, -1, 0],
    record: (historyBike.timeRace ??= { high: 0, fast: 0, wins: 0 }),
  },
  ...raceOptions(),
];
function hasRivals() {
  return ["sprint", "downhill", "elim"].includes(miniMode.id);
}
let miniMode = miniModes[0];
function raceStats() {
  const record = miniMode.record;
  return (
    '<div class="raceStats"><span>Saldo poin<b>' +
    pointsText(balancePts()) +
    "</b></span><span>Rekor<b>" +
    pointsText(record.high) +
    "</b></span><span>" +
    (miniMode.id === "endless"
      ? "Terjauh"
      : miniMode.id === "rush"
        ? "Salipan"
        : miniMode.id === "elim"
          ? "Menang"
          : "Tercepat") +
    "<b>" +
    (miniMode.id === "endless"
      ? (record.distance || 0) + " m"
      : miniMode.id === "rush"
        ? record.passes || 0
        : miniMode.id === "elim"
          ? record.wins
          : record.fast
            ? raceClock(record.fast)
            : "—") +
    "</b></span></div>"
  );
}
function raceLobby() {
  const solo = miniMode.id === "time";
  raceScreen(
    miniMode.title,
    '<p class="racePath">' +
      miniMode.path +
      " &nbsp; · &nbsp; " +
      (hasRivals() ? "2 lawan" : "Solo") +
      (miniMode.record.medal
        ? " · ◆ " + medalNames[miniMode.record.medal]
        : "") +
      "</p>" +
      raceStats() +
      "<p>Tahan Gas dan ketuk ◀ ▶ untuk pindah jalur. " +
      (miniMode.help ||
        "Lewati " +
          miniMode.lanes.length +
          " gerbang emas (+250). Beruntun dapat bonus hingga +100 per gerbang. " +
          (solo ? "Pecahkan rekor dalam " : "Finis pertama dalam ") +
          miniMode.limit +
          " detik.") +
      "</p><small>Hindari jalur merah. Ketuk ⚡ saat penuh untuk nitro 3 detik. Keyboard · W/S, A/D, Spasi.</small>",
    [
      ["raceStart", "Mulai balapan", startRace],
      [
        "raceBack",
        "Mini Game",
        () => {
          raceHome();
          clubHome();
        },
      ],
    ],
  );
  const pick = document.createElement("nav");
  pick.id = "chooseMode";
  pick.setAttribute("aria-label", "Pilih mini game");
  for (const [index, mode] of miniModes.entries()) {
    const tab = document.createElement("button");
    tab.id = "mode-" + mode.id;
    tab.textContent = [
      "Sprint",
      "Downhill",
      "Time Attack",
      "Traffic Rush",
      "Elimination",
      "Delivery",
      "Endless",
    ][index];
    tab.setAttribute("aria-pressed", mode === miniMode);
    tab.onclick = () => {
      miniMode = mode;
      raceLobby();
    };
    pick.append(tab);
  }
  const daily = document.createElement("button");
  daily.id = "raceDaily";
  daily.textContent = "★ Harian " + dailyCount() + "/3";
  daily.onclick = careerPage;
  pick.append(daily);
  racePanel.querySelector("h2").before(pick);
  if (solo) {
    const ghost = document.createElement("button");
    ghost.id = "ghostSwitch";
    ghost.disabled = !miniMode.record.trace;
    ghost.textContent = ghost.disabled
      ? "Ghost · Catat waktu finis dulu"
      : "Ghost Rider · " +
        (ghostEnabled
          ? raceClock(miniMode.record.ghostTime ?? miniMode.record.fast)
          : "Nonaktif");
    ghost.onclick = () => {
      ghostEnabled = !ghostEnabled;
      raceLobby();
    };
    $("raceStart").before(ghost);
  } else {
    const levels = document.createElement("div");
    levels.id = "raceLevels";
    raceLevels.forEach((level, index) => {
      const b = document.createElement("button");
      b.textContent = level.label + " ×" + level.mult;
      b.setAttribute("aria-pressed", raceLevel === index);
      b.onclick = () => {
        raceLevel = index;
        raceLobby();
      };
      levels.append(b);
    });
    $("raceStart").before(levels);
  }
}
function raceHome() {
  startMenu.classList.remove("raceOpen");
  racePanel.replaceChildren();
  if (!startMenu.open) home();
  startMini.focus({ preventScroll: true });
}
startMini.onclick = raceLobby;
let raceCourse;
function raceRoute() {
  if (raceCourse?.mode === miniMode) return raceCourse;
  const { from, to, lanes } = miniMode;
  const points = spine.filter(
    ([, z]) => z >= Math.min(from, to) - 72 && z <= Math.max(from, to) + 72,
  );
  if (from < to) points.reverse();
  const line = roadProfile(points);
  const start = nearestDistance(line, ridge(from), from).d;
  const finish = nearestDistance(line, ridge(to), to).d;
  // Pick the straightest nearby approach once, outside the render loop.
  // Fixed splits in the solo mode must stay comparable across runs.
  const gates = lanes.map((lane, i) => {
    const center =
      start +
      ((finish - start) * (i + 1)) / (lanes.length + 1) -
      (miniMode.id === "downhill" && i === 0 ? 30 : 0);
    let d = center,
      best = Infinity;
    if (miniMode.id !== "time") {
      for (let shift = -14; shift <= 14; shift += 2) {
        const at = center + shift;
        const yaw = racePose(at, line).yaw;
        let score = Math.abs(shift) * 0.004;
        for (const back of [4, 9, 14, 19])
          score += Math.abs(yawDelta(racePose(at - back, line).yaw - yaw));
        if (score < best) {
          d = at;
          best = score;
        }
      }
    }
    return { lane, d };
  });
  // Precompute downhill braking distances for the whole field, including rivals.
  const limits = new Float32Array(Math.ceil(finish) + 2).fill(edanMaxSpeed);
  if (miniMode.id === "downhill") {
    for (let d = Math.floor(finish); d >= Math.floor(start); d--) {
      const bend =
        Math.abs(
          yawDelta(racePose(d + 3, line).yaw - racePose(d - 3, line).yaw),
        ) / 6;
      limits[d] = Math.min(
        edanMaxSpeed,
        Math.max(7.3, Math.sqrt(7.5 / Math.max(0.01, bend))),
        Math.sqrt(limits[d + 1] ** 2 + 11),
      );
    }
  }
  raceCourse = { mode: miniMode, line, start, finish, gates, limits };
  return raceCourse;
}
// Local +Z points along the road. Side offsets are perpendicular to it.
function racePose(d, line = raceCourse.line) {
  const [x, z] = sampleRoad(line, d),
    [a, b] = sampleRoad(line, d - 5),
    [u, v] = sampleRoad(line, d + 5);
  return { x, z, yaw: Math.atan2(u - a, v - b) };
}
function raceXY(p, offset) {
  return [p.x - Math.cos(p.yaw) * offset, p.z + Math.sin(p.yaw) * offset];
}
const raceScene = new T.Group();
raceScene.visible = false;
cityGroup.add(raceScene);
let raceProps;
function raceAssets() {
  if (raceProps) return raceProps;
  const riders = fleet.slice(4, 6).map((car) => {
    const mesh = car.mesh.clone();
    mesh.visible = true;
    raceScene.add(mesh);
    return mesh;
  });
  for (const side of [-1, 1]) {
    const x = side * 1.63;
    box(x, 0, 0, 0.17, 3.24, 0.22, 0xffb426);
    box(x, 0, 0, 0.26, 0.55, 0.36, 0xff861d);
    box(x, 2.85, 0, 0.31, 0.33, 0.34, lamp);
    for (let j = 0; j < 4; j++)
      box(x, 0.57 + j * 0.55, -0.125, 0.19, 0.23, 0.06, j % 2 ? cream : ink);
    // Local +Z is the direction of travel. Start the tails before the gate.
    // Both arms meet on the centreline at the forward (+Z) endpoint.
    for (let i = 0; i < 3; i++) {
      box(
        side * 0.54,
        0.05,
        -1.35 - i * 1.62,
        0.235,
        0.035,
        1.52,
        i === 0 ? 0xffef94 : gold,
      );
      data.at(-1)[7] = (-side * Math.PI) / 4;
    }
    box(side * 1.42, 0.04, -2.6, 0.072, 0.02, 5.2, 0xffbd44);
  }
  box(0, 3, 0, 3.54, 0.23, 0.21, gold);
  box(0, 3.19, 0, 1.36, 0.8, 0.2, 0x332951);
  // Upright pixel chevron above the opening, readable through mountain mist.
  for (let j = -3; j <= 3; j++)
    box(
      j * 0.16,
      3.76 - Math.abs(j) * 0.135,
      -0.12,
      0.17,
      0.18,
      0.07,
      0xffdf62,
    );
  const bonus = batch(raceScene);
  for (const side of [-1, 1]) {
    box(side * 5.25, 0.01, 0, 0.32, 5.6, 0.36, 0x234759);
    box(side * 5.25, 0.01, 0, 0.33, 1, 0.37, gold);
  }
  for (let i = 0; i < 20; i++)
    for (let j = 0; j < 2; j++) {
      box(
        (i - 9.5) * 0.55,
        4.65 + j * 0.55,
        0,
        0.55,
        0.55,
        0.24,
        (i + j) % 2 ? cream : ink,
      );
      box(
        (i - 9.5) * 0.55,
        0.045,
        j * 0.55,
        0.55,
        0.06,
        0.55,
        (i + j) % 2 ? white : ink,
      );
    }
  const end = batch(raceScene);

  // Twin emissive strips share the bike transform and one draw call.
  for (const side of [-1, 1]) {
    box(0.087 * side, 0.64, -1.44, 0.048, 0.04, 1.14, 0xff395e);
    box(0.087 * side, 0.63, -2.31, 0.029, 0.026, 0.6, 0xb81c5a);
  }
  const tail = batch(bike);
  tail.visible = false;
  raceProps = {
    riders,
    bonus,
    end,
    tail,
    slots: racePool(),
    ghost: ghostMesh(),
  };
  return raceProps;
}
function clearRaceInput() {
  pauseWalk();
  gas = brake = false;
  $("gas").classList.remove("pressed");
  $("brake").classList.remove("pressed");
}
function leaveRace() {
  clearRaceInput();
  raceScene.visible = raceProps.tail.visible = false;
  raceHUD.classList.remove("boosting");
  for (const p of hazardSectors) p.sprintHidden = false;
  mounted = false;
  runBike = null;
  speedBike = leanBike = 0;
  game.classList.remove("riding", "racing");
  [bikePin.x, bikePin.z, bikeYaw, activeQuest, followDistance] = parkBeforeRace;
  casualRideMode = false;
  updateEngine();
  startMenu.close();
  home();
}
let parkBeforeRace;
function startRace() {
  startMenu.classList.remove("raceOpen");
  $("startTown").click();
  exitCruise();
  dropLiving();
  clearEncounter();
  setGPS(null);
  casualRideMode = true;
  campaign = false;
  const { start, finish, gates } = raceRoute();
  const { end } = raceAssets(),
    goal = racePose(finish);
  end.position.set(goal.x, elevation(goal.z) + 0.012, goal.z);
  end.rotation.set(grade(goal.z), goal.yaw, 0);
  if (!runBike?.race)
    parkBeforeRace = [
      bikePin.x,
      bikePin.z,
      bikeYaw,
      activeQuest,
      followDistance,
    ];
  activeQuest = -1;
  const r = (runBike = {
    race: true,
    d: start,
    start,
    finish,
    gates,
    index: 0,
    points: 0,
    streak: 0,
    charge: 0,
    boost: 0,
    near: 0,
    passes: 0,
    top: 0,
    combo: 0,
    bestStreak: 0,
    splits: [],
    startRank: rankIndex(),
    locked: awardsList()
      .filter((a) => !a[2])
      .map((a) => a[0]),
    hits: 0,
    totalHits: 0,
    missed: 0,
    elapsed: 0,
    count: 3,
    lane: 0,
    offset: 0,
    trace: [],
    completed: 0,
    cut: 20,
    lap: 1,
    lives: 3,
    place: hasRivals() ? 3 : 1,
    collisions: 0,
    level: raceLevels[miniMode.id === "time" ? 1 : raceLevel],
    opponents: hasRivals() ? rivalField(start) : [],
  });
  raceObstacles(r);
  r.opponents.forEach((o, i) => {
    const mesh = raceProps.riders[i],
      paint = new T.Color(o.model.color);
    for (const part of [4, 6, 10, 11]) mesh.setColorAt(part, paint);
    mesh.instanceColor.needsUpdate = true;
    mesh.scale.x = o.model.id === "beat" ? 0.88 : 1;
  });

  for (const p of hazardSectors) p.sprintHidden = true;
  const pose = racePose(start);
  bikePin.x = pose.x;
  bikePin.z = pose.z;
  bikeYaw = pose.yaw;
  mountBike();
  clearRaceInput();
  followDistance = 3.8;
  pitch = -0.27;
  mirrorTick = -1;
  game.classList.add("racing");
  raceScene.visible = true;
  note.hidden = true;
  raceDraw(r);
  wakeHUD();
}
function raceEnd(r, timeout) {
  const won = !timeout && r.place === 1;
  const record = miniMode.record,
    solo = miniMode.id === "time";
  const personal =
    !timeout &&
    !["rush", "elim", "endless"].includes(miniMode.id) &&
    (!record.fast || r.elapsed < record.fast);
  record.distance = Math.max(record.distance || 0, raceDistance(r));
  record.passes = Math.max(record.passes || 0, r.passes);
  const bonus =
    timeout || miniMode.id === "rush"
      ? 0
      : [0, 500, 250, 100][r.place] + Math.ceil(miniMode.limit - r.elapsed) * 5;
  r.points = Math.round((r.points + bonus) * r.level.mult);
  const prize = creditRace(r, won, timeout);
  record.high = Math.max(record.high, r.points);
  if (personal) {
    record.fast = r.elapsed;
    if (solo) record.splits = r.splits;
  }
  // Pre-v1.4 saves may have a best time but no replay.
  if (
    solo &&
    !timeout &&
    (!record.trace || r.elapsed < (record.ghostTime ?? Infinity))
  ) {
    record.trace = r.trace;
    record.ghostTime = r.elapsed;
  }
  if (won) {
    record.wins++;
    if (r.gates.length && r.hits === r.gates.length) locker.perfect = true;
  }
  const earned = awardsList()
    .filter((a) => a[2] && r.locked.includes(a[0]))
    .map((a) => a[0]);
  if (rankIndex() > r.startRank)
    earned.unshift(
      riderRanks[rankIndex()][1] +
        " · Cat " +
        riderRanks[rankIndex()][2] +
        " terbuka",
    );
  const saved = saveBike();
  leaveRace();
  raceScreen(
    r.result ||
      (miniMode.id === "delivery" && !timeout
        ? "Pesanan tiba!"
        : timeout
          ? "Waktu habis"
          : solo
            ? personal
              ? "Rekor baru!"
              : "Finis!"
            : won
              ? "Juara 1!"
              : "Finis #" + r.place),
    scoreCard(r, bonus, prize, personal) +
      (earned.length
        ? '<p class="racePath">★ ' + earned.join(" · ") + "</p>"
        : "") +
      raceStats() +
      (saved ? "" : "<p>Penyimpanan lokal tidak tersedia.</p>"),
    [
      ["raceAgain", "Balap lagi", startRace],
      ["raceMore", "Pilih mini game", raceLobby],
      [
        "raceGarage",
        "Garasi",
        () => {
          raceHome();
          shopOpen();
        },
      ],
      ["raceBack", "Menu utama", raceHome],
    ],
  );
}
function pauseRace() {
  if (!runBike?.race || startMenu.open) return;
  clearRaceInput();
  raceScreen(
    "Jeda",
    "<p>" +
      miniMode.title +
      " · " +
      runBike.points +
      " poin</p><small>" +
      runBike.opponents.map((o) => o.model.name).join(" · ") +
      "</small>",
    [
      [
        "raceResume",
        "Lanjutkan",
        () => {
          startMenu.classList.remove("raceOpen");
          startMenu.close();
          wakeHUD();
        },
      ],
      ["raceAgain", "Ulangi", startRace],
      [
        "raceExit",
        "Keluar balapan",
        () => {
          leaveRace();
          raceLobby();
        },
      ],
    ],
  );
}
function raceLane(step) {
  const r = runBike;
  if (!r?.race || r.count > 0 || startMenu.open) return;
  r.lane = clamp(r.lane + step, -1, 1);
}
function raceKey(k) {
  if (k === "a" || k === "arrowleft") raceLane(-1);
  if (k === "d" || k === "arrowright") raceLane(1);
  if (k === " " || k === "shift") activateBoost();
  if (k === "escape" || k === "p") pauseRace();
}
// A second finger may not produce a click while the throttle is held.
for (const [id, dir] of [
  ["laneLeft", -1],
  ["laneRight", 1],
]) {
  $(id).onpointerdown = (e) => {
    if (e.button === 0) raceLane(dir);
  };
  $(id).onclick = (e) => {
    if (e.detail === 0) raceLane(dir);
  };
}
$("racePause").onclick = pauseRace;
function raceText(id, s) {
  const el = $(id);
  if (el.textContent !== s) el.textContent = s;
}
function activateBoost() {
  const r = runBike;
  if (
    !r?.race ||
    r.count > 0 ||
    startMenu.open ||
    r.charge < 100 ||
    r.boost > 0
  )
    return;
  r.charge = 0;
  r.boost = 3;
  bikeTone(640, 0.21, 0.13);
}
$("boostRace").onpointerdown = (e) => {
  if (e.button === 0) activateBoost();
};
$("boostRace").onclick = activateBoost;
function earnBoost(r, amount) {
  r.charge = Math.min(100, r.charge + amount);
}
function racePass(r, other, offset) {
  if (other.passed) return;
  other.passed = true;
  r.passes++;
  const gap = Math.abs(offset - r.offset);
  const close = gap >= 1.25 && gap <= 3.23 && speedBike >= 11;
  if (close) r.near++;
  if (miniMode.id === "rush") r.points += close ? 200 : 150;
  earnBoost(r, close ? 20 : 5);
  r.message = close ? "Near miss · Nitro +20%" : "Menyalip · Nitro +5%";
  r.showUntil = r.elapsed + 1.15;
}
function drawBoost(r) {
  const boosting = r.boost > 0,
    el = $("boostRace"),
    ready = !boosting && r.charge === 100;
  const value = boosting ? Math.ceil(r.boost * 10) / 10 : r.charge;
  if (r.meter === value && r.burst === boosting) return;
  r.meter = value;
  r.burst = boosting;
  el.disabled = !ready;
  el.querySelector("span").textContent = boosting
    ? value.toFixed(1) + "s"
    : ready
      ? "NITRO"
      : value + "%";
  el.querySelector("i").style.transform =
    "scaleX(" + (boosting ? r.boost / 3 : value / 100) + ")";
  raceHUD.classList.toggle("boosting", boosting);
  raceProps.tail.visible = boosting;
}
function raceDraw(r) {
  drawBoost(r);
  paceGhost(r);
  drawRaceRoad(r);
  const { riders, bonus, end } = raceProps;
  const next = r.gates[r.index];
  bonus.visible = !!next;
  end.visible =
    !["elim", "endless"].includes(miniMode.id) && r.finish - r.d < 110;
  if (next) {
    const p = racePose(next.d);
    const [x, z] = raceXY(p, next.lane * 3.12);
    bonus.position.set(x, elevation(z) + 0.018, z);
    bonus.rotation.set(grade(z), p.yaw, 0);
  }
  for (let i = 0; i < 2; i++) {
    const other = r.opponents[i],
      mesh = riders[i];
    if (!other) {
      mesh.visible = false;
      continue;
    }
    const pose = racePose(other.d),
      [x, z] = raceXY(pose, other.offset);
    mesh.visible = Math.abs(other.d - r.d) < 90 && other.d < r.finish + 29;
    mesh.position.set(x, elevation(z) + 0.035, z);
    mesh.rotation.set(grade(z), pose.yaw - Math.PI / 2, 0);
  }
  raceText(
    "raceCount",
    r.count > 0 ? String(Math.ceil(r.count)) : r.elapsed < 0.72 ? "GAS!" : "",
  );
  raceText("racePlace", modeProgress(r));
  if (
    r.lastLane !== r.lane ||
    r.lastGate !== r.index ||
    r.lastDanger !== r.danger?.lane
  ) {
    const lanes = $("laneGuide").children;
    for (let j = 0; j < 3; j++) {
      lanes[j].classList.toggle("chosen", r.lane === j - 1);
      lanes[j].classList.toggle("target", next?.lane === j - 1);
      lanes[j].classList.toggle("blocked", r.danger?.lane === j - 1);
    }
    r.lastDanger = r.danger?.lane;
    r.lastLane = r.lane;
    r.lastGate = r.index;
  }
  raceText("raceScore", r.points + " poin");
  raceText("raceTime", modeTimer(r));
  $("raceTrack").firstChild.style.transform =
    "scaleX(" +
    clamp(
      ["rush", "elim"].includes(miniMode.id)
        ? r.elapsed / miniMode.limit
        : (r.d - r.start) / (r.finish - r.start),
      0,
      1,
    ) +
    ")";

  // Tell the rider what to press, not just the absolute lane of the gate.
  const avoid =
    r.danger &&
    r.danger.d < (next?.d ?? r.finish) &&
    !r.danger.passed &&
    r.danger.d > r.d &&
    (r.danger.lane === r.lane || r.danger.lane === next?.lane);
  const safe =
    r.lane !== r.danger?.lane ? r.lane : r.lane === 0 ? next?.lane || -1 : 0;
  const delta = avoid ? safe - r.lane : next ? next.lane - r.lane : 0;
  const hint = avoid
    ? !delta
      ? "↑ Lurus"
      : delta < 0
        ? "◀ Hindari"
        : "Hindari ▶"
    : !next
      ? miniMode.id === "rush"
        ? "↑ Salip"
        : miniMode.id === "endless"
          ? "Putaran baru"
          : "🏁 FINIS"
      : delta === 0
        ? Math.abs(r.offset - next.lane * 3.12) < 1.52
          ? "↑ Lurus"
          : "Pindah jalur…"
        : delta < 0
          ? delta === -2
            ? "◀ Kiri ×2"
            : "◀ Kiri"
          : delta === 2
            ? "Kanan ×2 ▶"
            : "Kanan ▶";
  raceText(
    "raceCall",
    miniMode.id === "rush" && !avoid
      ? "↑ Salip"
      : hint +
          "  ·  " +
          Math.ceil((avoid ? r.danger.d : (next?.d ?? r.finish)) - r.d) +
          " m",
  );
  if (miniMode.id === "delivery" && next && next.d - r.d < 47) {
    raceText(
      "raceAlert",
      (Math.round(speedBike * 3.6) > 35 ? "REM · " : "") +
        "Paket ke-" +
        (r.index + 1) +
        " · Maks 35 km/jam",
    );
  }
  const feedback =
    r.elapsed < r.showUntil
      ? r.message
      : r.count > 0
        ? r.opponents.map((o) => o.model.name).join(" · ")
        : "";
  raceText("raceFeedback", feedback);
  if (r.hint !== hint) {
    $("laneLeft").classList.toggle("lead", delta < 0);
    $("laneRight").classList.toggle("lead", delta > 0);
    $("raceCall").classList.toggle("aligned", hint === "↑ Lurus");
    r.hint = hint;
  }
}
function raceLimit(d) {
  const i = Math.floor(d),
    limits = raceCourse.limits;
  if (i + 1 >= limits.length) return edanMaxSpeed;
  return limits[i] + (limits[i + 1] - limits[i]) * (d - i);
}
function raceDrive(r, dt) {
  if (r.count > 0) {
    const old = Math.ceil(r.count);
    r.count = Math.max(0, r.count - dt);
    if (old !== Math.ceil(r.count)) bikeTone(r.count ? 540 : 930, 0.16, 0.1);
    raceDraw(r);
    return;
  }
  r.elapsed = Math.min(miniMode.limit, r.elapsed + dt);
  r.boost = Math.max(0, r.boost - dt);
  const throttle = gas || keys.w || keys.arrowup;
  const slowing = brake || keys.s || keys.arrowdown;
  speedBike = clamp(
    speedBike +
      dt *
        (slowing
          ? -14
          : throttle
            ? (r.boost > 0 ? 16 : 6) + (activeMotor.accel - 5.6) * 0.55
            : -4),
    0,
    raceLimit(r.d) < edanMaxSpeed - 0.001
      ? raceLimit(r.d)
      : r.boost > 0
        ? 85 / 3.6
        : Math.max(edanMaxSpeed, speedBike - 10 * dt),
  );
  roadChallenge(r, dt);
  const step = clamp(r.lane * 3.12 - r.offset, -dt * 8, dt * 8);
  let shifting = step;
  for (const o of r.opponents) {
    rivalStep(o, r, dt);
    o.v = Math.min(
      o.limit + 0.45 * Math.sin(r.elapsed * 0.76 + o.lane),
      o.v + dt * o.accel,
      raceLimit(o.d) * o.grip,
    );
    const delta = o.d - r.d;
    if (Math.abs(delta) < 2.5 && Math.abs(o.offset - r.offset - step) < 1.26)
      shifting = 0;
    if (Math.abs(o.offset - r.offset) < 1.24) {
      if (delta > 0 && delta < 2.6) speedBike = Math.min(speedBike, o.v);
      if (delta < 0 && delta > -2.6) o.v = Math.min(o.v, speedBike);
    }
    o.d += dt * o.v;
    if (delta >= 0 && r.d + speedBike * dt > o.d) racePass(r, o, o.offset);
  }
  r.top = Math.max(r.top, Math.round(speedBike * 3.6));
  r.offset += shifting;
  r.d += dt * speedBike;
  const pose = racePose(r.d),
    [x, z] = raceXY(pose, r.offset);
  player.x = bikePin.x = x;
  player.y = bikePin.z = z;
  const turn = yawDelta(pose.yaw - bikeYaw) - shifting * 0.91;
  heading = bikeYaw += turn * (1 - Math.exp(-dt * 11));
  leanBike +=
    (clamp(-turn * 1.5, -0.27, 0.27) - leanBike) * (1 - Math.exp(-dt * 7));
  const ahead = racePose(r.d + Math.min(6, speedBike * 0.38));
  aim += yawDelta(ahead.yaw + Math.PI - aim) * (1 - Math.exp(-dt * 7));
  rollBike += (dt * speedBike) / 0.3;
  mirrorTick = -1;
  r.place = 1 + r.opponents.filter((o) => o.d > r.d).length;
  const gate = r.gates[r.index];
  if (gate && r.d >= gate.d) {
    const hit =
      Math.abs(r.offset - gate.lane * 3.12) < 1.52 &&
      (miniMode.id !== "delivery" || Math.round(speedBike * 3.6) <= 35);
    r.index++;
    r.streak = hit ? r.streak + 1 : 0;
    r.bestStreak = Math.max(r.streak, r.bestStreak);
    const extra = hit ? Math.min(4, r.streak - 1) * 25 : 0;
    r.combo += extra;
    r.points += hit ? 250 + extra : 100;
    if (hit) {
      r.hits++;
      r.totalHits++;
      earnBoost(r, 10 + (r.streak % 5 === 0 ? 25 : 0));
    } else {
      r.missed++;
      speedBike *= 0.4;
    }
    r.message = hit
      ? extra
        ? "Kombo ×" + r.streak + "  +" + (250 + extra)
        : "Gerbang emas  +250"
      : "Melambat  +100";
    if (miniMode.id === "delivery" && hit)
      r.message = "Paket " + r.hits + "/3 terkirim";
    if (miniMode.id === "time") {
      const previous = miniMode.record.splits?.[r.index - 1];
      r.splits.push(r.elapsed);
      if (previous != null) {
        const delta = r.elapsed - previous;
        r.message +=
          (delta <= 0 ? " · −" : " · +") + Math.abs(delta).toFixed(1) + " dtk";
      }
    }
    r.showUntil = r.elapsed + 1.35;
    bikeTone(hit ? 830 + extra * 3 : 300, 0.15, 0.1);
  }
  const done = modeFinish(r);
  if (done) return raceEnd(r, done === "loss");
  raceDraw(r);
}
