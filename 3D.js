import * as T from "three";
const $ = (id) => document.getElementById(id);
function icon(id, path) {
  $(id).innerHTML =
    '<svg style="display:block" viewBox="0 0 24 24"><path fill-rule="evenodd" d="' +
    path +
    '"/></svg>';
}
icon(
  "pin",
  "M8 2h8v2h3v3h2v8h-3v3h-3v3h-2v2h-2v-2H9v-3H6v-3H3V7h2V4h3z M9 7v6h6V7Z",
);
icon(
  "weather",
  "M7 2h9v3h4v3h3v6H1V8h3V5h3z M6 16h3l-3 6H3zm7 0h3l-3 6h-3zm6 0h3l-3 6h-3z",
);
icon("book", "M1 3h9v2h4V3h9v17h-9v2h-4v-2H1z M4 6v11h6V6zm10 0v11h6V6z");
icon(
  "full",
  "M2 2h8v3H5v5H2zm12 0h8v8h-3V5h-5zM2 14h3v5h5v3H2zm17 0h3v8h-8v-3h5z",
);
icon(
  "idle",
  "M10 1v4H8v6h2v3h3v2h7v-2h3v4h-3v3h-4v2H8v-2H5v-3H2V7h2V4h3V1z M17 1h2v3h3v2h-3v3h-2V6h-3V4h3z",
);
icon(
  "settings",
  "M2 5h4V3h4v2h12v3H10v2H6V8H2zm0 11h12v-2h4v2h4v3h-4v2h-4v-2H2z",
);
let W,
  H,
  s,
  ox,
  oy,
  ratio,
  low = false,
  t = 0,
  last = 0,
  rest = false,
  keys = {},
  path = [],
  pointer = null,
  near = -1,
  timeoutId;
const player = { x: 2, y: 6, face: -1, dy: -1, phase: 0 },
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  touch = matchMedia("(pointer:coarse)").matches;
info.textContent = touch
  ? "Seret untuk jalan · ↶ ↷ putar kamera"
  : "WASD jalan  ·  Q / R putar  ·  E interaksi";
