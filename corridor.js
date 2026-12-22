// A narrow sliding strip covers the corridor instead of allocating a full
// city-sized rectangle. Shared by the road shader, navigation and scenery.
const northEnd = 3770,
  stripWidth = 320;
function stripOrigin(d) {
  return (
    Math.min(780, Math.max(0, (d - 154) * 0.565)) + Math.max(0, d - 2080) * 0.15
  );
}
const centerLine = new Float32Array(northEnd + 2);
for (let k = 1; k < spine.length; k++) {
  const [x, z] = spine[k - 1],
    [u, v] = spine[k];
  for (let d = Math.ceil(-z); d <= -v; d++)
    centerLine[d] = x + ((u - x) * (d + z)) / (z - v || 1);
}
for (let d = 3652; d < centerLine.length; d++) centerLine[d] = 954;
function ridge(z) {
  const d = Math.min(northEnd, Math.max(0, -z)),
    i = d | 0;
  return centerLine[i] + (d - i) * (centerLine[i + 1] - centerLine[i]);
}
const roadField = new Uint8Array(stripWidth * 2 * (northEnd + 1)).fill(255);
function traceRoad(points) {
  for (let j = 1; j < points.length; j++) {
    const [x, z] = points[j - 1],
      [u, v] = points[j],
      dx = u - x,
      dz = v - z,
      l = dx * dx + dz * dz;
    if (!l) continue;
    for (
      let d = Math.max(0, Math.floor(-Math.max(z, v) - 12));
      d <= Math.min(northEnd, -Math.min(z, v) + 12);
      d++
    ) {
      const base = stripOrigin(d) - 160;
      const lo = Math.max(0, Math.floor(2 * (Math.min(x, u) - base - 12)));
      const hi = Math.min(639, Math.ceil(2 * (Math.max(x, u) - base + 12)));
      for (let col = lo; col <= hi; col++) {
        const a = base + col * 0.5 - x,
          b = -d - z,
          f = Math.min(1, Math.max(0, (a * dx + b * dz) / l));
        const index = d * 640 + col;
        const sq = (a - dx * f) ** 2 + (b - dz * f) ** 2;
        if (sq < roadField[index] ** 2 / 400)
          roadField[index] = Math.round(20 * Math.sqrt(sq));
      }
    }
  }
}
// Short approaches at mapped intersections. Keep their ends inside the nav strip.
roadsNorth.push(
  [
    [ridge(-1357), -1357],
    [712, -1353],
    [741, -1343],
  ],
  [
    [779, -1539],
    [803, -1551],
    [812, -1555],
  ],
  [
    [789, -1714],
    [807, -1709],
    [829, -1705],
  ],
  [
    [789, -1714],
    [749, -1720],
  ],
  [
    [749, -2139],
    [721, -2151],
  ],
  [
    [782, -2092],
    [821, -2083],
  ],
  [
    [932, -3152],
    [898, -3178],
  ],
  [
    [966, -3501],
    [927, -3505],
  ],
);
for (const line of roadsNorth) traceRoad(line);
function roadGap(x, z) {
  const d = Math.round(-z),
    col = Math.round(2 * (160 + x - stripOrigin(d)));
  return col >= 0 && col < 640 && d >= 0 && d <= northEnd
    ? roadField[d * 640 + col] / 20
    : 99;
}
function roadTexture() {
  const map = new T.DataTexture(roadField, 640, northEnd + 1, T.RedFormat);
  map.magFilter = map.minFilter = T.LinearFilter;
  map.needsUpdate = true;
  return map;
}
const campusX = 782,
  campusZ = -1642;
const gardu = [910, -3711],
  tlogo = [1078, -3716],
  pasar = [791, -2131];
function elevation(z) {
  const u = clamp(-z - 2170, 0, 1370);
  return u * 0.084 + 1.65 * Math.sin((u * Math.PI) / 80);
}
function roadWidth(z) {
  return z < -3630 ? 4.55 : 5.8;
}
function inPlaza(x, z) {
  return (
    (Math.abs(x - 910) < 10 && Math.abs(z + 3711) < 13) ||
    (Math.abs(x - 1078) < 8 && Math.abs(z + 3716) < 7)
  );
}
function activeRidge(z) {
  return z < -3650 ? player.x : ridge(z);
}

function projectOldStop(z) {
  if (z < -2190) return gardu;
  if (z < -2080) return tlogo;
  const ties = [
    [166, 166],
    [324, 324],
    [438, 438],
    [506, 1506],
    [548, 1548],
    [578, 1578],
    [600, 1524],
    [684, 1992],
    [702, 2022],
    [738, 2131],
    [996, 2450],
    [1400, 2860],
    [1596, 3070],
    [2080, 3500],
  ];
  for (let i = 1; i < ties.length; i++) {
    const [a, b] = ties[i - 1],
      [c, d] = ties[i];
    if (-z <= c) {
      const v = -Math.round(b + ((-z - a) * (d - b)) / (c - a));
      return [ridge(v), v];
    }
  }
  return gardu;
}
