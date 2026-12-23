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
const convoyX = (z) => (z > -154 ? kentunganX : ridge(z));
function convoyFrame(dt) {
  if (runBike?.race) {
    for (const car of fleet) car.mesh.visible = false;
    passBy = 0;
    return;
  }
  let nearest = 90;
  for (const car of fleet) {
    const { mesh, d, kind } = car;
    const gap = (player.y - car.origin) * d;
    const behind =
      gap > 0 && gap < 17 && mounted && Math.cos(bikeYaw) * d > 0.65;
    const sameLine = Math.abs(player.x - convoyX(player.y) - d * 2.65) < 1.85;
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
      z < -2416 ||
      (z < -1206 && z > -1296) ||
      Math.abs(z - player.y) > 61 ||
      (player.y < -800 && ["bus", "rescue", "duo"].includes(kind))
    ) {
      mesh.visible = false;
      continue;
    }
    const x = convoyX(z) + d * (2.65 - car.lateral);
    const distance = Math.hypot(x - player.x, z - player.y);
    mesh.visible = distance < (low ? 36 : 58);
    if (!mesh.visible) continue;
    nearest = Math.min(nearest, distance);
    mesh.position.set(x, elevation(z) + 0.025, z);
    mesh.rotation.set(
      grade(z),
      Math.atan2(-d, d * (convoyX(z + 1) - convoyX(z - 1)) * 0.5),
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
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.visible = false;
  return mesh;
});
const stridePose = new T.Matrix4();
const parkedCourier = fleet.at(-1).mesh.clone();
parkedCourier.position.set(-6.19, 0.04, -109);
parkedCourier.rotation.y = Math.PI / 2;
cityGroup.add(parkedCourier);
const pedestrianSites = [
  [0, -36, 1],
  [-117, -138, 1],
  [0, -1267, 1],
  ...wayside,
  ...hillStalls.map(({ z, s }) => [0, z, s]),
  [0, -2616, -1],
];
function footTraffic() {
  animateStall();
  parkedCourier.visible = Math.hypot(player.x + 6.19, player.y + 109) < 39;
  // Pick a consistent umbrella for each stop without creating a crowd per shop.
  for (const person of roadsidePeople) person.visible = false;
  let available = low ? 4 : roadsidePeople.length;
  for (let index = 0; index < pedestrianSites.length && available; index++) {
    const [base, z, s] = pedestrianSites[index];
    if (
      Math.abs(z - player.y) > 39 ||
      Math.abs(base + ridge(z) - player.x) > 45
    )
      continue;
    for (let j = 0; j < (z < -800 ? 1 : 2) && available; j++) {
      let id = (index * 3 + j) % roadsidePeople.length;
      while (roadsidePeople[id].visible) id = (id + 1) % roadsidePeople.length;
      const mesh = roadsidePeople[id];
      available--;
      mesh.visible = true;
      const hill = z < -800;
      const cycle = t * (hill ? 0.235 : 0.48) + z + j * 0.58;
      const u =
        z +
        (j ? -1 : 1) *
          (hill ? 4.7 * Math.sin(cycle) : 2.8 + 1.75 * Math.sin(cycle));
      const motion = (j ? -1 : 1) * Math.cos(cycle);
      const swing = Math.sin(u * 4.86) * Math.min(1, Math.abs(motion) * 2);
      const edge = base ? 8.23 : roadWidth(u) + 0.32;
      mesh.position.set(
        base + ridge(u) + s * edge,
        elevation(u) + 0.028 * Math.abs(swing),
        u,
      );
      const tangent = ridge(u + 0.5) - ridge(u - 0.5);
      mesh.rotation.y = Math.atan2(
        tangent * motion + s * (0.24 - 0.39 * Math.abs(motion)),
        motion,
      );
      for (let k = 0; k < 2; k++) {
        const a = (k ? 1 : -1) * swing * 0.48;
        stridePose.makeRotationX(a).scale(stepSize);
        stridePose.setPosition(
          k ? 0.16 : -0.16,
          0.7 - 0.35 * Math.cos(a),
          -0.35 * Math.sin(a),
        );
        mesh.setMatrixAt(mesh.count - 2 + k, stridePose);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
  }
}
const stepSize = new T.Vector3(0.24, 0.7, 0.26);
// Only the nearest counter animates. Reuse one instance buffer for the
// ladle, the customer's cup and small puffs rising above the kettle.
const service = new T.InstancedMesh(cube, material, 9);
service.frustumCulled = false;
service.instanceMatrix.setUsage(T.DynamicDrawUsage);
cityGroup.add(service);
for (let i = 0; i < 9; i++)
  service.setColorAt(
    i,
    new T.Color([0xeead72, 0x593939, 0xd1ad81, cream, 0xeead72][i] ?? 0xe9d5ba),
  );
let lastService = -1;
function animateStall() {
  service.visible = false;
  if (player.y > -268 || player.y < -2356 || eventMode !== 2) return;
  const p = hillStalls.find(
    (site) => Math.abs(site.z - player.y) < (low ? 22 : 37),
  );
  if (!p) return;
  service.visible = true;
  if (
    t >= lastService &&
    t - lastService < 1 / 24 &&
    service.userData.site === p
  )
    return;
  lastService = t;
  service.userData.site = p;
  const pose = (i, a, b, c, w, h, d) => {
    m.makeScale(w, h, d);
    m.setPosition(p.x + p.s * a, p.y + b, p.z + c);
    service.setMatrixAt(i, m);
  };
  const time = t - p.z;
  const reach = Math.sin(time * 2) * 0.13;
  pose(0, 1.78, 1.21 + reach, -2.39, 0.25, 0.16, 0.18);
  pose(1, 1.7, 1.16 + reach, -2.4, 0.046, 0.43, 0.054);
  pose(2, 1.7, 0.96 + reach, -2.4, 0.14, 0.09, 0.13);
  const sip = T.MathUtils.smoothstep(Math.sin(time * 1.06), 0.22, 0.94);
  pose(3, 2.23 + sip * 0.32, 1.09 + 0.32 * sip, 2.32, 0.18, 0.21, 0.18);
  pose(4, 2.41 + sip * 0.18, 1.04 + 0.23 * sip, 2.36, 0.25, 0.142, 0.16);
  for (let i = 0; i < 4; i++) {
    const age = (time * 0.56 + i * 0.25) % 1;
    const size = Math.sin(age * Math.PI) * 0.082;
    pose(
      5 + i,
      1.46 + 0.09 * Math.sin(time * 3 + age * 6),
      1.7 + age * 0.78,
      -2.9 + 0.086 * Math.cos(age * 8),
      size,
      size * 1.54,
      size,
    );
  }
  service.instanceMatrix.needsUpdate = true;
}
