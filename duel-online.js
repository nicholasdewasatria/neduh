// A single rally shared by two players. A hit refers to one numbered flight.
roomModes.set("bird", {
  title: "Badminton 1v1",
  desc: "Duel · 5 poin",
  max: 2,
  start(active) {
    enterCourt(gyms[0], {
      name: "Badminton 1v1",
      id: "bird",
      start: (a) => birdPair(a, active),
    });
  },
});
function birdPair(a, link) {
  a.online = true;
  const side = room.host ? 0 : 1,
    mirror = side ? -1 : 1;
  const bodies = [sportActor(a, false), sportActor(a, true)];
  const scores = [0, 0],
    x = [0, 0];
  let flight = 0,
    turn = 1,
    from = 0,
    to = 0,
    elapsed = -2,
    span = 1.4,
    serial = 0,
    ended = false,
    hit = -1,
    last = 0;
  a.camera.position.set(0, 6.6, 11.9 * mirror);
  a.camera.lookAt(0, 1, 0);
  a.dispose = () => bodies.forEach((b) => b.model.dispose());
  const cast = () => {
    roomCast([
      ended ? "final" : "tick",
      [...scores, flight, turn, from, to, elapsed, span, serial, hit],
    ]);
  };
  function point() {
    scores[1 - turn]++;
    serial++;
    ended = Math.max(...scores) >= 5;
    elapsed = -1.3;
    from = to = 0;
    flight++;
    x.fill(0);
    hit = -1;
    span = 1.35;
    cast();
  }
  function strike(n, d) {
    if (
      ended ||
      !Array.isArray(d) ||
      d.length !== 3 ||
      !d.every(Number.isFinite) ||
      n !== turn ||
      d[0] !== flight ||
      elapsed < 0 ||
      elapsed > span + 0.3
    )
      return;
    const progress = elapsed / span;
    if (progress < 0.6) return;
    hit = turn;
    turn = 1 - turn;
    from = to;
    to = clamp(d[1], -1, 1) * 2.42;
    elapsed = 0;
    span = d[2] === 1 ? 0.87 : d[2] === 2 ? 1.58 : 1.19;
    flight++;
    cast();
  }
  link.input = (n, d) => {
    if (n === link.seats[1]) strike(1, d);
  };
  link.drop = (seats) => {
    if (!seats.includes(link.seats[1]) && !a.done)
      roomResults("Duel selesai", "Lawan keluar dari lapangan.");
  };
  link.tick = (d) => {
    if (
      !Array.isArray(d) ||
      d.length !== 10 ||
      !d.every((v) => Number.isFinite(v) && Math.abs(v) < 10000) ||
      ![0, 1].includes(d[3]) ||
      d[7] < 0.7
    )
      return;
    [scores[0], scores[1], flight, turn, from, to, elapsed, span, serial, hit] =
      d;
    ended = Math.max(...scores) >= 5;
  };
  function play(dx = 0, dy = 0, held = 0) {
    if (side !== turn || elapsed < 0 || ended) return;
    const cmd = [
      flight,
      clamp(dx / 66, -1, 1) * mirror,
      dy < -36 ? 2 : held > 0.24 ? 1 : 0,
    ];
    if (side) roomCast(["input", cmd]);
    else strike(0, cmd);
  }
  a.release = play;
  a.key = (k) => {
    if ([" ", "s", "arrowleft", "arrowright", "arrowup"].includes(k))
      play(
        k === "arrowleft" ? -66 : k === "arrowright" ? 66 : 0,
        k === "arrowup" ? -60 : 0,
        k === "s" ? 0.3 : 0,
      );
  };
  let previous = -1,
    prevScore = 0;
  a.step = (dt) => {
    elapsed += dt;
    if (!side && !ended) {
      if (elapsed > span + 0.24) point();
      if (a.clock > last) {
        cast();
        last = a.clock + 0.07;
      }
    }
    if (previous !== flight) {
      previous = flight;
      if (hit >= 0) {
        bodies[hit].hit = a.clock;
        bodies[hit].smash = span < 1;
        sportSound(630);
      }
      if (serial !== prevScore) {
        sportFlash(a, turn === side ? "Poin lawan" : "Poin kamu");
        prevScore = serial;
      }
    }
    const u = clamp(elapsed / span, 0, 1),
      high = span < 1 ? 1.4 : span > 1.5 ? 9 : 5.5;
    a.orb.position.set(
      from + (to - from) * u,
      1.55 + u * (1 - u) * high,
      (turn ? -1 : 1) * (u * 8.3 - 4.15),
    );
    for (let i = 0; i < 2; i++) {
      const b = bodies[i],
        start = b.x;
      b.x += ((turn === i ? to : from) * 0.93 - b.x) * (1 - Math.exp(-dt * 5));
      b.draw(dt, Math.abs(start - b.x));
    }
    sportText(
      "sportBar",
      "Kamu " + scores[side] + " – " + scores[1 - side] + " · 5 poin",
    );
    sportText(
      "sportHint",
      touch
        ? "Geser arah · Tahan untuk smash"
        : "Spasi pukul · S smash · ← → arah",
    );
    sportText(
      "sportPad",
      elapsed < 0
        ? "Siap"
        : turn !== side
          ? "Lawan"
          : u > 0.61
            ? "Pukul!"
            : "Tunggu",
    );
    $("sportMeter").hidden = turn !== side || elapsed < 0;
    sportMeter(u, 0.8, 0.19);
    if (ended)
      roomResults(
        scores[side] >= 5 ? "Menang!" : "Selesai",
        scores[side] + " – " + scores[1 - side] + " · Badminton",
      );
  };
}
