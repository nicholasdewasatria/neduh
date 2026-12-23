// Mountain trips have separate records so they cannot inflate the city race leaderboard.
const viaUTY = [
  [-6.1, 0, "Barat Tugu"],
  [-68, 0, "Jalan Magelang"],
  [-140, 0, "Belok ke utara"],
  [-140, -96, "Jombor"],
  [-140, -154, "Ring Road"],
  [-117, -154, "Masuk UTY"],
  [-117, -138, "UTY", true],
  [-117, -154, "Keluar kampus"],
  [-74, -154, "Lintas bawah"],
  [kentunganX, -154, "Kentungan"],
];
const pass = (dist, label, stop = false) => [ridge(-dist), -dist, label, stop];
const climb = [
  pass(216, "Jakal"),
  pass(258, "Jembatan"),
  pass(377, "Gentan"),
  pass(493, "Besi"),
  pass(-campusZ, "UII"),
  pass(851, "Degolan"),
  [269, -1274, "Labasan"],
  [311, -1267, "Pasar Pakem"],
  pass(1586, "Pos Pinus"),
  pass(1856, "Vila barat"),
  pass(1996, "Jalan pinus"),
  pass(2206, "Vila Pinus"),
  pass(2452, "Gerbang wisata"),
  [474, -2787, "Simpang Kaliurang"],
  [430, -2847, "Gardu Pandang", true],
];
const routesNorth = {
  mountain: [
    "Midnight Mountain Ride",
    "25 gerbang · Tugu sampai gardu",
    viaUTY.concat(climb),
  ],
  deadline: [
    "Deadline",
    "Ambil flashdisk dan antar ke UTY · 90 detik",
    [
      ...viaUTY.slice(0, 3),
      [-135, -60, "Fotokopi · ambil USB", true],
      ...viaUTY.slice(3, 7),
    ],
  ],
  coffee: [
    "Kopi Terakhir",
    "Bawa kopi ke vila. Hindari benturan dan rem mendadak.",
    [
      [-6.1, 0, "Barat Tugu"],
      [-6.8, -4, "Lewati Tugu"],
      [24, -3, "Sudirman"],
      [49, -33, "Terban"],
      [kentunganX, -154, "Kentungan"],
      ...climb.slice(0, 11),
      [ridge(-2206) + 4, -2206, "Serahkan kopi", true],
    ],
  ],
  fog: [
    "Di Balik Kabut",
    "Berangkat pukul 01.00 dari Pos Pinus. Ikuti motor biru.",
    [
      pass(1666, "Ikuti cahaya"),
      pass(1756, "Pinus"),
      pass(1856, "Lewati vila"),
      pass(1996, "Belok kanan"),
      [ridge(-1996) + 16, -1996, "Jalan rahasia"],
      [ridge(-1996) + 27, -1996, "Di balik kabut", true],
    ],
  ],
  down: [
    "Turun Gunung",
    "Dari gardu ke Tugu tanpa benturan.",
    [
      ...climb
        .slice(0, -1)
        .reverse()
        .map((p) => (p[2] === "Labasan" ? [304, -1229, "Terminal Pakem"] : p)),
      [kentunganX, -154, "Kentungan"],
      [52, -35, "Terban"],
      [21, 3, "Sudirman"],
      [0, -8, "Tugu", true],
    ],
  ],
};
const milestones = {
  campus: ["Anak UTY", "Kunjungi UTY"],
  jakal: ["Jakal Rider", "Lewati Jakal dari Ring Road ke Pakem"],
  summit: ["Above the Clouds", "Tiba di gardu"],
  parked: ["Mesin Dingin", "Parkir di Kaliurang"],
  down: ["Turun Gunung", "Turun tanpa benturan"],
  fog: ["Lost in the Mist", "Temukan jalan rahasia"],
  miles: ["AB 5033 UY", "Tempuh 50,33 km"],
};
const achieved = (historyBike.medals ??= {});
const journeyRecords = (historyBike.journeys ??= {});
historyBike.meters ||= 0;
function unlockRide(key) {
  if (achieved[key]) return;
  achieved[key] = true;
  saveBike();
  chime(true);
  say("★ " + milestones[key][0], 2400);
}
let lastOdo = historyBike.meters,
  jakalStart = false;
