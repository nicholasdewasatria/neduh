"use strict";
const ctx = view.getContext("2d"),
  $ = (id) => document.getElementById(id);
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
const player = { x: 815, y: 820, face: -1, dy: -1, phase: 0 },
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  touch = matchMedia("(pointer:coarse)").matches;
info.textContent = touch
  ? "Ketuk tujuan  ·  Seret untuk berjalan"
  : "WASD untuk berjalan  ·  Klik tujuan  ·  E untuk interaksi";
setTimeout(() => (info.hidden = true), 7500);
function say(msg, ms = 3000) {
  clearTimeout(timeoutId);
  note.textContent = msg;
  note.hidden = false;
  info.hidden = true;
  timeoutId = setTimeout(() => (note.hidden = true), ms);
}
function resize() {
  W = game.clientWidth;
  H = game.clientHeight;
  ratio = Math.min(
    devicePixelRatio,
    low ? 1 : 1.6,
    Math.sqrt((low ? 750000 : 1900000) / (W * H)),
  );
  view.width = W * ratio;
  view.height = H * ratio;
}
addEventListener("resize", resize);
resize();
function camera() {
  s = (Math.max(W / 1670, H / 940) * zoom.value) / 100;
  ox = clamp(W / 2 - player.x * s, W - 1671 * s, 0);
  oy = clamp(H * 0.69 - player.y * s, H - 941 * s, 0);
  city.style.transform =
    "translate(" + ox + "px," + oy + "px) scale(" + s + ")";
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
    "Pesan wedang jahe",
    "Hangatnya jahe sampai ke ujung jari.",
    171,
    730,
  ],
  [
    1333,
    761,
    "Minimarket",
    "Beli roti",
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
let found = new Set();
try {
  found = new Set(JSON.parse(localStorage.getItem("neduh.01") || "[]"));
} catch {}
function nearby() {
  if (eventMode !== 2) return eventNear();
  near = -1;
  let best = 89;
  spots.forEach(([x, y], i) => {
    let d = Math.hypot(player.x - x, (player.y - y) * 1.45);
    if (d < best) {
      near = i;
      best = d;
    }
  });
  use.hidden = near < 0;
  if (near >= 0 && W <= 700 && H > W) {
    use.style.top = clamp(oy + player.y * s - 114 * s - 68, 65, H - 118) + "px";
    use.style.bottom = "auto";
  } else if (use.style.top) {
    use.style.top = "";
    use.style.bottom = "";
  }
  if (near >= 0) {
    let msg = (touch ? "" : "E  ·  ") + spots[near][3];
    if (use.textContent !== msg) use.textContent = msg;
  }
}
function interact() {
  if (eventMode !== 2) return eventAction();
  if (near < 0) return;
  const fresh = !found.has(near);
  found.add(near);
  try {
    localStorage.setItem("neduh.01", JSON.stringify([...found]));
  } catch {}
  if (near === 4) {
    selectTrack(track === 1 ? 0 : 1);
    if (!fresh) {
      say("♫ " + song.textContent);
      return;
    }
  }
  if (near === 1) heart = t;
  if (near === 5) trainAt = t;
  say(
    (fresh ? "★ " + found.size + "/6   " : "") +
      spots[near][4] +
      (fresh && found.size === 6 ? "  Semua kenangan ditemukan!" : ""),
    3800,
  );
}
use.onclick = interact;
// Navigation mask in the same projection as the painted street.
const street = [
  [100, 779],
  [118, 759],
  [225, 758],
  [356, 782],
  [410, 760],
  [470, 744],
  [515, 771],
  [596, 701],
  [601, 414],
  [675, 445],
  [747, 462],
  [797, 446],
  [735, 421],
  [699, 405],
  [700, 358],
  [822, 393],
  [1078, 449],
  [1194, 516],
  [1350, 453],
  [1292, 572],
  [1262, 696],
  [1371, 747],
  [1480, 787],
  [1460, 858],
  [1259, 826],
  [1135, 809],
  [1050, 794],
  [986, 846],
  [948, 916],
  [475, 915],
  [530, 863],
  [189, 796],
];
const island = [
  [718, 563],
  [890, 498],
  [1081, 566],
  [894, 630],
];
function inside(x, y, poly) {
  let a = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    let [u, v] = poly[i],
      [r, q] = poly[j];
    if (v > y != q > y && x < ((r - u) * (y - v)) / (q - v) + u) a = !a;
  }
  return a;
}
function free(x, y) {
  return (
    inside(x, y, street) &&
    !inside(x, y, island) &&
    ![
      [645, 689, 23],
      [1198, 807, 24],
      [1295, 795, 43],
      [1371, 821, 39],
      [604, 782, 13],
      [668, 721, 11],
      [1019, 807, 14],
    ].some(([a, b, r]) => (x - a) ** 2 + ((y - b) * 1.5) ** 2 < r * r)
  );
}
const stride = 168,
  grid = new Uint8Array(16000);
