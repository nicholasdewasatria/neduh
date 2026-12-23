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
  f(0, 3.01, -10, 6, 1, 0.24, 0x36324a);
  printBoard(
    g,
    -18.52,
    3.51,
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
  guest(-6.85, 44.1, 0.42, 0xb64636, 0xf64880);
});

function sheltered(x, z) {
  if (z < -104) return stationGround(x, z, true) === true;
  return (
    (x < -10.5 && x > -23.5 && Math.abs(z + 43.52) < 1.2) ||
    (x > 11.1 && x < 13.64 && z >= 30 && z <= 68.5) ||
    (x <= -19 && x >= -45 && z > 31 && z < 42.5) ||
    (x < -6.6 && x > -19 && Math.abs(z - 35) < 4.2) ||
    (x > -11.4 && x < -8.4 && Math.abs(z - 16) < 1.95) ||
    (x > 7.4 && x < 17 && z < -13 && z > -21) ||
    (x < -9.5 && x > -18.5 && z < -12.5 && z > -21.5)
  );
}
// Shopfronts and covered arcade run south from the station.
landmark(9, 52, (g) => {
  const green = 0x175345;
  for (let i = 0; i < 7; i++) {
    const z = 32.8 + i * 5.48,
      c = [0xe4b788, 0xf5d5af, 0xb99887, 0xffdfa4][i % 4],
      h = 6.6 + (i % 3) * 0.64;
    box(16.8, 0.18, z, 6.4, h, 5.43, c);
    barrier(16.8, z, 6.4, 5.43);
    box(13.5, 0.32, z, 0.22, 2.92, 5.1, i % 2 ? 0xffce86 : 0xffecae);
    box(12.42, 3.22, z, 2.5, 0.33, 5.48, 0x5d282e);
    for (let j = 0; j < 3; j++) {
      box(
        11.13 + j * 0.29,
        3.41 + j * 0.23,
        z,
        0.43,
        0.27,
        5.46,
        i % 2 ? 0xa54b3a : 0x722a2d,
      );
      box(13.52, 4.33, z + (j - 1) * 1.56, 0.2, 1.66, 1.15, green);
      box(
        13.38,
        4.5,
        z + (j - 1) * 1.56,
        0.12,
        1.32,
        0.74,
        j === i % 3 ? 0x23334a : 0xffbf61,
      );
      for (let k = 0; k < 4; k++)
        box(
          13.3,
          4.61 + 0.32 * k,
          z + (j - 1) * 1.56,
          0.06,
          0.045,
          0.74,
          0x633539,
        );
    }
    box(13.46, h - 0.26, z, 0.59, 0.33, 5.5, cream);
    box(11.67, 0, z - 2.63, 0.46, 3.26, 0.51, c);
    barrier(11.67, z - 2.63, 0.46, 0.51);
    box(11.67, 0, z - 2.63, 0.65, 0.62, 0.72, 0x78584c);
    box(11.34, 2.34, z - 2.63, 0.38, 0.56, 0.34, lamp);
    box(11.34, 2.9, z - 2.63, 0.5, 0.09, 0.44, ink);
    shine(10.97, 2.45, z - 2.63, "#ff9935", 2);
    for (const a of [-1, 1])
      box(13.31, 0.2, z + a * 2.31, 0.25, 3, 0.24, 0x593334);
    if (i % 2 === 0) planter(12.32, z - 1.95);
    box(12.86, 0.13, z, 1, 0.62, 4.1, 0x854735);
    for (let j = -1; j <= 1; j++) {
      const u = z + j * 1.28,
        cloth = [0x204e89, 0xaa342c, 0x147767][j + 1];
      box(12.9, 2.03, u, 0.1, 0.69, 0.062, ink);
      box(12.87, 0.97, u, 0.29, 1.09, 0.74, cloth);
      box(12.85, 1.62, u, 0.32, 0.35, 1.04, cloth);
      for (let k = 0; k < 9; k++)
        box(
          12.69,
          1.1 + 0.31 * (k % 3),
          u + Math.floor(k / 3) * 0.22 - 0.24,
          0.05,
          0.088,
          0.1,
          k % 2 ? cream : gold,
        );
    }
  }
  for (const [z, word] of [
    [36, "BAKPIA"],
    [51, "BATIK"],
    [62, "KOPI"],
  ]) {
    printBoard(
      g,
      11.65,
      2.94,
      z,
      Math.PI,
      1.68,
      0.64,
      word,
      "#592625",
      "#ffe5a4",
    );
    box(11.65, 3.24, z, 0.08, 0.56, 0.08, ink);
  }
  // Short strands of paper lanterns beneath the arcade roof.
  for (let z = 33; z <= 69; z += 2) {
    const h = 2.95 + 0.18 * Math.cos(z * 0.84);
    box(11.18, h + 0.44, z, 0.034, 0.55, 0.034, ink);
    box(11.18, h, z, 0.36, 0.47, 0.36, z % 6 === 1 ? 0xef5743 : 0xffbc62);
    box(11.18, h + 0.05, z, 0.38, 0.025, 0.38, 0xa33832);
    box(11.18, h + 0.195, z, 0.38, 0.052, 0.38, lamp);
    box(11.18, h - 0.07, z, 0.16, 0.095, 0.16, ink);
  }
  for (let z = 49; z <= 68; z += 4) {
    box(12.92, 0.22, z, 0.15, 2.7, 0.17, 0xffdf91);
    shine(12.66, 1.71, z, "#ff9a33", 2);
  }
  for (let j = 0; j < 3; j++)
    box(9.66 + 0.08 * j, 0.016, 51, 0.062, 0.02, 41, 0xffb02d);
  for (let z = 32; z < 72; z += 6) {
    const post = z === 50 ? 5.64 : 6.41;
    pole(post, z);
    barrier(post, z, 0.35, 0.35);
    box(6.21, 0.01, z + 1, 0.16, 0.78, 0.16, green);
    box(6.21, 0.79, z + 1, 0.17, 0.1, 0.17, gold);
    if (z === 50) continue;
    tree(6.92, z + 2);
    barrier(6.92, z + 2, 0.58, 0.58);
  }
  for (const z of [35, 49.8, 57, 63, 68]) {
    const x = z === 49.8 ? 6.62 : 7.16;
    barrier(x, z, 0.78, 1.88);
    for (let j = 0; j < 4; j++) {
      box(x - 0.29 + 0.18 * j, 0.49, z, 0.155, 0.09, 1.98, 0x944723);
      box(x - 0.35, 0.64 + j * 0.145, z, 0.11, 0.11, 1.98, 0x8e482a);
    }
    for (const a of [-1, 1]) {
      box(x, 0.02, z + 0.86 * a, 0.6, 0.48, 0.09, ink);
      box(x - 0.38, 0.42, z + 0.86 * a, 0.12, 0.83, 0.13, ink);
      box(x, 0.81, z + 0.86 * a, 0.81, 0.09, 0.13, ink);
      box(x + 0.33, 0.49, z + 0.86 * a, 0.1, 0.34, 0.13, ink);
    }
  }
  const sx = 7.13,
    sz = 52.6;
  box(sx, 0.02, sz, 0.15, 3.75, 0.15, green);
  box(sx, 3.76, sz, 0.19, 0.28, 0.19, gold);
  box(sx, 3.02, sz, 3.12, 0.77, 0.13, green);
  printBoard(
    g,
    sx,
    3.4,
    sz - 0.08,
    Math.PI,
    3.04,
    0.7,
    "JL. MALIOBORO",
    "#064c38",
    "#fffadd",
  );
  for (let j = -2; j <= 2; j++)
    box(sx + j * 0.32, 3.84, sz, 0.19, 0.18 + 0.11 * (j % 2 === 0), 0.14, gold);
  barrier(sx, sz, 0.2, 0.2);
  for (const x of [7.95, 10.87]) {
    for (let j = 0; j < 6; j++) {
      const w = 0.68 * Math.sqrt(1 - ((j - 2.5) / 3) ** 2);
      box(x, 0.02 + j * 0.112, 49.85, w, 0.115, w, 0x928b88);
    }
    barrier(x, 49.85, 0.52, 0.52);
  }
  guest(9.19, 58.75, 0.1, 0x26689a, 0x13b9b3);
  guest(10.13, 58.85, 0, 0xe36a54, 0xeb427b);
  guest(9.3, 65, 3, 0x984b72, 0xd52254);
  // Busker under the eaves.
  box(11.84, 0, 54, 0.53, 0.52, 0.57, 0x954329);
  box(11.84, 0.5, 54, 0.42, 0.67, 0.47, 0x56395c);
  box(11.84, 1.17, 54, 0.49, 0.43, 0.46, 0xf4aa68);
  box(11.84, 1.5, 54, 0.52, 0.21, 0.5, ink);
  for (const a of [-1, 1])
    box(11.47, 0.03, 54 + 0.14 * a, 0.21, 0.61, 0.18, ink);
  box(11.49, 0.73, 54, 0.21, 0.49, 0.52, 0xea8331);
  box(11.45, 0.91, 53.51, 0.13, 0.12, 0.91, 0x803d25);
  box(11.36, 0.91, 54, 0.07, 0.14, 0.14, dark);
  // Andong beside the promenade.
  const wood = 0x995032;
  box(4.43, 0.61, 54.3, 1.47, 0.6, 1.79, 0xffa713);
  box(4.43, 1.12, 54.3, 1.49, 0.14, 1.81, ink);
  box(4.43, 2.2, 54.3, 1.64, 0.22, 2.1, ink);
  for (const a of [-1, 1]) {
    box(4.43 + a * 0.68, 1.2, 53.56, 0.1, 1, 0.1, ink);
    box(4.43 + a * 0.68, 1.2, 55.08, 0.1, 1, 0.1, ink);
    box(4.43 + a * 0.41, 0.78, 55.79, 0.08, 0.1, 2.23, gold);
    for (let j = 0; j < 18; j++) {
      const angle = (j * Math.PI) / 9;
      box(
        4.43 + a * 0.81,
        0.53 + 0.54 * Math.sin(angle),
        54.1 + 0.54 * Math.cos(angle),
        0.17,
        0.16,
        0.2,
        gold,
      );
    }
    for (let j = -1; j <= 1; j++)
      box(4.43 + a * 0.81, 0.56 + j * 0.34, 54.1, 0.08, 0.06, 0.91, wood);
    box(4.43 + a * 0.81, 0.1, 54.1, 0.09, 1.05, 0.09, gold);
    for (const b of [-1, 1])
      box(4.43 + a * 0.19, 0.02, 56.33 + b * 0.47, 0.15, 0.88, 0.15, wood);
  }
  box(4.43, 0.81, 56.33, 0.61, 0.67, 1.48, wood);
  box(4.43, 1.27, 56.91, 0.46, 0.59, 0.44, wood);
  box(4.43, 1.64, 57.14, 0.46, 0.38, 0.72, wood);
  box(4.43, 1.61, 57.5, 0.41, 0.28, 0.2, ink);
  for (const a of [-1, 1])
    box(4.43 + a * 0.15, 1.98, 56.98, 0.1, 0.22, 0.14, wood);
  box(4.43, 1.4, 56.65, 0.3, 0.54, 0.13, dark);
  box(4.43, 0.55, 55.6, 0.23, 0.76, 0.15, dark);
  barrier(4.43, 55.55, 1.78, 4.16);
});
// Gently bowed portal, drawn as one textured mesh. Its back is visible from the avenue.
// Campus model uses its original local coordinates; move collision and light anchors too.
const campusOffset = campusZ + 36;
const firstCampusWall = solid.length,
  firstCampusLamp = lights.length;
