function sportText(id, value) {
  const el = $(id);
  if (el.textContent !== value) el.textContent = value;
}
function sportFlash(a, text) {
  sportText("sportFlash", text);
  a.flashUntil = a.clock + 0.77;
}
function sportActor(a, cpu) {
  const look = {
    ...savedLook,
    top: 1,
    bottom: 2,
    shoe: 0,
    extra: 5,
    upper: cpu ? 3 : 5,
    lower: 0,
  };
  if (cpu) {
    look.hair = 2;
    look.hairColor = 1;
    look.skin = 1;
  }
  const model = createTraveler(look, a.scene, {
    racket: !a.g.hoop,
    kit: cpu ? {} : sportsSave.kit,
  });
  const body = {
    x: cpu ? 0.43 : -0.43,
    z: cpu ? -4.7 : 4.7,
    hit: -10,
    yaw: cpu ? 0 : Math.PI,
    model,
  };
  body.draw = (dt, distance = 0, shot = 0, jump = 0) => {
    const u = clamp((a.clock - body.hit) / 0.44, 0, 1);
    const swing = Math.sin(Math.PI * Math.pow(u, 0.68));
    model(dt, distance, body.yaw, false, {
      x: body.x,
      z: body.z,
      shot: Math.max(shot, swing),
      jump: Math.max(jump, swing * (body.smash ? 0.32 : 0.06)),
      both: a.g.hoop,
      reach: swing * 0.44,
    });
  };
  return body;
}
function sportResult(a, win, summary, score, reward) {
  if (a.done) return;
  a.done = true;
  a.hold = null;
  const id = a.mode.id,
    prev = sportsSave.best[id] || 0;
  sportsSave.best[id] = Math.max(prev, score);
  sportsSave.played++;
  if (win) sportsSave.wins++;
  raceBook.total += reward;
  const saved = saveBike();
  bikeTone(win ? 950 : 260, 0.44, 0.12);
  clubMenu(
    win ? "Menang!" : "Selesai",
    a.mode.name + " · " + a.g.name,
    [
      [
        "playAgain",
        "Main lagi",
        "",
        () => {
          leaveCourt();
          enterCourt(a.g, a.mode);
        },
      ],
      ["sportModes", "Pilih mode", "", quitCourt],
      [
        "leaveSports",
        sportFromWorld ? "Kembali ke kota" : "Menu utama",
        "",
        () => {
          leaveCourt();
          closeClub();
        },
      ],
    ],
    quitCourt,
    '<div class="clubResult"><strong>' +
      summary +
      "</strong><span>+" +
      pointsText(reward) +
      " poin</span><p>" +
      (score > prev ? "Rekor baru · " : "Rekor · ") +
      sportsSave.best[id] +
      " &nbsp; / &nbsp; Saldo " +
      pointsText(balancePts()) +
      "</p>" +
      (saved ? "" : "<p>Progres tidak bisa disimpan di browser ini.</p>") +
      "</div>",
  );
}
function sportTick(a, dt) {
  if (a.clock >= a.flashUntil) sportText("sportFlash", "");
  a.step(dt);
}
function sportMeter(value, center, width) {
  const bar = $("sportMeter");
  bar.firstChild.style.left = (center - width) * 100 + "%";
  bar.firstChild.style.width = width * 200 + "%";
  bar.lastChild.style.left = 100 * clamp(value, 0, 1) + "%";
}
function coach(a) {
  const b = a.mode;
  a.ready = true;
  sportText("sportPad", "Ketuk untuk mulai");
  sportText("sportHint", b.teach);
}
function sportSound(f, h = 0.1) {
  bikeTone(f, h, 0.115);
}

let sportBuffer;
function sportNoise(type) {
  if (!ac || !playing) return;
  if (!sportBuffer) {
    sportBuffer = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const data = sportBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const crowd = type === "crowd",
    len = crowd ? 0.72 : 0.17;
  const src = ac.createBufferSource(),
    band = ac.createBiquadFilter(),
    env = ac.createGain();
  src.buffer = sportBuffer;
  band.type = "bandpass";
  band.frequency.value = crowd ? 760 : 3700;
  band.Q.value = crowd ? 1.7 : 0.8;
  const now = ac.currentTime;
  env.gain.setValueAtTime(0.001, now);
  env.gain.linearRampToValueAtTime(crowd ? 0.16 : 0.21, now + len * 0.23);
  env.gain.exponentialRampToValueAtTime(0.001, now + len);
  src.connect(band).connect(env).connect(chimeBus);
  src.start(now);
  src.stop(now + len);
}
