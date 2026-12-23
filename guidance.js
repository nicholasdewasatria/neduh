// The guided ride follows the route shown on the radar, starting at EDAN.
// Sample a softened polyline once per trip; movement is in metres per second.
function autoTo(pin) {
  if (!mounted || runBike || !pin) return;
  if (!casualRideMode && !account.fuel) return fuelHelp();
  pauseWalk();
  exitCruise();
  gas = brake = false;
  setGPS(pin);
  const raw = [[player.x, player.y], ...trackRoad.slice().reverse()];
  if (raw.length < 2) return say("Sudah di tepi jalan · lanjut jalan kaki");
  const line = raw.map(([x, z], i) => {
    if (!i || i === raw.length - 1) return [x, z];
    let u = 0,
      v = 0;
    for (let j = -2; j <= 2; j++) {
      const p = raw[clamp(i + j, 0, raw.length - 1)];
      u += p[0] * (3 - Math.abs(j));
      v += p[1] * (3 - Math.abs(j));
    }
    u /= 9;
    v /= 9;
    return free(u, v) && Math.hypot(u, v) > 5.7 ? [u, v] : [x, z];
  });
  let length = 0;
  for (let i = 0; i < line.length; i++) {
    if (i)
      length += Math.hypot(
        line[i][0] - line[i - 1][0],
        line[i][1] - line[i - 1][1],
      );
    line[i].push(length);
  }
  cruise = { guided: true, line, i: 0, d: 0, length, pin };
  game.classList.add("cruising");
  rideDisplay(false);
  wakeHUD();
  say("Auto Ride · " + pin[2], 1300);
}
function guidedDrive(c, dt) {
  const { line, length } = c;
  const at = (d) => {
    let i = c.i;
    while (i < line.length - 2 && line[i + 1][2] < d) i++;
    const [x, z, b] = line[i],
      [u, v, e] = line[i + 1],
      f = clamp((d - b) / Math.max(0.001, e - b), 0, 1);
    return [x + (u - x) * f, z + (v - z) * f];
  };
  const [a, b] = at(c.d + 2),
    [u, v] = at(c.d + 6);
  const yaw = Math.atan2(a - player.x, b - player.y);
  const delta = (r) => Math.atan2(Math.sin(r), Math.cos(r));
  const bend = length - c.d > 6 ? delta(Math.atan2(u - a, v - b) - yaw) : 0;
  const error = delta(yaw - bikeYaw);
  let speed = Math.min(
    11 / (1 + 2 * Math.abs(bend)),
    Math.sqrt((length - c.d) * 7),
    Math.abs(error) > 1 ? 0.4 : 12,
  );
  for (const car of traffic) {
    if (!car.mesh.visible) continue;
    const dx = car.mesh.position.x - player.x,
      dz = car.mesh.position.z - player.y;
    const gap = dx * Math.sin(yaw) + dz * Math.cos(yaw);
    if (
      gap > 0 &&
      gap < 9 &&
      Math.abs(dx * Math.cos(yaw) - dz * Math.sin(yaw)) < 1.35
    )
      speed = Math.min(speed, Math.max(0, (gap - 2) * 1.3));
  }
  c.wait = speed < 0.1 ? (c.wait || 0) + dt : 0;
  // At Tugu a red light alone can last 17 s. Allow a full signal cycle
  // and time for queued vehicles to move before handing control back.
  const atSignal = Math.max(Math.abs(player.x), Math.abs(player.y)) < 34;
  if (c.wait > (atSignal ? 36 : 15)) {
    exitCruise();
    speedBike = 0;
    say("Jalur terhalang · ambil kendali atau coba lagi");
    return true;
  }
  speedBike = clamp(
    speedBike + clamp(speed - speedBike, -7 * dt, 4 * dt),
    0,
    12,
  );
  const step = Math.min(speedBike * dt, length - c.d);
  c.d += step;
  const [x, z] = at(c.d);
  if (!free(x, z)) {
    speedBike = 0;
    exitCruise();
    say("Berhenti di tepi jalan");
    return true;
  }
  while (c.i < line.length - 2 && line[c.i + 1][2] < c.d) c.i++;
  player.x = bikePin.x = x;
  player.y = bikePin.z = z;
  heading = bikeYaw += error * (1 - Math.exp(-dt * 9));
  leanBike +=
    (clamp(-error * speedBike * 0.15, -0.23, 0.23) - leanBike) *
    (1 - Math.exp(-dt * 6));
  rollBike += step / 0.3;
  mirrorTick = -1;
  if (!lookDrag && t > rideLookUntil) {
    aim += delta(bikeYaw + Math.PI - aim) * (1 - Math.exp(-dt * 6));
    pitch += ((third ? -0.2 : -0.085) - pitch) * dt * 3;
  }
  if (length - c.d < 0.025) {
    speedBike = leanBike = 0;
    exitCruise();
    setGPS(null);
    wakeHUD();
    if (distanceTo(c.pin) > 4.8) {
      parkBike();
      setGPS(c.pin);
      route(...c.pin);
      say("Lanjut jalan kaki");
    } else say("Tiba · " + c.pin[2], 1300);
  }
  return true;
}
const navHelp = document.createElement("div");
navHelp.id = "navHelp";
navHelp.hidden = true;
navHelp.innerHTML =
  '<button id="faceGoal" aria-label="Arahkan kamera ke tujuan">◎</button><button id="followGoal"></button>';
