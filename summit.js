// A plaza overlooking the valley, with warm street lights beyond the railing.
sector(ridge(-1996) + 20, -1996, () => {
  const y = elevation(-1996);
  for (let j = 0; j < 6; j++)
    for (const s of [-1, 1]) {
      const x = ridge(-1996) + 8 + 5 * j;
      box(x, y - 0.7, -1996 + s * 3, 0.16, 1.8, 0.16, 0x328bfd);
      box(x, y + 1.1, -1996 + s * 3, 0.4, 0.4, 0.4, cyan);
    }
});
streetBoard("FOTOKOPI", -132, -60, -1.57);
batch();
// Sky, trees and wet pavement converge to the same blue-green at distance.
const mistBand = new T.Fog(0x607f96, 9, 58);
function summitWeather() {
  leafFrame();
  const d = -player.y;
  const rising = T.MathUtils.smoothstep(d, 1046, 1616);
  const clearing = T.MathUtils.smoothstep(d, 2626, 2846);
  // Moving banks of mist open up at bends and at the valley lookout.
  const bank =
    0.5 +
    0.29 * Math.sin(d * 0.036 - t * 0.115) +
    0.21 * Math.cos(d * 0.073 + t * 0.093);
  const mist = Math.min(
    1.04,
    rising * (1 - 0.8 * clearing) + (runBike?.storm || 0) * 0.72,
  );
  const range = 145 - mist * (89 + bank * 19);
  const near = 8 + 45 * (1 - mist);
  scene.fog = mist > 0 ? mistBand : null;
  mistBand.near = (fps ? 0 : 100) + near;
  mistBand.far = (fps ? 0 : 100) + range;
  horizon.material.uniforms.haze.value = mist;
  moveMist(mist);
  floorMat.uniforms.haze.value = mist;
  floorMat.uniforms.fogRange.value = range;
}
for (const [z, side] of [
  [-1586, 1],
  [-1856, -1],
  [-2206, 1],
  [-2356, -1],
  [-2616, -1],
]) {
  sector(ridge(z), z, () => {
    const x = ridge(z) + side * 13;
    cabin(x, z, 0x81554c);
    box(x, elevation(z) + 3.05, z, 14, 0.24, 9, 0x864938);
    for (const s of [-1, 1])
      box(x - side * 6, elevation(z) - 0.5, z + s * 4, 0.24, 3.65, 0.24, cream);
  });
}
sector(619, -2840, () => {
  const h = elevation(-2840);
  for (let k = 0; k < 44; k++) {
    const a = (k * Math.PI) / 22,
      x = 619 + 12 * Math.cos(a),
      z = -2840 + 16 * Math.sin(a);
    if (roadGap(x, z) < 5) continue;
    box(x, h, z, 1.7, 0.36 + (k % 3) * 0.15, 2.6, 0x435362);
    if (k % 6 === 0) lantern(x, z, h);
  }
  for (let i = 0; i < 12; i++) pine(630 + (i % 3), h, -2826 - i * 4, i);
});
sector(430, -2847, () => {
  const start = data.length,
    firstLight = lights.length;
  const h = elevation(-2847);
  for (let i = -6; i <= 6; i++) {
    if (i !== 0) box(18, h, -2234 + i * 3, 0.18, 1, 0.18, 0x906547);
    if (i % 3 === 0 && i !== 0) lantern(18, -2234 + i * 3, h);
  }
  box(18, h + 0.86, -2234, 0.24, 0.15, 36, cream);
  box(15, h + 0.47, -2234, 1, 0.22, 3, 0xab6846);
  box(14.55, h + 0.52, -2234, 0.15, 0.7, 3, 0x814637);
  for (const s of [-1, 1]) box(15, h, -2234 + s, 0.66, 0.48, 0.3, ink);
  for (let i = 0; i < 112; i++) {
    const x = 37 + ((i * 19) % 47),
      z = -2234 + Math.sin(i * 132.41) * 47;
    const height = 3 + ((i * 11) % 8);
    box(x, h - 11, z, 2.5, height, 2.7, 0x1d2846);
    for (let k = 0; k < height; k += 2)
      box(
        x - 1.32,
        h - 11 + k + 0.44,
        z,
        0.17,
        0.32,
        1.67,
        i % 4 ? gold : cyan,
      );
    box(x, h - 11 + height, z, 0.24, 0.33, 0.24, i % 3 ? lamp : pink);
  }
  for (let i = 0; i < 13; i++)
    box(-14, h, -2214 - i * 4, 6, 3 + Math.cos(i) * 1.2, 4.1, 0x244d46);
  for (let i = 0; i < 16; i++)
    box(
      -5,
      h + i * 1.94,
      -2314,
      75 - i * 4.5,
      2,
      31 - i * 1.6,
      i < 13 ? 0x243753 : 0x5d697d,
    );
  box(0, h, -2261, 28, 1, 0.43, slate);
  for (let i = -3; i <= 3; i++)
    box(i * 4, h + 1, -2261, 0.52, 0.36, 0.44, gold);
  for (let i = start; i < data.length; i++) {
    data[i][0] = 439 - data[i][0];
    data[i][2] -= 613;
    data[i][1] += elevation(-2847) - h;
  }
  for (let i = firstLight; i < lights.length; i++) {
    lights[i][0] = 439 - lights[i][0];
    lights[i][2] -= 613;
    lights[i][1] += elevation(-2847) - h;
  }
});
for (const [name, x, z, a] of [
  ["VILA PINUS", ridge(-2206) + 6, -2206, -1.4],
  ["TLOGO PUTRI", 603, -2842, -2.3],
  ["JADAH TEMPE", ridge(-2616) - 8, -2616, 1.25],
  ["GARDU PANDANG", 432, -2836, -0.7],
]) {
  const first = data.length;
  streetBoard(name, x, z, a);
  cityGroup.children.at(-1).position.y += elevation(z);
  for (let i = first; i < data.length; i++) data[i][1] += elevation(z);
}
batch();
