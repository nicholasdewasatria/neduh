// Terrain, map, steering and checkpoint placement use the same centre line.
function ridge(z) {
  if (z < -800) {
    const u = -z - 800;
    return (
      (26 * Math.sin(u / 78) + 8 * Math.sin(u / 30)) *
      clamp(u / 75, 0, 1) *
      clamp((1280 - u) / 72, 0, 1)
    );
  }
  const d = Math.max(0, -z - 176);
  return (
    (12 * Math.sin(d / 52) + 5 * Math.sin(d / 24)) *
    clamp((d - 28) / 38, 0, 1) *
    clamp((484 - d) / 65, 0, 1)
  );
}
function elevation(z) {
  const u = clamp(-z - 800, 0, 1280);
  return u * 0.084 + 1.65 * Math.sin((u * Math.PI) / 80);
}
function roadWidth(z) {
  if (z < -2200) return 11.5;
  return z <= -674 && z >= -790 ? 9 : 5.8;
}
function pine(x, y, z, i) {
  const h = (z < -800 ? 8 : 5) + Math.abs(i % 4);
  box(x, y - 0.45, z, 0.58, h + 0.5, 0.66, 0x423242);
  const shades = [0x1e564b, 0x1f4541, 0x266050, 0x23474a];
  const c = shades[Math.abs(i) % 4];
  box(x, y + h - 2, z, 5.6, 2.3, 5.6, c);
  box(x, y + h, z, 3.8, 1.8, 3.8, 0x307061);
  box(x, y + h + 1.8, z, 2.3, 1.4, 2.4, c);
  if (z > -740)
    box(x - Math.sign(x - ridge(z)) * 2.6, y + h - 0.8, z + 1, 5.4, 2, 4.5, c);
}
// Irregular crowns reach over the lane while the trunks stay on its verge.
// Keep the smaller pines behind them for the second layer of the forest.
function shadeTree(x, y, z, s, n) {
  const high = z < -790,
    h = (high ? 6.4 : 5.65) + 1.55 * (1 + Math.sin(n * 4.6));
  const reach = (high ? 4.05 : 3.45) + Math.sin(n * 1.93) * 1.5;
  const bark = n % 3 ? 0x45333b : 0x584141;
  const shadow = n % 2 ? 0x153c3e : 0x173f37;
  const leaf = [0x226358, 0x275553, 0x22564e, 0x33705d][n % 4];
  const tip = n % 3 ? 0x38805e : 0x487b5f;
  const limb = (a, b, c, w, r, d, color) =>
    box(x - s * a, y + b, z + c, w, r, d, color);
  limb(0, -0.5, 0, 0.59, h + 0.61, 0.63, bark);
  limb(0.72, h - 1.34, 0, 1.85, 0.44, 0.54, bark);
  limb(1.51, h - 1.18, 0, 0.44, 1.51, 0.52, bark);
  limb(0.55, h - 0.58, -0.32, 5.64, 1.69, 5.53, shadow);
  limb(reach, h, 0.31, 5.27, 1.59, 4.3, leaf);
  limb(reach + 0.66, h + 1.51, 0.53, 3.44, 1.04, 3.6, tip);
  limb(0.41, h + 0.9, 0, 4.96, 2.02, 5.1, leaf);
  limb(-0.38, h + 2.77, 0.4, 3.25, 1.16, 2.94, tip);
  if (n % 3 !== 1) {
    limb(2.06, h - 0.8, 2.37, 3.17, 1.54, 2.55, leaf);
    limb(3.24, h - 0.49, 3.36, 1.41, 0.99, 1.48, tip);
  }
}
function cabin(x, z, paint) {
  const h = elevation(z);
  box(x, h - 0.65, z, 9, 4.6, 10, paint);
  for (let k = 0; k < 4; k++)
    box(x, h + 3.95 + k * 0.46, z, 10.6 - k * 2, 0.52, 11 - k * 1.3, 0x673a45);
  for (const s of [-1, 1]) {
    for (const k of [-3, 0, 3]) {
      box(x + 4.51 * s, h + 0.82, z + k, 0.1, 1.85, 1.84, lamp);
      box(x + 4.6 * s, h + 1.7, z + k, 0.14, 0.1, 2, ink);
      box(x + 4.61 * s, h + 0.82, z + k, 0.14, 1.85, 0.1, ink);
    }
    box(x, h + 1, z + s * 5.02, 5, 1.6, 0.1, gold);
  }
}
const driftLeaves = new T.InstancedMesh(cube, material, 18);
driftLeaves.frustumCulled = false;
cityGroup.add(driftLeaves);
function leafFrame() {
  driftLeaves.visible = player.y < -185 && player.y > -2080 && fps;
  if (!driftLeaves.visible) return;
  for (let i = 0; i < 18; i++) {
    const z = player.y + ((i * 8.33 + player.y + 12000) % 30) - 15;
    const age = (t * 0.18 + i * 0.57) % 1;
    m.makeRotationY(i + t).scale(v(0.13, 0.024, 0.08));
    m.setPosition(
      ridge(z) + Math.sin(i * 47) * 6 + Math.sin(i + t * 2) * 0.83,
      elevation(z) + 6 * (1 - age),
      z,
    );
    driftLeaves.setMatrixAt(i, m);
  }
  driftLeaves.instanceMatrix.needsUpdate = true;
}
for (let i = 0; i < 18; i++)
  driftLeaves.setColorAt(i, new T.Color(i % 2 ? 0x95af52 : 0xc58232));
