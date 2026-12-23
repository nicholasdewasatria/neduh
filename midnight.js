// The gates follow the compact street layout. A stop requires a deliberate slow approach.
const circuit = [
  [-4.65, 26, "Mangkubumi"],
  [-5, 35, "Antar paket · Stasiun", true],
  [4, 35, "Belok ke Malioboro"],
  [3, 46, "Malioboro I"],
  [1, 59, "Malioboro II"],
  [-2, 65, "Putar balik"],
  [-2, 42, "Menuju Tugu"],
  [6, 15, "Tugu sisi timur"],
  [7, 0, "Simpang Tugu"],
  [2, -19, "Jalan Kaliurang"],
  [4, -36, "Kunang-kunang Jakal", true],
  [-2, -20, "Ikuti cahaya biru"],
  [-7, 0, "Tugu sisi barat"],
  [-4.65, 16, "Kembalikan EDAN", true],
];
let runBike = null;
const waypoint = makeBadge(0, 0, "⚑", "#66ffc0");
badges.pop();
waypoint.circle.scale.setScalar(2.36);
waypoint.sprite.scale.setScalar(1.43);
const rideInfo = document.createElement("div");
rideInfo.id = "rideInfo";
rideInfo.hidden = true;
game.append(rideInfo);
rideInfo.innerHTML = "<strong></strong><span></span><i>↑</i>";
const fireflies = new T.InstancedMesh(
  cube,
  new T.MeshBasicMaterial({ color: 0xffdc6e }),
  18,
);
fireflies.frustumCulled = false;
scene.add(fireflies);
fireflies.visible = false;
function displayTime(s) {
  return Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
}
function addRides() {
  const list = document.createElement("details");
  list.id = "rideList";
  list.innerHTML = '<summary>Misi EDAN</summary><div id="routesList"></div>';
  $("mount").after(list);
  journeyMenu();
  cityChoices();
  const record = document.createElement("small");
  record.textContent =
    "Rekor kota · " +
    historyBike.high +
    " poin" +
    (historyBike.fast ? " · " + displayTime(historyBike.fast) : "");
  list.append(record);
}
function cityChoices() {
  rideChoice(
    "casualRide",
    "Keliling Jogja",
    "14 gerbang · tanpa batas waktu",
    () => startCircuit(false),
  );
  rideChoice(
    "timedRide",
    "Midnight Challenge",
    "Keliling Jogja · 5 menit",
    () => startCircuit(true),
  );
}
function rideChoice(id, title, hint, start) {
  const b = document.createElement("button");
  b.id = id;
  b.textContent = title;
  const sub = document.createElement("small");
  sub.textContent = hint;
  b.append(sub);
  b.onclick = () => {
    exitCruise();
    clearEncounter();
    start();
  };
  $("routesList").append(b);
}
function startCircuit(timed) {
  bikePin.x = -4.65;
  bikePin.z = 16;
  bikeYaw = 0;
  mountBike();
  runBike = {
    timed,
    elapsed: 0,
    index: 0,
    points: 0,
    hits: 0,
    hitAt: -2,
    delivered: false,
  };
  rideInfo.hidden = false;
  say("Paket untuk Stasiun Tugu. Ikuti bendera hijau.", 2100);
}
function bikeBump() {
  if (!runBike || t - runBike.hitAt < 1.5 || Math.abs(speedBike) < 1.6) return;
  runBike.hitAt = t;
  runBike.hits++;
  runBike.points -= 50;
  if (runBike.id === "coffee") runBike.coffee -= 18;
  say("Benturan · −50", 900);
}
function rideMap(c) {
  if (!runBike || runBike.race) return;
  c.save();
  c.strokeStyle = "#63ffbf";
  c.lineWidth = 1.3;
  c.beginPath();
  c.moveTo(player.x, player.y);
  const gates = runBike.gates || circuit;
  if (runBike.id && runBike.leg === runBike.index && runBike.route?.length) {
    const line = runBike.route;
    for (let i = line.length - 1; i >= 0; i -= 2) c.lineTo(...line[i]);
    c.lineTo(...line[0]);
  } else if (runBike.id) c.lineTo(...gates[runBike.index].slice(0, 2));
  else
    for (let i = runBike.index; i < gates.length; i++)
      c.lineTo(gates[i][0], gates[i][1]);
  c.stroke();
  if (secret) {
    c.strokeStyle = "#62beff";
    c.beginPath();
    c.moveTo(-7, 0);
    c.lineTo(-34, 0);
    c.stroke();
  }
  const [x, z] = gates[runBike.index];
  c.fillStyle = "#a6ffd1";
  c.fillRect(x - 2, z - 2, 4, 4);
  c.restore();
}
function raceTick(dt) {
  const r = runBike;
  if (!r) return;
  if (r.id) return journeyTick(dt);
  r.elapsed += dt;
  if (r.timed && r.elapsed >= 300) return finishRide(false);
  const [x, z, label, stop] = circuit[r.index],
    d = Math.hypot(x - player.x, z - player.y);
  waypoint.sprite.visible = waypoint.circle.visible = true;
  waypoint.sprite.position.set(x, 2.5 + Math.sin(t * 3) * 0.16, z);
  waypoint.circle.position.set(x, onPavement(x, z) ? 0.265 : 0.05, z);
  fireflies.visible = r.index === 10;
  if (fireflies.visible) {
    for (let i = 0; i < 18; i++) {
      const a = t + i * 2.4;
      fireflies.setMatrixAt(
        i,
        m
          .makeScale(0.06, 0.06, 0.06)
          .setPosition(
            x + Math.sin(a) * 1.6,
            1.5 + Math.sin(t * 2 + i),
            z + Math.cos(a) * 1.6,
          ),
      );
    }
    fireflies.instanceMatrix.needsUpdate = true;
  }
  const close = d < 2.35;
  const line =
    close && stop
      ? "Rem hingga berhenti"
      : label + " · " + Math.round(d) + " m";
  if (rideInfo.firstChild.textContent !== line)
    rideInfo.firstChild.textContent = line;
  const status =
    r.index +
    1 +
    "/" +
    circuit.length +
    "  ·  " +
    r.points +
    " poin  ·  " +
    displayTime(r.timed ? Math.ceil(300 - r.elapsed) : r.elapsed);
  if (rideInfo.children[1].textContent !== status)
    rideInfo.children[1].textContent = status;
  rideInfo.lastChild.style.transform =
    "rotate(" + (angle - Math.atan2(player.x - x, player.y - z)) + "rad)";
  if (!close || (stop && Math.abs(speedBike) > 2.5)) return;
  r.index++;
  r.points += 100;
  let message = "+100 · " + label;
  if (r.index === 2) {
    r.delivered = !r.timed || r.elapsed <= 55;
    if (r.delivered) {
      r.points += 250;
      message = "Paket diterima sebelum kereta berangkat · +350";
    } else message = "Paket dititipkan ke loket · +100";
  }
  if (r.index === 11) {
    r.points += 500;
    message = "Kunang-kunang emas · +600";
  }
  if (r.index === 13) {
    startSecret();
    return;
  }
  chime(true);
  if (r.index === circuit.length) return finishRide(true);
  say(message, 1450);
}
function finishRide(won) {
  const r = runBike;
  runBike = null;
  waypoint.sprite.visible = waypoint.circle.visible = fireflies.visible = false;
  rideInfo.hidden = true;
  parkBike();
  if (won) {
    if (!r.hits) r.points += 500;
    historyBike.wins++;
    historyBike.park = [bikePin.x, bikePin.z, bikeYaw];
    historyBike.high = Math.max(historyBike.high, r.points);
    if (!r.hits) historyBike.clean = true;
    if (r.timed && (!historyBike.fast || r.elapsed < historyBike.fast))
      historyBike.fast = r.elapsed;
  }
  titleText.textContent = won ? "Kembali ke Tugu" : "Waktu habis";
  options.hidden = true;
  entries.hidden = false;
  entries.innerHTML =
    '<p id="rideSummary"></p><button id="againBike">Ulangi perjalanan</button><button id="returnWalk">Kembali berjalan</button>';
  $("rideSummary").textContent =
    (won ? "EDAN kembali ke angkringan. " : "") +
    "Waktu " +
    displayTime(r.elapsed) +
    " · " +
    r.points +
    " poin · " +
    r.hits +
    " benturan" +
    (!r.hits && won ? " · Bonus bersih +500" : "") +
    (saveBike() ? "" : " · Gagal menyimpan rekor");
  if (won) {
    const unlock = document.createElement("p");
    unlock.textContent =
      "Hadiah aktif · " +
      [
        "Parkir permanen",
        historyBike.clean && "Helm retro",
        historyBike.high >= 1500 && "Jaket riding",
        ...paints.slice(1).map(([name, , , ok]) => ok() && name),
      ]
        .filter(Boolean)
        .join(" · ");
    $("rideSummary").after(unlock);
  }
  $("againBike").onclick = () => startCircuit(r.timed);
  $("returnWalk").onclick = () => panel.close();
  panel.showModal();
  panel.scrollTop = 0;
}