setTimeout(() => (info.hidden = true), 7500);
function say(msg, ms = 3000) {
  clearTimeout(timeoutId);
  note.textContent = msg;
  note.hidden = false;
  info.hidden = true;
  timeoutId = setTimeout(() => (note.hidden = true), ms);
}
const spots = [
  [
    891,
    650,
    "Tugu Jogja",
    "Amati Tugu",
    "Di bawah cahaya Tugu, hujan terasa lebih pelan.",
    898,
    471,
  ],
  [
    252,
    789,
    "Oyen",
    "Elus Oyen",
    "Prrr… Oyen mendekat dan menggosokkan kepalanya.",
    239,
    769,
  ],
  [
    151,
    785,
    "Angkringan",
    "Duduk di angkringan",
    "Hangatnya jahe sampai ke ujung jari.",
    171,
    730,
  ],
  [
    1333,
    761,
    "Minimarket",
    "Masuk minimarket",
    "Roti cokelat hangat untuk perjalanan pulang.",
    1420,
    680,
  ],
  [
    467,
    780,
    "Gang biru",
    "Periksa peti",
    "Ada kaset di balik peti! Lagu baru terbuka.",
    463,
    725,
  ],
  [
    778,
    452,
    "Rel layang",
    "Dengarkan kereta",
    "Gemuruh kereta terdengar di sela rintik hujan.",
    747,
    393,
  ],
];
const points = [
  [0, 5],
  [-8, 13],
  [-8, 16],
  [7, -14],
  [-11, 10],
  [1, -49],
];
spots.forEach((a, i) => a.splice(0, 2, ...points[i]));
let found = new Set();
try {
  found = new Set(JSON.parse(localStorage.getItem("neduh.3d") || "[]"));
} catch {}
function nearby() {
  if (introActive()) {
    near = -1;
    use.hidden = true;
    return;
  }
  if (mounted) {
    near = -1;
    use.hidden = true;
    return;
  }
  if (bikeNear() && activeQuest < 0) {
    near = -1;
    use.hidden = false;
    if (use.textContent !== "Naik " + activeMotor.name)
      use.textContent = "Naik " + activeMotor.name;
    return;
  }
  if (eventMode !== 2) return eventNear();
  near = -1;
  let best = 2.05;
  spots.forEach(([x, y], i) => {
    let d = Math.hypot(player.x - x, (player.y - y) * 1);
    if (d < best) {
      near = i;
      best = d;
    }
  });
  if (taskPrompt) {
    use.hidden = false;
    const label = (touch ? "" : "E · ") + taskPrompt;
    if (use.textContent !== label) use.textContent = label;
    return;
  }
  const badge = badgePrompt();
  if (badge >= 0) {
    use.hidden = false;
    const msg = "Misi · " + stories[badge].title;
    if (use.textContent !== msg) use.textContent = msg;
    return;
  }
  use.hidden = near < 0;
  if (near >= 0 && W <= 700 && H > W) {
    use.style.top = clamp(H * 0.27, 65, H - 118) + "px";
    use.style.bottom = "auto";
  } else if (use.style.top) {
    use.style.top = "";
    use.style.bottom = "";
  }
  if (near >= 0) {
    let msg = (touch ? "" : "E  ·  ") + railLabel(near);
    if (use.textContent !== msg) use.textContent = msg;
  }
}
function interact(skipBadge = false) {
  if (!cityAction.hidden) return cityAction.click();
  if (introActive()) return;
  if (tableMode) return tableAction.click();
  if (mounted) return parkBike();
  if (bikeNear() && activeQuest < 0) return rideMenu();
  if (eventMode !== 2) return eventAction();
  if (taskAction()) return;
  const badge = badgePrompt();
  if (skipBadge !== true && badge >= 0) return showStory(badge);
  if (near < 0) return;
  if (!railReady(near)) return;
  const fresh = !found.has(near);
  if (fresh) chime(true);
  found.add(near);
  try {
    localStorage.setItem("neduh.3d", JSON.stringify([...found]));
  } catch {}
  if (railAction(near, fresh)) return;
  if (
    ["Telaga Putri", "Gardu Pandang", "Pos Pinus", "Parangtritis"].includes(
      spots[near][2],
    )
  ) {
    if (fps) {
      aim =
        player.y > 360
          ? Math.PI
          : near >= 0 && player.y < -2000
            ? -Math.PI / 2
            : 0;
      pitch = player.y < -2000 ? -0.18 : 0;
    }
    relax();
    return;
  }
  if (near === 35) {
    if (fps) {
      aim = 2.82;
      pitch = 0.08;
    }
    relax();
    return;
  }
  if (near === 38 && playing && ac) {
    [146.83, 220, 293.66, 369.99, 440, 369.99].forEach((hz, i) => {
      const time = ac.currentTime + i * 0.205,
        osc = ac.createOscillator(),
        env = ac.createGain();
      osc.type = "triangle";
      osc.frequency.value = hz;
      env.gain.setValueAtTime(0.001, time);
      env.gain.linearRampToValueAtTime(0.24, time + 0.008);
      env.gain.exponentialRampToValueAtTime(0.001, time + 1.24);
      osc.connect(env).connect(chimeBus);
      osc.start(time);
      osc.stop(time + 1.26);
    });
  }
  if (near === 3) return sitDown(fresh, false, true);
  if (near === 2 || near === 32) return sitDown(fresh, near === 32);
  if (near === 4) {
    selectTrack(track === 1 ? 0 : 1);
    if (!fresh) {
      say("♫ " + song.textContent);
      return;
    }
  }
  if (near === 1) heart = t;
  if (near === 26 || near === 27) {
    zoom.value = Math.min(+zoom.value, 85);
  }
  if (near === 11) trainAt = t - 16;
  if (near === 17 || near === 18) {
    changeEvent(near === 17 ? 1 : 0);
    return;
  }
  if (near === 5) trainAt = t - 8;
  say(
    (fresh ? "★ " + found.size + "/" + spots.length + "   " : "") +
      spots[near][4] +
      (fresh && found.size === spots.length
        ? "  Semua kenangan ditemukan!"
        : ""),
    3800,
  );
}
use.onclick = interact;

const fingers = new Map(),
  pad = $("pad");
