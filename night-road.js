// Reuse the soft lamp texture for thin wisps along the verges. World-anchored
// spacing keeps the mist from following the rider or jumping at sector edges.
const vergeMist = new T.InstancedMesh(
  new T.PlaneGeometry(),
  new T.MeshBasicMaterial({
    map: tex,
    color: 0xafdce2,
    transparent: true,
    depthWrite: false,
    fog: false,
  }),
  10,
);
vergeMist.frustumCulled = false;
vergeMist.visible = false;
scene.add(vergeMist);
function moveMist(strength) {
  vergeMist.visible = fps && !low && strength > 0.04;
  if (!vergeMist.visible) return;
  vergeMist.material.opacity = 0.29 * strength;
  const center = Math.floor(player.y / 10);
  let n = 0;
  for (let i = center - 4; i <= center + 5; i++) {
    const z = 10 * i + 4 * Math.sin(i * 7.2);
    const side = i % 2 ? 1 : -1;
    const d = Math.abs(player.y - z);
    if (d > 38 || d < 5) continue;
    const size =
      T.MathUtils.smoothstep(d, 5, 13) *
      (1 - T.MathUtils.smoothstep(d, 28, 38));
    m.makeRotationY(angle);
    m.scale(
      mistScale.set(
        16 + Math.sin(i * 3) * 4,
        size * (3.1 + Math.cos(t * 0.35 + i)),
        1,
      ),
    );
    m.setPosition(
      ridge(z) + side * 7 + Math.sin(t * 0.19 + i) * 2.9,
      elevation(z) + 1.28 + 0.46 * Math.sin(i * 5 + t * 0.28),
      z,
    );
    vergeMist.setMatrixAt(n++, m);
  }
  vergeMist.count = n;
  vergeMist.instanceMatrix.needsUpdate = true;
}
const mistScale = new T.Vector3();
// One local weather state drives rain density, reflections and the sound mix.
let roadRain = 0.78,
  showerUntil = 0,
  timeOffset = 0;
function nightMinutes() {
  return (1350 + Math.floor(t / 60) + timeOffset) % 1440;
}
function weatherTick(dt) {
  roadMagic();
  const d = -player.y;
  const ring = Math.exp(-(((d - 154) / 49) ** 2));
  const high = clamp((d - 180) / 85, 0, 1);
  const cloud = clamp((d - 712) / 120, 0, 1);
  const clear = clamp((d - 1990) / 168, 0, 1);
  const goal =
    t < showerUntil
      ? 1.27
      : 0.77 +
        0.46 * ring -
        0.35 * high +
        0.37 * cloud -
        0.47 * clear +
        0.115 * Math.sin(t * 0.081);
  roadRain += ((account.rain ?? goal) - roadRain) * (1 - Math.exp(-dt * 0.91));
  floorMat.uniforms.wetness.value = roadRain;
  const flash =
    roadRain > 0.92 && t % 53 < 1 ? Math.sin(Math.PI * (t % 53)) * 0.22 : 0;
  horizon.material.uniforms.lightning.value = flash;
  if (ac && playing && t - lastRainSound > 0.28) {
    rainBus.gain.setTargetAtTime(
      rainvol.value * 0.002 * (0.48 + 0.7 * roadRain),
      ac.currentTime,
      0.35,
    );
    lastRainSound = t;
  }
}
let lastRainSound = -1;
const nightStops = [
  ...hillStalls.map((p) => p.stop),
  [-117, -138, "Burjo UTY", "Pesan mi dan kopi"],
  [4, -81, "Kopi Jakal", "Duduk dekat jendela"],
  [-4, -105, "Minimarket", "Berteduh di teras"],
  [ridge(-324) + 4, -324, "Warmindo", "Pesan mi rebus"],
  [ridge(-1805) + 4, -1805, "Warung sawah", "Pesan jagung bakar"],
  [ridge(-1992) - 4, -1992, "Bengkel EDAN", "Modifikasi EDAN"],
  [ridge(-2022) + 4, -2022, "SPBU Pakem", "Isi bensin"],
  [ridge(-2450) + 4, -2450, "Pos Pinus", "Pesan susu jahe"],
  [ridge(-3070) + 4, -3070, "Vila Pinus", "Menginap sampai pukul 01.00"],
  [ridge(-3480) - 4, -3480, "Jadah tempe", "Pesan jadah hangat"],
  [1078, -3716, "Tlogo Putri", "Lihat telaga"],
  [910, -3711, "Gardu Pandang", "Duduk melihat kota"],
  [ridge(-2860) + 27, -2860, "Warung Bulan", "Duduk di tepi danau"],
];
const roadsideAction = document.createElement("button");
roadsideAction.id = "roadsideAction";
roadsideAction.hidden = true;
game.append(roadsideAction);
let roadsideTarget = null,
  seatView = null;
