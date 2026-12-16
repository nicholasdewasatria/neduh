const stage = new T.Group(),
  fair = new T.Group();
cityGroup.add(stage, fair);
const violet = 0xc628fc,
  rose = 0xfa1875,
  peach = 0xff7553;
box(0, 0, -16.3, 15.6, 1.1, 5.6, ink);
box(0, 1.1, -16.3, 15.6, 0.17, 5.6, slate);
box(0, 0.91, -13.47, 15.6, 0.1, 0.12, rose);
box(0, 1.22, -18.85, 13.5, 6.94, 0.35, dark);
for (let i = 0; i < 30; i++) {
  let a = i / 29;
  box(
    0,
    1.32 + i * 0.212,
    -18.58,
    12.3,
    0.203,
    0.14,
    new T.Color(0x962897).lerp(new T.Color(0x31124c), a),
  );
}
for (let i = 0; i < 11; i++) {
  let a = (i - 5) * 0.18;
  box(
    0,
    2.05 + i * 0.195,
    -18.39,
    3.75 * Math.sqrt(1 - a * a),
    0.17,
    0.13,
    i < 5 ? rose : gold,
  );
}
for (let i = -17; i <= 17; i++)
  box(
    i * 0.35,
    1.28,
    -18.25,
    0.36,
    0.8 + 0.77 * Math.abs(Math.sin(i * 0.39)) + 0.5 * Math.abs(i / 17),
    0.25,
    0x341765,
  );
sign(0, 4.28, -17.98, "NEDUH", 0xa71869, 0.224);
for (let side of [-1, 1]) {
  for (let x of [6.05, 7.48]) {
    box(x * side, 1, -14.3, 0.13, 7.35, 0.13, slate);
    box(x * side, 1, -14.15, 0.08, 7.35, 0.08, side > 0 ? cyan : rose);
  }
  for (let h = 0; h < 4; h++) {
    box(6.79 * side, 1.3 + h * 1.38, -14.36, 1.32, 1.32, 1.13, dark);
    box(6.79 * side, 1.46 + h * 1.38, -13.76, 0.99, 0.99, 0.11, ink);
    box(6.79 * side, 1.65 + h * 1.38, -13.7, 0.6, 0.6, 0.09, 0x383048);
  }
  for (let i = 0; i < 7; i++) {
    box(
      (i + 0.5) * 1.14 * side,
      9.13 - i * 0.18,
      -16.47,
      1.17,
      0.25,
      5.52,
      0x293057,
    );
    box(
      (i + 0.5) * 1.14 * side,
      9.22 - i * 0.18,
      -13.69,
      1.17,
      0.09,
      0.09,
      side === 1 ? rose : cyan,
    );
  }
}
box(0, 7.89, -14.05, 15.5, 0.26, 0.32, dark);
for (let i = -18; i <= 18; i++)
  box(
    i * 0.4,
    7.86 + 0.55 * Math.abs(Math.sin(i * 0.32)),
    -13.72,
    0.13,
    0.13,
    0.13,
    lamp,
  );
for (let i = -3; i <= 3; i++) {
  box(i * 1.76, 7.66, -14, 0.71, 0.54, 0.65, dark);
  box(
    i * 1.76,
    7.56,
    -13.96,
    0.55,
    0.18,
    0.73,
    [cyan, rose, gold, violet][(i + 3) & 3],
  );
}
function musician(x, z, y, c) {
  for (let a of [-1, 1]) {
    box(x + 0.21 * a, y, z, 0.26, 0.66, 0.3, dark);
    box(x + 0.52 * a, y + 0.7, z, 0.22, 0.59, 0.33, c);
  }
  box(x, y + 0.64, z, 0.86, 0.86, 0.46, c);
  box(x, y + 1.5, z, 0.82, 0.84, 0.73, 0xffaf71);
  box(x, y + 2.07, z, 0.87, 0.43, 0.76, 0x2d1934);
  for (let a of [-1, 1])
    box(x + 0.18 * a, y + 1.8, z + 0.38, 0.12, 0.16, 0.06, ink);
}
box(-3.38, 2.26, -14.29, 2.3, 0.24, 0.73, ink);
for (let i = 0; i < 13; i++)
  box(-4.39 + i * 0.17, 2.49, -14.21, 0.14, 0.05, 0.45, white);