function rideProgress(distance) {
  if (eventMode !== 2) return;
  if (Math.hypot(player.x + 117, player.y + 138) < 9) unlockRide("campus");
  if (Math.hypot(player.x - 430, player.y + 2847) < 12) unlockRide("summit");
  if (!mounted) {
    jakalStart = false;
    return;
  }
  historyBike.meters += distance;
  if (!locker.gear.motor) locker.edanMeters += distance;
  if (historyBike.meters - lastOdo > 100) {
    lastOdo = historyBike.meters;
    saveBike();
  }
  if (historyBike.meters >= 50330) unlockRide("miles");
  if (
    player.y < -150 &&
    player.y > -190 &&
    Math.abs(player.x - ridge(Math.min(-154, player.y))) < 8
  )
    jakalStart = true;
  if (jakalStart && player.y < -1266) unlockRide("jakal");
}
window.addEventListener("pagehide", () => saveBike());
function journeyMenu(onlyRoutes = false) {
  const short = {
    fog: "Ikuti motor biru · Pos Pinus",
    down: "Gardu ke Tugu tanpa benturan",
    mountain: "Tugu ke gardu · 25 gerbang",
    coffee: "Antar kopi ke vila",
    deadline: "Antar flashdisk ke UTY · 90 detik",
  };
  for (const id of ["fog", "down", "mountain", "coffee", "deadline"]) {
    const [title] = routesNorth[id];
    rideChoice(
      "ride-" + id,
      (journeyRecords[id] ? "★ " : "") + title,
      short[id],
      () => startJourney(id),
    );
  }
  if (onlyRoutes) return;
  const medals = document.createElement("details");
  medals.innerHTML =
    "<summary>Pencapaian · " +
    Object.keys(achieved).length +
    "/7 · " +
    (historyBike.meters / 1000).toFixed(2) +
    " km</summary>";
  for (const [key, [title, hint]] of Object.entries(milestones)) {
    const p = document.createElement("p");
    p.textContent = (achieved[key] ? "★ " : "☆ ") + title + " · " + hint;
    medals.append(p);
  }
  for (const [id, score] of Object.entries(journeyRecords)) {
    if (!routesNorth[id]) continue;
    const p = document.createElement("p");
    p.textContent = routesNorth[id][0] + " · " + score + " poin";
    medals.append(p);
  }
  $("bikeExtras").append(medals);
}
function startJourney(id) {
  const [title, desc, gates] = routesNorth[id];
  const from = id === "fog" ? -1586 : id === "down" ? -2847 : 16;
  bikePin.x = from === 16 ? -6.1 : id === "down" ? 430 : ridge(from);
  bikePin.z = from;
  bikeYaw = id === "down" ? 0 : Math.PI;
  mountBike();
  runBike = {
    id,
    gates,
    elapsed: 0,
    index: 0,
    points: 0,
    hits: 0,
    hitAt: -2,
    coffee: 100,
  };
  rideInfo.hidden = false;
  say(title, 1600);
}
const guideRider = blueRider.clone();
cityGroup.add(guideRider);
guideRider.visible = false;
// Follow the road between gates, including east-west legs and returning bends.
// Rebuild only on a new gate or when the rider has left the suggested path.
function journeyLine(r, x, z) {
  if (z > -161 || player.y > -160) return null;
  if (r.leg !== r.index || (!r.route?.length && t >= r.retryAt)) {
    r.leg = r.index;
    r.route = (r.id === "fog" ? findRoad : motorRoute)(x, z);
    r.retryAt = t + 2;
  }
  const line = r.route;
  for (let i = line.length - 1; i >= Math.max(0, line.length - 12); i--) {
    if (distanceTo(line[i]) < 1.8) {
      line.length = i;
      break;
    }
  }
  if (line.length && distanceTo(line.at(-1)) > 7 && t >= r.retryAt) {
    r.leg = -1;
    return null;
  }
  return line.length ? line : null;
}
function journeyTick(dt) {
  const r = runBike,
    [x, z, name, stop] = r.gates[r.index];
  r.elapsed += dt;
  const dist = Math.hypot(player.x - x, player.y - z);
  const isCoffee = r.id === "coffee";
  if (r.id === "deadline" && r.elapsed >= 90)
    return endJourney("Kampus sudah tutup");
  if (r.id === "down" && r.hits) return endJourney("Terjadi benturan");
  if (isCoffee) {
    r.coffee -=
      dt *
      (Math.abs(leanBike) * Math.abs(speedBike) * 1.9 +
        ((brake || keys.s || keys.arrowdown) && speedBike > 7 ? 8 : 0));
    if (r.coffee <= 0) return endJourney("Kopi habis tumpah");
  }
  const high = elevation(z);
  waypoint.circle.visible = waypoint.sprite.visible = true;
  waypoint.circle.position.set(x, high + 0.09, z);
  waypoint.sprite.position.set(x, high + 2.5 + Math.sin(t * 3) * 0.16, z);
  waypoint.circle.rotation.x = -Math.PI / 2 + grade(z);

  const line = journeyLine(r, x, z);
  const [targetX, front] = line?.at(-Math.min(11, line.length)) || [x, z];
  if (r.id === "fog") {
    guideRider.visible = true;
    guideRider.position.set(targetX, elevation(front) + 0.1, front);
    guideRider.rotation.y = Math.atan2(front - player.y, player.x - targetX);
  }
  const close = dist < (stop ? 3 : z > -130 ? 2.35 : 5.8);
  const hint =
    close && stop
      ? "Rem hingga berhenti"
      : name + " · " + Math.round(dist) + " m";
  const status =
    r.index +
    1 +
    "/" +
    r.gates.length +
    " · " +
    (isCoffee ? "Kopi " + Math.ceil(r.coffee) + "%" : r.points + " poin") +
    " · " +
    displayTime(r.id === "deadline" ? Math.ceil(90 - r.elapsed) : r.elapsed);
  if (rideInfo.firstChild.textContent !== hint)
    rideInfo.firstChild.textContent = hint;
  if (rideInfo.children[1].textContent !== status)
    rideInfo.children[1].textContent = status;
  rideInfo.lastChild.style.transform =
    "rotate(" +
    (angle - Math.atan2(player.x - targetX, player.y - front)) +
    "rad)";
  if (!close || (stop && Math.abs(speedBike) > 1.5)) return;
  r.index++;
  r.points += 100;
  chime(true);
  if (r.index === r.gates.length) return endJourney();
  say(name + " · +100", 1100);
}
function endJourney(failure) {
  const r = runBike;
  runBike = null;
  rideInfo.hidden = true;
  guideRider.visible =
    waypoint.circle.visible =
    waypoint.sprite.visible =
      false;
  waypoint.circle.rotation.x = -Math.PI / 2;
  if (!failure) {
    r.points +=
      (!r.hits ? 500 : 0) + (r.id === "coffee" ? Math.ceil(r.coffee) * 5 : 0);
    if (r.id === "mountain") {
      unlockRide("summit");
      if (achieved.fog) r.points += 300;
    }
    if (["fog", "down"].includes(r.id)) unlockRide(r.id);
    journeyRecords[r.id] = Math.max(journeyRecords[r.id] || 0, r.points);
    historyBike.wins++;
  }
  parkBike();
  titleText.textContent = failure || routesNorth[r.id][0] + " ★";
  options.hidden = true;
  entries.hidden = false;
  entries.innerHTML =
    '<p id="rideSummary"></p><button id="againBike">Ulangi perjalanan</button><button id="returnWalk">Kembali berjalan</button>';
  $("rideSummary").textContent =
    (failure ? "" : r.points + " poin · ") +
    displayTime(r.elapsed) +
    " · " +
    r.hits +
    " benturan" +
    (r.id === "coffee"
      ? " · Kopi " + Math.max(0, Math.ceil(r.coffee)) + "%"
      : "") +
    (saveBike() ? "" : " · Progres gagal disimpan");
  $("againBike").onclick = () => startJourney(r.id);
  $("returnWalk").onclick = () => panel.close();
  panel.showModal();
  panel.scrollTop = 0;
}
