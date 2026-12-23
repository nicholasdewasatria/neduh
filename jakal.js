// © OpenStreetMap contributors, ODbL 1.0. See README and peta-jakal.html.
// Local metres at 1:5. The source origin is (0,-154), north is negative Z.
// The interactive reference map retains the original scale.
// Compress only Kentungan–Besi. Translate the upper districts as a unit
// so junction widths, turns and building footprints are preserved.
const survey = JAKAL_DATA;
// Shift Kentungan east of AM Sangaji. Blend back into the original trace by Besi.
const kentunganX = 52;
function jakalShift(z) {
  return kentunganX * Math.min(1, Math.max(0, (493 + z) / 339));
}
function relocateJakal(pos, i = 0) {
  const z = pos[i + 1];
  if (z < -160 && z > -493 && pos[i] > -16) pos[i] += jakalShift(z);
}
function compactJakal(x, z) {
  const fraction = Math.min(1, Math.max(0, (-z - 154) / (1357 - 154)));
  const v = z + 864 * fraction;
  return [x - 480 * fraction + jakalShift(v), v];
}
for (const key of ["utama", "balik", "gardu", "tlogo"])
  survey[key] = survey[key].map(([x, z]) => compactJakal(x, z));
function roundBends(points) {
  let list = points;
  for (let pass = 0; pass < 3; pass++) {
    const out = [list[0]];
    for (let i = 1; i < list.length - 1; i++) {
      const [x, z] = list[i];
      for (const index of [i - 1, i + 1]) {
        const [u, v] = list[index],
          ratio = Math.min(
            0.265,
            4.8 / (1 << pass) / (Math.hypot(u - x, v - z) || 1),
          );
        out.push([x + ratio * (u - x), z + ratio * (v - z)]);
      }
    }
    out.push(list.at(-1));
    list = out;
  }
  return list;
}
const spine = roundBends(survey.utama);
const roadsNorth = [
  spine,
  roundBends(survey.gardu),
  roundBends(survey.tlogo),
  roundBends(survey.balik),
];
// Arc length along the actual trace, independent of compass direction.
function roadProfile(points) {
  const path = [],
    end = points.length - 1;
  let distance = 0;
  for (let i = 0; i < end; i++) {
    const [x, z] = points[i],
      [u, v] = points[i + 1],
      len = Math.hypot(u - x, v - z);
    for (let j = 0; j < len; j += 1) {
      if (!path.length || distance + j - path.at(-1)[2] > 0.38)
        path.push([
          x + ((u - x) * j) / len,
          z + ((v - z) * j) / len,
          distance + j,
        ]);
    }
    distance += len;
  }
  path.push([...points[end], distance]);
  return path;
}
function sampleRoad(line, d) {
  let l = 0,
    r = line.length - 1;
  while (l + 1 < r) {
    const k = (l + r) >> 1;
    if (line[k][2] < d) l = k;
    else r = k;
  }
  const [x, z, a] = line[l],
    [u, v, b] = line[r],
    f = Math.max(0, Math.min(1, (d - a) / (b - a || 1)));
  return [x + (u - x) * f, z + (v - z) * f];
}
