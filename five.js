const fiveMode = {
  id: "five",
  name: "Basket 5v5",
  info: "Tim vs CPU · 2 menit",
  start: playFive,
};
clubPlays[1].unshift(fiveMode);
function courtPad(a, side, send) {
  const ui = document.createElement("div");
  ui.id = "fivePad";
  ui.innerHTML =
    '<div id="fiveStick"><i></i></div><button id="fiveRun">Lari</button><button id="fivePass">Oper</button><button id="fiveShoot">Tembak</button>';
  sportUI.append(ui);
  let mask = 0,
    x = 0,
    z = 0,
    joystick = null,
    pressed = new Set(),
    last = -10;
  const stick = $("fiveStick");
  function emit() {
    const h =
      x +
      (pressed.has("d") || pressed.has("arrowright") ? 1 : 0) -
      (pressed.has("a") || pressed.has("arrowleft") ? 1 : 0);
    const v =
      z +
      (pressed.has("s") || pressed.has("arrowdown") ? 1 : 0) -
      (pressed.has("w") || pressed.has("arrowup") ? 1 : 0);
    const len = Math.max(1, Math.hypot(h, v));
    send([(h * side) / len, (v * side) / len, mask]);
    last = a.clock;
    stick.firstChild.style.transform =
      "translate(" + (h * 29) / len + "px," + (v * 29) / len + "px)";
  }
  function action(bit, down) {
    if (down) mask |= bit;
    else mask &= ~bit;
    emit();
  }
  for (const [id, bit] of [
    ["fivePass", 2],
    ["fiveShoot", 1],
    ["fiveRun", 4],
  ]) {
    const el = $(id);
    el.onpointerdown = (e) => {
      e.stopPropagation();
      el.setPointerCapture(e.pointerId);
      action(bit, true);
    };
    el.onlostpointercapture = () => action(bit, false);
  }
  function steer(e) {
    const r = stick.getBoundingClientRect();
    x = (e.clientX - r.left - r.width / 2) / 34;
    z = (e.clientY - r.top - r.height / 2) / 34;
    emit();
  }
  stick.onpointerdown = (e) => {
    e.stopPropagation();
    joystick = e.pointerId;
    stick.setPointerCapture(joystick);
    steer(e);
  };
  stick.onpointermove = (e) => {
    if (joystick === e.pointerId) steer(e);
  };
  stick.onlostpointercapture = () => {
    joystick = null;
    x = z = 0;
    emit();
  };
  const mapping = { " ": 1, j: 1, k: 2, e: 2, shift: 4 };
  a.key = (k) => {
    pressed.add(k);
    action(mapping[k] || 0, true);
  };
  a.keyEnd = (k) => {
    pressed.delete(k);
    action(mapping[k] || 0, false);
  };
  a.cancel = () => {
    pressed.clear();
    mask = x = z = 0;
    emit();
  };
  a.repeat = () => {
    if (a.clock - last > 0.34) emit();
  };
  window.addEventListener("blur", a.cancel);
  return () => {
    ui.remove();
    window.removeEventListener("blur", a.cancel);
  };
}
function playFive(a) {
  const online = room?.active,
    me = online ? online.slots[online.seats.indexOf(room.me)] : 0,
    side = me % 2 ? -1 : 1;
  const engine = fiveRules(online ? online.slots : [0]);
  let state = engine.state();
  if (online) teamLink(a, online, engine, state, me);
  const cleanup = courtPad(a, side, a.send || ((cmd) => engine.input(me, cmd)));
  const actors = state.man.map((p, i) => {
    const look = {
      ...savedLook,
      top: 1,
      bottom: 2,
      shoe: 0,
      extra: 5,
      lower: 0,
      upper: i % 2 ? 3 : 5,
      hair: i === me ? savedLook.hair : i % 3,
      skin: i === me ? savedLook.skin : i % 3,
    };
    return {
      draw: createTraveler(look, a.scene, {
        kit: {
          number: String(i + 1).padStart(2, "0"),
          jersey: i % 2 ? 0xed4653 : 0x01a99e,
        },
      }),
      x: p.x,
      z: p.z,
      yaw: p.yaw,
    };
  });
  const ring = sportMesh(a, new T.RingGeometry(0.54, 0.65, 28), 0xffff88);
  ring.rotation.x = -Math.PI / 2;
  const pointer = sportMesh(a, new T.ConeGeometry(0.19, 0.29, 6), 0xffee54);
  pointer.rotation.x = Math.PI;
  const shadow = sportMesh(a, new T.CircleGeometry(0.165, 12), 0x6a453c);
  shadow.rotation.x = -Math.PI / 2;
  const cam = a.camera;
  let serial = -1,
    focus = 0,
    ax = 0;
  a.dispose = () => {
    cleanup();
    actors.forEach((p) => p.draw.dispose());
  };
  a.step = (dt) => {
    a.repeat();
    if (online) state = a.netStep(dt);
    else {
      const steps = Math.ceil(dt * 60);
      for (let j = 0; j < steps; j++) engine.step(dt / steps);
      state = engine.state();
    }
    const { man, ball, score, owner, opening, clock, shot, ids } = state;
    const mine = ids[me],
      p = man[mine],
      attack = (owner - me) % 2 === 0,
      has = owner === mine;
    const blend = 1 - Math.exp(-dt * 20);
    for (let i = 0; i < 10; i++) {
      const q = man[i],
        model = actors[i],
        v = Math.hypot(q.vx, q.vz);
      model.x += (q.x - model.x) * blend;
      model.z += (q.z - model.z) * blend;
      model.yaw +=
        Math.atan2(Math.sin(q.yaw - model.yaw), Math.cos(q.yaw - model.yaw)) *
        blend;
      const up = Math.sin(Math.PI * clamp(q.act / 0.56, 0, 1));
      model.draw(dt, v * dt, model.yaw, false, {
        x: model.x,
        z: model.z,
        both: q.act > 0.02 || q.hold > 0,
        shot: Math.max(q.hold * 0.83, up),
        jump: up * 0.49,
      });
    }
    ring.position.set(actors[mine].x, 0.039, actors[mine].z);
    pointer.position.set(
      actors[mine].x,
      2.28 + Math.sin(a.clock * 5) * 0.06,
      actors[mine].z,
    );
    if (me) a.orb.position.lerp(ball, blend);
    else a.orb.position.set(ball.x, ball.y, ball.z);
    a.orb.rotation.x += dt * 7;
    shadow.position.set(ball.x, 0.035, ball.z);
    const ratio = W / H;
    const goal = clamp((p.z * 0.55 + ball.z * 0.45) * side, -7, 7);
    focus += (goal - focus) * (1 - Math.exp(-dt * 6));
    ax += (clamp((p.x + ball.x) * 0.33, -3, 3) - ax) * (1 - Math.exp(-dt * 5));
    const scale = ratio < 0.8 ? Math.max(1, 0.52 / ratio) : 1;
    cam.position.set(
      ax,
      (ratio < 0.8 ? 10.6 : 13.3) * scale,
      (focus + (ratio < 0.8 ? 9.4 : 10.4) * scale) * side,
    );
    cam.lookAt(ax, 0.42, (focus - 0.25) * side);
    if (state.serial !== serial) {
      serial = state.serial;
      if (state.message) {
        sportFlash(a, state.message);
        if (state.message[0] === "+") {
          sportNoise("crowd");
          sportSound(820);
        } else sportSound(210, 0.09);
      }
    }
    if (opening > 0 && a.clock < 3)
      sportText(
        "sportFlash",
        (attack ? "Serang ↑ · " : "Bertahan ↓ · ") + Math.ceil(opening),
      );
    else if (a.clock < 3.15 && serial === 0) sportText("sportFlash", "");
    const time = Math.ceil(clock);
    sportText(
      "sportBar",
      (me % 2 ? "🔴 " : "🟢 ") +
        score[me % 2] +
        " – " +
        score[1 - (me % 2)] +
        "   ·   " +
        (clock
          ? Math.floor(time / 60) + ":" + String(time % 60).padStart(2, "0")
          : "OT") +
        "   ·   " +
        Math.ceil(shot) +
        "s",
    );
    sportText(
      "fiveShoot",
      has
        ? Math.hypot(p.x, p.z + side * 10.5) < 1.85
          ? "Dunk"
          : "Tembak"
        : attack
          ? "Minta"
          : "Rebut",
    );
    sportText("fivePass", has ? "Oper" : "Ganti");
    sportText(
      "sportHint",
      a.clock < 7
        ? touch
          ? "Tahan tembak · Lepas saat hijau"
          : "WASD gerak · Spasi tembak / rebut · E oper · Shift lari"
        : !attack
          ? "Bertahan ↓"
          : has
            ? "Serang ↑"
            : "Cari ruang ↑",
    );
    $("sportMeter").hidden = !p.hold;
    if (p.hold) sportMeter(p.hold, 0.69, 0.095);
    if (state.over) {
      const won = score[me % 2] > score[1 - (me % 2)],
        summary = score[me % 2] + " – " + score[1 - (me % 2)] + " · 5v5";
      if (online) roomResults(won ? "Menang!" : "Selesai", summary);
      else
        sportResult(a, won, summary, score[0], score[0] * 55 + (won ? 600 : 0));
    }
  };
}
