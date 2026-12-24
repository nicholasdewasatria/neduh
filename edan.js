// Local forward is +Z. Wheelbase 1.34m, rear tyre wider than front.
const bikePin = makeBadge(-4.65, 16, "E", "#ff934e");
const edanKey = action(
  "edanKey",
  "EDAN",
  () => {
    if (bikeNear() && activeQuest < 0) return rideMenu();
    if (
      Math.hypot(player.x - bikePin.x, player.y - bikePin.z) > 95 &&
      confirm(activeMotor.name + " jauh. Panggil motor ke sini?")
    ) {
      bikePin.x = player.x;
      bikePin.z = player.y;
      bikeYaw = angle + Math.PI;
      return rideMenu();
    }
    if (activeQuest >= 0) {
      activeQuest = -1;
      saveJournal();
    }
    route(bikePin.x, bikePin.z);
    if (path.length > 2) path.shift();
    if (fps) {
      aim = Math.atan2(player.x - bikePin.x, player.y - bikePin.z);
      pitch = -0.32;
      path.arrive = () => {
        aim = Math.atan2(player.x - bikePin.x, player.y - bikePin.z);
        pitch = third ? -0.52 : -0.68;
      };
    }
    say("Menuju " + activeMotor.name + " · AB 5033 UY", 1800);
  },
  "M3 5H9V8H3ZM14 2H20V5H17L20 11H22V19H15V14H10V19H2V11H5L8 8H14ZM5 14V17H8V14ZM17 14V17H20V14Z",
);
actions.insertBefore(edanKey, $("lookKey"));
const bike = new T.Group();
cityGroup.add(bike);
// Physics uses metres per second. Keep the speedometer and hill limit in sync.
const edanMaxSpeed = 60 / 3.6;
let bikeYaw = 0,
  speedBike = 0,
  gas = false,
  brake = false,
  rollBike = 0,
  leanBike = 0;
const blackBike = 0x191b24,
  edgeBike = 0x464855,
  metalBike = 0xa4aab6;