let pinch = null;
let mounted = false;
// WORLD
function pauseWalk() {
  releaseStick();
  fingers.clear();
  pinch = null;
  lookDrag = null;
  pointer = null;
  stick = [0, 0];
  keys = {};
  path = [];
}
function menu(opt) {
  pauseWalk();
  options.hidden = !opt;
  entries.hidden = opt;
  titleText.textContent = opt
    ? "Pengaturan"
    : "Kenangan  " + found.size + "/" + spots.length;
  if (!opt) {
    entries.innerHTML =
      "<p>Pilih tempat untuk berjalan ke sana. Saat tiba, pilih aksi yang muncul.</p>";
    for (const [idx, name] of districts.entries()) {
      const zone = document.createElement("div");
      zone.className = "zone";
      const local = spots
        .map((a, i) => i)
        .filter((i) => region(...spots[i]) === idx);
      zone.textContent =
        name +
        "  " +
        local.filter((i) => found.has(i)).length +
        "/" +
        local.length;
      entries.append(zone);
      local.forEach((i) => {
        let [x, y, label] = spots[i];
        const b = document.createElement("button");
        if (found.has(i)) b.className = "done";
        b.innerHTML =
          "<span>" +
          (found.has(i) ? "★ " : "☆ ") +
          label +
          "</span><small>Ke sana →</small>";
        b.onclick = () => {
          panel.close();
          route(x, y);
          if (fps && (idx === 8 || i === 39 || i === 19))
            path.arrive = () => {
              if (railMemory.has(i)) {
                const spot = railMemory.get(i);
                aim += Math.atan2(
                  Math.sin(spot[5] - aim),
                  Math.cos(spot[5] - aim),
                );
                pitch =
                  spot === platformSpots[7]
                    ? 0.65
                    : spot === platformSpots[6]
                      ? -0.29
                      : spot === platformSpots[3]
                        ? -0.19
                        : 0.04;
                return;
              }
              aim = i === 19 ? (W < H ? 2.96 : Math.PI) : Math.PI / 2;
              pitch = i === 19 ? 0.074 : i === 39 ? 0.31 : 0.15;
            };
        };
        entries.append(b);
      });
    }
  }
  panel.showModal();
  panel.scrollTop = 0;
}
book.onclick = place.onclick = () => menu(false);
settings.onclick = () => menu(true);
$("close").onclick = () => panel.close();
function relax() {
  rest = !rest;
  if (!rest) {
    leaveTable();
    leaveBooth();
    if (inRoom) {
      inRoom = false;
      aim = angle = Math.PI / 2;
      pitch = 0;
    }
  }
  pauseWalk();
  game.classList.toggle("idle", rest);
  say(
    rest ? "Duduk sejenak  ·  Sentuh layar untuk kembali" : "Kembali berjalan",
    1800,
  );
}
idle.onclick = relax;
full.onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    say("Layar penuh tidak tersedia di browser ini.");
  }
};
eco.onclick = () => {
  low = !low;
  eco.textContent = low ? "Hemat daya ✓" : "Hemat daya";
  resize();
};
view.onwheel = (e) => {
  e.preventDefault();
  zoom.value = +zoom.value - Math.sign(e.deltaY) * 10;
};
view.onpointerdown = (e) => {
  if (tableMode || runBike?.race) return;
  if (rest) {
    relax();
    return;
  }
  if (game.classList.contains("cleanRide")) {
    rideDisplay(false);
    return;
  }
  if (beginTouch(e)) return;
  if (fps && (e.pointerType === "mouse" || e.offsetX > W * 0.42)) {
    view.setPointerCapture(e.pointerId);
    lookDrag = { id: e.pointerId, x: e.offsetX, y: e.offsetY };
    return;
  }
  if (pointer) return;
  view.setPointerCapture(e.pointerId);
  if (e.pointerType === "touch" && e.offsetX <= W * 0.42) {
    pad.style.left = e.offsetX + "px";
    pad.style.top = e.offsetY + "px";
    pad.classList.add("moving");
  }
  pointer = { id: e.pointerId, x: e.offsetX, y: e.offsetY, drag: false };
  path = [];
  info.hidden = true;
};
view.onpointermove = (e) => {
  if (zoomTouch(e)) return;
  if (lookDrag?.id === e.pointerId) {
    const speed = 3.2 / Math.max(420, Math.min(W, H));
    aim -= (e.offsetX - lookDrag.x) * speed;
    pitch = clamp(
      pitch - (e.offsetY - lookDrag.y) * speed * 0.68,
      third ? -1.15 : -1.3,
      third ? 0.37 : 1.25,
    );
    lookDrag.x = e.offsetX;
    lookDrag.y = e.offsetY;
    mirrorTick = -1;
    return;
  }
  if (pointer?.id !== e.pointerId) return;
  let x = e.offsetX - pointer.x,
    y = e.offsetY - pointer.y,
    n = Math.hypot(x, y);
  if (n > 8 && mounted && (cruise || cinemaAt !== null)) exitCruise();
  if (n > 8) pointer.drag = true;
  stick = n > 8 ? [x / n, y / n] : [0, 0];
  if (mounted) stick[0] = manualAxis(x);
  if (e.pointerType === "touch") {
    running = n >= 46;
    pad.classList.toggle("fast", running);
  }
  if (pad.classList.contains("moving"))
    $("knob").style.transform =
      "translate(" +
      stick[0] * Math.min(n * 0.66, 30) +
      "px," +
      stick[1] * Math.min(n * 0.66, 30) +
      "px)";
};
view.onpointerup = (e) => {
  finishTouch(e);
  if (lookDrag?.id === e.pointerId) {
    lookDrag = null;
    if (mounted)
      rideLookUntil = t + (cruise || cinemaAt !== null ? 1.85 : 0.65);
    return;
  }
  if (pointer?.id !== e.pointerId) return;
  releaseStick();
  if (!fps && !pointer.drag) {
    let [x, y] = groundPoint(pointer.x, pointer.y);
    if (eventMode !== 2) {
      venueRoute(x, y);
      pointer = null;
      stick = [0, 0];
      return;
    }
    const hit = spotHit(pointer.x, pointer.y);
    const i =
      hit >= 0
        ? hit
        : spots.findIndex((a) => Math.hypot(x - a[0], y - a[1]) < 2);
    if (i >= 0 && i === near) interact();
    else if (i >= 0) route(...spots[i]);
    else route(x, y);
  }
  pointer = null;
  stick = [0, 0];
};
view.onpointercancel = pauseWalk;
onblur = pauseWalk;
onkeydown = (e) => {
  if (finaleAt !== null) return;
  if (
    wardrobe.open ||
    drawer.open ||
    stall.open ||
    startMenu.open ||
    resultBox.open ||
    panel.open ||
    queue.open ||
    venues.open
  )
    return;
  let k = e.key.toLowerCase();
  keys[k] = true;
  if (runBike?.race) {
    if (!e.repeat) raceKey(k);
    return;
  }
  if (
    mounted &&
    (cruise || cinemaAt !== null) &&
    [
      "w",
      "a",
      "s",
      "d",
      "arrowup",
      "arrowdown",
      "arrowleft",
      "arrowright",
    ].includes(k)
  )
    exitCruise();
  if (mounted && k === "escape") {
    exitCruise();
    return;
  }
  if (e.repeat) return;
  if (
    k === "e" &&
    living &&
    roadsideTarget === living &&
    cityAction.hidden &&
    !roadsideAction.hidden &&
    !living.racing
  )
    return livingAction();
  if (mounted && k === "h") $("toot").click();
  if (mounted && !["e", "c", "m", "f"].includes(k)) return;
  if (k === "f") full.click();
  if (k === "0") return resetView();
  if (k === "i" || (rest && k === "escape")) relax();
  if (rest) return;
  if (k === "c" && eventMode === 2) switchView.click();
  if (k === "q") turn(-1);
  if (k === "r") turn(1);
  if (k === "e") interact();
  if (k === "m") music.click();
  if (k === "j") book.click();
  if (k === "l") showSongs();
  if (k === "v") showVenues();
};
onkeyup = (e) => (keys[e.key.toLowerCase()] = false);
let ac,
  playing = false,
  bus,
  rainBus,
  seq = 0,
  alternate = false;