for (let k = 0; k < grid.length; k++)
  grid[k] = +free((k % stride) * 10, Math.floor(k / stride) * 10);
function route(x, y) {
  let start = Math.round(player.y / 10) * stride + Math.round(player.x / 10),
    best = Infinity,
    end = start;
  const prev = new Int32Array(grid.length),
    queue = [start];
  prev[start] = -1;
  for (let j = 0; j < queue.length; j++) {
    const a = queue[j],
      d = ((a % stride) * 10 - x) ** 2 + (Math.floor(a / stride) * 10 - y) ** 2;
    if (d < best) {
      end = a;
      best = d;
    }
    for (let h of [
      1,
      -1,
      stride,
      -stride,
      stride + 1,
      stride - 1,
      1 - stride,
      -1 - stride,
    ])
      if (grid[a + h] && !prev[a + h]) {
        prev[a + h] = a;
        queue.push(a + h);
      }
  }
  path = [];
  while (end !== start) {
    path.push([(end % stride) * 10, Math.floor(end / stride) * 10]);
    end = prev[end];
  }
}
let stick = [0, 0],
  heart = -10,
  trainAt = -3.2;
function move(dt) {
  let dx =
      Number(!!(keys.d || keys.arrowright)) -
      Number(!!(keys.a || keys.arrowleft)) +
      stick[0],
    dy =
      Number(!!(keys.s || keys.arrowdown)) -
      Number(!!(keys.w || keys.arrowup)) +
      stick[1];
  const speed = (keys.shift ? 335 : 210) * dt * (player.y / 1300 + 0.48);
  if (dx || dy) path = [];
  const auto = path.length > 0;
  if (auto) {
    let [x, y] = path.at(-1);
    dx = x - player.x;
    dy = y - player.y;
    if (Math.hypot(dx, dy) <= speed) path.pop();
  }
  let n = Math.hypot(dx, dy);
  if (!n) {
    player.phase = 0;
    return;
  }
  let a = auto ? Math.min(1, speed / n) : speed / n;
  let x = player.x + dx * a,
    y = player.y + dy * a;
  if (eventMode !== 2) {
    player.x = clamp(x, 190, 1480);
    player.y = clamp(y, eventMode === 1 ? 610 : 565, 892);
  } else if (auto || free(x, y)) {
    player.x = x;
    player.y = y;
  } else if (free(x, player.y)) player.x = x;
  else if (free(player.x, y)) player.y = y;
  else path = [];
  if (Math.abs(dx) > 0.1) player.face = Math.sign(dx);
  player.dy = dy;
  player.phase += dt * 12;
}
function pauseWalk() {
  pointer = null;
  stick = [0, 0];
  keys = {};
  path = [];
}
function menu(opt) {
  pauseWalk();
  options.hidden = !opt;
  entries.hidden = opt;
  titleText.textContent = opt ? "Pengaturan" : "Kenangan  " + found.size + "/6";
  if (!opt) {
    entries.innerHTML =
      "<p>Pilih tempat untuk berjalan ke sana. Saat tiba, pilih aksi yang muncul.</p>";
    spots.forEach(([x, y, label], i) => {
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
      };
      entries.append(b);
    });
  }
  panel.showModal();
}
book.onclick = place.onclick = () => menu(false);
settings.onclick = () => menu(true);
$("close").onclick = () => panel.close();
function relax() {
  rest = !rest;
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
  if (rest) {
    relax();
    return;
  }
  if (pointer) return;
  view.setPointerCapture(e.pointerId);
  pointer = { id: e.pointerId, x: e.offsetX, y: e.offsetY, drag: false };
  path = [];
  info.hidden = true;
};
view.onpointermove = (e) => {
  if (pointer?.id !== e.pointerId) return;
  let x = e.offsetX - pointer.x,
    y = e.offsetY - pointer.y,
    n = Math.hypot(x, y);
  if (n > 8) pointer.drag = true;
  stick = n > 8 ? [x / n, y / n] : [0, 0];
};
view.onpointerup = (e) => {
  if (pointer?.id !== e.pointerId) return;
  if (!pointer.drag) {
    let x = (pointer.x - ox) / s,
      y = (pointer.y - oy) / s;
    if (eventMode !== 2) {
      venueRoute(x, eventMode === 1 && y < 600 ? 630 : y);
      pointer = null;
      stick = [0, 0];
      return;
    }
    const i = spots.findIndex((a) => Math.hypot(x - a[5], y - a[6]) < 62);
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
  if (
    startMenu.open ||
    resultBox.open ||
    panel.open ||
    queue.open ||
    venues.open
  )
    return;
  let k = e.key.toLowerCase();
  keys[k] = true;
  if (e.repeat) return;
  if (k === "f") full.click();
  if (k === "i" || (rest && k === "escape")) relax();
  if (rest) return;
  if (k === "e") interact();
  if (k === "m") music.click();
  if (k === "j") book.click();
  if (k === "l") showSongs();
  if (k === "v") showVenues();
};
onkeyup = (e) => (keys[e.key.toLowerCase()] = false);
function box(x, y, w, h, c) {
  ctx.fillStyle = c;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}
function oval(x, y, w, h, c, line = false) {
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, 0, 0, 7);
  if (line) {
    ctx.strokeStyle = c;
    ctx.stroke();
  } else {
    ctx.fillStyle = c;
    ctx.fill();
  }
}
function person(
  x,
  y,
  color,
  light,
  phase,
  face,
  dy,
  hero = false,
  hat = false,
) {
  const scale = (0.65 + (y - 400) * 0.00095) * (hero ? 1.12 : 0.92);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(face * scale, scale);
  oval(0, 0, 24, 6, "#030319af");
  let step = Math.sin(phase) * 8;
  for (let j of [-1, 1]) {
    let a = step * j + j * 4;
    box(a - 5, -22, 9, 19, j === 1 ? "#28304a" : "#101227");
    box(a - 5, -6, 12, 5, "#100e1a");
    box(a - 4, -2, 11, 2, "#967262");
  }
  ctx.translate(0, -Math.abs(step) * 0.35);
  box(-11, -47, 23, 27, "#18142b");
  box(-9, -45, 19, 20, hero ? "#445372" : color);
  box(7, -44, 4, 17, "#25213c");
  box(-13, -67, 27, 23, "#211321");
  box(-9, -51, 23, 6, "#79422c");
  box(6, -60, 8, 14, "#efa05e");
  if (dy >= 0) {
    box(-7, -59, 20, 13, "#f8b073");
    box(-2, -56, 3, 5, "#231525");
    box(9, -56, 3, 5, "#231525");
  }
  if (hero) {
    box(-14, -44, 15, 20, "#522d22");
    box(-14, -43, 13, 16, "#ad5626");
    box(-12, -36, 10, 8, "#703522");
    box(-11, -35, 7, 2, "#ec9340");
  }
  if (!hero && eventMode !== 2 && hat) {
    box(-14, -72, 29, 13, color);
    box(-10, -77, 20, 7, light);
    box(-12, -70, 25, 5, light);
    box(-21, -52, 4, 22, light);
    ctx.restore();
    return;
  }
  box(14, -76, 2, 45, "#b2b5c9");
  box(5, -38, 11, 9, "#50506a");
  box(12, -37, 6, 6, "#fbb266");
  box(-31, -72, 62, 7, "#1a1327");
  for (let j = 0; j < 5; j++) {
    let w = 33 - j * 7;
    box(-w, -76 - j * 4, w * 2, 6, color);
    box(-w, -76 - j * 4, w * 2, 2, light);
    box(-w, -74 - j * 4, Math.ceil(w * 0.68), 4, "#42122c44");
    box(w - 7, -74 - j * 4, 7, 4, "#fff8c132");
  }
  box(-2, -97, 5, 5, light);
  ctx.restore();
}
function cat() {
  ctx.save();
  ctx.translate(238, 774);
  oval(0, 0, 21, 5, "#171326");
  box(-15, -16, 27, 12, "#ec791b");
  for (let x of [-14, 5]) box(x, -5, 5, 6, "#ffae46");
  box(-21, -15, 7, 4, "#ffa12f");
  box(-24, -24 + Math.sin(t * 4) * 3, 5, 13, "#ffb438");
  box(0, -27, 19, 16, "#ff9924");
  box(0, -32, 5, 7, "#ffb130");
  box(14, -32, 5, 7, "#ffb130");
  box(4, -22, 3, 4, "#1c1420");
  box(14, -22, 3, 4, "#1c1420");
  box(7, -17, 7, 5, "#fff2c1");
  if (t - heart < 3) {
    ctx.fillStyle = "#ff7596";
    ctx.font = "24px sans-serif";
    ctx.fillText("♥", -5, -34 - 10 * (t - heart));
  }
  ctx.restore();
}
function train() {
  const a = (t - trainAt) % 29;
  if (a > 12) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(190, 10, 1210, 298);
  ctx.clip();
  ctx.transform(1, -0.133, 0, 1, 1410 - a * 183, 109 + a * 183 * 0.133);
  for (let j = 0; j < 4; j++) {
    ctx.save();
    ctx.translate(j * 101, 0);
    ctx.globalAlpha =
      clamp((1410 - a * 183 + j * 101 - 320) / 240, 0, 1) *
      clamp((a * 183 - j * 101) / 140, 0, 1);
    box(0, -7, 99, 8, "#12142b");
    box(1, -32, 98, 26, "#878699");
    box(0, -35, 97, 5, "#bbc4da");
    box(0, -15, 99, 5, "#a31d31");
    for (let i = 0; i < 8; i++) {
      box(5 + i * 12, -28, 9, 11, "#292541");
      box(6 + i * 12, -26, 7, 7, i % 3 ? "#ffd686" : "#e7964a");
    }
    if (!j) {
      box(0, -30, 18, 23, "#832539");
      box(2, -28, 14, 12, "#15172b");
      box(4, -26, 10, 3, "#ffc241");
      ctx.shadowBlur = 10;
      ctx.shadowColor = "#ff9900";
      box(1, -11, 5, 4, "#ffffaa");
      box(12, -11, 5, 4, "#ffffba");
    }
    ctx.restore();
  }
  ctx.restore();
}
const drops = Array.from({ length: 550 }, () => [
  Math.random(),
  Math.random(),
  0.5 + Math.random(),
]);
const ponds = drops
  .map(([a, b]) => [a * 1480, b * 940])
  .filter((p) => free(...p));
