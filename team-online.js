// Send compact absolute poses at 15 Hz. The host alone resolves rebounds and baskets.
function packFive(s) {
  const q = (n) => Math.round(n * 100);
  return [
    s.owner,
    ...s.score,
    q(s.clock),
    q(s.shot),
    q(s.opening),
    +s.over,
    s.message,
    s.serial,
    ...s.ids,
    q(s.ball.x),
    q(s.ball.y),
    q(s.ball.z),
    ...s.man.flatMap((p) =>
      [p.x, p.z, p.vx, p.vz, p.yaw, p.act, p.hold].map(q),
    ),
  ];
}
function readFive(v, s, me) {
  if (
    !Array.isArray(v) ||
    v.length !== 92 ||
    typeof v[7] !== "string" ||
    v[7].length > 40 ||
    !v.every(
      (x, i) => i === 7 || (Number.isSafeInteger(x) && Math.abs(x) < 1e6),
    ) ||
    v[0] < 0 ||
    v[0] > 9 ||
    v[9 + me] < 0 ||
    v[9 + me] > 9
  )
    return;
  s.owner = v[0];
  s.score = [v[1], v[2]];
  s.clock = v[3] / 100;
  s.shot = v[4] / 100;
  s.opening = v[5] / 100;
  s.over = v[6] === 1;
  s.message = v[7];
  s.serial = v[8];
  s.ids = v.slice(9, 19);
  s.ball = { x: v[19] / 100, y: v[20] / 100, z: v[21] / 100 };
  let j = 22;
  for (const p of s.man) {
    for (const key of ["x", "z", "vx", "vz", "yaw", "act", "hold"])
      p[key] = v[j++] / 100;
  }
}
function teamLink(a, online, engine, state, me) {
  let next = 0,
    last = -1,
    mask = -1;
  const seatOf = (n) => online.slots[online.seats.indexOf(n)];
  online.input = (n, c) => engine.input(seatOf(n), c);
  online.drop = (list) => engine.drop(list.map(seatOf));
  online.tick = (v) => {
    readFive(v, state, me);
    last = a.clock;
  };
  a.send = (cmd) => {
    if (!me) engine.input(0, cmd);
    else if (mask !== cmd[2] || a.clock >= next) {
      roomCast(["input", cmd]);
      next = a.clock + 1 / 40;
      mask = cmd[2];
    }
  };
  a.netStep = (dt) => {
    if (me) {
      if (a.clock - last > 3 && !sportDialog.open)
        sportText("sportFlash", "Menunggu host…");
      else if ($("sportFlash").textContent === "Menunggu host…")
        sportText("sportFlash", "");
      return state;
    }
    const count = Math.ceil(dt * 60);
    for (let j = 0; j < count; j++) engine.step(dt / count);
    const s = engine.state();
    if (a.clock >= next || s.over) {
      roomCast([s.over ? "final" : "tick", packFive(s)]);
      next = a.clock + 1 / 15;
    }
    return s;
  };
}
for (const together of [false, true]) {
  roomModes.set(together ? "coop" : "five", {
    max: together ? 5 : 10,
    title: together ? "5v5 · Satu tim" : "Basket 5v5",
    desc: together ? "Lawan CPU" : "Hijau vs merah",
    start(active) {
      active.slots = active.seats.map((n, j) => (together ? j * 2 : j));
      enterCourt(gyms[1], fiveMode);
      sportGame.online = true;
    },
  });
}