game.append(navHelp);
let assistTip = "",
  assistAt = 0,
  bestGap = Infinity,
  assistLevel = 0,
  following = false;
function resetAssist() {
  assistAt = t;
  bestGap = Infinity;
  assistTip = "";
  assistLevel = 0;
  following = false;
  navHelp.hidden = true;
}
function toggleAssist() {
  account.tips = account.tips === false;
  citySaveNow();
  resetAssist();
  panel.close();
  say(account.tips ? "Bantuan aktif" : "Bantuan mati");
}
function missionDistance() {
  if (!missionPin) return 0;
  if (destination === missionPin)
    return Math.ceil(Math.max(routeMeters, distanceTo(missionPin)));
  return Math.ceil(distanceTo(missionPin));
}
function faceGoal() {
  if (!missionPin) return;
  if (!fps) perspective(true);
  const [x, z] = trackRoad.at(-Math.min(7, trackRoad.length)) || missionPin;
  const yaw = Math.atan2(player.x - x, player.y - z);
  aim += Math.atan2(Math.sin(yaw - aim), Math.cos(yaw - aim));
  pitch = -0.1;
  if (mounted) rideLookUntil = t + 2;
}
function nextMode() {
  if (following && path.length) return "Berhenti";
  if (mounted) return "Auto Ride";
  if (introActive() || (!stageIs("pump") && distanceTo(missionPin) < 90))
    return "Ikuti arah";
  if (bikeNear()) return "Naik " + activeMotor.name;
  return distanceTo([bikePin.x, bikePin.z]) < 45
    ? "Ke " + activeMotor.name
    : "Panggil " + activeMotor.name;
}
$("followGoal").onclick = () => {
  if (!missionPin) return;
  const mode = nextMode();
  if (mode === "Berhenti") {
    pauseWalk();
    following = false;
    return;
  }
  setGPS(missionPin);
  if (mounted) return autoTo(missionPin);
  if (mode === "Ikuti arah") {
    faceGoal();
    route(...missionPin);
    following = true;
    return;
  }
  if (mode === "Ke " + activeMotor.name) {
    route(bikePin.x, bikePin.z);
    following = true;
    path.arrive = () => {
      if (bikeNear()) mountBike();
    };
    return;
  }
  if (mode === "Panggil " + activeMotor.name) {
    bikePin.x = player.x;
    bikePin.z = player.y;
    bikeYaw = angle + Math.PI;
  }
  mountBike();
};
$("faceGoal").onclick = () => {
  setGPS(missionPin);
  faceGoal();
  if (mounted) say("Ikuti garis kuning");
};
function updateAssist(active) {
  if (
    !active ||
    cruise ||
    rideQuiet ||
    cinemaAt !== null ||
    panel.open ||
    drawer.open ||
    wardrobe.open ||
    jobPin
  ) {
    navHelp.hidden = true;
    assistAt = t;
    return;
  }
  const d = distanceTo(missionPin),
    near = d <= (mounted ? 4.8 : 2.65);
  if (!path.length) following = false;
  if (
    near ||
    d < bestGap - 1 ||
    path.length ||
    Math.abs(speedBike) > 0.5 ||
    lookDrag ||
    pointer
  ) {
    bestGap = d;
    assistAt = t;
    assistLevel = 0;
    assistTip = "";
  }
  const elapsed = account.tips === false ? 0 : t - assistAt;
  const level =
    elapsed > 60
      ? 4
      : elapsed > 40
        ? 3
        : elapsed > 20
          ? 2
          : elapsed > 10
            ? 1
            : 0;
  if (level !== assistLevel) {
    assistLevel = level;
    assistTip = [
      "",
      "",
      "Ketuk ◎ untuk melihat arah",
      "Ketuk tombol di bawah untuk dipandu",
      "Ketuk judul misi untuk bantuan",
    ][level];
    if (level === 4) say("Buka jurnal lewat judul misi", 2400);
  }
  brief.classList.toggle("pulseGoal", level > 0);
  navHelp.hidden = near && !(stageIs("pump") && !mounted && !bikeNear());
  if (navHelp.hidden) return;
  const label = nextMode() + " · " + missionDistance() + " m";
  if ($("followGoal").textContent !== label)
    $("followGoal").textContent = label;
}
new ResizeObserver(() =>
  navHelp.style.setProperty("--card", brief.offsetHeight + "px"),
).observe(brief);
