// Distance samples use the same spline as the race. No extra physics actor.
let ghostEnabled = true;
function ghostMesh() {
  const mesh = fleet[4].mesh.clone();
  mesh.traverse((part) => {
    if (!part.isMesh) return;
    if (!part.isInstancedMesh) {
      part.visible = false;
      return;
    }
    part.material = new T.MeshBasicMaterial({
      color: 0x74ffe7,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    if (part.isInstancedMesh) part.instanceColor = null;
  });
  mesh.visible = false;
  raceScene.add(mesh);
  return mesh;
}
function paceGhost(r) {
  const mesh = raceProps.ghost;
  mesh.visible = false;
  if (miniMode.id !== "time") return;
  const tick = r.elapsed * 10,
    index = Math.floor(tick),
    n = index * 2;
  if (r.trace.length <= n)
    r.trace.push(Math.round(r.d * 100), Math.round(r.offset * 100));
  const trace = miniMode.record.trace;
  if (!ghostEnabled || !trace || n + 3 >= trace.length) return;
  const d = (trace[n] + (trace[n + 2] - trace[n]) * (tick - index)) / 100;
  const offset =
    (trace[n + 1] + (trace[n + 3] - trace[n + 1]) * (tick - index)) / 100;
  if (!Number.isFinite(d + offset) || Math.abs(d - r.d) > 80) return;
  const pose = racePose(d),
    [x, z] = raceXY(pose, offset);
  mesh.visible = Math.abs(r.d - d) > 1 || Math.abs(r.offset - offset) > 1;
  mesh.position.set(x, elevation(z) + 0.04, z);
  mesh.rotation.set(grade(z), pose.yaw - Math.PI / 2, 0);
  if (!r.warning && r.elapsed > 1)
    r.warning = "Ghost " + (d > r.d ? "+" : "") + Math.round(d - r.d) + " m";
}
function extraRace(id, title, path, to, limit, lanes, help) {
  const records = (historyBike.extraRaces ??= {});
  return {
    id,
    title,
    path,
    from: -171,
    to,
    limit,
    lanes,
    help,
    record: (records[id] ??= { high: 0, fast: 0, wins: 0 }),
  };
}
function raceOptions() {
  return [
    extraRace(
      "rush",
      "Traffic Rush",
      "Kentungan → Pakem",
      -1380,
      60,
      [],
      "Salip sebanyak mungkin kendaraan dalam 60 detik. +150 per salipan, +50 lagi untuk near miss. Hindari jalur merah.",
    ),
    extraRace(
      "elim",
      "Elimination",
      "Jakal → Pakem",
      -1290,
      40,
      Array.from({ length: 15 }, (_, i) => [1, -1, 0, -1, 1, 0][i % 6]),
      "Setiap 20 detik, posisi terakhir gugur. Bertahan di depan hingga tersisa satu motor.",
    ),
    extraRace(
      "delivery",
      "Midnight Delivery",
      "Kentungan → Jakal Atas",
      -915,
      68,
      [-1, 1, -1],
      "Antar 3 paket. Lewati setiap gerbang di bawah 36 km/jam, lalu capai finis dalam 68 detik. Satu paket terlewat berarti gagal.",
    ),
    extraRace(
      "endless",
      "Endless Ride",
      "Putaran Jakal",
      -1230,
      Infinity,
      Array.from({ length: 14 }, (_, i) => [-1, 0, 1, 0, 1, -1, 1][i % 7]),
      "Bertahan sejauh mungkin dengan 3 nyawa. Tabrakan dan gerbang terlewat mengurangi nyawa. Lalu lintas makin padat setiap putaran.",
    ),
  ];
}
function modeProgress(r) {
  const id = miniMode.id;
  switch (id) {
    case "rush":
      return "Salip " + r.passes;
    case "delivery":
      return "Paket " + r.hits + "/3";
    case "endless":
      return "♥ " + r.lives;
    case "time":
      return "Emas " + r.hits + "/" + r.gates.length;
    default:
      return "Pos " + r.place + "/" + (1 + r.opponents.length);
  }
}
function raceDistance(r) {
  return Math.floor(r.completed + r.d - r.start);
}
function modeTimer(r) {
  if (miniMode.id === "endless") return raceDistance(r) + " m";
  return raceClock(
    Math.max(0, (miniMode.id === "elim" ? r.cut : miniMode.limit) - r.elapsed),
  );
}
function modeFinish(r) {
  const id = miniMode.id;
  if (id === "elim" && r.elapsed >= r.cut) {
    if (r.place > r.opponents.length) {
      r.result = "Tereliminasi";
      return "loss";
    }
    r.opponents.sort((a, b) => b.d - a.d);
    const out = r.opponents.pop();
    if (!r.opponents.length) {
      r.result = "Juara bertahan!";
      return "win";
    }
    r.cut += 20;
    r.message = out.model.name + " gugur";
    r.showUntil = r.elapsed + 2;
  }
  if (id === "rush" && (r.d >= r.finish || r.elapsed >= miniMode.limit)) {
    r.result = r.passes + " kendaraan disalip";
    return r.passes ? "win" : "loss";
  }
  if (id === "delivery" && r.hits < r.index) {
    r.result = "Paket terlewat";
    return "loss";
  }
  if (id === "endless") {
    r.lives = Math.max(0, 3 - r.collisions - (r.index - r.hits));
    if (!r.lives) {
      r.result = raceDistance(r) + " meter";
      return "loss";
    }
    if (r.d >= r.finish) {
      r.completed += r.finish - r.start;
      r.lap++;
      r.d = r.start;
      r.hits = r.index = 0;
      r.count = 2;
      r.lastGate = -1;
      r.danger = null;
      r.gates = r.gates.map((g) => ({
        ...g,
        lane: Math.floor(Math.random() * 3) - 1,
      }));
      raceObstacles(r);
      r.message = "Putaran " + r.lap;
      r.showUntil = r.elapsed + 2;
      speedBike = 0;
      r.boost = 0;
      const p = racePose(r.d);
      [player.x, player.y] = raceXY(p, r.offset);
      bikePin.x = player.x;
      bikePin.z = player.y;
      bikeYaw = p.yaw;
      aim = p.yaw + Math.PI;
    }
    return;
  }
  if (r.d >= r.finish) return "win";
  if (r.elapsed >= miniMode.limit) return "loss";
}