function clip(poly) {
  ctx.beginPath();
  poly.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(city, 0, 0);
}
function draw() {
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(s, s);
  if (eventMode !== 2) showSquare();
  else {
    train();
    ctx.lineWidth = 1;
    ponds.forEach(([x, y], i) => {
      let a = (t * 1.8 + i * 0.618) % 1;
      if (a < 0.55)
        oval(
          x,
          y,
          a * 21,
          a * 6,
          "rgba(194,218,255," + (0.48 - a * 0.85) + ")",
          true,
        );
    });
    if (path.length)
      oval(...path[0], 16 + Math.sin(t * 7) * 3, 7, "#ffdc83", true);
    cat();
    const figures = [
      [
        1140 + Math.sin(t * 0.23) * 132,
        459 + Math.sin(t * 0.23) * 46,
        "#d53552",
        "#ff8595",
        t * 9,
        Math.sign(Math.cos(t * 0.23)),
        1,
      ],
      [
        748 + Math.sin(t * 0.28) * 51,
        423 + Math.sin(t * 0.28) * 21,
        "#00798f",
        "#46ebff",
        t * 8,
        Math.sign(Math.cos(t * 0.28)),
        1,
      ],
      [
        1120 + Math.sin(t * 0.29) * 70,
        783 - Math.sin(t * 0.29) * 37,
        "#bf2847",
        "#f68274",
        t * 9,
        Math.sign(Math.cos(t * 0.29)),
        1,
      ],
      [
        player.x,
        player.y,
        "#ffb000",
        "#ffea69",
        player.phase,
        player.face,
        player.dy,
        true,
      ],
    ];
    figures.sort((a, b) => a[1] - b[1]);
    for (let args of figures) person(...args);
    if (player.y < 560 && Math.abs(player.x - 895) < 95) {
      ctx.save();
      ctx.globalAlpha = 0.45;
      clip([
        [845, 505],
        [845, 479],
        [862, 473],
        [862, 425],
        [852, 422],
        [852, 405],
        [864, 403],
        [884, 282],
        [907, 284],
        [923, 404],
        [935, 407],
        [935, 430],
        [920, 434],
        [930, 477],
        [950, 492],
        [948, 526],
        [842, 526],
      ]);
      ctx.restore();
    }
    for (let [x, y, h] of [
      [650, 690, 158],
      [1170, 498, 119],
      [1199, 808, 167],
    ]) {
      ctx.save();
      clip([
        [x - 8, y],
        [x - 6, y - h + 26],
        [x - 39, y - h + 26],
        [x - 39, y - h - 17],
        [x + 39, y - h - 17],
        [x + 39, y - h + 26],
        [x + 5, y - h + 26],
        [x + 10, y],
      ]);
      ctx.restore();
    }
  }
  ctx.restore();
  ctx.strokeStyle = "#9fc7ff48";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < Math.min(low ? 140 : 550, (W * H) / 1700); i++) {
    const [a, b, r] = drops[i],
      x = (((a * (W + 50) - t * 73 * r) % (W + 50)) + W + 50) % (W + 50),
      y = (b * (H + 40) + t * 515 * r) % (H + 40);
    ctx.moveTo(x, y);
    ctx.lineTo(x - r * 2, y + r * 14);
  }
  ctx.stroke();
  if (pointer?.drag) {
    oval(pointer.x, pointer.y, 42, 42, "#0914368c");
    oval(pointer.x, pointer.y, 42, 42, "#bacdee", true);
    oval(
      pointer.x + stick[0] * 30,
      pointer.y + stick[1] * 30,
      16,
      16,
      "#fff2cdde",
    );
  }
}
let ac,
  playing = false,
  bus,
  rainBus,
  seq = 0,
  alternate = false;
