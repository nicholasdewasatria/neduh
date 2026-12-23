const avenues = [-52, 0, 52],
  crossroads = [-52, 0, 52, 104];
const tiles = [];
// Half widths toward Mangkubumi, Margo Utomo, Diponegoro and Sudirman.
const northSouth = (z) => (z < 0 ? 5 : 6.5);
const eastWest = (x) => (x < 0 ? 8 : 9);

const offset = (q) => Math.abs(q - 52 * Math.round(q / 52));
const edge = (x, z) => Math.abs(x) > 71 || z < -71 || z > 123;
function curb(distance, width) {
  return width + (6 - width) * clamp((Math.floor(distance) - 23) / 6, 0, 1);
}
function onPavement(x, z) {
  if (edge(x, z)) return false;
  if (Math.abs(x - 26) < 3.55 && z < -6 && z > -46) return false;
  const a = Math.abs(x),
    b = Math.abs(z);
  if (x >= 6 && x < 14 && z >= 30 && z < 72) return false;
  if (a >= 30 || b >= 30) return offset(x) > 6 && offset(z) > 6;
  return a >= curb(b, northSouth(z)) && b >= curb(a, eastWest(x));
}
// DISTRICTS
function localTile(x, z) {
  if (x === 78 && z < 52) {
    if (z !== -78) {
      box(65, 0, z, 18, 0.19, 40, 0x393856);
    }
    if (z !== -78) tiles.push({ x, z, geometry: batch() });
    return;
  }
  const inner = Math.abs(x) === 26 && Math.abs(z) === 26;
  if (inner) {
    // Keep the far edges of the block on the existing 12 m street grid.
    const sx = Math.sign(x),
      sz = Math.sign(z);
    const slab = (a, b, c, d) =>
      box(
        (sx * (a + b)) / 2,
        0,
        (sz * (c + d)) / 2,
        b - a,
        0.19,
        d - c,
        0x393856,
      );
    slab(30, 46, 6, 46);
    slab(x > 0 && z > 0 ? 14 : 6, x > 0 && z < 0 ? 22.45 : 30, 30, 46);
    if (x > 0 && z < 0) slab(29.55, 30, 30, 46);
    slab(northSouth(z), x > 0 && z < 0 ? 22.45 : 24, eastWest(x), 24);
    for (let j = 0; j < 6; j++) {
      if (x <= 0 || z >= 0)
        slab(24 + j, 25 + j, curb(24.5 + j, eastWest(x)), 30);
      slab(
        curb(24.5 + j, northSouth(z)),
        x > 0 && z < 0 ? 22.45 : 24,
        24 + j,
        25 + j,
      );
    }
  } else if (x === 26 && z === 78) {
    box(30, 0, 78, 32, 0.19, 40, 0x393856);
    box(10, 0, 85, 8, 0.19, 26, 0x393856);
  } else box(x, 0, z, 40, 0.19, 40, 0x393856);
  for (let a of [-1, 1]) {
    if (!(x === 26 && z === 78 && a < 0) && (!inner || a * x > 0))
      box(x + 19.9 * a, 0.15, z, 0.2, 0.08, 40, slate);
    if (
      !(x === 26 && ((z === 26 && a > 0) || (z === 78 && a < 0))) &&
      (!inner || a * z > 0)
    )
      if (x === 26 && z === -26) {
        for (const s of [-1, 1])
          box(x + s * 11.8, 0.15, z + 19.9 * a, 16.4, 0.08, 0.2, slate);
      } else box(x, 0.15, z + 19.9 * a, 40, 0.08, 0.2, slate);
    for (let b of [-1, 1]) {
      const u = x + a * 12,
        v = z + b * 12;
      if (Math.abs(u) < 20 && Math.abs(v) < 20) continue;
      if (v === -38 && (u === -14 || u === -38)) continue;
      if (u === 14 && (v === 38 || v === 66)) continue;
      if ((u === -14 || u === -38) && v === 38) continue;
      neighborhood(u, v);
    }
  }

  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      const u = x + a * 19,
        v = z + b * 19;
      if (Math.abs(u) < 20 && Math.abs(v) < 20) continue;
      if (v === -45 && (u === -7 || u === -45)) continue;
      if (u === 7 && (v === 45 || v === 59)) continue;
      if (u === -7 && v === 45) continue;
      box(u, 0.2, v, 0.24, 3.9, 0.24, 0x185044);
      box(u, 3.88, v, 0.68, 0.74, 0.68, lamp);
      box(u, 4.62, v, 0.85, 0.17, 0.85, ink);
      shine(u, 4.12, v, "#ffa439", 2.4);
    }
  const geometry = batch();
  tiles.push({ x, z, geometry });
}
for (let x = -78; x <= 78; x += 52)
  for (let z = -78; z <= 130; z += 52) localTile(x, z);