const booth = new T.Group();
cityGroup.add(booth);
booth.visible = false;
for (const s of [-1, 1]) {
  box(2.25 * s, 0, 0, 0.2, 3.5, 5, 0x77453b);
  box(1.9 * s, 0, -1.8, 0.18, 3.6, 0.18, 0x513747);
  box(s * 1.61, 2.48, -1.7, 0.43, 0.48, 0.43, gold);
}
box(0, 3.42, 0, 5, 0.25, 5.2, 0x5a3036);
box(0, 0.68, -1.14, 4.4, 0.12, 1.1, 0x9b6245);
box(0.49, 0.8, -1.12, 0.23, 0.27, 0.23, cream);
box(0.49, 1.071, -1.12, 0.2, 0.016, 0.2, 0x452631);
box(-0.38, 0.8, -1.28, 0.54, 0.18, 0.54, 0xa85b48);
box(-0.38, 0.981, -1.28, 0.48, 0.05, 0.48, 0xfac96a);
batch(booth);
function leaveBooth() {
  if (!seatView) return;
  booth.visible = false;
  seatView = null;
  mirrorTick = -1;
}
function visitStop(stop, skip = false) {
  let [x, z, name, action] = stop;
  if (z === -2022) return fuelStation(pumps[3]);
  if (!skip && (z === -1805 || z === -2450) && !casualRideMode)
    return kiosk(stop);
  if (mounted) parkBike();
  if (z === -1992) {
    rideMenu();
    $("garageBox").open = true;
    $("garage").scrollIntoView({ block: "start" });
    return;
  }

  if (z === -3070) timeOffset = (timeOffset + 1500 - nightMinutes()) % 1440;
  if (!fps || third) perspective(true, false);
  if (z === -3716) {
    aim = angle = -1.1;
    pitch = -0.13;
  } else if (z === -3711) {
    aim = angle = Math.PI / 2;
    pitch = -0.18;
  } else {
    const side = x > ridge(z) ? 1 : -1;
    const a = z === -2860 ? -Math.PI / 2 : (side * Math.PI) / 2;
    const stopSite = hillStalls.find((p) => p.stop === stop);
    const u = stopSite
      ? stopSite.x + side * 1.46
      : z === -2860
        ? x + 3
        : x + side * 2.25;
    seatView = { x: u, z, y: elevation(z) + 1.39 };
    booth.visible = true;
    booth.position.set(u, elevation(z), z);
    booth.rotation.y = a;
    aim = angle = a;
    pitch = -0.14;
  }
  relax();
  say(name + " · Ketuk untuk kembali", 2000);
}
const incidents = [
  ["Bensin habis", "Bagikan bensin", "Pengendara bisa lanjut ke SPBU."],
  [
    "Mahasiswa berteduh",
    "Sapa mahasiswa",
    "“Kalau hujan reda, Merapi kelihatan dari atas.”",
  ],
  [
    "Kucing putih",
    "Beri makan",
    "Kucing putih menuntunmu ke jalan bercahaya di hutan.",
  ],
  ["Motor mogok", "Bantu starter", "Mesinnya kembali menyala."],
  [
    "Warung mau tutup",
    "Beli sisa dagangan",
    "Satu bungkus jadah untuk perjalanan.",
  ],
  ["Rombongan touring", "Ikuti rombongan", "Ikuti lampu merah di depan."],
  ["Hujan deras", "Berteduh", "Berteduh sebentar."],
  ["Pohon tumbang", "Lewat sisi kanan", "Jalur kanan masih terbuka."],
  [
    "Festival kampung",
    "Dengarkan musik",
    "Lampion menyala di antara pepohonan.",
  ],
  ["Fotografer malam", "Simpan foto EDAN", "Foto tersimpan di menu EDAN."],
];
let encounter = null,
  encounterWait = 45 + Math.random() * 45,
  lastIncident = -1;
const encounterGroup = new T.Group();
cityGroup.add(encounterGroup);
const roadsideCat = starCat.clone();
roadsideCat.visible = true;
for (const i of [0, 1, 3, 7, roadsideCat.count - 1])
  roadsideCat.setColorAt(i, new T.Color(0xfff4eb));