function buildByson() {
  const chassis = new T.Group();
  bike.add(chassis);
  const tireGroups = [];
  for (const front of [false, true]) {
    const r = front ? 0.296 : 0.307,
      width = front ? 0.105 : 0.14;
    const wheel = new T.Group();
    bike.add(wheel);
    wheel.position.set(0, r, front ? 0.67 : -0.67);
    const angles = [];
    for (let i = 0; i < 20; i++) {
      const a = (i * Math.PI) / 10;
      for (const [radius, w, h, d, col] of [
        [r - 0.04, width, 0.081, 0.092, 0x141520],
        [0.212, width * 0.93, 0.03, 0.075, 0x494c57],
      ]) {
        box(
          0,
          Math.cos(a) * radius - h / 2,
          Math.sin(a) * radius,
          w,
          h,
          d,
          col,
        );
        angles.push(a);
      }
      if (i % 4 === 0) {
        box(
          0,
          Math.cos(a) * 0.102 - 0.102,
          Math.sin(a) * 0.102,
          0.055,
          0.205,
          0.034,
          0x626572,
        );
        angles.push(a);
      }
    }
    box(0, -0.055, 0, 0.235, 0.11, 0.115, metalBike);
    angles.push(0);
    const wheels = data;
    const model = batch(wheel);
    wheels.forEach(([x, y, z, w, h, d], i) =>
      model.setMatrixAt(
        i,
        m
          .makeRotationX(angles[i])
          .scale(v(w, h, d))
          .setPosition(x, y, z),
      ),
    );
    tireGroups.push(wheel);
  }
  const paint = [];
  function panel(x, y, z, w, h, d, c = blackBike, a = 0) {
    if (c === blackBike) paint.push(data.length);
    box(x, y, z, w, h, d, c);
    data.at(-1)[7] = a;
  }
  // Tank, angular shrouds, split saddle and upswept tail.
  panel(0, 0.64, 0.188, 0.43, 0.205, 0.5);
  panel(0, 0.824, 0.193, 0.392, 0.118, 0.373);
  panel(0, 0.92, 0.202, 0.3, 0.052, 0.26, 0x303440);
  panel(0, 0.973, 0.18, 0.105, 0.009, 0.081, metalBike);
  panel(0, 0.665, -0.165, 0.296, 0.125, 0.358, 0x282832);
  panel(0, 0.726, -0.485, 0.269, 0.135, 0.302, 0x32313d);
  panel(0, 0.65, -0.526, 0.254, 0.115, 0.555, blackBike, -0.21);
  panel(0, 0.671, -0.802, 0.224, 0.074, 0.05, 0xff242b);
  panel(0, 0.675, -0.83, 0.134, 0.042, 0.017, 0xff977e);
  panel(0, 0.36, -0.78, 0.102, 0.32, 0.055, blackBike, -0.26);
  panel(0, 0.435, -0.87, 0.257, 0.115, 0.04, 0x141523);
  panel(0, 0.233, 0.08, 0.311, 0.356, 0.367, 0x333444);
  for (let i = 0; i < 5; i++)
    panel(0, 0.382 + i * 0.041, 0.147, 0.354, 0.015, 0.212, 0x737685);
  panel(0, 0.185, -0.02, 0.22, 0.06, 0.386, blackBike);
  for (const s of [-1, 1]) {
    panel(0.204 * s, 0.56, 0.32, 0.077, 0.193, 0.251, blackBike, -0.47);
    panel(0.236 * s, 0.688, 0.32, 0.022, 0.027, 0.22, 0x9295a1, -0.47);
    panel(0.151 * s, 0.526, -0.118, 0.062, 0.15, 0.37, blackBike, -0.33);
    panel(0.106 * s, 0.294, -0.371, 0.055, 0.068, 0.679, edgeBike, -0.05);
    panel(0.096 * s, 0.278, 0.577, 0.047, 0.695, 0.05, metalBike, -0.29);
    panel(0.096 * s, 0.269, 0.64, 0.063, 0.262, 0.07, edgeBike, -0.29);
    panel(0.155 * s, 0.532, -0.857, 0.067, 0.046, 0.055, 0xff9b22);
    panel(0.156 * s, 0.819, 0.648, 0.063, 0.05, 0.082, 0xffa921);
    panel(0.283 * s, 1.006, 0.4, 0.021, 0.149, 0.022, edgeBike);
    panel(0.304 * s, 1.13, 0.4, 0.134, 0.07, 0.06, blackBike);
    panel(0.304 * s, 1.135, 0.367, 0.106, 0.055, 0.012, 0x8496af);
    panel(0.301 * s, 0.984, 0.397, 0.16, 0.047, 0.053, 0x242431);
    panel(0.198 * s, 0.312, -0.14, 0.11, 0.042, 0.07, metalBike);
  }
  panel(0, 0.976, 0.413, 0.51, 0.037, 0.044, edgeBike);
  panel(0, 0.975, 0.477, 0.204, 0.104, 0.118, blackBike);
  panel(0, 1.006, 0.412, 0.145, 0.048, 0.012, 0x72d9d5);
  panel(0, 0.62, 0.677, 0.164, 0.04, 0.332, blackBike);
  panel(0, 0.766, 0.64, 0.247, 0.23, 0.198, blackBike, -0.29);
  panel(0, 0.796, 0.751, 0.189, 0.121, 0.047, 0xffeabb, -0.29);
  panel(0, 0.755, 0.76, 0.131, 0.058, 0.047, 0xffd997);
  panel(0, 0.942, 0.716, 0.252, 0.108, 0.032, 0x1c1d27);
  panel(-0.193, 0.235, -0.417, 0.143, 0.154, 0.52, 0x242632, -0.21);
  panel(-0.235, 0.295, -0.456, 0.084, 0.123, 0.366, 0x797b86, -0.21);
  panel(-0.195, 0.345, -0.702, 0.122, 0.12, 0.031, metalBike);
  panel(-0.195, 0.367, -0.725, 0.079, 0.077, 0.02, ink);
  const desc = data,
    body = batch(chassis);
  desc.forEach(([x, y, z, w, h, d, c, a], i) =>
    body.setMatrixAt(
      i,
      m
        .makeRotationX(a)
        .scale(v(w, h, d))
        .setPosition(x, y, z),
    ),
  );
  const plate = document.createElement("canvas");
  plate.width = 512;
  plate.height = 220;
  const ctx = plate.getContext("2d");
  ctx.fillStyle = "#12131a";
  ctx.fillRect(0, 0, 512, 220);
  ctx.strokeStyle = "#ededde";
  ctx.lineWidth = 8;
  ctx.strokeRect(7, 7, 498, 206);
  ctx.fillStyle = "white";
  ctx.font = "bold 83px monospace";
  ctx.textAlign = "center";
  ctx.fillText("AB 5033 UY", 256, 139, 478);
  const label = new T.CanvasTexture(plate);
  label.colorSpace = T.SRGBColorSpace;
  const tag = new T.MeshBasicMaterial({ map: label });
  const logo = document.createElement("canvas");
  logo.width = 256;
  logo.height = 86;
  const g = logo.getContext("2d");
  g.fillStyle = "#fff4de";
  g.font = "italic 900 75px sans-serif";
  g.fillText("EDAN", 9, 67);
  const decal = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(logo),
    transparent: true,
  });
  for (const s of [-1, 1]) {
    const plateMesh = new T.Mesh(new T.PlaneGeometry(0.25, 0.108), tag);
    plateMesh.rotation.y = s < 0 ? Math.PI : 0;
    plateMesh.position.set(0, s < 0 ? 0.493 : 0.996, s < 0 ? -0.924 : 0.734);
    chassis.add(plateMesh);
    const mark = new T.Mesh(new T.PlaneGeometry(0.201, 0.07), decal);
    mark.rotation.y = (s * Math.PI) / 2;
    mark.position.set(0.217 * s, 0.79, 0.085);
    chassis.add(mark);
  }
  // Helmet stays separate from the selected hair and accessories.
  box(0, -0.12, 0, 0.59, 0.456, 0.602, blackBike);
  box(0, 0.325, 0, 0.526, 0.071, 0.54, edgeBike);
  box(0, 0.034, 0.299, 0.548, 0.16, 0.036, 0x50627b);
  box(0, 0.16, -0.305, 0.536, 0.044, 0.015, 0xffc343);
  const helmet = batch(bike);
  helmet.position.set(0, 1.47, 0.017);

  for (let i = 0; i < 12; i++)
    box(0, 0, 0, 0.022, 0.04, 0.023, i % 2 ? white : 0x8cafda);
  const spray = batch(bike);
  spray.frustumCulled = false;
  return {
    helmet,
    spray,
    tireGroups,
    chassis,
    body,
    paint,
    decal,
    parts: desc,
  };
}
const byson = buildByson();
// Soft pools on wet asphalt without dynamic lights or shadow maps.
const roadLight = new T.Group();
scene.add(roadLight);
const lightTex = tex;
for (const front of [true, false]) {
  const patch = new T.Mesh(
    new T.PlaneGeometry(front ? 3.4 : 0.85, front ? 5.5 : 1.7),
    new T.MeshBasicMaterial({
      map: lightTex,
      color: front ? 0xffdc90 : 0xff1d26,
      transparent: true,
      depthWrite: false,
      opacity: front ? 0.24 : 0.49,
      blending: T.AdditiveBlending,
    }),
  );
  patch.rotation.x = -Math.PI / 2;
  patch.position.set(0, 0.026, front ? 3.65 : -1.46);
  roadLight.add(patch);
}
addEventListener("blur", () => {
  gas = brake = false;
  speedBike = 0;
});
let touchBrakeUntil = 0;
const bikeHud = document.createElement("div");
bikeHud.id = "bikeHud";
bikeHud.innerHTML =
  '<span id="kmh"></span><button id="gas">Gas</button><button id="brake">Rem</button><button id="park">Turun</button>';
