for (const [id, name, info] of [
  ["free", "Free Throw", "10 tembakan · Target 6"],
  ["three", "Three Point Contest", "5 posisi · 2 bola per posisi"],
  ["clock", "Time Attack", "Cetak skor dalam 60 detik"],
  ["around", "Around the World", "5 titik · 12 kesempatan"],
  ["duel", "Shooting Duel", "5 giliran + adu penentu"],
])
  clubPlays[1].push({ id, name, info, start: playBasket });
function hoopPower(seconds) {
  return 1 - Math.abs(1 - ((seconds / 1.04) % 2));
}
function playBasket(a) {
  const mode = a.mode.id,
    duel = mode === "duel",
    around = mode === "around",
    timed = mode === "clock",
    three = mode === "three";
  const s = (a.basket = {
    tries: 0,
    made: 0,
    points: 0,
    cpu: 0,
    streak: 0,
    best: 0,
    chains: 0,
    perfect: 0,
    ai: false,
    phase: "ready",
    goal: 0.62,
    left: 60,
    started: false,
  });
  const you = sportActor(a, false),
    rival = sportActor(a, true);
  const ball = a.orb,
    shadow = sportMesh(a, new T.CircleGeometry(0.21, 14), 0x172740);
  shadow.rotation.x = -Math.PI / 2;
  const base = sportMesh(a, new T.RingGeometry(0.68, 0.74, 36), 0xffda6a);
  base.rotation.x = -Math.PI / 2;
  const point = sportMesh(a, new T.RingGeometry(0.04, 0.075, 12), 0xffde78);
  const v0 = new T.Vector3(),
    vel = new T.Vector3(),
    restPos = new T.Vector3();
  const limit = duel ? 5 : around ? 12 : 10,
    angles = [0, -0.52, -1.03, 0.55, 1.02],
    rim = -5.8;
  let phaseT = 0,
    dir = 0,
    tilt = 0,
    stage = 0,
    distance = 4.38,
    angle0 = 0,
    camX = 0,
    camZ = 0,
    camYaw = 0,
    bump = 0,
    net = 0,
    shotPower = 0,
    wasPerfect = false,
    pressKey = null;
  a.dispose = () => {
    you.model.dispose();
    rival.model.dispose();
  };
  function setPosition() {
    stage = three
      ? Math.floor(s.tries / 2)
      : around
        ? s.made
        : timed
          ? s.made % 5
          : duel
            ? Math.floor(s.tries % 5)
            : 0;
    angle0 = angles[stage] || 0;
    distance = three ? 7.15 : around ? 5.35 : timed ? 5.6 : 4.38;
    s.goal = 0.61 + (distance - 4.38) * 0.069 + (stage % 2) * 0.028;
    s.x = distance * Math.sin(angle0);
    s.z = rim + distance * Math.cos(angle0);
    base.position.set(s.x, 0.04, s.z);
  }
  setPosition();
  camX = you.x = s.x;
  camZ = you.z = s.z;
  rival.x = 2.2;
  rival.z = -5.6;
  function setPhase(p) {
    s.phase = p;
    phaseT = 0;
  }
  function heldPower() {
    if (s.ai) return clamp(phaseT / 0.84, 0, 1);
    return hoopPower(a.clock - (a.hold?.t ?? pressKey ?? a.clock));
  }
  a.down = () => {
    if (s.phase === "ready" && !s.ai) {
      dir = 0;
      s.started = true;
      setPhase("hold");
    }
  };
  a.drag = (dx) => {
    if (s.phase === "hold" && !s.ai)
      dir = clamp(dx / Math.min(W * 0.36, 135), -1, 1);
  };
  a.release = (dx) => {
    if (s.phase !== "hold" || s.ai || a.done || a.paused) return;
    a.drag(dx);
    release(hoopPower(phaseT));
  };
  a.key = (k) => {
    if (k === " " || k === "enter") {
      if (s.phase === "ready" && !s.ai) {
        pressKey = a.clock;
        a.down();
      }
    } else if (s.phase === "hold" && !s.ai && k.startsWith("arrow"))
      dir = clamp(dir + (k === "arrowleft" ? -0.16 : 0.16), -1, 1);
  };
  a.keyEnd = (k) => {
    if (
      (k === " " || k === "enter") &&
      pressKey != null &&
      !a.paused &&
      !a.done &&
      s.phase === "hold" &&
      !s.ai
    ) {
      release(heldPower());
      pressKey = null;
    }
  };
  a.cancel = () => {
    if (!s.ai && s.phase === "hold") {
      setPhase("ready");
      dir = 0;
      pressKey = null;
    }
  };
  function release(power) {
    shotPower = power;
    const error = power - s.goal;
    const longitudinal =
      Math.sign(error) * Math.max(0, Math.abs(error) - 0.025) * 4.55;
    const lateral = dir * 0.79;
    wasPerfect = Math.abs(error) < 0.059 && Math.abs(lateral) < 0.135;
    const miss = wasPerfect ? 0 : longitudinal;
    const vx = miss * Math.sin(-angle0) + lateral * Math.cos(angle0);
    const vz = -miss * Math.cos(angle0) - lateral * Math.sin(angle0);
    const actor = s.ai ? rival : you;
    actor.hit = a.clock;
    actor.smash = true;
    // Solve for the descending crossing of the rim plane. Integrate rebounds separately.
    const travel = 1.18 + (distance - 4.38) * 0.063;
    ball.position.set(
      actor.x - 0.46 * Math.sin(angle0),
      2.13,
      actor.z - 0.46 * Math.cos(angle0),
    );
    vel.set(
      (vx - ball.position.x) / travel,
      (3.05 - 2.13) / travel + 4.905 * travel,
      (rim + vz - ball.position.z) / travel,
    );
    if (!s.ai) s.tries++;
    s.checked = false;
    s.board = false;
    setPhase("flight");
    sportSound(225, 0.09);
  }
  function register(ok) {
    if (s.checked) return;
    s.checked = true;
    if (ok) {
      net = 1;
      bump = wasPerfect ? 0.21 : 0.08;
      sportNoise("swish");
      if (s.ai) s.cpu += 2;
      else {
        s.made++;
        s.streak++;
        if (s.streak % 5 === 0) s.chains++;
        s.best = Math.max(s.best, s.streak);
        if (wasPerfect) s.perfect++;
        s.points +=
          (three ? 3 : 2) *
          (duel ? 1 : 1 + Math.min(2, Math.floor(s.streak / 3)));
      }
      sportFlash(
        a,
        s.ai
          ? "CPU +2"
          : (wasPerfect ? "Perfect!" : "Masuk!") +
              (s.streak > 1 ? " · " + s.streak + " beruntun" : ""),
      );
    } else {
      if (!s.ai) s.streak = 0;
      sportFlash(
        a,
        s.ai
          ? "CPU meleset"
          : Math.abs(dir) > 0.21
            ? "Geser lebih sedikit"
            : shotPower < s.goal
              ? "Kurang kuat"
              : "Terlalu kuat",
      );
    }
  }
  function flight(dt) {
    // Fixed upper substep prevents tunnelling through the board at low frame rates.
    const count = Math.ceil(dt * 100),
      h = dt / count,
      b = ball.position;
    for (let i = 0; i < count; i++) {
      const lastY = b.y;
      b.addScaledVector(vel, h);
      b.y -= 4.905 * h * h;
      vel.y -= 9.81 * h;
      if (
        !s.board &&
        b.z <= -6.03 &&
        vel.z < 0 &&
        Math.abs(b.x) < 1.32 &&
        b.y > 2.74 &&
        b.y < 4.48
      ) {
        vel.z *= -0.56;
        b.z = -6.025;
        s.board = true;
        sportSound(156, 0.11);
      }
      if (!s.checked && lastY >= 3.05 && b.y <= 3.05) {
        const gap = Math.hypot(b.x, b.z - rim);
        register(gap <= 0.187);
        if (gap <= 0.187) {
          vel.x *= 0.18;
          vel.z *= 0.18;
        } else if (gap < 0.54) {
          vel.y = 2.1;
          vel.x = (b.x / gap) * 2.5;
          vel.z = ((b.z - rim) / gap) * 2.5;
          sportSound(442);
        }
      }
      if (b.y < 0.19 && vel.y < 0) {
        register(false);
        b.y = 0.19;
        vel.y *= -0.49;
        vel.x *= 0.56;
        vel.z *= 0.56;
        sportSound(95, 0.155);
        setPhase("rebound");
        break;
      }
    }
  }
  function finish() {
    const won = duel
      ? s.points > s.cpu
      : around
        ? s.made >= 5
        : timed
          ? s.points >= 24
          : s.made >= 6;
    const reward =
      s.perfect * 100 + s.chains * 750 + (duel && won ? 1500 : 0) + s.made * 50;
    sportResult(
      a,
      won,
      (duel
        ? s.points + " – " + s.cpu
        : around
          ? s.made + "/5 titik"
          : s.points + " skor · " + s.made + "/" + s.tries) +
        " · " +
        s.perfect +
        " perfect",
      s.points,
      reward,
    );
  }
  function prepare() {
    if (
      (timed && s.left <= 0) ||
      (around && s.made >= 5) ||
      (!timed &&
        s.tries >= limit &&
        (!duel || (s.ai && (s.points !== s.cpu || s.tries >= 8))))
    )
      return finish();
    if (duel) s.ai = !s.ai;
    dir = 0;
    setPosition();
    setPhase("pass");
    v0.copy(ball.position);
  }
  function actorStep(actor, x, z, yaw, dt, shoot) {
    const step = Math.min(1, dt * 7),
      dx = x - actor.x,
      dz = z - actor.z;
    actor.x += dx * step;
    actor.z += dz * step;
    actor.yaw = yaw;
    actor.draw(dt, Math.min(dt * 4.5, Math.hypot(dx, dz) * step), shoot);
  }
  a.step = (dt) => {
    phaseT += dt;
    if (timed && s.started) {
      s.left = Math.max(0, s.left - dt);
      if (!s.left && ["ready", "hold", "pass"].includes(s.phase))
        return finish();
    }
    if (s.phase === "flight") flight(dt);
    else if (s.phase === "rebound") {
      const b = ball.position;
      b.addScaledVector(vel, dt);
      vel.y -= 9.81 * dt;
      if (phaseT > 0.34) {
        if (s.checked && net > 0.04) sportNoise("crowd");
        prepare();
        if (a.done) return;
      }
    } else if (s.phase === "pass" && phaseT >= 0.72) {
      setPhase(s.ai ? "hold" : "ready");
    } else if (s.phase === "hold" && s.ai && phaseT > 0.78) {
      dir = (Math.random() - 0.5) * 0.45;
      release(s.goal + (Math.random() - 0.5) * 0.172);
    }
    const shooting = s.phase === "hold";
    const power = shooting ? heldPower() : s.phase === "ready" ? 0 : shotPower;
    const ballUp = shooting ? Math.min(1, phaseT * 3) : 0;
    const yaw = angle0 + Math.PI;
    const fetch = s.phase === "rebound";
    const otherX = fetch ? ball.position.x : 2.35,
      otherZ = fetch ? Math.max(-6.52, ball.position.z + 0.3) : -5.4;
    actorStep(
      you,
      s.ai ? otherX : s.x,
      s.ai ? otherZ : s.z,
      s.ai ? 0 : yaw,
      dt,
      s.ai ? 0 : 0.61 * ballUp,
    );
    actorStep(
      rival,
      s.ai ? s.x : otherX,
      s.ai ? s.z : otherZ,
      s.ai ? yaw : 0,
      dt,
      s.ai ? 0.61 * ballUp : 0,
    );
    const shooter = s.ai ? rival : you;
    restPos.set(
      shooter.x -
        0.49 * Math.sin(angle0) +
        0.48 * (1 - ballUp) * Math.cos(angle0),
      0.88 + ballUp * 0.94,
      shooter.z -
        0.49 * Math.cos(angle0) -
        0.48 * (1 - ballUp) * Math.sin(angle0),
    );
    if (shooting || s.phase === "ready") ball.position.copy(restPos);
    else if (s.phase === "pass") {
      const u = Math.min(1, phaseT / 0.72);
      ball.position.lerpVectors(v0, restPos, u);
      ball.position.y += 3.35 * u * (1 - u);
    }
    ball.rotation.x -= dt * (s.phase === "flight" ? 10 : 1.1);
    shadow.position.set(ball.position.x, 0.035, ball.position.z);
    point.visible = shooting && !s.ai;
    point.position.set(
      dir * 0.78 * Math.cos(angle0),
      3.12,
      rim - dir * 0.78 * Math.sin(angle0) + 0.13,
    );
    net *= Math.exp(-dt * 5);
    a.net.scale.y = 1 + 0.53 * net;
    a.net.rotation.x = net * Math.sin(phaseT * 21) * 0.24;
    const k = 1 - Math.exp(-dt * 6);
    camX += (s.x - camX) * k;
    camZ += (s.z - camZ) * k;
    camYaw += (angle0 - camYaw) * k;
    bump *= Math.exp(-dt * 6);
    const back = W / H < 0.88 ? 5.38 : 6.32;
    a.camera.position.set(
      camX + Math.sin(camYaw) * back,
      3.42 + bump,
      camZ + Math.cos(camYaw) * back,
    );
    a.camera.lookAt(0, 1.56 + bump, rim);
    sportText(
      "sportBar",
      duel
        ? "Kamu " + s.points + " : " + s.cpu + " CPU"
        : timed
          ? Math.ceil(s.left) + " dtk · " + s.points + " skor"
          : around
            ? s.made + "/5 · " + s.tries + "/12"
            : s.tries + "/" + limit + " · " + s.points + " skor",
    );
    $("sportMeter").hidden = s.ai || s.phase === "pass";
    sportMeter(power, s.goal, 0.059);
    sportText(
      "sportHint",
      s.ai
        ? "Giliran lawan"
        : duel && s.tries >= limit && s.phase === "ready"
          ? "Seri · Tembakan tambahan"
          : shooting
            ? "Lepas saat hijau"
            : s.phase === "ready"
              ? three
                ? "Posisi " + (stage + 1) + "/5 · Tahan lalu lepas"
                : timed && !s.started
                  ? "Mulai waktu dengan menahan layar"
                  : "Tahan, arahkan, lepas di hijau"
              : s.phase === "pass"
                ? "Operan"
                : "",
    );
    sportText(
      "sportPad",
      s.ai
        ? "CPU"
        : shooting
          ? "Lepas"
          : s.phase === "ready"
            ? "Tahan untuk tembak"
            : "",
    );
  };
}
window.addEventListener("keyup", (e) => {
  if (sportGame && !sportDialog.open) sportGame.keyEnd?.(e.key.toLowerCase());
});