const roadGuest = roadsidePeople[0].clone();
roadGuest.visible = true;
const guestBike = fleet[2].mesh.clone();
guestBike.visible = true;
const eventPieces = [roadGuest, guestBike, roadsideCat];
box(0, 0.02, 0, 4.1, 0.54, 0.55, 0x68462e);
box(-1, 0.51, 0, 2.5, 1, 1.65, 0x32543f);
eventPieces.push(batch(encounterGroup));
for (let s = -3; s <= 3; s++) {
  box(s * 0.9, 2.85, 0, 0.92, 0.07, 0.1, ink);
  box(s * 0.9, 2.24, 0, 0.42, 0.56, 0.42, s % 2 ? pink : gold);
}
for (const s of [-1, 1]) box(s * 2.7, 0, 0, 0.1, 2.86, 0.1, 0x714434);
eventPieces.push(batch(encounterGroup));
encounterGroup.add(roadGuest, guestBike, roadsideCat);
encounterGroup.visible = false;
function roadEvent(i, z) {
  encounter = { i, x: ridge(z) - 4.7, z, start: t };
  lastIncident = i;
  if (i === 6) showerUntil = t + 32;
  encounterGroup.visible = true;
  encounterGroup.position.set(encounter.x, elevation(z), z);
  roadGuest.position.set(0.3, 0, 0);
  guestBike.position.set(-0.4, 0, 1);
  guestBike.rotation.y = -Math.PI / 2;
  eventPieces.forEach(
    (p, j) =>
      (p.visible = [
        [0, 1],
        [0],
        [2],
        [0, 1],
        [0, 4],
        [0, 1],
        [0, 4],
        [3],
        [0, 4],
        [0],
      ][i].includes(j)),
  );
  if (i === 7) {
    eventPieces[3].position.x = 1.45;
  }
  if (i === 5) {
    for (const [k, car] of fleet.entries())
      if (car.kind === "tour") car.origin = z - (k - 4) * 6;
  }
}
function clearEncounter() {
  encounter = null;
  encounterGroup.visible = false;
  encounterWait = 45 + Math.random() * 45;
}
function roadsideTick(dt) {
  const allowed = livingAllowed();
  if (!allowed && encounter) {
    clearEncounter();
    roadsideTarget = null;
  }
  livingFrame(dt, allowed);
  const open =
    eventMode === 2 &&
    !rest &&
    !panel.open &&
    !drawer.open &&
    !startMenu.open &&
    !runBike &&
    activeQuest < 0;
  if (living && !roadsideAction.hidden) return;
  if (!open) {
    roadsideAction.hidden = true;
    if (encounter && (runBike || eventMode !== 2)) clearEncounter();
    return;
  }
  const z = player.y;
  if (
    allowed &&
    !living &&
    mounted &&
    !encounter &&
    Math.abs(speedBike) > 1 &&
    z < -110 &&
    z > -3490 &&
    Math.abs(player.x - ridge(z)) < 10
  ) {
    encounterWait -= dt;
    if (encounterWait <= 0) {
      // Repairs and road closures now have their own playable scenes.
      const candidates = [0, 1, 2, 4, 5, 6, 8, 9].filter(
        (i) => i !== lastIncident,
      );
      roadEvent(
        candidates[Math.floor(Math.random() * candidates.length)],
        Math.round(z + Math.sign(Math.cos(bikeYaw)) * 44),
      );
    }
  }
  if (encounter) {
    const e = encounter;
    if (Math.abs(e.z - z) > 65 || t - e.start > 95) clearEncounter();
    else if (e.i === 2) {
      roadsideCat.position.x = clamp((t - e.start - 2) * 2.3, 0, 9.2);
      roadsideCat.rotation.y = Math.PI / 2;
    }
  }
  const close =
    encounter && Math.hypot(player.x - encounter.x, z - encounter.z) < 14;
  const stop = nightStops.find(
    ([x, u]) =>
      Math.hypot(player.x - x, z - u) < (mounted ? 9 : 4.5) &&
      !(
        casualRideMode &&
        mounted &&
        Math.abs(speedBike) > 2 &&
        hillStalls.some((p) => p.z === u)
      ) &&
      (u !== -2860 ||
        nightMinutes() < 180 ||
        account.bag.includes("Akses gardu rahasia")),
  );
  roadsideTarget = close ? encounter : stop;
  roadsideAction.hidden = !roadsideTarget || !!cruise || cinemaAt !== null;
  if (!roadsideTarget) return;
  const label = close ? incidents[encounter.i][0] : stop[2];
  const text =
    Math.abs(speedBike) > 2
      ? "↓ " + label
      : close
        ? incidents[encounter.i][1]
        : "Singgah · " + label;
  if (roadsideAction.textContent !== text) roadsideAction.textContent = text;
}
function album() {
  if (!historyBike.photo) return;
  const button = document.createElement("button");
  button.textContent = "Foto terakhir EDAN";
  button.onclick = () => {
    const pic = document.createElement("img");
    pic.style.width = "100%";
    pic.src = historyBike.photo;
    button.replaceWith(pic);
  };
  $("mount").after(button);
}
let photograph = false;
function saveNightShot() {
  if (!photograph) return;
  photograph = false;
  const pic = document.createElement("canvas");
  pic.width = 480;
  pic.height = Math.round((480 * view.height) / view.width);
  pic.getContext("2d").drawImage(view, 0, 0, pic.width, pic.height);
  historyBike.photo = pic.toDataURL("image/jpeg", 0.79);
  if (!saveBike()) say("Penyimpanan foto penuh");
}
roadsideAction.onclick = () => {
  if (living && roadsideTarget === living) return livingAction();
  if (!roadsideTarget) return;
  if (Math.abs(speedBike) > 2) {
    say("Rem dulu untuk berhenti", 1100);
    return;
  }
  if (Array.isArray(roadsideTarget)) return visitStop(roadsideTarget);
  const { i, x, z } = roadsideTarget;
  if (i === 9) {
    photograph = true;
    if (mounted && !third) {
      perspective(true, false, true, true);
      pitch = -0.23;
    }
  }
  if (i === 8)
    for (const [n, hz] of [293, 392, 440, 587, 494, 440, 392, 293].entries())
      setTimeout(() => bikeTone(hz, 0.65, 0.13), n * 350);
  if (i === 5)
    for (const [k, car] of fleet.entries())
      if (car.kind === "tour") car.origin = player.y - 8 - (k - 4) * 6;
  if (i === 6 || i === 4) visitStop([x, z, incidents[i][0], ""]);
  if (i === 3) bikeTone(84, 0.85, 0.24);
  historyBike.helped = (historyBike.helped || 0) + 1;
  saveBike();
  chime(true);
  say(incidents[i][2]);
  clearEncounter();
  roadsideAction.hidden = true;
};