game.append(bikeHud);
for (const id of ["gas", "brake"]) {
  const b = $(id);
  const set = (value) => {
    if (id === "gas") gas = value;
    else brake = value;
    b.classList.toggle("pressed", value);
  };
  b.onpointerdown = (e) => {
    if (cruise || cinemaAt !== null) exitCruise();
    if (id === "brake" && speedBike > 2) touchBrakeUntil = t + 0.115;
    b.setPointerCapture(e.pointerId);
    set(true);
  };
  b.onlostpointercapture = b.onpointercancel = b.onpointerup = () => set(false);
}
$("park").onclick = parkBike;
function bikeNear() {
  return (
    eventMode === 2 &&
    Math.hypot(player.x - bikePin.x, player.y - bikePin.z) < 2.1
  );
}
function rideMenu() {
  pauseWalk();
  options.hidden = true;
  entries.hidden = false;
  titleText.textContent = activeMotor.name;
  entries.innerHTML =
    '<button id="mount">' +
    (mounted ? "Lanjut berkendara" : "Naik motor") +
    '</button><div id="bikeExtras"><details id="garageBox"><summary>Garasi</summary></details><details><summary>Kontrol</summary><p>Gas untuk maju, geser sisi kiri untuk berbelok. Tahan rem saat berhenti untuk mundur. Di komputer gunakan WASD atau panah, C untuk kamera dan E untuk turun.</p></details></div>';
  $("mount").onclick = mounted ? () => panel.close() : mountBike;
  addRides();
  album();
  cruiseMenu();
  garage();
  panel.showModal();
  panel.scrollTop = 0;
}
function mountBike() {
  panel.close();
  pauseWalk();
  if (activeQuest >= 0) {
    activeQuest = -1;
    saveJournal();
  }
  mounted = true;
  barInput = 0;
  game.classList.add("riding");
  player.x = bikePin.x;
  player.y = bikePin.z;
  speedBike = 0;
  player.phase = 0;
  gas = brake = false;
  heading = bikeYaw;
  perspective(true, false, false, true);
  angle = aim = bikeYaw + Math.PI;
  if (destination) setGPS(destination);
  pitch = -0.23;
  zoom.value = 100;
  wakeHUD();
}
function parkBike() {
  if (runBike?.race) return pauseRace();
  exitCruise();
  if (!mounted) return;
  if (runBike) {
    if (!confirm("Akhiri putaran ini dan turun dari motor?")) return;
    guideRider.visible = false;
    waypoint.circle.rotation.x = -Math.PI / 2;
    runBike = null;
    rideInfo.hidden = true;
    waypoint.circle.visible =
      waypoint.sprite.visible =
      fireflies.visible =
        false;
  }
  pauseWalk();
  hideSecret();
  if (player.y < -800) unlockRide("parked");
  if (historyBike.wins || player.y < -800) {
    historyBike.park = [bikePin.x, bikePin.z, bikeYaw];
    saveBike();
  }
  mounted = gas = brake = false;
  rearView = false;
  blinkSide = 0;
  $("toolRow").hidden = true;
  $("extrasBike").setAttribute("aria-expanded", "false");
  speedBike = leanBike = 0;
  game.classList.remove("riding");
  for (const side of [-1, 1]) {
    const x = bikePin.x + side * Math.cos(bikeYaw) * 1.15,
      z = bikePin.z - side * Math.sin(bikeYaw) * 1.15;
    if (free(x, z) && !livingBlocks(x, z)) {
      player.x = x;
      player.y = z;
      break;
    }
  }
  updateEngine();
  if (destination) setGPS(destination);
  mirrorTick = -1;
  wakeHUD();
}
function grade(z) {
  return (elevation(z - 1) - elevation(z + 1)) / 2;
}
let brakingSince = null,
  barInput = 0;
