// Smooth northbound lane. Use distance along the street, not frame count.
const rideDestinations = [
  ["Gardu Pandang", 3711, 5.6],
  ["Tlogo Putri", 3716, 3.9],
  ["Vila Pinus", 3070, 3.7],
  ["Pos Pinus", 2450, 3.6],
  ["Pasar Pakem", 2131, -4.8],
  ["Warmindo", 324, 3.8],
  ["Kopi Jakal", 81, 3.6],
  ["UII Jakal", -campusZ, -3.8],
  ["Kostan Ungu", 1506, -3.8],
  ["Ayam Rempah", 1578, 3.8],
  ["Kopi & Roti", 1548, 3.8],
];
let cruise = null,
  cinemaAt = null,
  rideLookUntil = 0,
  routeCache;
let rideQuiet = false,
  cinemaBlend = 0;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
function rideDisplay(hidden) {
  rideQuiet = hidden;
  game.classList.toggle("cleanRide", hidden);
}
function easeRideCamera(dt) {
  // Smoothing is time-based so touching the screen mid-transition reverses it gently.
  const target = cruise && rideQuiet && !reducedMotion.matches ? 1 : 0;
  cinemaBlend +=
    (target - cinemaBlend) * (1 - Math.exp(-dt * (target ? 1.65 : 2.8)));
  if (Math.abs(target - cinemaBlend) < 0.001) cinemaBlend = target;
}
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
    '<summary>Auto Ride <span>↑ Kaliurang</span></summary><label>Tujuan<select id="rideDest"></select></label><label>Kecepatan<select id="paceBike"><option value="6.4">Santai</option><option value="10.6">Normal</option></select></label><label>Kamera<select id="cruiseCam"><option value="third">Third Person</option><option value="fps">First Person</option></select></label><p id="departFrom"></p><button id="startCruise">Mulai Auto Ride</button><p>Geser kanan untuk melihat sekitar. Gas, rem, atau setir untuk mengambil alih. Kontrol memudar otomatis. Ketuk layar untuk menampilkannya lagi.</p>';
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
    );
}
// Use travelled metres, rather than latitude, to follow both switchbacks
// and the east/west legs of Pakem. Sample steering on a longer wheelbase.
function cruiseRoad(end) {
  const branch = end === 3716 ? 2 : 1;
  if (routeCache?.branch !== branch) {
    const stem = [
      [-6.15, 16],
      [-6.15, -1],
      [-2.31, -11],
      [-2.31, -142],
      [-1.4, -154],
    ];
    const surveyLine = roadProfile(spine.concat(roadsNorth[branch].slice(1)));
    const lane = surveyLine.map(([x, z, d]) => {
      const [ax, az] = sampleRoad(surveyLine, d - 5),
        [bx, bz] = sampleRoad(surveyLine, d + 5);
      const len = Math.hypot(bx - ax, bz - az) || 1;
      const shift =
        2.2 *
        Math.min(
          1,
          len / 9,
          Math.max(0, (d - 4) / 12),
          Math.max(0, (surveyLine.at(-1)[2] - d) / 15),
        );
      return [x + (shift * (bz - az)) / len, z - (shift * (bx - ax)) / len];
    });
    const line = roadProfile(roundBends(stem).concat(lane));
    routeCache = { line, branch };
  }
  return routeCache.line;
}
function nearestDistance(line, x, z) {
  let min = Infinity,
    d = 0;
  for (const [a, b, t] of line) {
    const dist = (a - x) ** 2 + (b - z) ** 2;
    if (dist < min) {
      min = dist;
      d = t;
    }
  }
  return { d, gap: Math.sqrt(min) };
}
function cruisePlan(end, side = 0) {
  const line = cruiseRoad(end);
  const target =
    end === 3711
      ? gardu
      : end === 3716
        ? tlogo
        : end === 2131
          ? pasar
          : [ridge(-end) + side, -end];
  const finish =
    end >= 3711 ? line.at(-1)[2] : nearestDistance(line, ...target).d;
  const { d, gap } = nearestDistance(line, bikePin.x, bikePin.z);
  return {
    line,
    target,
    finish,
    start: bikePin.z < -24 && gap < 7.7 && d < finish - 42 ? d : 0,
  };
}
function canResume(end) {
  return cruisePlan(end).start > 0;
}
function ridePoint(c, d) {
  const [x, z] = sampleRoad(c.line, d);
  const a = 1 - T.MathUtils.smoothstep(d, c.start, c.start + 19),
    b = T.MathUtils.smoothstep(d, c.finish - 32, c.finish);
  return [x + c.dx * a + c.tx * b, z + c.dz * a + c.tz * b];
}
function laneYaw(c, d) {
  const [a, b] = ridePoint(c, d - 2.2),
    [u, v] = ridePoint(c, Math.min(c.finish, d + 2.2));
  return Math.atan2(u - a, v - b);
}
const yawDelta = (a) => Math.atan2(Math.sin(a), Math.cos(a));
function startCruise(i, pace, follow) {
  const [name, end, side] = rideDestinations[i];
  const plan = cruisePlan(end, side);
  const { line, start, finish, target } = plan;
  const [x, z] = sampleRoad(line, start),
    [u, v] = sampleRoad(line, finish);
  cruise = {
    ...plan,
    name,
    pace,
    d: start,
    acc: 0,
    dx: start ? bikePin.x - x : 0,
    dz: start ? bikePin.z - z : 0,
    tx: target[0] - u,
    tz: target[1] - v,
  };
  cinemaAt = null;
  rideLookUntil = 0;
  [bikePin.x, bikePin.z] = ridePoint(cruise, start);
  bikeYaw = laneYaw(cruise, start);
  leanBike = 0;
  clearEncounter();
  mountBike();
  if (!follow) perspective(true, false, true, false);
  followDistance = 3.8;
  angle = aim = bikeYaw + Math.PI;
  pitch = third ? -0.18 : -0.09;
  game.classList.add("cruising");
  rideDisplay(false);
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
  if (c.guided) return guidedDrive(c, dt);
  const remaining = c.finish - c.d;
  const curve = Math.abs(
    yawDelta(laneYaw(c, Math.min(c.finish, c.d + 8)) - laneYaw(c, c.d)),
  );
  let target = Math.min(
    c.pace / (1 + curve * 0.58),
    Math.sqrt(Math.max(0, 4 * remaining)),
    player.y > -14 ? 4.45 : 12,
  );
  // Leave a gap to vehicles travelling ahead. Cross traffic has priority.
  for (const car of traffic) {
    if (!car.mesh.visible) continue;
    const { x, z } = car.mesh.position,
      gap = player.y - z;
    if (gap < 0 || gap > 24) continue;
    const dx = player.y > -165 ? player.x - x : ridge(z) - 2.2 - x;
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
  const next = Math.min(c.finish, c.d + dt * speedBike);
  const [x, z] = ridePoint(c, next);
  if (!free(x, z)) {
    exitCruise();
    speedBike = 0;
    say("Jalur tertutup · Kendali manual");
    return true;
  }
  const yaw = laneYaw(c, next);
  const bend =
    yawDelta(laneYaw(c, Math.min(c.finish, next + 2)) - laneYaw(c, next - 2)) /
    4;
  leanBike +=
    (clamp((-bend * speedBike * speedBike) / 10, -0.245, 0.245) - leanBike) *
    (1 - Math.exp(-dt * 5));
  c.d = next;
  player.x = bikePin.x = x;
  player.y = bikePin.z = z;
  bikeYaw = heading = bikeYaw + yawDelta(yaw - bikeYaw);
  rollBike += (speedBike * dt) / 0.3;
  if (!lookDrag && !rearView && !keys.b && t > rideLookUntil) {
    const look = laneYaw(c, Math.min(c.finish, next + 1.7)) + Math.PI - aim;
    aim += Math.atan2(Math.sin(look), Math.cos(look)) * (1 - Math.exp(-dt * 5));
    pitch += ((third ? -0.18 : -0.09) - pitch) * (1 - Math.exp(-dt * 2.2));
  }
  if (speedBike > 0.02) mirrorTick = -1;
  if (c.finish - next < 0.001) {
    speedBike = leanBike = 0;
    exitCruise();
    say(c.name === "Gardu Pandang" ? "Gardu Pandang Kaliurang" : c.name, 2800);
  }
  return true;
}
