// Coordinates are in metres. Even seats attack north, odd seats attack south.
function fiveRules(seats) {
  const half = 10.5,
    dir = (i) => (i % 2 ? 1 : -1),
    dist = (p, q) => Math.hypot(q.x - p.x, q.z - p.z);
  const man = Array.from({ length: 10 }, (_, i) => ({
    i,
    x: 0,
    z: 0,
    yaw: i % 2 ? 0 : Math.PI,
    vx: 0,
    vz: 0,
    act: 0,
    cd: 0,
    hold: 0,
  }));
  const ball = { x: 0, y: 1, z: 0 },
    score = [0, 0],
    control = new Map();
  let owner = 0,
    clock = 120,
    shot = 16,
    message = "",
    banner = 0,
    flight = null,
    opening = 2.8,
    over = false,
    tick = 0,
    wait = 0,
    serial = 0;
  for (const seat of seats)
    control.set(seat, {
      i: seat,
      cmd: [0, 0, 0],
      last: 0,
      pass: false,
      release: false,
      steal: false,
    });
  const nearest = (p, list) =>
    list.reduce((a, b) => (dist(a, p) < dist(b, p) ? a : b));
  const hoop = (i) => ({ x: 0, z: dir(i) * half });
  const mates = (i) => man.filter((p) => (p.i - i) % 2 === 0 && p.i !== i);
  const foes = (i) => man.filter((p) => (p.i - i) % 2 !== 0);
  const who = (i) => {
    for (const u of control.values()) if (u.i === i) return u;
  };
  function call(text) {
    message = text;
    banner = 1.2;
    serial++;
  }
  function take(p, from = owner) {
    const user = who(from);
    if ((p.i - owner) % 2) shot = 16;
    if (user && (from - p.i) % 2 === 0 && !who(p.i)) user.i = p.i;
    owner = p.i;
    flight = null;
    wait = 0;
    p.hold = 0;
  }
  function reset(team) {
    for (const p of man) {
      const k = p.i >> 1,
        attack = p.i % 2 === team,
        d = dir(team);
      p.x = [0, -4.7, 4.7, -2.6, 2.6][k];
      p.z = d * (attack ? [-6, -1, -1, 2, 2] : [1, 3, 3, 6, 6])[k];
      p.vx = p.vz = p.act = p.hold = 0;
      p.yaw = d * (attack ? 1 : -1) > 0 ? 0 : Math.PI;
    }
    const u = [...control.values()].find((x) => x.i % 2 === team);
    if (u && !who(team)) u.i = team;
    take(man[team]);
    shot = 16;
    opening = 1.4;
    ball.x = 0;
    ball.z = man[team].z;
  }
  reset(0);
  opening = 2.6;
  function input(n, c) {
    const u = control.get(n);
    if (
      !u ||
      !Array.isArray(c) ||
      c.length !== 3 ||
      !c.every(Number.isFinite) ||
      !Number.isInteger(c[2]) ||
      c[2] < 0 ||
      c[2] > 15
    )
      return;
    const scale = Math.max(1, Math.hypot(c[0], c[1])),
      mask = c[2],
      old = u.cmd[2];
    u.cmd = [c[0] / scale, c[1] / scale, mask];
    u.last = tick;
    if (old & 1 && !(mask & 1)) u.release = true;
    if (!(old & 2) && mask & 2) u.pass = true;
    if (!(old & 8) && mask & 8) u.steal = true;
  }
  function pass(p, q) {
    p.act = 0.32;
    p.hold = 0;
    flight = {
      x: p.x,
      z: p.z,
      time: 0,
      duration: dist(p, q) / 17 + 0.09,
      to: q,
    };
    call("Operan");
  }
  function shoot(p, power) {
    const rim = hoop(p.i),
      d = dist(p, rim),
      guard = nearest(p, foes(p.i)),
      gap = dist(guard, p);
    const dunk = d < 1.85,
      good = Math.abs(power - 0.69) < 0.095,
      block = gap < 1.55 && guard.act > 0.18;
    const chance = clamp(
      (dunk ? 0.99 : good ? 1 : 0.68) -
        Math.max(0, d - 6.6) * 0.13 -
        (good ? 0 : Math.abs(power - 0.69) * 0.95) -
        Math.max(0, 1.7 - gap) * 0.24 -
        (block ? 0.63 : 0),
      0.01,
      1,
    );
    p.act = dunk ? 0.71 : 0.55;
    p.hold = 0;
    flight = {
      x: p.x,
      z: p.z,
      time: 0,
      duration: dunk ? 0.4 : 0.52 + d * 0.057,
      rim,
      points: d > 6.5 ? 3 : 2,
      hit: Math.random() < chance,
      dunk,
    };
    call(
      block
        ? "Blok!"
        : dunk
          ? "Dunk!"
          : good
            ? "Pas!"
            : power < 0.69
              ? "Terlalu cepat"
              : "Terlambat",
    );
  }
  function finish() {
    if (score[0] !== score[1] && (clock <= 0 || Math.max(...score) >= 11))
      over = true;
  }
  function ballStep(dt) {
    const p = man[owner],
      f = flight;
    if (!f) {
      ball.x = p.x - 0.37 * Math.cos(p.yaw);
      ball.z = p.z + 0.37 * Math.sin(p.yaw);
      ball.y = p.hold
        ? 1.3 + p.hold * 0.6
        : 0.21 + Math.abs(Math.sin(tick * 9)) * 0.83;
      return;
    }
    f.time += dt;
    const v = Math.min(1, f.time / f.duration),
      q = f.to || f.rim;
    ball.x = f.x + (q.x - f.x) * v;
    ball.z = f.z + (q.z - f.z) * v;
    ball.y = f.rebound
      ? 3.05 - 1.95 * v + v * (1 - v)
      : f.to
        ? 1.1 + 1.6 * v * (1 - v)
        : 1.78 + 1.27 * v + (f.dunk ? 2.5 : 6.3) * v * (1 - v);
    if (f.to && !f.rebound && v > 0.1) {
      const g = foes(owner).find((a) => dist(ball, a) < 0.6 && a.act > 0.1);
      if (g) {
        take(g);
        call("Intersep!");
        return;
      }
    }
    if (v < 1) return;
    if (f.to) {
      take(f.to);
      return;
    }
    if (f.hit) {
      score[owner % 2] += f.points;
      call("+" + f.points + " poin");
      finish();
      if (!over) reset(1 - (owner % 2));
    } else {
      const end = {
        x: (Math.random() - 0.5) * 5,
        z: q.z - dir(owner) * (1.3 + Math.random() * 2),
      };
      const target = nearest(end, man);
      flight = {
        x: q.x,
        z: q.z,
        duration: 0.45,
        time: 0,
        to: target,
        rebound: true,
      };
      shot = 12;
      call("Rebound");
    }
  }
  function step(dt) {
    if (over) return;
    tick += dt;
    banner -= dt;
    if (opening > 0) {
      opening -= dt;
      ballStep(dt);
      return;
    }
    const old = clock;
    clock = Math.max(0, clock - dt);
    if (!flight) {
      shot -= dt;
      wait += dt;
      if (old > 0 && !clock) {
        finish();
        if (over) return;
        call("Poin emas");
      }
      if (shot <= 0) {
        call("Waktu habis");
        reset(1 - (owner % 2));
        return;
      }
    }
    for (const [n, u] of control) {
      const carrier = man[owner];
      if (tick - u.last > 1.1) input(n, [0, 0, 0]);
      if (u.pass && !flight) {
        const p = man[u.i],
          list = mates(p.i);
        if (p.i === owner) {
          const [x, z] = u.cmd;
          const value = (q) =>
            ((x * (q.x - p.x) + z * (q.z - p.z)) / Math.max(0.5, dist(p, q))) *
              10 -
            dist(q, hoop(owner)) * 0.32 +
            Math.min(3, dist(q, nearest(q, foes(owner)))) +
            (who(q.i) ? 1 : 0);
          pass(p, list.sort((a, b) => value(b) - value(a))[0]);
        } else {
          const free = list.filter((q) => !who(q.i));
          if (free.length) u.i = nearest(carrier, free).i;
        }
      }
      const p = man[u.i];
      if (!flight && u.release && u.i !== owner && (u.i - owner) % 2 === 0) {
        if (!who(owner)) pass(carrier, p);
        else call("P" + (n + 1) + " minta bola");
      }
      if (u.i === owner && !flight) {
        if (u.cmd[2] & 1) p.hold = Math.min(1, p.hold + dt * 1.23);
        if (u.release) shoot(p, p.hold);
      } else p.hold = 0;
      if ((u.steal || u.release) && !flight && (u.i - owner) % 2 && !p.cd) {
        p.act = 0.53;
        p.cd = 1.25;
        if (dist(p, carrier) < 1.44 && Math.random() < 0.6) {
          take(p);
          call("Rebut!");
        }
      }
      u.pass = u.release = u.steal = false;
    }
    const lead = man[owner],
      s = dir(owner),
      rim = hoop(owner);
    for (const p of man) {
      const u = who(p.i),
        off = (p.i - owner) % 2 === 0,
        k = p.i >> 1;
      let dx = 0,
        dz = 0,
        speed = 4.6;
      p.act = Math.max(0, p.act - dt);
      p.cd = Math.max(0, p.cd - dt);
      if (u) {
        [dx, dz] = u.cmd;
        speed = u.cmd[2] & 4 ? 7.9 : 5.15;
        if (p.hold) speed *= 0.33;
      } else {
        let x, z;
        if (p.i === owner) {
          const gap = dist(p, rim),
            target = nearest(rim, mates(p.i));
          x = Math.sin(tick * 1.7) * 1.8;
          z = s * 9.1;
          if (!flight && wait > 0.97) {
            if (
              wait > 1.55 &&
              dist(target, rim) + 2 < gap &&
              Math.random() < dt * 1.1
            )
              pass(p, target);
            else if (gap < 2.6 || shot < 1.2 || (gap < 6.4 && wait > 2.55))
              shoot(p, 0.34 + Math.random() * 0.54);
          }
        } else if (off) {
          x = [0, -5.36, 5.36, -2.55, 2.55][k] + Math.sin(tick + k) * 0.65;
          z =
            s *
            Math.min([3.2, 6.6, 6.6, 9.3, 9.3][k], lead.z * s + 4.3 + k * 0.6);
        } else {
          const mark = man[p.i ^ 1];
          x = mark.x * 0.88;
          z = clamp(mark.z * s + 1.5, -2, 9.98) * s;
          if (
            mark === lead &&
            dist(p, lead) < 1.32 &&
            !p.cd &&
            !flight &&
            Math.random() < dt * 0.21
          ) {
            p.act = 0.49;
            p.cd = 1.7;
            if (Math.random() < 0.35) {
              take(p);
              call("Rebut!");
            }
          }
        }
        dx = x - p.x;
        dz = z - p.z;
        const mag = Math.max(1, Math.hypot(dx, dz));
        dx /= mag;
        dz /= mag;
      }
      const ease = 1 - Math.exp(-dt * 13);
      p.vx += (dx * speed - p.vx) * ease;
      p.vz += (dz * speed - p.vz) * ease;
      p.x += p.vx * dt;
      p.z += p.vz * dt;
      const see = p.i === owner ? rim : lead;
      const angle =
        Math.hypot(dx, dz) > 0.34 && !p.act
          ? Math.atan2(dx, dz)
          : Math.atan2(see.x - p.x, see.z - p.z);
      p.yaw +=
        Math.atan2(Math.sin(angle - p.yaw), Math.cos(angle - p.yaw)) * ease;
    }
    for (const p of man) {
      for (let j = p.i + 1; j < 10; j++) {
        const q = man[j],
          r = dist(p, q);
        if (r < 0.8 && r > 0.0001) {
          const a = ((0.8 - r) * 0.5) / r,
            x = (p.x - q.x) * a,
            z = (p.z - q.z) * a;
          p.x += x;
          q.x -= x;
          p.z += z;
          q.z -= z;
        }
      }
      p.x = clamp(p.x, -6.86, 6.86);
      p.z = clamp(p.z, -11.4, 11.4);
    }
    ballStep(dt);
    if (!flight && !clock) finish();
  }
  return {
    step,
    input,
    drop: (list) => {
      for (const n of control.keys()) if (!list.includes(n)) control.delete(n);
    },
    state: () => ({
      man,
      ball,
      score,
      owner,
      clock,
      shot,
      opening,
      over,
      message: banner > 0 ? message : "",
      serial,
      ids: Array.from({ length: 10 }, (_, i) => control.get(i)?.i ?? -1),
    }),
  };
}
