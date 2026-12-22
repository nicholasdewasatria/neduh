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
  const texture = new T.CanvasTexture(page);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  return new T.MeshBasicMaterial({ map: texture });
}
const stationPrint = stationSheet();
function forecourt([x, z, name], g) {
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
  const canopy = [0, 0, 1024, 128],
    tower = [0, 144, 320, 812];
  part(3.85, 4.33, 0, 8.5, 0.26, 15.6, stationWhite);
  part(3.85, 4.59, 0, 8.5, 1.06, 15.6, stationRed);
  part(3.85, 5.65, 0, 8.54, 0.085, 15.66, stationWhite);
  part(3.85, 4.45, 0, 8.56, 0.09, 15.68, 0xff4252);
  decal(-0.42, 5.12, -2.46, 10.45, 1.06, canopy);
  for (const s of [-1, 1]) {
    decal(3.85, 5.12, s * 7.82, 8.5, 1.06, canopy, s);
    part(4.15, 0, s * 3.28, 0.84, 4.36, 0.8, stationRed);
    part(4.15, 0.1, s * 3.28, 1, 0.67, 1.03, blue);
    for (const a of [0.85, 3.75, 6.72]) {
      part(a, 4.26, s * 4.1, 1.08, 0.1, 2.4, 0xffffff);
      part(a, 4.26, s * 1.41, 1.08, 0.1, 1.19, 0xffffff);
    }
    part(2.4, 0.04, s * 3.28, 1.1, 2, 1.34, stationWhite);
    part(1.83, 1.19, s * 3.28, 0.1, 0.59, 1.08, ink);
  }
  const side = ring ? 1 : -1;
  part(2.27, 0.02, side * 9.24, 1.68, 0.56, 2.81, slate);
  part(2.27, 0.56, side * 9.24, 1.14, 7.4, 2.43, stationRed);
  decal(1.68, 4.26, side * 9.24, 2.43, 7.4, tower);
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  g.add(new T.Mesh(geo, stationPrint));
}
for (const pump of pumps) landmark(pump[0], pump[1], (g) => forecourt(pump, g));