function mix() {
  if (!ac) return;
  bus.gain.setTargetAtTime(
    !jogjaPlayer.hidden || track > 1 ? 0 : vol.value * 0.002,
    ac.currentTime,
    0.03,
  );
  fileGain.gain.setTargetAtTime(vol.value * 0.009, ac.currentTime, 0.02);
  rainBus.gain.setTargetAtTime(rainvol.value * 0.002, ac.currentTime, 0.05);
}
function tune() {
  if (!jogjaPlayer.hidden || !playing || document.hidden || track > 1) return;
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
  if (!jogjaPlayer.hidden) {
    closeJogja();
    if (playing) return;
  }
  if (!ac) {
    ac = new AudioContext();
    bus = ac.createGain();
    rainBus = ac.createGain();
    linkAudio();
    rainBus.connect(ac.destination);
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
    ac.suspend();
  }
  currentLabel();
}
icon("play", "M6 3v18l15-9z");
music.onclick = sound.onclick = toggleAudio;
vol.oninput = rainvol.oninput = mix;
document.onvisibilitychange = () => {
  pauseWalk();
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
  const cap = panel.open ? 10 : rest ? 15 : low ? 20 : touch ? 30 : 60;
  if (now - last < 1000 / cap - 1 || document.hidden || !city.naturalWidth)
    return;
  let dt = Math.min(0.08, (now - last) / 1000);
  last = now;
  if (!panel.open) {
    t += dt;
    if (
      !rest &&
      !queue.open &&
      !venues.open &&
      !startMenu.open &&
      !resultBox.open
    )
      move(dt);
  }
  camera();
  tickRound();
  pulse();
  nearby();
  draw();
  const minutes = (1350 + Math.floor(t / 60)) % 1440;
  clock.textContent =
    String(Math.floor(minutes / 60)).padStart(2, "0") +
    ":" +
    String(minutes % 60).padStart(2, "0");
}
requestAnimationFrame(frame);

const is3 = false;
// EXTRAS
// EVENTS