const glimmers = new T.InstancedMesh(cube, material, 32);
glimmers.frustumCulled = false;
cityGroup.add(glimmers);
for (let i = 0; i < 32; i++)
  glimmers.setColorAt(
    i,
    new T.Color(i < 24 ? 0xffe262 : i < 30 ? 0x63ffff : 0xfff3d6),
  );
const hiddenCafe = new T.Group();
cityGroup.add(hiddenCafe);
box(0, 0, 0, 5, 3.3, 6, 0x374563);
box(0, 3.3, 0, 6, 0.46, 7, 0x762e39);
box(-2.52, 0.7, 0, 0.07, 1.8, 5, lamp);
for (let i = -2; i <= 2; i++)
  box(-3, 2.5, i, 0.47, 0.57, 0.47, i % 2 ? pink : gold);
batch(hiddenCafe);
hiddenCafe.position.set(ridge(-2860) + 33, elevation(-2860), -2860);
let nextMagic = 0;
function roadMagic() {
  const z = player.y;
  hiddenCafe.visible =
    (nightMinutes() < 180 || account.bag.includes("Akses gardu rahasia")) &&
    Math.abs(z + 2860) < 65;
  glimmers.visible = z < -195 && eventMode === 2;
  if (!glimmers.visible) return;
  const y = elevation(z);
  for (let i = 0; i < 24; i++) {
    const u = z + ((i * 17.6 - z + 490) % 46) - 23;
    const size = 0.033 + 0.033 * Math.sin(t * 3 + i);
    glimmers.setMatrixAt(
      i,
      m
        .makeScale(size, size, size)
        .setPosition(
          ridge(u) + Math.sin(i * 11) * 6 + Math.sin(t + i),
          elevation(u) + 1.5 + Math.cos(t + i),
          u,
        ),
    );
  }
  const secretZone = Math.abs(z + 2860) < 43;
  let n = 24;
  if (secretZone) {
    for (let j = 0; j < 6; j++) {
      const b = Math.floor(j / 2),
        s = j % 2 ? 1 : -1;
      const x = ridge(-2860) + ((t * 2 + b * 6) % 17);
      glimmers.setMatrixAt(
        n++,
        m
          .makeRotationZ(s * Math.sin(t * 12))
          .scale(v(0.21, 0.065, 0.09))
          .setPosition(
            x + 0.1 * s,
            elevation(-2860) + 1.7 + 0.4 * Math.sin(t + b),
            -2860 + b - 1,
          ),
      );
    }
    if (t > nextMagic) {
      nextMagic = t + 45;
      chime(true);
    }
  }
  if (z < -2150 && t % 19 < 2) {
    const a = t % 19;
    for (let j = 0; j < 2; j++)
      glimmers.setMatrixAt(
        n++,
        m
          .makeRotationY(0.65)
          .scale(v(0.9, 0.07, 0.08))
          .setPosition(player.x + 28, y + 17 - 4 * a, z - 17 + 16 * a + j),
      );
  }
  glimmers.count = n;
  glimmers.instanceMatrix.needsUpdate = true;
}
