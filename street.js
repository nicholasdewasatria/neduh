// Each vehicle is a single instanced mesh shared by the city and mirror passes.
function streetVehicle(direction, start, paint, bike = false) {
  if (bike) {
    for (const end of [-1, 1]) {
      box(0.73 * end, 0.01, 0, 0.6, 0.62, 0.25, ink);
      box(0.73 * end, 0.18, 0, 0.27, 0.27, 0.27, slate);
    }
    box(0, 0.47, 0, 1.64, 0.42, 0.61, paint);
    box(-0.29, 0.89, 0, 1, 0.14, 0.52, ink);
    box(0.69, 0.84, 0, 0.29, 0.64, 0.6, paint);
    box(0.86, 1.2, 0, 0.09, 0.23, 0.38, lamp);
    box(-0.86, 0.74, 0, 0.1, 0.14, 0.43, pink);
    box(0.58, 1.42, 0, 0.13, 0.08, 0.93, ink);
    box(-0.12, 1, 0, 0.54, 0.78, 0.66, 0x237e72);
    box(0.22, 1.38, 0, 0.56, 0.17, 0.76, 0x259683);
    box(-0.05, 1.75, 0, 0.66, 0.61, 0.7, 0x1f384e);
    box(0.21, 1.83, 0, 0.22, 0.28, 0.72, 0x64869f);
  } else {
    box(0, 0.25, 0, 4, 0.8, 1.82, paint);
    box(-0.24, 1, 0, 2.61, 0.69, 1.63, 0x192d4d);
    box(-0.24, 1.68, 0, 2.62, 0.13, 1.68, paint);
    box(-0.34, 1, 0, 0.13, 0.71, 1.66, paint);
    for (const end of [-1, 1]) {
      box(end * 1.99, 0.29, 0, 0.09, 0.17, 1.75, ink);
      box(end * 2, 0.58, 0, 0.08, 0.14, 0.55, cream);
      for (const side of [-1, 1]) {
        box(end * 1.28, 0.01, side * 0.87, 0.72, 0.72, 0.23, ink);
        box(end * 1.28, 0.18, side * 0.87, 0.36, 0.36, 0.26, 0x9894ac);
        box(
          end * 2,
          0.72,
          0.63 * side,
          0.08,
          0.22,
          0.47,
          end > 0 ? white : 0xff183b,
        );
        box(-0.24 + end * 1.26, 1, side * 0.8, 0.11, 0.7, 0.12, paint);
      }
    }
  }
  const mesh = batch();
  if (bike) mesh.scale.set(1, 0.785, 0.92);
  else mesh.scale.set(1, 0.88, 1);
  return { mesh, direction, bike, s: start, speed: 0 };
}
const traffic = [
  { ...streetVehicle(1, -120, 0x1591a4), ring: true },
  { ...streetVehicle(-1, -23, 0xc34732, true), ring: true },
  streetVehicle(1, -18, 0x32afbe),
  streetVehicle(-1, -9, 0xf45646, true),
  { ...streetVehicle(1, -40, 0xefd473), vertical: true },
  { ...streetVehicle(-1, -57, 0x6fbede, true), vertical: true },
];
// Stagger two extra commuters along the longer station–Malioboro corridor.
traffic.push(
  { ...streetVehicle(1, 42, 0x31a181, true), vertical: true },
  { ...streetVehicle(-1, 30, 0x536fc7), vertical: true },
);
// Each pair faces incoming traffic. Cycle includes a clearance interval.
const lenses = [];
for (const vertical of [false, true])
  for (const d of [-1, 1]) {
    const x = vertical ? d * (northSouth(-d) + 0.15) : -15 * d,
      z = vertical ? -15 * d : -d * (eastWest(-d) + 0.15);
    box(x, 0.02, z, 0.16, 3.34, 0.16, 0x1b453a);
    box(x, 2.54, z, 0.49, 1.49, 0.49, ink);
    for (let j = 0; j < 3; j++) {
      const px = vertical ? x : x - 0.26 * d,
        pz = vertical ? z - 0.26 * d : z;
      lenses.push({ index: data.length, vertical, j });
      box(
        px,
        3.61 - j * 0.43,
        pz,
        vertical ? 0.31 : 0.08,
        0.31,
        vertical ? 0.08 : 0.31,
        0x392b34,
      );
    }
  }
const signals = batch();
let trafficTime = 0,
  signalPhase = -1;