for (let a of [-1, 1]) {
  box(-3.38 + a * 0.87, 1.29, -14.33, 0.11, 1, 0.11, ink);
  box(a * 0.98, 1.3, -15, 0.08, 1.75, 0.09, slate);
  box(a * 0.98, 3.04, -15, 0.84, 0.11, 0.79, gold);
  box(a * 0.56, 2.2, -15.24, 0.78, 0.64, 0.75, rose);
}
box(0, 1.33, -14.84, 1.36, 1.37, 0.57, ink);
box(0, 1.45, -14.54, 1.09, 1.09, 0.14, cream);
batch(stage);
const band = [];
for (let i = -1; i <= 1; i++) {
  musician(
    i * 3.38,
    i === 0 ? -16.12 : -15.02,
    1.29,
    [cyan, white, rose][i + 1],
  );
  if (i === 1) {
    box(3.23, 1.91, -14.52, 0.98, 0.76, 0.24, peach);
    for (let k = 0; k < 9; k++)
      box(3.53 + k * 0.15, 2.31 + k * 0.08, -14.45, 0.18, 0.19, 0.15, lamp);
  }
  band.push(batch(stage));
}
const beams = [];
for (let i = -2; i <= 2; i++) {
  let geo = new T.ConeGeometry(1.2, 8, 10, 1, true);
  geo.translate(0, -4, 0);
  const beam = new T.Mesh(
    geo,
    new T.MeshBasicMaterial({
      transparent: true,
      opacity: 0.1,
      blending: T.AdditiveBlending,
      depthWrite: false,
      color: [cyan, rose, violet, rose, cyan][i + 2],
    }),
  );
  beam.position.set(i * 2.5, 7.56, -14);
  stage.add(beam);
  beams.push(beam);
}
Object.assign(glyph, {
  L: "1000/1000/1000/1000/1111",
  G: "1111/1000/1011/1001/1111",
});
for (let i = -1; i <= 1; i++) {
  let x = i * 5,
    c = [0xf44345, 0x008f96, rose][i + 1];
  box(x, 0, -15.5, 4.65, 1.3, 2.22, 0x7e3933);
  box(x, 1.3, -15.5, 4.7, 0.13, 2.26, 0xe38e55);
  box(x, 0.2, -17.68, 4.65, 4, 0.4, 0x5e2931);
  for (let j = 0; j < 11; j++)
    box(x - 2.11 + j * 0.42, 4.3, -15.6, 0.42, 0.43, 4.8, j % 2 ? cream : c);
  sign(
    x,
    4.66,
    -14,
    ["Sate", "Topeng", "Lampion"][i + 1].toUpperCase(),
    c,
    0.108,
  );
  for (let a of [-1, 1]) {
    box(x + 2.22 * a, 0.1, -14.56, 0.16, 4.4, 0.16, 0x793b38);
    box(x + 1.9 * a, 3.14, -14.6, 0.47, 0.78, 0.48, gold);
  }
  musician(x, -16.42, 0.24, c);
  for (let j = 0; j < 8; j++) {
    let b = x - 1.75 + j * 0.5;
    if (i === -1) {
      box(b, 1.47, -14.97, 0.08, 0.07, 1.2, cream);
      box(b, 1.52, -15.08, 0.29, 0.23, 0.73, j % 2 ? peach : gold);
    }
    if (i === 0) {
      box(b, 2.81, -16.91, 0.46, 0.65, 0.24, [pink, cyan, lamp][j % 3]);
      box(b, 3.12, -16.76, 0.29, 0.11, 0.08, ink);
    }
    if (i === 1) {
      box(b, 1.46, -15, 0.39, 0.75, 0.43, j % 2 ? pink : gold);
      box(b, 2.21, -15, 0.29, 0.07, 0.35, ink);
    }
  }
}
for (let k = 0; k < 3; k += 2)
  for (let i = -32; i <= 32; i++) {
    let x = i * 0.25,
      y = 6.92 + 0.021 * x * x + 0.31 * k,
      z = -5.4 - 5.4 * k;
    box(x, y, z, 0.27, 0.057, 0.065, dark);
    if (i % 6 === 0) {
      box(x, y - 0.77, z, 0.5, 0.74, 0.5, k % 2 ? peach : 0xfc4c21);
      box(x, y - 0.56, z, 0.52, 0.31, 0.52, lamp);
      box(x, y - 0.86, z, 0.29, 0.11, 0.33, ink);
    }
  }