landmark(campusX - 15, campusZ, (g) => {
  g.position.x = campusX;
  g.position.z = campusOffset;
  // Both lips and end caps follow the fascia even at a grazing angle from Ring Road.
  function bow(geometry) {
    const p = geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / 11.6;
      p.setZ(i, p.getZ(i) + 1.32 * u * u);
      p.setY(i, p.getY(i) + 0.94 * u * u);
    }
    geometry.computeVertexNormals();
    return geometry;
  }
  const face = document.createElement("canvas");
  face.width = 2048;
  face.height = 144;
  const c = face.getContext("2d");
  const gradient = c.createLinearGradient(0, 0, 0, 144);
  gradient.addColorStop(0, "#bbc7d5");
  gradient.addColorStop(0.16, "#edf2fa");
  gradient.addColorStop(0.62, "#fff7df");
  gradient.addColorStop(1, "#cec9bd");
  c.fillStyle = gradient;
  c.fillRect(0, 0, 2048, 144);
  c.textAlign = "center";
  c.font = "bold 96px Arial";
  const name = "UNIVERSITAS ISLAM INDONESIA";
  c.save();
  c.translate(1024, 104);
  c.scale(1630 / c.measureText(name).width, 1);
  c.fillStyle = "#aa9881";
  c.fillText(name, 3, 6);
  c.fillStyle = "#132453";
  c.fillText(name, 1, 3);
  c.fillStyle = "#144589";
  c.fillText(name, 0, 0);
  c.restore();
  for (const a of [132, 1916]) {
    c.fillStyle = "#102870";
    c.strokeStyle = "#e9ba42";
    c.lineWidth = 3;
    c.beginPath();
    c.roundRect(a - 45, 9, 90, 126, 10);
    c.fill();
    c.stroke();
    c.fillStyle = "#fbd24a";
    c.beginPath();
    c.arc(a, 48, 31, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#132974";
    c.lineWidth = 4;
    for (const side of [-1, 1]) {
      c.beginPath();
      c.moveTo(a + side * 6, 27);
      c.lineTo(a + side * 18, 41);
      c.lineTo(a + side * 5, 54);
      c.lineTo(a + side * 5, 80);
      c.stroke();
      c.fillRect(a + side * 12 - 3, 65, 6, 39);
    }
    c.fillRect(a - 3, 25, 6, 79);
    c.font = "bold 16px Arial";
    c.fillText("UII", a, 125);
  }
  const map = new T.CanvasTexture(face);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const front = new T.Mesh(
    bow(new T.PlaneGeometry(23.2, 1.68, 40, 1)),
    new T.MeshBasicMaterial({ map }),
  );
  const backing = new T.Mesh(
    bow(new T.BoxGeometry(23.2, 1.73, 0.84, 40, 1, 1)),
    new T.MeshBasicMaterial({ color: 0xada9a3 }),
  );
  front.position.set(-7.48, 6.32, -36);
  backing.position.set(-7.92, 6.32, -36);
  front.rotation.y = backing.rotation.y = Math.PI / 2;
  g.add(front, backing);
  for (let a of [-1, 1]) {
    const z = -36 + a * 9.35;
    box(-7.05, 0, z, 1.24, 6.24, 1.3, 0xe5ddd0);
    barrier(-7.05, z, 1.92, 1.92);
    box(-7.05, 0.06, z, 1.83, 0.63, 1.94, slate);
    box(-7.05, 0.69, z, 1.94, 0.12, 2, cream);
    box(-6.36, 0.8, z, 0.58, 4.88, 1.31, 0x205237);
    for (let j = 0; j < 18; j++) {
      const u = Math.sin(3.7 * j),
        v = Math.cos(2.5 * j);
      box(
        -6.92 + 0.46 * v,
        0.74 + j * 0.265,
        z + u * 0.64,
        0.94,
        0.86,
        1.04,
        [0x183f34, 0x2a633f, 0x467332, 0x355534][j % 4],
      );
      for (let k = 0; k < 3; k++) {
        const petal =
          a > 0
            ? [0xe94625, 0xf89839, 0xf45927]
            : [0xf063a6, 0xec3e91, 0xffb3d9];
        box(
          -6.015 + 0.054 * v,
          0.98 + j * 0.255 + 0.11 * k,
          z + 0.66 * u + 0.15 * (k - 1),
          0.15,
          0.14,
          0.16,
          petal[k],
        );
      }
    }
    box(-6.06, 0.17, z, 0.25, 0.18, 1.3, lamp);
    shine(-5.92, 0.59, z, "#ffb052", 1.5);
    shine(-6.4, 6.15, z, "#fff0bd", 1.2);
    for (let j = 0; j < 6; j++) {
      const x = -12.7 - j * 4.46;
      box(x, 0.2, z, 0.57, 5, 0.59, 0x47322b);
      barrier(x, z, 0.6, 0.6);
      for (let k = 0; k < 7; k++)
        box(
          x + Math.sin(k * 3.7) * 1.93,
          3.87 + Math.cos(k * 3.5) + k * 0.48,
          z + Math.cos(k * 2.7) * 1.66,
          3.6,
          2.78,
          3.5,
          [0x193a32, 0x1b4e39, 0x385837, 0x346441][(k + j) % 4],
        );
      const pz = -36 + 6 * a;
      box(x, 0.2, pz, 0.14, 3.31, 0.14, 0x21343d);
      box(x, 3.35, pz, 0.46, 0.57, 0.46, lamp);
      box(x, 3.91, pz, 0.68, 0.13, 0.68, ink);
      shine(x, 3.6, pz, "#ffb040", 2);
      barrier(x, pz, 0.17, 0.17);
    }
  }
  // A campus wayfinding marker facing riders from the interchange.
  box(-9, 0.03, -21, 5.4, 0.56, 2.16, slate);
  box(-9, 0.59, -21, 4.6, 3.86, 0.94, 0x142c6a);
  box(-9, 4.45, -21, 4.83, 0.16, 1.03, gold);
  box(-9, 0.73, -20.51, 4.6, 0.1, 0.09, gold);
  printBoard(g, -9, 2.95, -20.51, 0, 3.86, 1.99, "UII", "#132d69", "#ffcf45");
  printBoard(
    g,
    -9,
    1.32,
    -20.5,
    0,
    4.3,
    0.63,
    "KAMPUS TERPADU",
    "#132d69",
    "#fff2c3",
  );
  for (const s of [-1, 1]) {
    box(-7.6, 0.1, -36 + s * 16, 1.67, 0.57, 9, 0x505063);
    box(-7.6, 0.66, -36 + s * 16, 1.49, 0.58, 9, 0x255536);
    box(-7, 0.35, -36 + s * 16, 0.55, 0.07, 8.9, lamp);
    for (let i = 0; i < 7; i++)
      box(
        -7.17,
        1.12,
        -36 + s * (12 + i * 1.26),
        0.61,
        0.22 + 0.12 * Math.sin(i),
        1.11,
        i % 2 ? 0x75a63e : 0x893e4d,
      );
    // Shaded faculty wings behind the tree-lined avenue.
    const side = -36 + s * 14;
    box(-25, 0, side, 24, 5.6, 6, 0x858086);
    box(-25, 5.58, side, 25, 0.45, 7, 0x404362);
    for (let i = 0; i < 10; i++) {
      const x = -14.5 - i * 2.31;
      box(
        x,
        0.42,
        side - s * 3.1,
        1.71,
        2.13,
        0.28,
        i % 3 ? 0x314357 : 0xc39868,
      );
      box(x, 3.42, side - s * 3.1, 1.73, 1.44, 0.28, i % 4 ? 0x253852 : lamp);
    }
    // Side facing the Ring Road.
    for (let j = 0; j < 8; j++) {
      const bx = -14.6 - j * 2.93;
      box(bx, 0, side + s * 3.14, 0.32, 5.5, 0.43, cream);
      for (const h of [0.81, 3.38])
        box(
          bx - 1.17,
          h,
          side + s * 3.08,
          1.69,
          1.57,
          0.18,
          (j + Math.floor(h)) % 3 ? 0x334569 : 0xffca81,
        );
    }
    for (const dz of [-1.5, 1.5]) {
      box(-12.92, 0.6, side + dz, 0.2, 4.6, 1.68, 0x233354);
      box(-12.81, 3.2, side + dz, 0.14, 1.76, 1.31, 0xeeb874);
    }
    box(-24, 0.1, -36 + s * 7.98, 26, 0.13, 2, 0x736861);
    for (let i = 0; i < 13; i++)
      box(
        -11.5 - i * 2,
        0.22,
        -36 + s * 6.94,
        2,
        0.125,
        0.14,
        i % 2 ? cream : slate,
      );
    for (let i = 0; i < 6; i++) {
      box(-12.5 - i * 4.3, 0.1, -36 + s * 1.39, 0.34, 0.37, 0.17, blue);
      box(-12.5 - i * 4.3, 0.35, -36 + s * 1.39, 0.37, 0.09, 0.19, lamp);
    }
  }
  shine(-9, 1.02, -20.05, "#ffbc60", 2);
  box(-21, 0.19, -36, 29.9, 0.05, 14, 0x464257);
  box(-8, 0.24, -36, 1.46, 0.026, 14, 0xa05544);
  box(-8, 0.27, -36, 1.52, 0.01, 2.65, slate);
  for (const s of [-1, 1])
    box(-8, 0.286, -36 + s * 1.23, 1.48, 0.02, 0.16, cream);
  for (let j = -2; j <= 2; j++)
    box(-8, 0.269, -36 + j * 0.32, 0.21, 0.02, 0.22, cream);
  for (let j = 0; j < 26; j++)
    box(-9 - j, 0.243, -36, 0.024, 0.01, 13, 0x48404a);
  box(-22.5, 0.24, -36, 26, 0.24, 2.5, 0xb5af95);
  barrier(-22.5, -36, 26, 2.5);
  for (let j = 0; j < 26; j++) {
    box(-10 - j, 0.48, -36, 0.99, 0.28, 2.27, 0x46702e);
    for (const a of [-1, 1])
      box(
        -10 - j,
        0.69,
        -36 + a * 0.76,
        0.94,
        0.24 + 0.17 * Math.cos(j * 3),
        0.67,
        j % 6 < 3 ? 0x81a62b : 0x913c56,
      );
  }
  for (const x of [-13, -23, -33]) {
    box(x, 0.54, -36, 0.43, 3.23, 0.43, 0x8a5931);
    for (let j = 0; j < 8; j++) {
      const t = (j * Math.PI) / 4;
      for (let k = 0; k < 5; k++)
        box(
          x + 0.43 * k * Math.cos(t),
          3.61 + 0.6 * Math.sin(k * 0.95),
          -36 + 0.43 * k * Math.sin(t),
          0.69,
          0.28,
          0.69,
          k % 2 ? 0x61752b : 0x394e22,
        );
    }
  }
  // Across the street, warm windows face the campus.
  printBoard(
    g,
    7.59,
    3.23,
    -36,
    -Math.PI / 2,
    5.75,
    0.87,
    "WARMINDO",
    "#992734",
    "#ffe39d",
  );
  for (let j = 0; j < 5; j++) {
    const z = -40 + j * 1.93;
    box(7.8, 0.26, z, 0.21, 2.35, 1.83, 0xffb45a);
    box(7.66, 0.57, z, 0.12, 0.64, 1.81, 0x723935);
    box(7.08, 2.68, z, 1.68, 0.19, 1.91, j % 2 ? 0xef472d : cream);
  }
  // Gold dome and illuminated colonnade at the end of the campus walk.
  box(-41, 0.19, -36, 8, 6.18, 13, 0xe8c898);
  for (const s of [-1, 1]) {
    box(-40, 0, -36 + s * 9, 7, 5.76, 5.45, 0xc69d78);
    for (let j = 0; j < 4; j++)
      box(
        -40,
        5.76 + j * 0.58,
        -36 + s * 9,
        8 - j * 1.72,
        0.62,
        6.4 - j * 1.4,
        0x195250,
      );
    for (let j = -1; j <= 1; j++)
      box(-36.42, 1, -36 + s * 9 + j * 1.37, 0.23, 3.95, 0.89, 0x38415b);
  }
  barrier(-41, -36, 8, 13);
  box(-36.95, 0.28, -36, 0.14, 5.1, 12.5, 0xffc46b);
  for (let j = -4; j <= 4; j++) {
    box(-36.8, 0.31, -36 + j * 1.44, 0.3, 5.34, 0.3, cream);
    box(-36.87, 0.29, -36 + j * 1.44 + 0.67, 0.2, 3.1, 0.79, 0x563942);
  }
  box(-41, 6.3, -36, 9, 0.35, 13.7, cream);
  for (let j = 0; j < 12; j++) {
    const w = 7.75 * Math.sqrt(1 - (j / 12) ** 2);
    for (let k = -4; k <= 4; k++)
      box(
        -41,
        6.65 + j * 0.293,
        -36 + (k * w) / 9,
        w * Math.sqrt(1 - (k / 4.6) ** 2),
        0.3,
        w / 9 + 0.005,
        k === -2 ? 0xffdc72 : j < 5 ? 0xe69819 : 0xffc549,
      );
  }
  box(-41, 10.1, -36, 0.12, 0.98, 0.12, lamp);
  shine(-38, 9.2, -36, "#ffb435", 3);
  box(-17, 3.05, -43.52, 13, 0.24, 2.42, 0x253245);
  for (const x of [-11, -15, -19, -23]) {
    box(x, 0.2, -44, 0.17, 2.9, 0.17, ink);
    box(x, 2.85, -43.5, 1, 0.2, 0.3, lamp);
    barrier(x, -44, 0.2, 0.2);
  }
  guest(-10.7, -28.48, -1.6, 0x3162a1, 0x22acbb);
  guest(-11.7, -28.72, -1.4, 0xc24934, 0xff5784);
});

for (let i = firstCampusWall; i < solid.length; i++) {
  solid[i][0] += campusX;
  solid[i][1] += campusOffset;
}
for (let i = firstCampusLamp; i < lights.length; i++) {
  lights[i][0] += campusX;
  lights[i][2] += campusOffset;
}
landmark(-20, -36, (g) => {
  for (let i = 0; i < 4; i++) {
    const x = -11 - i * 9;
    box(x, 0, -42, 8, 4 + (i % 2) * 2, 6, slate);
    box(x, 2.8, -38, 8, 0.32, 3, 0x536780);
    for (let j = -1; j <= 1; j++)
      box(x + j * 2, 0.6, -38.94, 1.7, 1.9, 0.12, j ? lamp : blue);
    barrier(x, -42, 8, 6);
  }
  printBoard(
    g,
    -11,
    3.6,
    -38.8,
    0,
    6,
    1,
    "JL. AM SANGAJI",
    "#275551",
    "#ffefcc",
  );
});
