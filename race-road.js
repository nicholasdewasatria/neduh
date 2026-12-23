// Race traffic is local to the closed course. Reuse the city's vehicle geometry.
const raceLevels = [
  { label: "Easy", mult: 0.85, pace: -1.55, density: 0.48 },
  { label: "Normal", mult: 1, pace: 0, density: 0.74 },
  { label: "Hard", mult: 1.4, pace: 1.25, density: 1 },
];
let raceLevel = 1;
function rivalField(start) {
  const roster = collection.filter((m) => m !== activeMotor);
  const at = Math.floor(Math.random() * roster.length);
  return [-1, 1].map((lane, i) => {
    const model = roster[(at + i) % roster.length],
      id = model.id;
    return {
      lane,
      offset: lane * 3.12,
      model,
      d: start + 8.5,
      v: 0,
      accel: id === "aerox" ? 8 : 6.5,
      limit:
        15.25 +
        raceLevels[raceLevel].pace -
        i * 0.45 +
        (id === "edan" ? 0.2 : 0),
      agility: id === "beat" ? 6.7 : 4.7,
      grip: id === "xsr" ? 1.1 : 1,
    };
  });
}
function rivalStep(o, r, dt) {
  const block = r.road.find(
    (a) => !a.passed && a.d > o.d - 3 && a.d < o.d + 23,
  );
  const sibling = r.opponents.find((p) => p !== o);
  if (block && block.lane === o.lane && block.d > o.d + 6) {
    for (const lane of [0, -1, 1]) {
      if (
        lane === o.lane ||
        Math.abs(lane - o.lane) > 1 ||
        sibling?.lane === lane ||
        (Math.abs(r.d - o.d) < 6 && lane === r.lane)
      )
        continue;
      o.lane = lane;
      break;
    }
  }
  const target = o.lane * 3.12;
  const moved =
    o.offset + clamp(target - o.offset, -o.agility * dt, o.agility * dt);
  if (Math.abs(o.d - r.d) > 3.4 || Math.abs(moved - r.offset) > 1.4)
    o.offset = moved;
  if (
    block &&
    block.d - o.d < 3 &&
    Math.abs(o.offset - block.offset) < 1.64 &&
    o.bump !== block
  ) {
    o.bump = block;
    o.v *= 0.5;
  }
}
function racePool() {
  const slots = [];
  for (let i = 0; i < 3; i++) {
    const vehicle = (index) => {
      const mesh = fleet[index].mesh.clone();
      raceScene.add(mesh);
      return mesh;
    };
    const bus = vehicle(0),
      car = vehicle(3);
    for (const x of [-0.93, 0.93]) {
      box(x, 0, 0, 0.25, 0.96, 0.25, 0xff7422);
      box(x, 0.54, 0, 0.26, 0.14, 0.26, white);
    }
    for (let j = 0; j < 8; j++)
      box((j - 3.5) * 0.31, 0.72, 0, 0.31, 0.29, 0.24, j % 2 ? gold : ink);
    box(-0.96, 0.92, 0, 0.12, 1.25, 0.12, ink);
    box(-0.96, 1.85, 0, 0.45, 0.66, 0.28, ink);
    const works = batch(raceScene);
    box(-0.96, 2.02, -0.16, 0.29, 0.29, 0.07, 0xff4521);
    const blink = batch(works);
    box(0, 0.029, 0, 2.7, 0.02, 3.1, 0x386584);
    for (let j = 0; j < 5; j++)
      box(
        Math.sin(j) * 0.6,
        0.052,
        j * 0.54 - 1.08,
        0.48,
        0.012,
        0.075,
        0x97dcf6,
      );
    const water = batch(raceScene);
    slots.push({ bus, car, works, water, blink });
  }
  return slots;
}
const roadNames = {
  car: "Mobil",
  bus: "Bus Trans Jogja",
  works: "Perbaikan",
  water: "Genangan",
};
function raceObstacles(r, dense = miniMode.id === "rush") {
  r.road = [];
  r.warning = "";
  r.storm = 0;
  r.cloudAt = miniMode.id === "time" ? Infinity : 7 + Math.random() * 12;
  if (miniMode.id === "time") return;
  let last = r.start;
  const density =
    miniMode.id === "endless"
      ? Math.min(
          1,
          r.level.density * 0.65 +
            0.16 * (r.lap - 1) +
            (r.d - r.start) * 0.0002,
        )
      : r.level.density;
  const sections =
    dense || miniMode.id === "delivery"
      ? Array.from(
          { length: Math.floor((r.finish - r.start) / (dense ? 62 : 86)) },
          (_, i) => ({ d: r.start + (i + 1) * (dense ? 62 : 86) }),
        )
      : r.gates;
  for (const gate of [...sections, { d: r.finish }]) {
    const gap = gate.d - last;
    if (
      gap >= 52 &&
      (dense ||
        Math.random() <
          density +
            (miniMode.id === "endless" ? (last - r.start) * 0.00024 : 0))
    ) {
      const kind = (
        dense ? ["bus", "car", "car", "car"] : ["bus", "car", "works", "water"]
      )[Math.floor(Math.random() * 4)];
      let lane = Math.floor(Math.random() * 3) - 1;
      if (lane === gate.lane && !dense) lane = lane === 1 ? -1 : lane + 1;
      const moving = kind === "car" || kind === "bus";
      const shift = kind === "car" && Math.random() < 0.6;
      const source = shift ? (lane === 0 ? 1 : 0) : lane;
      const d = last + gap * (moving ? 0.32 : 0.52);
      if (
        miniMode.id === "delivery" &&
        r.gates.some((g) => Math.abs(g.d - d) < 50)
      ) {
        last = gate.d;
        continue;
      }
      r.road.push({
        kind,
        lane,
        offset: source * 3.12,
        moving,
        d,
        stop: gate.d - 21,
        speed: (kind === "bus" ? 4 : 6) + (dense ? raceLevel : 0),
      });
    }
    last = gate.d;
  }
}
function drawRaceRoad(r) {
  let index = 0;
  for (const a of r.road) {
    if (a.d < r.d - 9 || a.hit) continue;
    if (a.d > r.d + 88 || index >= 3) break;
    const slot = raceProps.slots[index++],
      mesh = slot[a.kind];
    for (const key in roadNames) slot[key].visible = key === a.kind;
    const p = racePose(a.d),
      [x, z] = raceXY(p, a.offset);
    mesh.position.set(x, elevation(z) + 0.018, z);
    mesh.rotation.set(grade(z), p.yaw - (a.moving ? Math.PI / 2 : 0), 0);
    slot.blink.visible = r.elapsed % 1 < 0.55;
  }
  for (; index < 3; index++)
    for (const key in roadNames) raceProps.slots[index][key].visible = false;
  raceText("raceAlert", r.warning);
}
function roadChallenge(r, dt) {
  const phase = (r.elapsed - r.cloudAt) % 23;
  r.storm = phase > 0 ? clamp(Math.min(phase, 7 - phase) / 2, 0, 1) : 0;
  r.warning = phase >= -2 && phase < 1 ? "Hujan deras · Kabut" : "";
  r.danger = null;
  for (const a of r.road) {
    const gap = a.d - r.d;
    if (gap > 85) break;
    if (a.passed || gap < -5) continue;
    if (a.moving) {
      a.d = Math.min(
        miniMode.id === "rush" ? a.stop + 42 : a.stop,
        a.d + dt * a.speed,
      );
      a.offset += clamp(a.lane * 3.12 - a.offset, -dt * 2.6, dt * 2.6);
    }
    if (gap < 53 && gap > 0 && !r.danger) {
      r.danger = a;
      r.warning =
        roadNames[a.kind] +
        " " +
        ["kiri", "tengah", "kanan"][a.lane + 1] +
        " · " +
        Math.ceil(gap) +
        " m";
    }
    const length = a.kind === "bus" ? 4 : a.kind === "car" ? 2.6 : 1;
    if (gap > length) continue;
    const lateral = Math.abs(a.offset - r.offset);
    if (lateral < 1.62) {
      a.passed = true;
      a.hit = true;
      r.collisions++;
      r.streak = 0;
      r.boost = 0;
      speedBike *= a.kind === "water" ? 0.63 : 0.34;
      r.message = roadNames[a.kind] + " · Melambat";
      r.showUntil = r.elapsed + 1.1;
      bikeTone(86, 0.24, 0.13);
    } else if (gap <= 0) {
      if (a.moving) racePass(r, a, a.offset);
      else a.passed = true;
    }
  }
}