function streetFrame() {
  const dt = Math.min(0.09, t - trafficTime);
  trafficTime = t;
  convoyFrame(dt);
  footTraffic();
  const cycle = t % 28;
  const axis = cycle >= 14,
    phase = cycle % 14;
  const nextPhase = (axis ? 3 : 0) + (phase < 9 ? 0 : phase < 11 ? 1 : 2);
  if (nextPhase !== signalPhase) {
    signalPhase = nextPhase;
    for (const { index, vertical, j } of lenses) {
      const on = vertical === axis && phase < 11 ? (phase < 9 ? 2 : 1) : 0;
      signals.setColorAt(
        index,
        new T.Color(j === on ? [0xff163c, 0xffbf24, 0x12ff87][j] : 0x37273a),
      );
    }
    signals.instanceColor.needsUpdate = true;
  }
  for (const car of traffic) {
    if (car.highway) continue;
    const { direction: d, mesh, s, vertical = false } = car;
    if (car.ring) {
      car.s += dt * 10;
      if (car.s > 55) car.s -= 202;
      const u = d > 0 ? car.s : -92 - car.s;
      mesh.visible =
        eventMode === 2 && Math.hypot(player.x - u, player.y + 154) < 50;
      mesh.position.set(u, 0.03, -154 - d * 3);
      mesh.rotation.y = d === 1 ? 0 : Math.PI;
      continue;
    }
    const bend = 4.15 * Math.exp((-s * s) / 39);
    const x = vertical ? d * (2.58 + bend) : d * s,
      z = vertical ? d * s : -d * (2.58 + bend);
    const ahead = d * (vertical ? player.y - z : player.x - x);
    const pedestrian =
      (!mounted || !!cruise) &&
      ahead > 0 &&
      ahead < 5.8 &&
      Math.abs(vertical ? player.x - x : player.y - z) < 1.7;
    const blocked = traffic.some(
      (other) =>
        !other.highway &&
        !other.ring &&
        !!other.vertical !== vertical &&
        other.s > -16.8 &&
        other.s < 12,
    );
    const stop =
      axis !== vertical ||
      phase >= 9 ||
      blocked ||
      (cruise && !vertical && Math.abs(player.y) < 16);
    const gap = -17.2 - s;
    let target = pedestrian && (!cruise || vertical) ? 0 : 9 - bend * 0.88;
    if (stop && gap >= 0) target = Math.min(target, Math.sqrt(24 * gap));
    if (vertical) {
      for (const other of traffic) {
        if (
          !other.vertical ||
          other.highway ||
          other.direction !== d ||
          other === car
        )
          continue;
        const headway = other.s - s;
        if (headway > 0 && headway < 12)
          target = Math.min(target, Math.max(0, (headway - 5) * 1.5));
      }
    }
    const lineGap =
      vertical && crossingClosed()
        ? d * railCrossing.z - railCrossing.stop - s
        : -1;
    if (lineGap >= 0) target = Math.min(target, Math.sqrt(24 * lineGap));
    car.speed += clamp(target - car.speed, -18 * dt, 5 * dt);
    const step = Math.min(stop && gap >= 0 ? gap : Infinity, dt * car.speed);
    car.s += lineGap >= 0 ? Math.min(lineGap, step) : step;
    if (lineGap >= 0 && step >= lineGap) car.speed = 0;
    if (cruise && vertical && d < 0 && s < -player.y && -player.y - s < 12)
      car.s = Math.min(car.s, Math.max(s, -player.y - 7));
    const limit = vertical ? (d > 0 ? 92 : 68) : 88;
    if (car.s > limit) car.s -= vertical ? 160 : limit * 2;
    mesh.visible =
      eventMode === 2 &&
      Math.hypot(player.x - x, player.y - z) < (low ? 34 : 50);
    if (!mesh.visible) continue;
    mesh.position.set(x, 0.025, z);
    mesh.rotation.y =
      Math.atan2((-d * 2 * s * bend) / 39, d) - (vertical ? Math.PI / 2 : 0);
  }
}

