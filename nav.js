function free(x, z) {
  if (edge(x, z)) return northFree(x, z);
  if (Math.abs(z - 78) < 6.2 && offset(x) > 4.1) return false;
  if (Math.max(Math.abs(x), Math.abs(z - 104)) < 5) return false;
  if (Math.abs(x + 52) < 3.7 && Math.abs(z + 52) < 3.8) return false;
  for (const side of [-1, 1])
    if (Math.abs(x + 52 - 7 * side) < 3.7 && Math.abs(z + 57) < 3.7)
      return false;
  if (
    Math.abs(Math.abs(x - 52) - 4.4) < 1.25 &&
    (Math.abs(z - 52) < 0.9 || Math.abs(z + 52) < 2.7)
  )
    return false;
  if (
    Math.abs(z - 47.3) < 1.55 &&
    x < -7 &&
    x > -41 &&
    Math.abs(x + 38 - Math.round((x + 38) / 7) * 7) < 2.5
  )
    return false;
  if (solid.some(([u, v, w, d]) => Math.abs(x - u) < w && Math.abs(z - v) < d))
    return false;
  if (x < -5 && x > -46 && z < -25 && z > -46) return true;
  if (x > 5.8 && x < 21 && z >= 30 && z < 72) return true;
  if (x < -5.9 && x > -46 && z >= 24 && z <= 46) return true;
  const a = offset(x),
    b = offset(z);
  const central = Math.abs(x) < 26 && Math.abs(z) < 26;
  if (!central && Math.abs(a - 7) < 0.59 && Math.abs(b - 7) < 0.59)
    return false;
  if (!central && a > 7.5 && a < 20.5 && b > 7.5 && b < 20.5) return false;
  if (
    Math.abs(z + 52) < 1.05 &&
    x >= -37 &&
    Math.abs(x - 52) > 6 &&
    Math.abs(((x + 88) % 8) - 4) < 1.05
  )
    return false;
  if (!central) return true;
  if (Math.hypot(x, z) < islandRadius + 0.35) return false;
  if (lampBases.some(([a, b]) => Math.hypot(x - a, z - b) < 0.52)) return false;
  if (
    Math.hypot(Math.abs(x) - (z < 0 ? 7.5 : 9), Math.abs(z) - 22) < 0.8 ||
    Math.hypot(Math.abs(x) - 21, Math.abs(z) - (x < 0 ? 10 : 11)) < 0.8
  )
    return false;
  // Test in the same local frame used to author the shops and garden.
  const [dx, dz] =
    x < 0
      ? z < 0
        ? corners.cafe
        : corners.stall
      : z < 0
        ? corners.shop
        : corners.garden;
  x -= dx;
  z -= dz;
  if (Math.hypot(Math.abs(x) - 14, z - 7.9) < 0.8) return false;
  if (x > 7.5 && x < 20.5 && z > 7.5 && z < 20.5) {
    if (Math.abs(x - 12.06) < 0.86 && Math.abs(z - 14) < 1.9) return false;
    if (Math.hypot(x - 14, z - 14) < 1.85) return false;
    return Math.abs(x - 14) < 1.65 || Math.abs(z - 14) < 1.65;
  }
  if (x < -8.6 && x > -19 && z < -7.5 && z > -19) return false;
  if (x > 8.5 && x < 17.5 && z < -8.5 && z > -17.5) return false;
  if (x < -8.5 && x > -17.5 && z > 8.5 && z < 17.5) return false;
  return !(
    (x < -6.65 && z > 9.2 && z < 15.25 && x > -9) ||
    (x > 9.8 && x < 13.75 && z < -6.45 && z > -9)
  );
}
const cols = stripWidth,
  rows = northEnd + 400,
  cells = cols * rows;
const wz = (k) => Math.floor(k / cols) - northEnd - 1;
const offsets = Int16Array.from(
  { length: rows },
  (_, i) => Math.round(stripOrigin(northEnd + 1 - i)) - 152,
);
const wx = (k) => (k % cols) + offsets[Math.floor(k / cols)];
function gridCell(x, z) {
  const row = Math.round(z) + northEnd + 1;
  return row * cols + Math.round(x) - offsets[row];
}
function gridStep(k, dx, dz) {
  const row = Math.floor(k / cols);
  return k + dx + dz * cols + offsets[row] - offsets[row + dz];
}
const grid = new Uint8Array(cells);
let openCells = 0;
for (let row = 0; row < rows; row++) {
  const z = wz(row * cols);
  for (let col = 1; col < cols - 1; col++) {
    const x = col + offsets[row];
    if (
      z < -175 &&
      Math.abs(x - ridge(z)) > 50 &&
      z > -3480 &&
      roadGap(x, z) > 6
    )
      continue;
    if (free(x, z)) {
      grid[row * cols + col] = 1;
      openCells++;
    }
  }
}
// Store a one-step offset to the parent, not a full map index.
const back = new Int16Array(cells),
  frontier = new Int32Array(openCells + 1);
