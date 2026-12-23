// A narrow sliding strip covers the corridor instead of allocating a full
// city-sized rectangle. Shared by the road shader, navigation and scenery.
const northEnd = 2906,
  stripWidth = 320;
function stripOrigin(d) {
  return (
    Math.min(300, Math.max(0, (d - 154) * 0.6)) + Math.max(0, d - 1216) * 0.15
  );
}
const centerLine = new Float32Array(northEnd + 2);
for (let k = 1; k < spine.length; k++) {
  const [x, z] = spine[k - 1],
    [u, v] = spine[k];
  for (let d = Math.ceil(-z); d <= -v; d++)
    centerLine[d] = x + ((u - x) * (d + z)) / (z - v || 1);
}
for (let d = 2788; d < centerLine.length; d++) centerLine[d] = 474;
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
    [ridge(-493), -493],
    [232, -489],
    [261, -479],
  ],
  [
    [299, -675],
    [323, -687],
    [332, -691],
  ],
  [
    [309, -850],
    [327, -845],
    [349, -841],
  ],
  [
    [309, -850],
    [269, -856],
  ],
  [
    [269, -1275],
    [241, -1287],
  ],
  [
    [302, -1228],
    [341, -1219],
  ],
  [
    [452, -2288],
    [418, -2314],
  ],
  [
    [486, -2637],
    [447, -2641],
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
const campusX = 302,
  campusZ = -778;
const gardu = [430, -2847],
  tlogo = [598, -2852],
  pasar = [311, -1267];
function elevation(z) {
  const u = clamp(-z - 1306, 0, 1370);
  return u * 0.084 + 1.65 * Math.sin((u * Math.PI) / 80);
}
function roadWidth(z) {
  return z < -2766 ? 4.55 : 5.8;
}
function inPlaza(x, z) {
  return (
    (Math.abs(x - 430) < 10 && Math.abs(z + 2847) < 13) ||
    (Math.abs(x - 598) < 8 && Math.abs(z + 2852) < 7)
  );
}
function activeRidge(z) {
  return z < -2786 ? player.x : ridge(z);
}

function projectOldStop(z) {
  if (z < -2190) return gardu;
  if (z < -2080) return tlogo;
  const ties = [
    [166, 166],
    [324, 216],
    [438, 258],
    [506, 642],
    [548, 684],
    [578, 714],
    [600, 660],
    [684, 1128],
    [702, 1158],
    [738, 1267],
    [996, 1586],
    [1400, 1996],
    [1596, 2206],
    [2080, 2636],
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