// Use horizontal thumb travel only. Resting a thumb should never change heading.
function manualAxis(px) {
  const f = clamp((Math.abs(px) - 5) / 49, 0, 1);
  return Math.sign(px) * f * (0.52 + 0.48 * f);
}
// Exact mean of a one-pole response during this frame. Neutral releases immediately.
function manualTurn(request, dt) {
  if (!request || dt <= 0) {
    barInput = 0;
    return 0;
  }
  if (request * barInput < 0) barInput = 0;
  const rate = Math.abs(request) < Math.abs(barInput) ? 24 : 13;
  const old = barInput,
    step = -Math.expm1(-rate * dt);
  barInput += (request - old) * step;
  return request + ((old - request) * step) / (rate * dt);
}
function drive(dt) {
  if (runBike?.race) return raceDrive(runBike, dt);
  if (!casualRideMode && !account.fuel) {
    speedBike = 0;
    exitCruise();
    return;
  }
  if (ambientDrive(dt)) {
    barInput = 0;
    return;
  }
  const request = clamp(
    (keys.a || keys.arrowleft ? 1 : 0) -
      (keys.d || keys.arrowright ? 1 : 0) -
      stick[0],
    -1,
    1,
  );
  const steer = manualTurn(request, dt);
  const throttle = gas || keys.w || keys.arrowup,
    slow = brake || t < touchBrakeUntil || keys.s || keys.arrowdown;
  if (!slow || speedBike > 0) brakingSince = null;
  else brakingSince ??= t;
  speedBike = slow
    ? speedBike > 0
      ? Math.max(0, speedBike - dt * 13)
      : t - brakingSince < 0.38
        ? 0
        : Math.max(-2, speedBike - dt * 2)
    : throttle
      ? Math.min(edanMaxSpeed, speedBike + dt * activeMotor.accel)
      : Math.sign(speedBike) * Math.max(0, Math.abs(speedBike) - dt * 3);
  if (!slow && speedBike >= 0 && player.y < -800) {
    const gravity = grade(player.y) * Math.cos(bikeYaw);
    speedBike = clamp(
      speedBike + dt * (18 * gravity + (!throttle && gravity > 0 ? 2.74 : 0)),
      0,
      edanMaxSpeed + Math.min(0, gravity * 21),
    );
  }
  const deltaYaw =
    steer *
    activeMotor.steer *
    dt *
    (runBike ? 2.15 : 2.15 - 0.065 * Math.abs(speedBike)) *
    (speedBike < 0 ? -1 : 1);
  const startYaw = bikeYaw;
  bikeYaw += deltaYaw;
  heading = bikeYaw;
  leanBike +=
    (-steer * Math.min(0.24, Math.abs(speedBike) * 0.03) - leanBike) *
    (1 - Math.exp(-dt * 8));
  if (!lookDrag && !rearView && !keys.b && t > rideLookUntil) {
    // Rotate the chase rig with the chassis. Only ease out independent free-look.
    angle += deltaYaw;
    aim += deltaYaw;
    const offset = yawDelta(bikeYaw + Math.PI - aim);
    if (Math.abs(offset) > 1e-6) aim += offset * (1 - Math.exp(-dt * 5));
  }
  const steps = Math.ceil(Math.abs(speedBike * dt) / 0.2);
  for (let i = 0; i < steps; i++) {
    const d = (speedBike * dt) / steps,
      mid = startYaw + (deltaYaw * (i + 0.5)) / steps,
      x = player.x + Math.sin(mid) * d,
      z = player.y + Math.cos(mid) * d;
    if (livingBlocks(x, z)) {
      speedBike = 0;
      break;
    }
    const obstacle = traffic.some(({ mesh }) => {
      if (!mesh.visible) return false;
      const dx = x - mesh.position.x,
        dz = z - mesh.position.z;
      if (Math.abs(dx) >= 0.84 || Math.abs(dz) >= 0.84) return false;
      // Block entry, but allow a rider already in contact to back away.
      const prevX = player.x - mesh.position.x,
        prevZ = player.y - mesh.position.z;
      return (
        Math.max(Math.abs(prevX), Math.abs(prevZ)) >= 0.84 ||
        dx * dx + dz * dz <= prevX * prevX + prevZ * prevZ
      );
    });
    if (!free(x, z) || obstacle) {
      bikeBump();
      speedBike = 0;
      break;
    }
    player.x = bikePin.x = x;
    player.y = bikePin.z = z;
    rollBike += d / 0.3;
  }
  if (speedBike || steer) mirrorTick = -1;
  raceTick(dt);
}
let motorVoice;
function updateEngine() {
  if (
    !mounted ||
    !playing ||
    !ac ||
    (!casualRideMode && !account.fuel) ||
    fueling
  ) {
    if (motorVoice) {
      motorVoice.osc.stop();
      motorVoice.osc.disconnect();
      motorVoice.out.disconnect();
      motorVoice.echo.disconnect();
      motorVoice.wall.disconnect();
      motorVoice = null;
    }
    return;
  }
  if (!motorVoice) {
    const osc = ac.createOscillator(),
      out = ac.createGain();
    osc.type = "triangle";
    out.gain.value = 0;
    osc.connect(out).connect(ac.destination);
    osc.start();
    const echo = ac.createDelay(0.5),
      wall = ac.createGain();
    echo.delayTime.value = 0.125;
    wall.gain.value = 0;
    out.connect(echo).connect(wall).connect(ac.destination);
    motorVoice = { osc, out, echo, wall };
  }
  motorVoice.osc.frequency.setTargetAtTime(
    (42 +
      previousGear * 5 +
      (runBike?.boost > 0 ? 22 : 0) +
      (Math.abs(speedBike) % 3.4) * 11 +
      Math.sin(t * 24)) *
      (locker.gear.motor ? activeMotor.voice : locker.gear.pipe ? 0.74 : 1),
    ac.currentTime,
    0.065,
  );
  motorVoice.wall.gain.setTargetAtTime(
    Math.abs(player.y + 154) < 10 && Math.abs(player.x + 76) < 23 ? 0.5 : 0,
    ac.currentTime,
    0.1,
  );
  motorVoice.out.gain.setTargetAtTime(
    ((0.016 + 0.002 * Math.abs(speedBike)) * vol.value) / 60,
    ac.currentTime,
    0.08,
  );
}
function bikeFrame() {
  bike.visible =
    eventMode === 2 &&
    Math.hypot(player.x - bikePin.x, player.y - bikePin.z) < 48;
  roadLight.visible = mounted;
  if (!bike.visible) return;
  bike.position.set(
    bikePin.x,
    elevation(bikePin.z) + (onPavement(bikePin.x, bikePin.z) ? 0.22 : 0.024),
    bikePin.z,
  );
  bike.rotation.set(grade(bikePin.z), bikeYaw, leanBike, "XYZ");
  roadLight.position.copy(bike.position);
  roadLight.rotation.set(grade(bikePin.z), bikeYaw, 0);
  byson.helmet.visible = mounted && third && followDistance > 1.18;
  byson.helmet.position.z = -0.02;
  byson.chassis.position.y = mounted ? 0.005 * Math.sin(rollBike * 0.76) : 0;
  byson.helmet.position.y = 1.43 + byson.chassis.position.y;
  for (const wheel of byson.tireGroups) wheel.rotation.x = rollBike;
  byson.spray.visible = mounted && third && Math.abs(speedBike) > 1;
  if (byson.spray.visible) {
    for (let i = 0; i < 12; i++) {
      const a = (t * 4 + i / 12) % 1;
      byson.spray.setMatrixAt(
        i,
        m
          .makeScale(0.022, 0.04, 0.023)
          .setPosition(
            (i % 2 ? 1 : -1) * a * 0.24,
            0.03 + a * (1 - a) * 0.68,
            -0.73 - a * 0.74,
          ),
      );
    }
    byson.spray.instanceMatrix.needsUpdate = true;
  }
  if (mounted) {
    const speed =
      (third ? "" : "G" + (previousGear + 1) + " · ") +
      Math.round(Math.abs(speedBike) * 3.6) +
      " km/h";
    if ($("kmh").textContent !== speed) $("kmh").textContent = speed;
    updateEngine();
  }
}
