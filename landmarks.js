// Landmark geometry is built once. Each district shares instanced boxes and small local signs.
const landmarks = [],
  solid = [];
function barrier(x, z, w, d) {
  solid.push([x, z, w / 2 + 0.24, d / 2 + 0.24]);
}
function landmark(x, z, draw) {
  const group = new T.Group();
  cityGroup.add(group);
  draw(group);
  batch(group);
  landmarks.push({ x, z, group });
}
function printBoard(group, x, y, z, yaw, w, h, text, bg, fg, paint) {
  const canvas = document.createElement("canvas");
  canvas.width = w > h * 2 ? 512 : 128;
  canvas.height = 128;
  const c = canvas.getContext("2d"),
    W = canvas.width,
    H = canvas.height;
  if (bg) {
    c.fillStyle = bg;
    c.fillRect(0, 0, W, H);
    c.strokeStyle = fg;
    c.lineWidth = 4;
    c.strokeRect(6, 6, W - 12, H - 12);
  }
  if (text) {
    c.fillStyle = fg;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "bold 94px Arial";
    c.save();
    c.translate(W / 2, H * 0.54);
    c.scale((W - 36) / c.measureText(text).width, 1);
    c.shadowColor = "#412539";
    c.shadowOffsetY = 5;
    c.fillText(text, 0, 0);
    c.restore();
  }
  if (paint) paint(c);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const plane = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map, alphaTest: 0.35 }),
  );
  plane.rotation.y = yaw;
  plane.position.set(x, y, z);
  group.add(plane);
  return map;
}
function guest(x, z, yaw, coat, umbrella) {
  const first = data.length;
  walkerBody(umbrella, umbrella, coat);
  for (const a of [-1, 1]) box(0.17 * a, 0, 0, 0.26, 0.7, 0.32, ink);
  for (let i = first; i < data.length; i++) {
    const p = data[i],
      u = p[0],
      v = p[2];
    p[0] = x + 0.75 * (u * Math.cos(yaw) + v * Math.sin(yaw));
    p[2] = z + 0.75 * (v * Math.cos(yaw) - u * Math.sin(yaw));
    p[1] = 0.21 + p[1] * 0.75;
    for (let j = 3; j <= 5; j++) p[j] *= 0.75;
    p[7] = yaw;
  }
}
function planter(x, z) {
  box(x, 0.2, z, 0.65, 0.62, 0.65, 0x764436);
  for (let j = 0; j < 5; j++) {
    const a = Math.cos(j * 4),
      b = Math.sin(j * 4);
    box(
      x + a * 0.22,
      0.8,
      z + b * 0.22,
      0.39,
      0.45 + j * 0.21,
      0.39,
      j % 2 ? 0x275c44 : 0x44803d,
    );
    box(
      x + a * 0.34,
      1.23 + j * 0.21,
      z + b * 0.34,
      0.2,
      0.23,
      0.22,
      j % 2 ? 0xff6490 : 0xbb4082,
    );
  }
}
let stationClock,
  clockMinute = -1;