function route(x, z) {
  path = findRoad(x, z);
}
const roadSteps = [
  [0, -1],
  [0, 1],
  [1, 0],
  [-1, 0],
  [1, 1],
  [-1, 1],
  [1, -1],
  [-1, -1],
];
function findRoad(x, z) {
  return gridPath(x, z, grid, null);
}
function gridPath(x, z, mask, origin) {
  const start = origin ?? gridCell(player.x, player.y);
  // Through traffic keeps left around Tugu, away from oncoming cars.
  const crossing =
    mask === laneGrid &&
    wz(start) * z < 0 &&
    Math.abs(wz(start)) >= 12 &&
    Math.abs(z) >= 12
      ? Math.sign(z)
      : 0;
  const laneSide =
    mask === laneGrid && Math.abs(z - wz(start)) > 22
      ? Math.sign(z - wz(start))
      : 0;
  // Through rides follow Labasan uphill and the shorter terminal road downhill.
  // Never restrict a trip starting or ending in the junction itself.
  const pakem =
    mask !== laneGrid
      ? 0
      : wz(start) > -2083 && z <= -2130
        ? -1
        : wz(start) <= -2130 && z > -2083
          ? 1
          : 0;
  back.fill(0);
  back[start] = 1;
  frontier[0] = start;
  let count = 1,
    best = Infinity,
    target = start;
  for (let i = 0; i < count; i++) {
    const k = frontier[i],
      d = (wx(k) - x) ** 2 + (wz(k) - z) ** 2;
    if (d < best) {
      target = k;
      best = d;
      if (d < 0.25) break;
    }
    for (const [dx, dy] of roadSteps) {
      let j = gridStep(k, dx, dy);
      if (!mask[j] || back[j] !== 0) continue;
      if (pakem && wz(j) === -2106 && (pakem < 0 ? wx(j) > 770 : wx(j) < 770))
        continue;
      if (
        crossing &&
        Math.abs(wz(j)) < 12 &&
        Math.abs(wx(j)) < 15 &&
        wx(j) * crossing < 1
      )
        continue;
      // On long rides use the left side past the station and around Titik Nol.
      if (
        laneSide &&
        wz(j) > 12 &&
        wz(j) < 115 &&
        Math.abs(wx(j)) < 10 &&
        (wz(j) - wz(start)) * laneSide > 7 &&
        (z - wz(j)) * laneSide > 7 &&
        wx(j) * laneSide < 1
      )
        continue;
      if (dx && dy && (!mask[k + dx] || !mask[gridStep(k, 0, dy)])) continue;
      back[j] = k - j;
      frontier[count++] = j;
    }
  }
  const result = [];
  while (target !== start) {
    result.push([wx(target), wz(target)]);
    target += back[target];
  }
  return result;
}

// Cache a corridor with a one-cell buffer from buildings, posts and the island.
// Off-road destinations resolve to the nearest parking edge.
const laneGrid = new Uint8Array(cells);
function driveable(x, z) {
  // Leave a metre for the smoothed turn around the square at Titik Nol.
  if (Math.max(Math.abs(x), Math.abs(z - 104)) < 6) return false;
  if (z < -160 && x > -16) return roadGap(x, z) < 3.55 || inPlaza(x, z);
  if (z < -166)
    return (
      Math.abs(x - ridge(z)) <= 3.35 &&
      !([463, 914].includes(-z) && x < ridge(z))
    );
  if (z > 113) return Math.abs(x) < 4 || Math.abs(z - 230) < 34;
  if (z < -71 || x < -71)
    return (
      Math.abs(z + 154) <= 5 ||
      Math.abs(x + 140) < 5 ||
      Math.abs(z) < 4 ||
      Math.abs(x) < 4 ||
      Math.abs(x - 52) < 4 ||
      (Math.abs(x + 117) < 4 && z <= -138)
    );
  if (Math.hypot(x, z) < 11) return Math.hypot(x, z) >= 6.15;
  return (
    offset(x) < 4 ||
    offset(z) < 4 ||
    (Math.abs(x) < 10 && Math.abs(z - 104) < 10)
  );
}
for (let k = 0; k < cells; k++)
  if (
    grid[k] &&
    driveable(wx(k), wz(k)) &&
    ((Math.abs(wz(k) - 104) <= 10 && Math.abs(wx(k)) <= 6) ||
      roadSteps.every(([dx, dz]) => grid[gridStep(k, dx, dz)]))
  )
    laneGrid[k] = 1;
function motorRoute(x, z) {
  const entry = gridCell(player.x, player.y);
  // Join the bike network from a curb without crossing walls.
  let lead = [],
    start = entry;
  if (!laneGrid[entry]) {
    back.fill(0);
    back[entry] = 1;
    frontier[0] = entry;
    let n = 1;
    for (let i = 0; i < n; i++) {
      const k = frontier[i];
      if (laneGrid[k]) {
        start = k;
        break;
      }
      for (const [dx, dz] of roadSteps.slice(0, 4)) {
        const j = gridStep(k, dx, dz);
        if (grid[j] && !back[j]) {
          back[j] = k - j;
          frontier[n++] = j;
        }
      }
    }
    for (let k = start; k !== entry; k += back[k]) lead.push([wx(k), wz(k)]);
  }
  return gridPath(x, z, laneGrid, start).concat(lead);
}
