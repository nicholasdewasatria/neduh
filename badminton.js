// A rally has one authoritative flight clock. Tap and keyboard share the same contact window.
for (const [id, name, info] of [
  ["quick", "Quick Match", "Siapa duluan 7 poin"],
  ["rally", "Rally Challenge", "20 pukulan tanpa putus"],
  ["smash", "Smash Challenge", "5 target · 10 servis"],
  ["cup", "Tournament", "3 lawan · 5 poin per babak"],
])
  clubPlays[0].push({
    id,
    name,
    info,
    start: playBird,
    teach:
      id === "smash"
        ? "Tahan lalu lepas saat hijau. Geser ke target."
        : "Ketuk saat hijau. Tahan untuk smash, geser untuk arah.",
  });
function playBird(a) {
  const id = a.mode.id,
    practice = id === "rally",
    targets = id === "smash",
    cup = id === "cup";
  const you = sportActor(a, false),
    cpu = sportActor(a, true);
  const spot = sportMesh(a, new T.RingGeometry(0.44, 0.5, 24), 0xffd267);
  spot.rotation.x = -Math.PI / 2;
  const marker = sportMesh(a, new T.RingGeometry(0.78, 0.94, 24), 0xff724d);
  marker.rotation.x = -Math.PI / 2;
  marker.visible = false;
  const birdShadow = sportMesh(a, new T.CircleGeometry(0.13, 10), 0x123d4e);
  birdShadow.rotation.x = -Math.PI / 2;
  const trail = [];
  for (let i = 0; i < 4; i++)
    trail.push(
      sportMesh(
        a,
        new T.SphereGeometry(0.055 - i * 0.009, 6, 4),
        i < 2 ? 0xffe891 : 0xb7ccc8,
      ),
    );
  const state = (a.bad = {
    you: 0,
    cpu: 0,
    stage: 0,
    rally: 0,
    longest: 0,
    perfect: 0,
    tries: 0,
    points: 0,
  });
  const profiles = [
    ["Pemula", 0.62, 1.28],
    ["Bertahan", 0.82, 1.15],
    ["Agresif", 0.88, 0.93],
    ["Pro", 0.94, 0.85],
  ];
  const goal = cup ? 5 : 7;
  let f = null,
    delay = 0,
    swing = null,
    target = 0,
    over = null,
    aimX = 0;
  a.dispose = () => {
    you.model.dispose();
    cpu.model.dispose();
  };
  const level = () =>
    cup
      ? state.stage + 1
      : practice || targets
        ? 0
        : Math.min(2, Math.floor(state.you / 3));
  function scoreboard() {
    sportText(
      "sportBar",
      targets
        ? "Target " + state.you + "/5 · " + state.tries + "/10"
        : practice
          ? "Rally " + state.rally + " / 20"
          : (cup ? "R" + (state.stage + 1) + " · " : "") +
            "Kamu " +
            state.you +
            " : " +
            state.cpu +
            " CPU",
    );
  }
  function launch(inbound, x, z, duration, arc, type = "tap") {
    const prev = a.orb.position;
    f = {
      inbound,
      x0: prev.x,
      z0: prev.z,
      h0: prev.y,
      x,
      z,
      duration,
      elapsed: 0,
      arc,
      type,
    };
    a.flight = f;
    swing = null;
    aimX = 0;
    if (inbound) {
      target = [-2, 0, 2, 2, -2, 0, -2, 2, 0, -2][state.tries % 10];
      marker.visible = targets;
      marker.position.set(target, 0.035, -4.1);
      spot.position.set(x, 0.035, z);
    }
  }
  function serve() {
    cpu.hit = a.clock;
    cpu.smash = false;
    a.orb.position.set(cpu.x - 0.42, 1.67, cpu.z + 0.64);
    const profile = profiles[level()];
    const x = (Math.random() - 0.5) * 4.25;
    launch(
      true,
      x,
      3.25 + Math.random() * 1.55,
      profile[2] + (practice ? Math.max(-0.45, -state.rally * 0.022) : 0),
      level() >= 2 ? 1.39 : 2.12,
    );
    sportSound(525);
  }
  function finish(win, summary) {
    let coins = state.points + state.perfect * 100;
    if (practice && state.rally >= 20) coins += 500;
    if (cup && win) coins += 5000;
    if (!cup && !practice && win) coins += 1000;
    const score = practice
      ? state.rally
      : cup
        ? state.stage * 5 + state.you
        : state.you;
    sportResult(a, win, summary, score, coins);
  }
  function point(ok, why) {
    f = a.flight = null;
    delay = 1.16;
    sportFlash(a, why);
    if (practice) {
      if (!ok)
        over = () =>
          finish(state.rally >= 20, "Rally " + state.rally + " pukulan");
    } else {
      if (ok) state.you++;
      else state.cpu++;
      if (targets) {
        if (state.tries >= 10 || state.you >= 5)
          over = () =>
            finish(
              state.you >= 5,
              state.you + " target · " + state.tries + " servis",
            );
      } else if (state.you >= goal || state.cpu >= goal) {
        const win = state.you >= goal;
        if (cup && win && state.stage < 2) {
          state.stage++;
          state.points += 1000;
          state.you = state.cpu = 0;
          delay = 1.85;
          sportFlash(a, "Lawan berikut · " + profiles[level()][0]);
        } else
          over = () =>
            finish(
              win,
              (cup ? "Babak " + (state.stage + 1) + " · " : "") +
                state.you +
                " – " +
                state.cpu +
                " · Rally terbaik " +
                state.longest,
            );
      }
      state.rally = 0;
    }
    scoreboard();
    if (ok) sportNoise("crowd");
    sportSound(ok ? 920 : 182, 0.23);
  }
  function input(dx, dy, hold) {
    if (a.ready) {
      a.ready = false;
      serve();
      return;
    }
    if (!f?.inbound || swing || a.paused || a.done) return;
    const left = f.duration - f.elapsed;
    if (left > 0.39) {
      sportFlash(a, "Terlalu awal");
      return;
    }
    const vertical = Math.abs(dy) > Math.max(28, Math.abs(dx));
    const type = vertical
      ? dy > 0
        ? "drop"
        : "lob"
      : hold >= 0.24
        ? "smash"
        : "tap";
    const perfect = Math.abs(left - 0.075) < 0.105;
    swing = {
      type,
      perfect,
      weak: left < -0.06 || left > 0.29,
      dir: Math.abs(dx) > 25 ? Math.sign(dx) : 0,
    };
    you.smash = type === "smash";
    you.hit = a.clock - Math.max(0, 0.145 - left);
  }
  function returnBird() {
    const { type, dir, perfect, weak } = swing;
    const smash = type === "smash",
      short = type === "drop",
      high = type === "lob";
    const x = dir * 2 || (targets ? 0 : cpu.x < 0 ? 1.68 : -1.68);
    state.rally++;
    state.longest = Math.max(state.longest, state.rally);
    if (smash && perfect) state.perfect++;
    const quality = perfect ? "Perfect" : weak ? "Late" : "Good";
    sportFlash(
      a,
      quality + (smash ? " smash" : short ? " drop" : high ? " lob" : ""),
    );
    sportSound(smash ? 890 : 695);
    launch(
      false,
      x,
      short ? -1.62 : high ? -5.52 : -4.1,
      smash ? 0.52 : high ? 1.15 : 0.84,
      smash ? 0.5 : high ? 3.2 : short ? 1.01 : 1.63,
      type,
    );
    f.perfect = perfect;
    f.weak = weak;
    scoreboard();
  }
  function reply() {
    const miss =
      Math.abs(cpu.x - 0.43 - f.x) > 0.99 ||
      Math.abs(cpu.z - f.z + 0.65) > 1.52;
    const strength =
      profiles[level()][1] +
      (f.weak ? 0.18 : 0) -
      (f.perfect ? 0.16 : 0) -
      (f.type === "smash" ? 0.23 : 0);
    if (targets) {
      const ok = f.type === "smash" && !f.weak && Math.abs(f.x - target) < 0.85;
      point(ok, ok ? "Target kena!" : "Target luput");
    } else if (!practice && (miss || Math.random() > strength)) {
      point(true, "Poin kamu");
    } else serve();
  }
  function follow(body, x, z, rate, dt) {
    const dx = x - body.x,
      dz = z - body.z,
      len = Math.hypot(dx, dz);
    const k = Math.min(
      1,
      (rate * dt) / Math.max(0.0001, len),
      1 - Math.exp(-dt * 13),
    );
    body.x += dx * k;
    body.z += dz * k;
    body.draw(dt, len * k);
  }
  a.release = input;
  a.key = (k) => {
    if (k === " " || k === "enter") input(0, 0, 0);
    else if (k === "arrowleft" || k === "arrowright")
      input(k === "arrowleft" ? -60 : 60, 0, 0.31);
    else if (k === "arrowup" || k === "arrowdown")
      input(0, k === "arrowup" ? -60 : 60, 0);
    else if (k === "s") input(0, 0, 0.32);
  };
  a.drag = (dx) => {
    aimX = Math.sign(dx) * (Math.abs(dx) > 25 ? 1 : 0);
  };
  a.step = (dt) => {
    const p = a.camera,
      portrait = W / H < 0.9;
    p.position.set(
      0.17 * you.x,
      portrait ? 6.3 : 6.55,
      portrait ? 12.65 : 12.25,
    );
    p.lookAt(0, portrait ? 0.35 : 0.7, 0.13);
    if (!a.ready && !f) {
      delay -= dt;
      if (delay <= 0) {
        if (over) return over();
        serve();
      }
    }
    if (f) {
      f.elapsed += dt;
      const u = Math.min(1.12, f.elapsed / f.duration),
        q = Math.min(1, u);
      const y =
        f.h0 * (1 - q) +
        1.58 * q +
        4 * f.arc * q * (1 - q) -
        Math.max(0, u - 1) * 10;
      const x = f.x0 + (f.x - f.x0) * q,
        z = f.z0 + (f.z - f.z0) * q;
      a.orb.position.set(x, y, z);
      a.orb.rotation.x = (f.inbound ? -1 : 1) * (0.5 + q);
      if (f.inbound) {
        if (u >= 1 && swing) {
          if (targets) state.tries++;
          returnBird();
        } else if (f.elapsed > f.duration + 0.14) {
          if (targets) state.tries++;
          point(false, "Miss");
        }
      } else if (u >= 1) reply();
    }
    const incoming = f?.inbound;
    const drop = f && !incoming && f.type === "drop";
    follow(
      you,
      incoming ? f.x - 0.45 : -0.45,
      incoming ? f.z + 0.7 : 4.7,
      6.65,
      dt,
    );
    follow(
      cpu,
      f && !incoming && !targets ? f.x + 0.43 : 0.46,
      drop ? -2.3 : -4.78,
      4.2 + level() * 0.92,
      dt,
    );
    if (!f) a.orb.position.set(cpu.x - 0.42, 1.56, cpu.z + 0.68);
    birdShadow.position.set(a.orb.position.x, 0.043, a.orb.position.z);
    for (let j = trail.length - 1; j >= 0; j--) {
      trail[j].visible = !!f;
      trail[j].position.copy(j ? trail[j - 1].position : a.orb.position);
    }
    spot.visible = !!incoming;
    $("sportMeter").hidden = !incoming;
    if (a.ready) return;
    if (incoming) {
      const remain = f.duration - f.elapsed,
        green = remain <= 0.18 && remain >= -0.03;
      sportMeter(
        f.elapsed / (f.duration + 0.14),
        (f.duration - 0.075) / (f.duration + 0.14),
        0.105 / (f.duration + 0.14),
      );
      spot.material.color.set(green ? 0x99ffc8 : 0xffcf46);
      sportText(
        "sportHint",
        targets
          ? "Target " +
              (target < 0 ? "kiri" : target > 0 ? "kanan" : "tengah") +
              " · Tahan lalu geser"
          : green
            ? "Sekarang!"
            : "Ikuti kok · Lepas di hijau",
      );
      sportText(
        "sportPad",
        swing
          ? "Siap!"
          : a.hold
            ? "Lepas " + (aimX < 0 ? "◀" : aimX > 0 ? "▶" : "")
            : "Pukul",
      );
    } else {
      sportText("sportPad", f ? "Lawan" : "Jeda");
      sportText(
        "sportHint",
        practice
          ? "Pertahankan rally"
          : targets
            ? "Smash ke lingkaran"
            : profiles[level()][0] + " · " + goal + " poin",
      );
    }
  };
  scoreboard();
  coach(a);
}
