// Smooth northbound lane. Use distance along the street, not frame count.
const rideDestinations = [
  ["Gardu Pandang", 2234, 5.6],
  ["Telaga Putri", 2132, 3.9],
  ["Vila Pinus", 1596, 3.7],
  ["Warung susu", 996, 3.6],
  ["Pasar Pakem", 738, -4.8],
  ["Warmindo", 324, 3.8],
  ["Kopi Jakal", 81, 3.6],
  ["UII Jakal", 36, 2.2],
];
let cruise = null,
  cinemaAt = null,
  rideLookUntil = 0,
  routeCache;
const quietHUD = document.createElement("button");
quietHUD.id = "quietHUD";
quietHUD.hidden = true;
game.append(quietHUD);
function rideDisplay(hidden) {
  game.classList.toggle("cleanRide", hidden);
  quietHUD.textContent = hidden ? "Tampilkan kontrol" : "Sembunyikan HUD";
  quietHUD.hidden = !cruise && cinemaAt === null;
}
quietHUD.onclick = () => rideDisplay(!game.classList.contains("cleanRide"));
function exitCruise() {
  cruise = null;
  cinemaAt = null;
  game.classList.remove("cruising");
  rideDisplay(false);
}
function orbitBike() {
  if (!mounted || runBike || cruise || Math.abs(speedBike) > 0.2)
    return say("Berhenti dulu saat berkendara bebas.");
  if (!third) perspective(true, false, true, true);
  pitch = -0.18;
  cinemaAt = t;
  $("toolRow").hidden = true;
  rideDisplay(true);
}
$("toolRow").insertAdjacentHTML(
  "beforeend",
  '<button id="orbitBike">Sinematik</button>',
);
$("orbitBike").onclick = orbitBike;
function cruiseMenu() {
  const wrap = document.createElement("details");
  wrap.id = "cruiseOptions";
  wrap.innerHTML =
    '<summary>Auto Ride <span>↑ Kaliurang</span></summary><label>Tujuan<select id="rideDest"></select></label><label>Kecepatan<select id="paceBike"><option value="6.4">Santai</option><option value="10.6">Normal</option></select></label><label>Kamera<select id="cruiseCam"><option value="third">Third Person</option><option value="fps">First Person</option></select></label><label><input type="checkbox" id="cruiseQuiet"> Sembunyikan HUD</label><p id="departFrom"></p><button id="startCruise">Mulai Auto Ride</button><p>Geser kanan untuk melihat sekitar. Gas, rem, atau setir untuk mengambil alih. Ketuk layar saat kontrol disembunyikan.</p>';
  $("mount").after(wrap);
  rideDestinations.forEach(([name], i) =>
    $("rideDest").add(new Option(name, i)),
  );
  const refresh = () => {
    $("departFrom").textContent = canResume(
      rideDestinations[+$("rideDest").value][1],
    )
      ? "Lanjut dari posisi EDAN"
      : "Berangkat dari Tugu Jogja";
  };
  $("rideDest").onchange = refresh;
  refresh();
  $("startCruise").onclick = () =>
    startCruise(
      +$("rideDest").value,
      +$("paceBike").value,
      $("cruiseCam").value === "third",
      $("cruiseQuiet").checked,
    );
}
function canResume(end) {
  return (
    bikePin.z < -24 &&
    -bikePin.z < end - 42 &&
    Math.abs(bikePin.x - ridge(bikePin.z)) < 5.45
  );
}
function blendRoad(n) {
  n = clamp(n, 0, 1);
  return n * n * n * (10 + n * (-15 + 6 * n));
}
function laneSample(d) {
  if (d < 100) return -6.15 + 3.84 * blendRoad((d - 1.5) / 11);
  // Smooth slope changes in the original terrain over a short wheelbase.
  let total = 0;
  for (let i = -6; i <= 6; i++) total += ridge(-d - i) * (7 - Math.abs(i));
  return total / 49 - 2.31;
}
function rideLane(c, d) {
  const n = clamp(d + 22, 0, routeCache.length - 2),
    i = Math.floor(n);
  const main = routeCache[i] + (routeCache[i + 1] - routeCache[i]) * (n - i);
  const detour =
    encounter && [2, 7].includes(encounter.i)
      ? 2.15 * blendRoad((23 - Math.abs(d + encounter.z)) / 19)
      : 0;
  return (
    main +
    detour +
    c.offset * (1 - blendRoad((d - c.start) / 24)) +
    (c.side + 2.31) * blendRoad((d - c.end + 31) / 31)
  );
}
function laneYaw(c, d) {
  return (
    Math.PI - Math.atan((rideLane(c, d + 1.4) - rideLane(c, d - 1.4)) / 2.8)
  );
}
function startCruise(i, pace, follow, quiet) {
  const [name, end, side] = rideDestinations[i];
  if (!routeCache)
    routeCache = Float64Array.from({ length: 2290 }, (_, k) =>
      laneSample(k - 22),
    );
  const resume = canResume(end);
  const start = resume ? -bikePin.z : -16;
  cruise = {
    name,
    end,
    side: end > 2100 ? side : -3.85,
    start,
    pace,
    d: start,
    offset: resume ? bikePin.x - laneSample(start) : 0,
    acc: 0,
  };
  cinemaAt = null;
  rideLookUntil = 0;
  bikePin.z = -start;
  bikePin.x = rideLane(cruise, start);
  bikeYaw = laneYaw(cruise, start);
  leanBike = 0;
  clearEncounter();
  mountBike();
  if (!follow) perspective(true, false, true, false);
  followDistance = 3.8;
  angle = aim = bikeYaw + Math.PI;
  pitch = third ? -0.18 : -0.09;
  game.classList.add("cruising");
  rideDisplay(quiet);
  say("Auto Ride · " + name, 1600);
}
function ambientDrive(dt) {
  if (!cruise && cinemaAt === null) return false;
  if (
    gas ||
    brake ||
    pointer?.drag ||
    keys.w ||
    keys.a ||
    keys.s ||
    keys.d ||
    keys.arrowup ||
    keys.arrowdown ||
    keys.arrowleft ||
    keys.arrowright
  ) {
    exitCruise();
    say("Kendali manual", 1000);
    return false;
  }
  if (cinemaAt !== null) {
    speedBike = 0;
    if (!lookDrag && t > rideLookUntil) aim += dt * 0.14;
    return true;
  }
  const c = cruise;
  const remaining = c.end - c.d;
  const curve = Math.abs(laneYaw(c, c.d + 7) - laneYaw(c, c.d));
  let target = Math.min(
    c.pace / (1 + curve * 0.58),
    Math.sqrt(Math.max(0, 4 * remaining)),
    c.d < 14 ? 4.45 : 12,
  );
  // Leave a gap to vehicles travelling ahead. Cross traffic has priority.
  for (const car of traffic) {
    if (!car.mesh.visible) continue;
    const { x, z } = car.mesh.position,
      gap = -z - c.d;
    if (gap < 0 || gap > 24) continue;
    const dx = rideLane(c, -z) - x;
    if (
      !car.vertical &&
      !car.ring &&
      car.speed > 1 &&
      player.y > 7 &&
      player.y < 14 &&
      Math.abs(x) < 16 &&
      car.direction * x < 9
    )
      target = Math.min(target, Math.max(0, (player.y - 9) * 1.4));
    if (
      car.vertical &&
      !car.highway &&
      car.direction === -1 &&
      Math.abs(dx) < 2.5
    ) {
      target = Math.min(target, Math.max(0, car.speed + (gap - 7) * 0.7));
    } else if (car.highway && car.d < 0 && Math.abs(dx) < 1.95) {
      target = Math.min(target, Math.max(0, car.cruise + (gap - 10) * 0.68));
    } else if (
      !car.vertical &&
      (car.ring || car.speed > 0.5) &&
      Math.abs(dx) < 18 &&
      gap > 1.75
    ) {
      const cross = car.direction * dx;
      if (
        cross > -2 &&
        cross < Math.min(18, ((gap + 2) * 10) / Math.max(2, speedBike))
      )
        target = Math.min(target, Math.max(0, (gap - 3) * 1.25));
    }
  }
  const accel = clamp((target - speedBike) * 2.8, -4.8, 2.55);
  c.acc += (accel - c.acc) * (1 - Math.exp(-dt * 6));
  speedBike = clamp(
    speedBike + c.acc * dt,
    0,
    Math.min(c.pace, Math.sqrt(Math.max(0, 5 * remaining))),
  );
  const d = c.d,
    dx = (rideLane(c, d + 1) - rideLane(c, d - 1)) / 2;
  const next = Math.min(
    c.end,
    d + (dt * speedBike) / Math.hypot(1, dx, grade(-d)),
  );
  const x = rideLane(c, next);
  if (!free(x, -next)) {
    exitCruise();
    speedBike = 0;
    say("Jalur tertutup · Kendali manual");
    return true;
  }
  const yaw = laneYaw(c, next);
  const bend = (laneYaw(c, next + 2) - laneYaw(c, next - 2)) / 4;
  leanBike +=
    (clamp((-bend * speedBike * speedBike) / 10, -0.245, 0.245) - leanBike) *
    (1 - Math.exp(-dt * 5));
  c.d = next;
  player.x = bikePin.x = x;
  player.y = bikePin.z = -next;
  bikeYaw = heading = yaw;
  rollBike += (speedBike * dt) / 0.3;
  if (!lookDrag && !rearView && !keys.b && t > rideLookUntil) {
    const look = laneYaw(c, next + 1.7) + Math.PI - aim;
    aim += Math.atan2(Math.sin(look), Math.cos(look)) * (1 - Math.exp(-dt * 5));
    pitch += ((third ? -0.18 : -0.09) - pitch) * (1 - Math.exp(-dt * 2.2));
  }
  if (speedBike > 0.02) mirrorTick = -1;
  if (c.end - next < 0.001) {
    speedBike = leanBike = 0;
    exitCruise();
    say("Tiba di " + c.name + " · Pilih Turun atau lanjut manual", 3500);
  }
  return true;
}