function mix() {
  if (!ac) return;
  bus.gain.setTargetAtTime(
    track > 1 ? 0 : vol.value * 0.002,
    ac.currentTime,
    0.03,
  );
  fileGain.gain.setTargetAtTime(vol.value * 0.009, ac.currentTime, 0.02);
  chimeBus.gain.setTargetAtTime(
    $("chimeVol").valueAsNumber * 0.006,
    ac.currentTime,
    0.04,
  );
  stepGain.gain.setTargetAtTime(
    $("stepsVol").value * 0.0018,
    ac.currentTime,
    0.03,
  );
  rainBus.gain.setTargetAtTime(rainvol.value * 0.002, ac.currentTime, 0.05);
}
function tune() {
  if (!playing || document.hidden || track > 1) return;
  const chords = [
    [50, 57, 61, 66, 69],
    [47, 54, 57, 62, 66],
    [43, 50, 57, 59, 64],
    [45, 52, 55, 61, 64],
  ];
  let ch = chords[(seq >> 3) % 4],
    time = ac.currentTime;
  const key = seq % 8;
  for (let n of key === 0
    ? [ch[0], ch[2], ch[3]]
    : key === 3 || key === 6 || key === 4
      ? [ch[alternate ? 4 - (key % 3) : (key % 3) + 2] + 12]
      : []) {
    const osc = ac.createOscillator(),
      g = ac.createGain();
    osc.frequency.value = 440 * 2 ** ((n - 69) / 12);
    osc.connect(g).connect(bus);
    g.gain.setValueAtTime(0, time);
    g.gain.linearRampToValueAtTime(n < 60 ? 0.32 : 0.22, time + 0.09);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 4.6);
    osc.start();
    osc.stop(time + 4.7);
  }
  seq++;
}
function toggleAudio() {
  if (!ac) {
    ac = new AudioContext();
    bus = ac.createGain();
    rainBus = ac.createGain();
    linkAudio();
    rainBus.connect(ac.destination);
    chimeBus = ac.createGain();
    chimeBus.connect(ac.destination);
    makeAmbience();
    let noise = ac.createBuffer(1, ac.sampleRate * 5, ac.sampleRate),
      d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    let src = ac.createBufferSource(),
      filter = ac.createBiquadFilter();
    filter.frequency.value = 1500;
    src.buffer = noise;
    src.loop = true;
    src.connect(filter).connect(rainBus);
    src.start();
    mix();
    setInterval(tune, 610);
  }
  playing = !playing;
  mix();
  if (playing) {
    ac.resume();
    if (track > 1) playFile();
    else tune();
  } else {
    deck.pause();
    silencePA();
    ac.suspend();
  }
  currentLabel();
}
icon("play", "M6 3v18l15-9z");
music.onclick = sound.onclick = toggleAudio;
vol.oninput =
  rainvol.oninput =
  $("stepsVol").oninput =
  $("chimeVol").oninput =
    mix;