for (let start = 168; start < northEnd; start += 48) {
  sector(
    ridge(-start - 24),
    -start - 24,
    () => {
      for (let i = start; i < start + 48; i += 6) {
        const z = -i,
          x = ridge(z),
          y = elevation(z),
          w = roadWidth(z);
        for (const s of [-1, 1]) {
          if (
            i < 870 &&
            ((i > 245 && i < 303) ||
              (i > 345 && i < 403) ||
              (i > 465 && i < 590) ||
              [228, 324, 525, 612, 834].some((u) => Math.abs(i - u) < 9))
          )
            continue;
          if (
            Math.abs(i + campusZ) < 18 ||
            (s < 0 && i <= 174) ||
            Math.abs(i - 600) < 9
          )
            continue;
          if (Math.abs(i - 1400) < 8 && s === 1) continue;
          if (nearStall(z, s, 11)) continue;
          const index = i / 6 + (s === 1 ? 7 : 0);
          if (i >= 2200 || (s === 1 && i >= 2100)) continue;
          if (
            i > 800 &&
            [996, 1296, 1596, 1860, 2112].some((d) => Math.abs(i - d) < 14)
          )
            continue;
          if (i > 800 && index % 3 === 0) {
            box(x + s * 5.92, y - 0.23, z, 0.19, 1, 0.19, cream);
            box(x + s * 5.92, y + 0.76, z, 0.22, 0.18, 0.22, gold);
          }
          if (i >= 666 && i < 796) {
            if (
              i % 18 === 12 &&
              i !== 732 &&
              i !== 750 &&
              i !== 696 &&
              i !== 714
            )
              shadeTree(x + s * 10.36, y, z, s, index);
            if (i % 18 === 0 && !(s > 0 && i === 702))
              cabin(16 * s, z, s > 0 ? slate : 0x785350);
            continue;
          }
          if (i >= 420 && i < 462) {
            box(x + s * 5.95, y, z, 0.28, 0.82, 6.2, slate);
            box(x + s * 5.95, y + 0.85, z, 0.29, 0.09, 6.2, gold);
            continue;
          }
          if (i === 324 && s === 1) {
            cabin(x + 13, z, 0x743e38);
            continue;
          }
          if (i > 312 && i < 336 && s === 1) continue;
          const edge = x + s * (w + 1.92 + Math.sin(index));
          if (i >= 238 && index % 4 !== 1) shadeTree(edge, y, z, s, index);
          else pine(edge, y, z, index);
          pine(x + s * (w + 9 + 4 * Math.sin(index * 3)), y, z + 1, index + 2);
          if (i % 18 === 0) pine(x + s * 26, y, z, index + 3);
          if (i >= 300 && i < 800 && index % 3 !== 1) {
            box(edge, y - 0.24, z, 1.9, 0.85, 3.27, 0x21554b);
            box(edge + s * 0.56, y + 0.55, z - 0.84, 1.3, 0.56, 1.6, 0x337358);
          }
        }
        if (
          i % 24 === 0 &&
          i !== 600 &&
          i !== 696 &&
          Math.abs(i + campusZ) > 13
        )
          lantern(x + (i % 48 ? 1 : -1) * (w + 0.68), z, y);
      }
    },
    44,
  );
}
sector(-77, -154, () => {
  for (const s of [-1, 1]) {
    for (let i = -2; i <= 2; i++)
      box(-76 + 8 * i, 0, -154 + s * 9, 0.86, 5.5, 1.4, slate);
    box(-76, 5.5, -154 + s * 8, 43, 1.2, 1, 0x6b7085);
    for (let i = 0; i < 4; i++)
      box(-94 + 12 * i, 4.95, -154 + 4 * s, 5, 0.09, 0.41, cream);
  }
  box(-76, 5.1, -154, 43, 0.65, 18, blue);
});
for (const x of [0, 52])
  sector(x, -112, () => {
    for (let i = -138; i < -88; i += 12)
      for (const s of [-1, 1])
        shopFront(
          x + 14 * s,
          i,
          10,
          5 + Math.abs(i % 5),
          s === 1 ? 0x97bdce : 0xffbd74,
        );
  });
for (const [name, x, z, a] of [
  ["← UII     ↑ KALIURANG", 5.3, -169, -0.55],
  ["MIE  &  KOPI", ridge(-324) + 7, -324, -1.4],
  ["BENGKEL EDAN", -10, -684, 1.36],
  ["PASAR PAKEM", -10, -738, 1.42],
  ["KALIURANG  ↑", 8, -768, -0.7],
  ["CONDONGCATUR", 58, -138, -0.8],
  ["JL. KALIURANG", 6, -105, -0.6],
])
  streetBoard(name, x, z, a);
batch();
sector(0, -710, () => {
  for (let j = 0; j < 5; j++) {
    const z = -734 - j * 3;
    const part = (a, b, c, w, h, d, tint) =>
      box(-10.7 - a, b, z + c, w, h, d, tint);
    regular(
      part,
      1.4,
      0,
      0,
      j % 2 ? 0x347e91 : 0xb85649,
      j % 2 ? cream : ink,
      false,
    );
    for (const k of [-1, 1]) {
      part(0.5, 0, k * 1.28, 0.08, 2.38, 0.09, ink);
      part(0, 1.02, k * 0.54, 1.65, 0.18, 0.98, 0xa97040);
      for (let n = -1; n <= 1; n++)
        part(
          -0.38,
          1.18,
          k * 0.54 + n * 0.28,
          0.43,
          0.21,
          0.24,
          [0xffb23f, 0x78be57, 0xf35032][(j + k + 1) % 3],
        );
    }
    part(-0.6, 2.2, 0, 0.2, 0.11, 2.26, lamp);
    box(-10.7, 0, -734 - j * 3, 2, 1, 2.7, 0x815147);
    box(-10.7, 2.3, -734 - j * 3, 3.5, 0.27, 3, j % 2 ? 0x258b85 : 0xc74843);
  }
});
