// Fixed fleet with independent longitudinal spacing. Do not respawn cars in view.
const fleet = [
  "bus",
  "pickup",
  "duo",
  "car",
  "tour",
  "tour",
  "rescue",
  "ojol",
].map((kind, i) => {
  const two = ["duo", "tour", "ojol"].includes(kind);
  const paint = [
    0x409748,
    0x46b8e0,
    0xf85a41,
    0x9aaccd,
    0xb22941,
    0x4867bb,
    white,
    0x12c381,
  ][i];
  const dir = [1, -1, 1, -1, -1, -1, 1, -1][i];
  const car = streetVehicle(dir, 0, paint, two);
  if (two) {
    box(-0.14, 0.82, 0, 0.53, 0.94, 0.6, paint);
    if (kind === "duo") {
      box(-0.59, 0.83, 0, 0.42, 0.93, 0.53, 0xfb9946);
      box(-0.6, 1.74, 0, 0.48, 0.52, 0.54, ink);
    }
    if (kind === "ojol") box(-0.68, 0.86, 0, 0.51, 0.64, 0.64, 0x23964a);
  } else if (kind === "bus") {
    box(-0.6, 0.32, 0, 6.3, 2.66, 2.1, 0xd2ddd5);
    for (const s of [-1, 1]) {
      box(-0.6, 0.74, 1.06 * s, 6.3, 0.43, 0.06, paint);
      for (let k = 0; k < 6; k++)
        box(
          -3.13 + k,
          1.49,
          s * 1.06,
          0.86,
          1.12,
          0.07,
          k % 3 ? 0x213953 : 0xd4b081,
        );
      box(-2.8, 0.1, s, 1, 0.89, 0.26, ink);
    }
    box(2.57, 1.24, 0, 0.14, 1.37, 1.92, 0x152e4a);
    box(2.58, 2.69, 0, 0.13, 0.16, 1.21, gold);
    for (const s of [-1, 1]) box(2.59, 0.67, 0.75 * s, 0.15, 0.24, 0.43, lamp);
  } else if (kind === "pickup") {
    box(-1.05, 0.72, 0, 2.5, 0.73, 1.9, 0x905a41);
    for (let k = 0; k < 4; k++)
      box(
        -1.84 + k * 0.47,
        1.59,
        0,
        0.44,
        0.33,
        1.76,
        k % 2 ? 0x67a643 : 0xc3854d,
      );
  } else if (kind === "rescue") {
    box(-0.81, 0.75, 0, 2.65, 1.72, 1.93, white);
    for (const s of [-1, 1]) {
      box(-0.72, 1.56, 0.98 * s, 1, 0.26, 0.05, 0xd33335);
      box(-0.72, 1.2, 0.98 * s, 0.26, 0.98, 0.05, 0xd33335);
    }
    box(0.28, 2.47, 0, 0.32, 0.17, 1.09, 0xff3838);
  }
  if (data.length) batch(car.mesh);
  car.vertical = true;
  car.highway = true;
  car.kind = kind;
  car.d = dir;
  car.origin = [-240, -450, -154, -760, -70, -77, -620, -299][i];
  car.cruise = [7, 6, 7, 8, 10, 10, 12, 7][i];
  car.mesh.visible = false;
  traffic.push(car);
  const beam = new T.Mesh(
    roadLight.children[0].geometry,
    roadLight.children[0].material.clone(),
  );
  beam.rotation.x = -Math.PI / 2;
  beam.material.opacity = 0.16;
  beam.position.set(two ? 3.1 : 4.3, 0.045, 0);
  beam.rotation.z = Math.PI / 2;
  car.mesh.add(beam);
  return car;
});
let passBy = 0;
function convoyFrame(dt) {
  let nearest = 90;
  for (const car of fleet) {
    const { mesh, d, kind } = car;
    const gap = (player.y - car.origin) * d;
    const behind =
      gap > 0 && gap < 17 && mounted && Math.cos(bikeYaw) * d > 0.65;
    const sameLine = Math.abs(player.x - ridge(player.y) - d * 2.65) < 1.85;
    const overtake =
      sameLine &&
      (behind || (gap >= -6 && gap <= 0)) &&
      mounted &&
      Math.abs(speedBike) < car.cruise - 1;
    if (cruise && d < 0 && behind && gap > 4) car.passing = true;
    if (!mounted || gap < -9 || gap > 22) car.passing = false;
    car.lateral =
      (car.lateral || 0) +
      ((overtake || car.passing ? 2.85 : 0) - (car.lateral || 0)) *
        (1 - Math.exp(-3 * dt));
    car.origin += dt * d * car.cruise;
    const range = player.y < -800 ? 510 : 264;
    if (Math.abs(player.y - car.origin) > range * 0.55 && player.y < -12)
      car.origin += Math.round((player.y - car.origin) / range) * range;
    const z = car.origin;
    if (
      z > -69 ||
      z < -2080 ||
      Math.abs(z - player.y) > 61 ||
      (player.y < -800 && ["bus", "rescue", "duo"].includes(kind))
    ) {
      mesh.visible = false;
      continue;
    }
    const x = ridge(z) + d * (2.65 - car.lateral);
    const distance = Math.hypot(x - player.x, z - player.y);
    mesh.visible = distance < (low ? 36 : 58);
    if (!mesh.visible) continue;
    nearest = Math.min(nearest, distance);
    mesh.position.set(x, elevation(z) + 0.025, z);
    mesh.rotation.set(
      grade(z),
      Math.atan2(-d, d * (ridge(z + 1) - ridge(z - 1)) * 0.5),
      0,
    );
  }
  passBy = clamp(1 - nearest / 18, 0, 1);
}
const roadsidePeople = Array.from({ length: 8 }, (_, i) => {
  walkerBody(
    [gold, cyan, pink, blue][i % 4],
    cream,
    i % 2 ? 0x16855e : 0x7467a1,
  );
  for (const side of [-1, 1]) box(0.16 * side, 0, 0, 0.24, 0.7, 0.26, ink);
  const mesh = batch();
  mesh.scale.setScalar(humanScale);
  mesh.visible = false;
  return mesh;
});
const parkedCourier = fleet.at(-1).mesh.clone();
parkedCourier.position.set(-6.19, 0.04, -109);
parkedCourier.rotation.y = Math.PI / 2;
cityGroup.add(parkedCourier);
const pedestrianSites = [
  [0, -36, 1],
  [-117, -138, 1],
  [0, -738, -1],
  ...wayside,
];
function footTraffic() {
  parkedCourier.visible = Math.hypot(player.x + 6.19, player.y + 109) < 39;
  let i = 0;
  for (const [base, z, s] of pedestrianSites) {
    if (
      Math.abs(z - player.y) > 39 ||
      Math.abs(base + ridge(z) - player.x) > 45 ||
      i >= (low ? 4 : 8)
    )
      continue;
    for (let j = 0; j < (z < -800 ? 1 : 2); j++) {
      const mesh = roadsidePeople[i++],
        u = z + (j ? -1 : 1) * (2.8 + 1.75 * Math.sin(t * 0.48 + z));
      mesh.visible = true;
      mesh.position.set(
        base + ridge(u) + s * (base ? 8.23 : 6.12),
        elevation(u) + 0.022 * Math.abs(Math.sin(t * 5)),
        u,
      );
      mesh.rotation.y = Math.atan2(
        -s * 0.45,
        (j ? -1 : 1) * Math.cos(t * 0.48 + z),
      );
    }
  }
  while (i < roadsidePeople.length) roadsidePeople[i++].visible = false;
}