document.onvisibilitychange = () => {
  pauseWalk();
  if (document.hidden && runBike?.race) pauseRace();
  if (playing) {
    if (document.hidden) {
      deck.pause();
      ac.suspend();
    } else {
      ac.resume();
      if (track > 1) playFile();
    }
  }
};
function frame(now) {
  requestAnimationFrame(frame);
  const cap =
    wardrobe.open || shop.open
      ? 30
      : drawer.open || panel.open || startMenu.open
        ? 10
        : rest
          ? 15
          : low
            ? 20
            : touch
              ? 30
              : 60;
  if (now - last < 1000 / cap - 1 || document.hidden) return;
  let dt = Math.min(0.08, (now - last) / 1000);
  last = now;
  if (sportGame) {
    sportFrame(dt);
    return;
  }
  if (sportDialog.open) return;
  if (shop.open) {
    drawPreview();
    return;
  }
  if (wardrobe.open) {
    renderLook();
    return;
  }
  const prevX = player.x,
    prevY = player.y;
  if (!panel.open) {
    t += dt;
    if (
      !drawer.open &&
      !stall.open &&
      !rest &&
      !queue.open &&
      !venues.open &&
      !startMenu.open &&
      !resultBox.open &&
      finaleAt === null
    )
      move(dt);
  }
  const distance = Math.hypot(player.x - prevX, player.y - prevY);
  weatherTick(dt);
  roadsideTick(dt);
  cityTick(distance);
  rideProgress(distance);
  streetSound(mounted ? 0 : distance);
  secretTick(dt);
  roadControls(dt);
  bikeFrame();
  tableFrame();
  finaleFrame();
  paintSpecialTrain();
  platformFrame(dt);
  taskFrame(dt, distance);
  badgeFrame();
  camera(dt);
  animateTraveler(dt, distance);
  tickRound();
  updateGuide();
  pulse();
  nearby();
  clubApproach();
  draw();
  saveNightShot();
  saveClue();
  switchAfterDraw();
  updateHUD(now);
  adaptPhone(now);
  const minutes = runBike?.id
    ? runBike.id === "fog"
      ? 60 + Math.min(119, Math.floor(runBike.elapsed / 6))
      : (1350 + Math.floor(runBike.elapsed / 2)) % 1440
    : runBike
      ? runBike.index >= 13
        ? 0
        : runBike.index >= 11
          ? 1439
          : 1350 + Math.floor(runBike.index * 8)
      : midnight() && railActive
        ? railTime < 6
          ? 1439
          : 0
        : nightMinutes();
  clock.textContent =
    String(Math.floor(minutes / 60)).padStart(2, "0") +
    ":" +
    String(minutes % 60).padStart(2, "0");
}
requestAnimationFrame(frame);

const is3 = true;
// EXTRAS
// EVENTS