for (const x of avenues)
  for (const z of crossroads) {
    const plaza = x === 0 && z === 0;
    for (const side of [-1, 1]) {
      const ns = plaza ? northSouth(side) : 6;
      const ew = plaza ? eastWest(side) : 6;
      const crossing = (plaza ? 13.5 : 7.5) * side;
      if (plaza) {
        roadMark((-side * ns) / 2, 15 * side, ns - 0.35, 0.17);
        roadMark(15 * side, (side * ew) / 2, 0.17, ew - 0.35);
      }
      for (let i = 1 - Math.ceil(ns); i < ns - 0.25; i++)
        roadMark(x + i, z + crossing, 0.54, 1.65);
      if (x === 0 && z === 52 && side === 1) continue;
      for (let i = 1 - ew; i < ew; i++)
        roadMark(x + crossing, z + i, 1.65, 0.54);
    }
    for (let j = 11; j <= 41; j += 3) {
      if (x !== 0 || Math.abs(z + j) > 15) roadMark(x, z + j, 0.11, 1.45);
      if (z !== 0 || Math.abs(x + j) > 15) roadMark(x + j, z, 1.45, 0.11);
    }
  }
batch();

// Continuous paving with a tactile strip along both arms of each corner.
for (const x of [-1, 1])
  for (const z of [-1, 1]) {
    const ns = northSouth(z),
      ew = eastWest(x);
    for (const vertical of [true, false]) {
      const start = vertical ? ew : ns + 3;
      const width = vertical ? ns : ew;
      // Batch the straight tactile path as one cuboid per side.
      const first = vertical ? start + 1 : start;
      const mid = (first + 24) / 2;
      if (vertical)
        box(
          x * (width + 1.4),
          0.205,
          z * mid,
          0.26,
          0.013,
          24 - first,
          0xcc9941,
        );
      else
        box(
          x * mid,
          0.205,
          z * (width + 1.4),
          24 - first,
          0.013,
          0.26,
          0xcc9941,
        );
      for (let j = start; j < 30; j = j < 24 ? Math.min(24, j + 1) : j + 1) {
        if (!vertical && x > 0 && z < 0 && j >= 23) continue;
        const end = j < 24 ? Math.min(24, j + 1) : j + 1,
          u = (j + end) / 2;
        const edge = curb(u, width);
        const strip = (v, y, w, h, col) =>
          vertical
            ? box(x * v, y, z * u, w, h, end - j, col)
            : box(x * u, y, z * v, end - j, h, w, col);
        strip(
          edge + 1.5,
          0.19,
          3,
          0.014,
          Math.floor(j) % 2 ? 0x615e71 : 0x69667a,
        );
        strip(edge, 0, 0.14, 0.211, Math.floor(j) % 2 ? 0x322e43 : 0xc6b9ae);
        if (j >= 24) strip(edge + 1.4, 0.205, 0.26, 0.013, 0xcc9941);
      }
    }
    box(x * (ns + 2.2), 0.205, z * (ew + 1.4), 1.6, 0.013, 0.26, 0xcc9941);
    box(x * (ns + 1.5), 0, z * ew, 3, 0.21, 0.14, 0xc6b9ae);
    for (const i of [11, 16, 19, 22]) {
      box((ns + 0.28) * x, 0.2, i * z, 0.16, 0.57, 0.16, 0x195042);
      box((ns + 0.28) * x, 0.77, i * z, 0.17, 0.09, 0.17, gold);
    }
  }
batch();
// Legible boards use small local textures, with no remote fonts or assets.
function streetBoard(name, x, z, yaw) {
  const sheet = document.createElement("canvas");
  sheet.width = 512;
  sheet.height = 80;
  const ctx = sheet.getContext("2d");
  ctx.fillStyle = "#075342";
  ctx.fillRect(0, 0, 512, 80);
  ctx.strokeStyle = "#ffdf99";
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 504, 72);
  ctx.fillStyle = "#fff5d6";
  ctx.textAlign = "center";
  ctx.font = "bold 44px sans-serif";
  ctx.fillText(name, 256, 56, 474);
  const map = new T.CanvasTexture(sheet);
  map.colorSpace = T.SRGBColorSpace;
  const board = new T.Mesh(
    new T.PlaneGeometry(3.35, 0.525),
    new T.MeshBasicMaterial({ map }),
  );
  board.position.set(x, 3.22, z);
  board.rotation.y = yaw;
  cityGroup.add(board);
  box(x, 0.2, z, 0.12, 2.8, 0.12, 0x13583c);
  box(x, 3.49, z, 0.19, 0.13, 0.19, gold);
}
streetBoard("JL. AM SANGAJI", 5.4, -19.6, -0.53);
streetBoard("JL. MARGO UTOMO", -6.9, 20, 2.5);
streetBoard("JL. DIPONEGORO", -10, -8.38, 0.99);
streetBoard("JL. JEND. SUDIRMAN", 11, 9.38, -2.29);
batch();
function streamCity() {
  streamNorth();
  const range = low && fps ? 66 : low ? 75 : 92;
  const visibleRadius = fps
    ? range
    : Math.max(
        range,
        Math.min(145, Math.hypot(cam.right, cam.top / Math.sin(tilt)) + 48),
      );

  const district = eventMode === 2 ? region(player.x, player.y) : -1;
  if (district !== -1 && place.lastChild.textContent !== districts[district]) {
    place.lastChild.textContent = districts[district];
    place.setAttribute("aria-label", districts[district] + " · Peta kota");
  }

  for (const tile of tiles)
    tile.geometry.visible =
      Math.hypot(player.x - tile.x, player.y - tile.z) < visibleRadius;
}