// Combine all pedestrians in one dynamic instance buffer, including their legs.
const walks = [
  [7.95, 10.6, 7.95, 17, 0xa956bf, 0xff99cb, 0x30518e],
  [-6.45, -10, -6.45, -22, 0xe42358, 0xff706c, 0x715679],
  [-6.4, -13.5, 6.4, -13.5, 0x1aa79b, 0x54e2b2, 0x293f68],
  [-18, 9.25, -8.6, 9.25, 0xff8430, 0xffbe3b, 0x784856],
  [7, -10.1, 18, -10.1, 0x5b6cca, 0x908aff, 0x664578],
  [8.1, 10.48, 15, 10.48, 0x0189ad, 0x4ecde0, 0x2c476a],
  [-7.95, 18.5, -7.95, 25.3, 0xde3c59, 0xff9676, 0x427a71],
  [6.55, -15, 6.55, -22, 0xff9531, 0xffca65, 0x396677],
];
// Walkers use the same dynamic buffer in every neighbourhood.
const localWalks = [
  [8.8, 32, 8.8, 46],
  [10, 33, 10, 47],
  [9.18, 43, 9.18, 59],
  [10, 52, 10, 69],
  [8.57, 53, 8.57, 68],
  [-6.55, 35, -16, 35],
  [-6.7, 38, -6.7, 44],
  [campusX - 17, campusZ - 5, campusX - 9, campusZ - 5],
  [campusX - 22, campusZ + 4, campusX - 10, campusZ + 4],
  [7.1, -181, 7.1, -198],
  [-7.4, -236, -7.4, -249],
  [7, -282, 7, -302],
  [-7.1, -404, -7.1, -426],
  [7.1, -460, 7.1, -482],
  [-7, -790, -7, -806],
  [7, -867, 7, -899],
  [7, -1004, 7, -1021],
  [6.55, -629, 6.55, -617],
  [-6.8, -574, -6.8, -543],
  [6.55, -539, 6.55, -529],
  [-6.48, -524, -6.48, -509],
  [6.6, -362, 6.6, -386],
  [-6.75, -255, -6.75, -277],
  [-7.5, -701, -7.5, -724],
  [7.1, -711, 7.1, -734],
];
for (let i = 0; i < localWalks.length; i++)
  walks.push([...localWalks[i], ...walks[(i * 3 + 1) % 8].slice(4)]);
const people = walks.map(([x, z, u, w, col, top, coat], i) => {
  const start = data.length;
  walkerBody(col, top, coat);
  const legs = data.length;
  for (const a of [-1, 1]) {
    box(a * 0.17, 0.05, 0, 0.25, 0.72, 0.28, dark);
    box(a * 0.17, 0.01, 0.07, 0.28, 0.14, 0.46, ink);
  }
  return {
    start,
    legs,
    end: data.length,
    x,
    z,
    dx: u - x,
    dz: w - z,
    length: Math.hypot(w - z, u - x),
    local: i >= 8,
    scale: humanScale + ((i % 3) - 1) * 0.028,
  };
});
const walkers = batch(),
  baseTints = walkers.instanceColor.array.slice(),
  walkerSlots = new Int16Array(people.length).fill(-1),
  baseParts = Array.from({ length: walkers.count }, (_, i) => {
    const part = new T.Matrix4();
    walkers.getMatrixAt(i, part);
    return part;
  });
walkers.frustumCulled = false;
walkers.instanceMatrix.setUsage(T.DynamicDrawUsage);
const bodyMatrix = new T.Matrix4(),
  legMatrix = new T.Matrix4(),
  stepOffset = new T.Matrix4();
