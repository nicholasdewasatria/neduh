// One shared forecourt layout. Local a goes into the site, b runs along the road.
const stationRed = 0xe4142c,
  stationWhite = 0xf6f7ff;
const grades = [
  ["Pertalite", 10000, "#008556"],
  ["Pertamax", 13000, "#0752ac"],
  ["Pertamax Turbo", 15000, "#e0172d"],
];
function fuelMark(c, x, y, size) {
  c.save();
  c.translate(x, y);
  c.scale(size / 100, size / 100);
  for (const [color, path] of [
    [
      "#009fdb",
      [
        [0, 39],
        [50, 39],
        [34, 68],
        [0, 91],
      ],
    ],
    [
      "#86c832",
      [
        [9, 5],
        [44, 5],
        [59, 32],
        [24, 32],
      ],
    ],
    [
      "#ef182b",
      [
        [65, 5],
        [100, 5],
        [65, 68],
        [39, 68],
        [55, 39],
        [46, 39],
      ],
    ],
  ]) {
    c.fillStyle = color;
    c.beginPath();
    for (const [u, v] of path) c.lineTo(u, v);
    c.fill();
  }
  c.restore();
}
function stationSheet() {
  const page = document.createElement("canvas");
  page.width = page.height = 1024;
  const c = page.getContext("2d");
  const rect = (x, y, w, h, color) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const label = (word, x, y, w, size, color) => {
    c.fillStyle = color;
    c.font = "900 " + size + "px Arial";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(word, x, y, w);
  };
  const red = "#ec1326",
    navy = "#152039";
  rect(0, 0, 1024, 128, red);
  rect(0, 0, 560, 128, "#fff");
  c.fillStyle = "white";
  c.beginPath();
  c.moveTo(559, 0);
  c.lineTo(625, 0);
  c.lineTo(559, 128);
  c.fill();
  fuelMark(c, 24, 12, 106);
  label("PERTAMINA", 350, 68, 418, 77, navy);
  label("PASTI PAS!", 828, 66, 310, 55, "white");
  rect(0, 144, 320, 812, red);
  rect(0, 144, 320, 272, "white");
  fuelMark(c, 61, 157, 198);
  label("PERTAMINA", 160, 375, 291, 54, navy);
  label("PASTI PAS!", 160, 461, 267, 44, "white");
  grades.forEach(([name, price, color], i) => {
    const y = 514 + i * 116;
    rect(12, y, 296, 107, color);
    label(name.toUpperCase(), 160, y + 23, 272, 30, "white");
    rect(20, y + 44, 280, 56, "#101520");
    label(price.toLocaleString("id-ID"), 160, y + 76, 240, 55, "#ffca64");
  });
  label("24 JAM", 160, 907, 263, 45, "white");
  // Two overhead lane boards and the pump display share the fascia texture.
  for (let i = 0; i < 2; i++) {
    const y = 150 + i * 186;
    rect(344, y, 474, 174, "white");
    rect(350, y + 6, 143, 162, red);
    label(String(i + 1), 421, y + 94, 118, 141, "white");
    grades.forEach(([name, , color], j) => {
      rect(500, y + 6 + 55 * j, 312, 51, color);
      label(name.toUpperCase(), 656, y + 33 + 55 * j, 283, 32, "white");
    });
  }
  rect(344, 530, 360, 422, "#fbfbfe");
  rect(356, 548, 336, 166, navy);
  for (const [word, value, y] of [
    ["RUPIAH", "0", 592],
    ["LITER", "0.000", 668],
  ]) {
    label(word, 416, y, 85, 24, "white");
    rect(473, y - 33, 204, 62, "#c5dfd5");
    label(value, 575, y, 186, 51, navy);
  }
  grades.forEach(([, , color], i) => rect(355 + 113 * i, 727, 108, 27, color));
  fuelMark(c, 486, 771, 78);
  label("PERTAMINA", 524, 862, 300, 39, navy);
  rect(344, 910, 360, 42, red);
  rect(716, 532, 296, 85, "#ffcb13");
  label("bright", 864, 576, 252, 82, "#dd2316");
  rect(716, 632, 296, 85, navy);
  label("TOILET", 864, 676, 240, 55, "white");
  rect(716, 732, 296, 85, red);
  label("MASUK", 864, 777, 252, 58, "white");
  rect(716, 832, 296, 85, navy);
  label("KELUAR", 864, 876, 257, 58, "white");
  const texture = new T.CanvasTexture(page);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  return new T.MeshBasicMaterial({ map: texture });
}
const stationPrint = stationSheet();
// Return null off site so the regular road rules apply.
function stationGround(x, z, roofOnly = false) {
  if (z > -104 || z < -2034 || (z < -171 && z > -1512)) return null;
  for (const [px, pz] of pumps) {
    const ring = pz === -160;
    const a = ring ? pz - z : x - px,
      b = ring ? x - px : z - pz;
    if (roofOnly) {
      if (a >= -0.4 && a < 8.1 && Math.abs(b) < 7.8) return true;
      continue;
    }
    if (a < 0 || a > 8.35 || Math.abs(b) > 10.9) continue;
    if (Math.abs(a - 2.27) < 1.5 && Math.abs(b - (ring ? 9.24 : -9.24)) < 1.68)
      return false;
    if (Math.abs(b) > 8.1) continue;
    if (a > 0.65 && a < 6.12 && Math.abs(Math.abs(b) - 3.28) < 1.18)
      return false;
    if (Math.abs(a - 1.88) < 0.5 && Math.abs(b - 1.88) < 0.52) return false;
    if (Math.abs(b) > 7.12 && (a < 1.05 || a > 4.12)) return false;
    return a < 7.26;
  }
  return null;
}
function forecourt([x, z], g) {
  const ring = z === -160;
  const at = (a, y, b) => (ring ? [x + b, y, z - a] : [x + a, y, z + b]);
  const part = (a, y, b, w, h, d, color) =>
    box(...at(a, y, b), ring ? d : w, h, ring ? w : d, color);
  const points = [],
    uv = [],
    indices = [];
  // All printed faces of a station use one mesh, including the two side fascias.
  function decal(a, y, b, width, height, [u, v, w, h], side = 0) {
    const base = points.length / 3;
    for (const [dx, dy] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      points.push(
        ...at(
          a + (side * width * dx) / 2,
          y + (height * dy) / 2,
          b + (side ? 0 : (width * dx) / 2),
        ),
      );
      uv.push(
        (u + 1 + ((dx + 1) * (w - 2)) / 2) / 1024,
        1 - (v + 1 + ((1 - dy) * (h - 2)) / 2) / 1024,
      );
    }
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }

  // The Magelang lot has a shallow rear wall along the UTY campus.
  const compact = z === -115;
  part(4, -0.06, 0, 8, 0.1, 16.2, 0x788498);
  for (const s of [-1, 1]) {
    for (const b of [2.06, 4.5, 7.63])
      part(3.24, 0.045, s * b, 6.45, 0.01, 0.064, 0xf5deb0);
    part(0.62, 0, s * 7.53, 0.085, 1.32, 0.085, slate);
    part(0.62, 1.32, s * 7.53, 0.13, 0.51, 1.48, stationWhite);
    decal(0.54, 1.575, s * 7.53, 1.42, 0.45, [716, s < 0 ? 732 : 832, 296, 85]);
    // Break the edge of the apron with a planted kerb.
    part(6.28, 0, s * 7.8, 3.5, 0.28, 0.65, cream);
    part(6.28, 0.28, s * 7.8, 3.45, 0.57, 0.59, 0x205745);
  }
  part(8.16, 0, 0, 0.3, 1.35, 16, 0x858a9f);
  part(8.16, 1.35, 0, 0.34, 0.14, 16, stationRed);
  const depth = compact ? 0.3 : 2.8;
  part(8 + depth / 2, 0, 0, depth, 3.45, 11.6, stationWhite);
  part(7.96, 2.55, 0, 0.4, 0.88, 11.9, stationRed);
  part(7.73, 2.55, 0, 0.76, 0.08, 11.98, stationWhite);
  decal(7.73, 3, -1.8, 3.32, 0.77, [716, 532, 296, 85]);
  decal(7.73, 3, 4.21, 2.34, 0.66, [716, 632, 296, 85]);
  part(7.93, 0.16, 4.21, 0.18, 2.31, 1.52, 0x284164);
  part(7.78, 1, 4.68, 0.13, 0.12, 0.12, cream);
  for (let i = 0; i < 5; i++) {
    const b = -4.55 + i * 1.59;
    part(7.92, 0.16, b, 0.19, 2.31, 1.55, ink);
    part(7.8, 0.22, b, 0.095, 2.16, 1.42, i === 2 ? 0xffe4a8 : 0xffbf72);
    if (i === 2) part(7.71, 0.2, b, 0.1, 2.25, 0.07, slate);
    else
      for (let j = 0; j < 2; j++) {
        part(
          7.7,
          0.37 + j * 0.47,
          b,
          0.1,
          0.28,
          1.4,
          i % 2 ? 0xca644a : 0x347584,
        );
        part(7.67, 0.34 + j * 0.47, b, 0.1, 0.07, 1.45, ink);
      }
  }
  shine(...at(7.4, 2.38, -1.45), "#ffa05c", 2.3);
  const canopy = [0, 0, 1024, 128],
    tower = [0, 144, 320, 812];
  part(3.85, 4.33, 0, 8.5, 0.26, 15.6, stationWhite);
  part(3.85, 4.59, 0, 8.5, 1.06, 15.6, stationRed);
  part(3.85, 5.65, 0, 8.54, 0.085, 15.66, stationWhite);
  part(3.85, 4.45, 0, 8.56, 0.09, 15.68, 0xff4252);
  decal(-0.42, 5.12, -2.46, 10.45, 1.06, canopy);
  for (const s of [-1, 1]) {
    decal(3.85, 5.12, s * 7.82, 8.5, 1.06, canopy, s);
    shine(...at(0.85, 4.17, s * 4.1), "#fff6ee", 1.65);
    part(4.15, 0, s * 3.28, 0.84, 4.36, 0.8, stationRed);
    part(4.15, 0.1, s * 3.28, 1, 0.67, 1.03, blue);
    for (const a of [0.85, 3.75, 6.72]) {
      part(a, 4.26, s * 4.1, 1.08, 0.1, 2.4, 0xffffff);
      part(a, 4.26, s * 1.41, 1.08, 0.1, 1.19, 0xffffff);
    }

    const b = s * 3.28;
    part(2.35, 3.1, b, 0.16, 0.96, 2.65, ink);
    decal(2.25, 3.58, b, 2.6, 0.92, [344, s < 0 ? 150 : 336, 474, 174]);
    part(2.35, 4.06, b, 0.1, 0.29, 0.21, ink);
    part(3.4, 0.02, b, 4.8, 0.18, 1.85, 0xc4c7cf);
    part(2.4, 0.2, b, 1, 1.84, 1.39, stationWhite);
    part(2.4, 2.04, b, 1.09, 0.13, 1.55, stationRed);
    decal(1.88, 1.12, b, 1.39, 1.84, [344, 530, 360, 422]);
    for (const edge of [-1, 1]) {
      part(2.5, 0.45, b + edge * 0.94, 0.1, 1.57, 0.085, ink);
      part(2.2, 0.37, b + edge * 0.94, 0.69, 0.1, 0.085, ink);
      part(1.9, 0.39, b + edge * 0.94, 0.09, 0.78, 0.085, ink);
      part(
        1.9,
        1.17,
        b + edge * 0.87,
        0.19,
        0.38,
        0.18,
        edge < 0 ? 0x00ad64 : 0x1266ee,
      );
      part(1.26, 0.19, b + edge * 0.58, 0.095, 0.56, 0.095, 0xffbd19);
    }
    part(1.26, 0.73, b, 0.095, 0.095, 1.25, 0xffbd19);
    part(3.46, 0.2, b + 0.49, 0.29, 0.63, 0.29, stationRed);
    part(3.46, 0.83, b + 0.49, 0.16, 0.15, 0.16, ink);
  }
  // Operator on the island edge, clear of the middle lane.
  for (const s of [-1, 1]) {
    part(1.88, 0.04, 1.88 + s * 0.12, 0.25, 0.71, 0.19, ink);
    part(1.88, 0.82, 1.88 + s * 0.3, 0.24, 0.48, 0.14, stationRed);
    part(1.88, 0.7, 1.88 + s * 0.3, 0.21, 0.17, 0.14, 0xe8a676);
  }
  part(1.88, 0.75, 1.88, 0.33, 0.63, 0.51, stationRed);
  part(1.88, 1.14, 1.88, 0.35, 0.079, 0.52, stationWhite);
  part(1.88, 1.38, 1.88, 0.34, 0.35, 0.34, 0xffba83);
  part(1.88, 1.73, 1.88, 0.4, 0.13, 0.4, stationRed);
  part(1.62, 1.73, 1.88, 0.23, 0.04, 0.37, stationRed);
  const side = ring ? 1 : -1;
  part(2.27, 0.02, side * 9.24, 2.38, 0.56, 2.81, slate);
  part(2.27, 0.56, side * 9.24, 2.1, 7.4, 2.43, stationRed);
  decal(1.2, 4.26, side * 9.24, 2.43, 7.4, tower);
  for (const s of [-1, 1])
    decal(2.27, 4.26, side * 9.24 + s * 1.23, 2.1, 7.4, tower, s);
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  g.add(new T.Mesh(geo, stationPrint));
}
for (const pump of pumps) landmark(pump[0], pump[1], (g) => forecourt(pump, g));