function updateDial() {
  const min = Math.floor(t / 60) + 1350;
  if (min === clockMinute) return;
  clockMinute = min;
  const c = stationClock.image.getContext("2d");
  c.fillStyle = "#fff1b6";
  c.fillRect(0, 0, 128, 128);
  c.save();
  c.translate(64, 64);
  c.strokeStyle = "#482e31";
  c.lineWidth = 4;
  c.beginPath();
  c.arc(0, 0, 55, 0, 7);
  c.stroke();
  for (let i = 0; i < 12; i++) {
    c.rotate(Math.PI / 6);
    c.fillStyle = "#482e31";
    c.fillRect(-2, 42, 4, 8);
  }
  for (const [period, len] of [
    [720, 30],
    [60, 40],
  ]) {
    const a = (min * 2 * Math.PI) / period;
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(Math.sin(a) * len, -Math.cos(a) * len);
    c.stroke();
  }
  c.restore();
  stationClock.needsUpdate = true;
}
landmark(-10, 35, (g) => {
  // Local horizontal axis increases to the right when looking west.
  const f = (u, y, p, w, h, d, col) => box(-9 + p, y, 35 - u, d, h, w, col);
  const ivory = 0xffebd5,
    shade = 0xd1b8aa,
    lit = 0xfff7cb;
  f(0, 0.18, -5, 21, 0.04, 10, 0xe9c195);
  f(0, 4, -5, 10, 6.5, 10, ivory);
  f(0, 10.5, -4, 9.6, 0.37, 8, ivory);
  f(0, 10.87, -4, 7.6, 0.33, 8, shade);
  f(0, 11.2, -4, 4, 0.28, 8, ivory);
  f(0, 0.2, -10, 10, 4, 0.24, 0xcd9670);
  f(0, 1, -9.8, 8, 2.6, 0.15, 0xffda88);
  f(0, 1.5, -9.68, 5, 0.75, 0.1, 0xffc85b);
  printBoard(
    g,
    -18.52,
    2,
    35,
    Math.PI / 2,
    4,
    0.64,
    "PERON  1",
    "#213750",
    "#ffffff",
  );
  for (let j = 0; j < 3; j++) {
    shine(-10 - j * 3, 3.38, 35, "#ffc053", 2);
    f(0, 3.74, -1 - j * 3, 4, 0.12, 0.41, lit);
  }
  f(0, 3.84, -4, 1, 0.16, 7, lit);
  for (let a of [-1, 1]) {
    f(a * 4, 0.2, -5, 2.3, 4, 10, ivory);
    f(a * 4.55, 0.2, 0.45, 1.32, 10.21, 1.05, ivory);
    f(a * 7.8, 0.2, -5, 5.7, 8.8, 10, shade);
    f(a * 7.8, 8.7, -4, 6.1, 0.35, 8.8, ivory);
    f(a * 7.8, 8.29, 0.22, 5.5, 0.38, 0.7, lit);
    f(a * 10.4, 0.2, 0.18, 0.65, 8.5, 0.65, ivory);
    for (let j = 0; j < 4; j++) {
      const u = a * (5.99 + j * 1.13);
      f(u, 0.94, 0.11, 0.92, 7, 0.33, ivory);
      f(u, 1.2, 0.31, 0.62, 2.15, 0.1, 0x534734);
      f(u, 1.24, 0.38, 0.42, 2, 0.07, 0xc6cc64);
      f(u, 4, 0.31, 0.67, 3.68, 0.1, lit);
      for (let k = 0; k < 8; k++)
        f(u, 4.7 + 0.31 * k, 0.38, 0.23, 0.1, 0.05, 0xca995f);
    }
    f(a * 3.57, 4.45, 0.22, 0.56, 3.26, 0.2, lit);
    for (let k = 0; k < 10; k++)
      f(a * 3.57, 4.7 + 0.28 * k, 0.36, 0.23, 0.12, 0.05, 0xb58562);
    planter(-7.6, 35 + a * 3.28);
    for (let j = 0; j < 3; j++) {
      f(a * 2.55, 0.2, -1.65 - 3 * j, 0.38, 3.81, 0.48, ivory);
      f(a * 2.28, 2.36, -1.65 - 3 * j, 0.24, 0.64, 0.3, lit);
    }
    f(2.15 * a, 0.21, -5, 0.92, 0.58, 3, 0x985636);
    f(2.6 * a, 0.68, -5, 0.14, 0.64, 3, 0xeeab5f);
    f(2.75 * a, 0.235, 1.91, 0.1, 0.035, 3.7, lit);
    shine(-8, 4, 35 + a * 6, "#ffad36", 2);
    barrier(-14, 35 + a * 6.8, 10, 7.8);
    barrier(-8.4, 35 + a * 4.55, 1.05, 1.32);
    barrier(-7.6, 35 + a * 3.28, 0.65, 0.65);
    barrier(-14, 35 + a * 2.45, 6, 1.48);
  }
  barrier(-19, 35, 0.3, 6);
  f(0, 3.97, 1, 8.9, 0.36, 2.8, ivory);
  f(0, 3.89, 1.5, 8, 0.08, 1.33, lit);
  for (let j = 0; j < 6; j++) {
    let u = (j - 2.5) * 1.03;
    f(u, 4.44, 0.17, 0.86, 3.28, 0.35, 0x553e41);
    for (let k = 0; k < 6; k++)
      f(
        u,
        4.5 + k * 0.53,
        0.38,
        0.63,
        0.535,
        0.08,
        [0xeaff71, 0xc6ee6f, 0x96cf62, 0x91ae7b, 0x869c91, 0x778f90][k],
      );
  }
  f(0, 7.89, 0.25, 7.94, 0.1, 0.38, lamp);
  printBoard(
    g,
    -8.52,
    8.54,
    35,
    Math.PI / 2,
    7.88,
    1.08,
    "YOGYAKARTA",
    null,
    "#ffbd16",
  );
  f(0, 9.09, 0.23, 1.82, 1.64, 0.43, lit);
  stationClock = printBoard(g, -8.5, 9.9, 35, Math.PI / 2, 1.43, 1.43);
  shine(-8, 9.9, 35, "#ffcc73", 3);
  guest(-7, 41, 2.8, 0x345583, 0x15b9ab);
  box(-6.87, 0.24, 41.63, 0.32, 0.59, 0.48, 0x166b7a);
  box(-6.87, 0.8, 41.63, 0.05, 0.36, 0.05, ink);
  guest(-6.85, 28.9, 0.42, 0xb64636, 0xf64880);
});

function sheltered(x, z) {
  return (
    (x < -6.6 && x > -19 && Math.abs(z - 35) < 4.2) ||
    (x > -11.4 && x < -8.4 && Math.abs(z - 16) < 1.95) ||
    (x > 7.4 && x < 17 && z < -13 && z > -21) ||
    (x < -9.5 && x > -18.5 && z < -12.5 && z > -21.5)
  );
}