function pedestrianFrame() {
  walkers.visible = eventMode === 2 && player.y > -1180 && player.y < 110;
  if (!walkers.visible) return;
  let actor = 0,
    slot = 0,
    recolor = false;
  for (let i = 0; i < people.length; i++) {
    const p = people[i];
    if (low && ((i >= 4 && i < 8) || (i >= 8 && i % 2))) continue;
    if (
      Math.abs(player.y - p.z - p.dz * 0.5) >
        (low ? 28 : 40) + Math.abs(p.dz * 0.5) ||
      Math.abs(
        player.x -
          p.x -
          (p.z < -170 && p.z > -1180 && Math.abs(p.x) < 15 ? ridge(p.z) : 0),
      ) > 45
    )
      continue;
    const pause = p.local ? 1.9 : 0;
    const duration = p.length / (1.17 + 0.08 * (i % 4));
    const trip =
      i === 2
        ? ((Math.floor(t / 28) % 2) + clamp(((t % 28) - 1) / 8, 0, 1)) % 2
        : (t / (duration + pause) + 0.14 + i * 0.41) % 2;
    const leg = Math.min(1, (trip % 1) * (1 + pause / duration));
    const f = trip < 1 ? leg : 1 - leg;
    const z = p.z + p.dz * f;
    const x =
      p.x +
      p.dx * f +
      (z < -170 && z > -1180 && Math.abs(p.x) < 15 ? ridge(z) : 0);
    const phase = leg === 1 ? 0 : Math.sin(f * p.length * 4.6);
    const height = (onPavement(x, z) ? 0.2 : 0) + 0.042 * Math.abs(phase);
    const yaw =
      Math.atan2(p.dx, p.dz) +
      (trip >= 1 ? Math.PI : 0) +
      (leg === 1 ? 0.75 * Math.sin(t + i) : 0);
    const changed = walkerSlots[actor] !== i;
    walkerSlots[actor++] = i;
    bodyMatrix.makeRotationY(yaw);
    bodyMatrix.multiply(stepOffset.makeScale(p.scale, p.scale, p.scale));
    bodyMatrix.setPosition(x, height, z);
    for (let j = p.start; j < p.end; j++) {
      const leg = j >= p.legs;
      if (leg && (j - p.legs) % 2 === 0) {
        legMatrix
          .copy(bodyMatrix)
          .multiply(stepOffset.makeTranslation(0, 0.76, 0))
          .multiply(
            stepOffset.makeRotationX((j === p.legs ? 1 : -1) * phase * 0.53),
          )
          .multiply(stepOffset.makeTranslation(0, -0.76, 0));
      }
      walkers.setMatrixAt(
        slot,
        m.multiplyMatrices(leg ? legMatrix : bodyMatrix, baseParts[j]),
      );
      if (changed) {
        recolor = true;
        walkers.instanceColor.setXYZ(
          slot,
          baseTints[j * 3],
          baseTints[j * 3 + 1],
          baseTints[j * 3 + 2],
        );
      }
      slot++;
    }
  }
  walkers.count = slot;
  if (recolor) walkers.instanceColor.needsUpdate = true;
  walkers.instanceMatrix.needsUpdate = true;
}

// A single transparent draw for nearby headlights, brake reflections and contact shadows.
// Draw only over the final road, never in its mirror texture.
const pavementLight = new T.InstancedMesh(
  new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
  new T.MeshBasicMaterial({
    map: tex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  }),
  48,
);
pavementLight.frustumCulled = false;
scene.add(pavementLight);
const tailTint = new T.Color(0xfc1737),
  frontTint = new T.Color(0xffdf9d),
  shadowTint = new T.Color(0x060a1a);
let footprint = 0;
function roadPatch(x, y, z, yaw, width, depth, tint) {
  const a = Math.cos(yaw),
    b = Math.sin(yaw);
  m.set(
    a * width,
    0,
    b * depth,
    x,
    0,
    1,
    0,
    y,
    -b * width,
    0,
    a * depth,
    z,
    0,
    0,
    0,
    1,
  );
  pavementLight.setMatrixAt(footprint, m);
  pavementLight.setColorAt(footprint++, tint);
}
function lightTraffic() {
  footprint = 0;
  for (const car of traffic) {
    if (!car.mesh.visible) continue;
    const { x, y, z } = car.mesh.position;
    const yaw = car.mesh.rotation.y,
      dx = Math.cos(yaw),
      dz = -Math.sin(yaw);
    const distance = Math.hypot(x - player.x, z - player.y);
    if (distance > (low ? 20 : 34)) continue;
    if (!car.highway)
      passBy = Math.max(
        passBy,
        (1 - distance / 15) * Math.min(1, (car.ring ? 9 : car.speed) / 8),
      );
    const small = car.bike,
      half = small ? 0.92 : car.kind === "bus" ? 3.3 : 2;
    roadPatch(
      x,
      y + 0.008,
      z,
      yaw,
      half * 2.7,
      small ? 1.45 : 2.85,
      shadowTint,
    );
    if (!car.highway)
      roadPatch(
        x + dx * (half + 2.1),
        y + 0.024,
        z + dz * (half + 2.1),
        yaw,
        6.4,
        small ? 1.65 : 3,
        frontTint,
      );
    const rear = half + 0.57;
    roadPatch(
      x - dx * rear,
      y + 0.021,
      z - dz * rear,
      yaw,
      !car.highway && car.speed < 2 ? 3.9 : 2.75,
      small ? 0.85 : 2.2,
      tailTint,
    );
  }
  pavementLight.count = footprint;
  pavementLight.visible = footprint > 0;
  if (footprint) {
    pavementLight.instanceMatrix.needsUpdate = true;
    pavementLight.instanceColor.needsUpdate = true;
  }
}