batch(fair);
const lanterns = [];
for (let i = 0; i < 12; i++) {
  box(0, 0, 0, 0.44, 0.61, 0.43, peach);
  box(0, 0.08, 0, 0.46, 0.26, 0.45, lamp);
  lanterns.push(batch(fair));
}
const festivalCrowd = [],
  liveCrowd = [];
function crowd(parent, sparse) {
  let groups = [];
  for (let k = 0; k < 5; k++) {
    for (let n = k; n < (sparse ? 17 : 55); n += 5) {
      let x = ((n % 10) - 4.5) * 1.33 + (rand() - 0.5) * 0.39,
        z = -11.9 + Math.floor(n / 10) * (sparse ? 4 : 1.48) + rand() * 0.52;
      if (sparse) z += 1.05;
      let c = [
        0x862f65, 0x158f90, 0xfc584d, 0x664baa, 0x424873, 0x2386a9, 0xad2d56,
      ][Math.floor(rand() * 7)];
      for (let a of [-1, 1]) box(x + 0.13 * a, 0, z, 0.19, 0.54, 0.24, dark);
      box(x, 0.52, z, 0.57, 0.69, 0.36, c);
      box(x, 1.21, z, 0.55, 0.52, 0.51, 0x432c44);
      if (n % 3 === 1) {
        for (let i = 0; i < 3; i++)
          box(x, 1.79 + i * 0.13, z, 1.21 - i * 0.36, 0.14, 1.21 - i * 0.36, c);
      } else {
        box(x, 1.55, z, 0.61, 0.33, 0.59, c);
        box(x + 0.36, 1.11, z, 0.06, 0.61, 0.07, n % 2 ? cyan : rose);
      }
    }
    groups.push(batch(parent));
  }
  return groups;
}
liveCrowd.push(...crowd(stage, false));
festivalCrowd.push(...crowd(fair, true));
function eventFrame() {
  monument.visible = eventMode === 2;
  if (eventMode === 2) return;
  for (let [i, b] of band.entries())
    b.position.y = 0.11 * Math.abs(Math.sin(t * 5 + i));
  for (let [i, b] of beams.entries()) {
    b.rotation.x = -0.4;
    b.rotation.z = 0.3 * Math.sin(i + t * 0.9);
    b.material.opacity = 0.08 + 0.16 * energy + 0.03 * Math.cos(t * 2 + i);
  }
  for (let [i, b] of liveCrowd.entries()) {
    b.position.y = Math.max(0, Math.sin(t * 4 + i)) * (0.13 + 0.32 * energy);
    b.position.x = 0.1 * Math.sin(t * 3 + i);
  }
  for (let [i, b] of festivalCrowd.entries())
    b.position.x = 1.43 * Math.sin(i + t * 0.48);
  for (let [i, b] of lanterns.entries()) {
    let f = (t - releaseAt - i * 0.19) * 0.15;
    b.visible = f >= 0 && f < 1;
    b.position.set(
      player.x + Math.sin(i * 4) * f * 9,
      2 + f * 13,
      player.y - f * i * 0.25,
    );
  }
}
