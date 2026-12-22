// Living Jogja: one nearby encounter, one shared marker, no world-wide entity loop.
const livingTypes = new Map(),
  livingSites = [];
let living = null,
  nextLiving = 0,
  livingScan = 0;
const livingRoot = new T.Group();
livingRoot.visible = false;
cityGroup.add(livingRoot);
const livingMark = makeBadge(0, 0, "✦", "#80f7de");
badges.pop();
account.living ??= {};
function livingAllowed() {
  return (
    eventMode === 2 &&
    !casualRideMode &&
    !startMenu.open &&
    !cruise &&
    cinemaAt === null &&
    !runBike &&
    !jobPin &&
    activeQuest < 0 &&
    !introActive() &&
    finaleAt === null &&
    account.livingEnabled !== false
  );
}
function registerLiving(def, sites) {
  livingTypes.set(def.id, def);
  for (const [x, z] of sites) livingSites.push({ def, x, z, retry: 0 });
}
function livingBook() {
  cityPanel(
    "Living Jogja · " +
      [...livingTypes.keys()].filter((id) => account.living[id]).length +
      "/" +
      livingTypes.size,
    "<p>Dekati bintang hijau di peta. Berhenti, lalu ketuk aksi atau tekan E. Semua kejadian boleh dilewati. Auto Ride dan Motoran Santai bebas kejadian.</p>",
  );
  if (living && livingAllowed()) {
    const active = document.createElement("p");
    active.className = "balance";
    active.textContent =
      "Di sekitar · " +
      living.def.name +
      " · " +
      Math.ceil(Math.hypot(player.x - living.x, player.y - living.z)) +
      " m";
    entries.append(active);
  }
  for (const def of livingTypes.values()) {
    const row = document.createElement("p");
    row.textContent =
      (account.living[def.id] ? "✓ " : "✦ ") + def.name + " · " + def.hint;
    entries.append(row);
  }
  cityChoice(
    account.livingEnabled === false
      ? "Aktifkan kejadian"
      : "Nonaktifkan kejadian",
    () => {
      account.livingEnabled = account.livingEnabled === false;
      citySaveNow();
      panel.close();
    },
  );
}
function dropLiving(delay = 8) {
  if (!living) return;
  if (roadsideTarget === living) {
    roadsideTarget = null;
    roadsideAction.hidden = true;
  }
  livingRoot.clear();
  livingRoot.visible =
    livingMark.sprite.visible =
    livingMark.circle.visible =
      false;
  living = null;
  nextLiving = t + delay;
}
function finishLiving(e, text, bonus = 0) {
  if (e !== living) return;
  const first = !account.living[e.def.id];
  account.living[e.def.id] = (account.living[e.def.id] || 0) + 1;
  if (first && bonus) payment(bonus, e.def.name);
  else citySaveNow();
  panel.close();
  dropLiving(18);
  chime(true);
  say(text + (first && bonus ? " · +" + rupiah(bonus) : ""), 3200);
}
function livingChoice(e, label, fn, main = false) {
  cityChoice(
    label,
    () => {
      if (e === living && livingAllowed()) fn();
    },
    main,
  );
}
function startLiving(site) {
  const { def, x, z } = site;
  const e = (living = { def, x, z, start: t, action: def.action });
  livingRoot.position.set(x, elevation(z), z);
  livingRoot.visible = true;
  def.spawn(e);
  site.retry = t + 105;
}
function livingFrame(dt, allowed) {
  if (!allowed) {
    dropLiving();
    return;
  }
  if (
    panel.open ||
    drawer.open ||
    rest ||
    stall.open ||
    wardrobe.open ||
    venues.open ||
    queue.open
  ) {
    if (living) roadsideAction.hidden = true;
    return;
  }
  if (!living) {
    if (
      encounter ||
      t < nextLiving ||
      t < livingScan ||
      framingPhoto ||
      (missionPin && distanceTo(missionPin) < 6)
    )
      return;
    livingScan = t + 0.65;
    const choices = livingSites.filter(
      (s) =>
        s.retry <= t &&
        Math.hypot(player.x - s.x, player.y - s.z) < (mounted ? 52 : 29) &&
        (!s.def.when || s.def.when()) &&
        (!missionPin ||
          Math.hypot(missionPin[0] - s.x, missionPin[1] - s.z) > 9),
    );
    if (!choices.length) return;
    // Prioritize nearby discoveries, with random variety between similarly close sites.
    choices.sort(
      (a, b) =>
        Math.hypot(player.x - a.x, player.y - a.z) -
        Math.hypot(player.x - b.x, player.y - b.z),
    );
    const nearest = choices[0];
    const pool = choices.filter(
      (s) =>
        Math.hypot(player.x - s.x, player.y - s.z) <
        Math.hypot(player.x - nearest.x, player.y - nearest.z) + 9,
    );
    const site = pool[Math.floor(Math.random() * pool.length)];
    if (Math.random() > (site.def.chance?.() ?? 0.8)) {
      site.retry = t + 15;
      return;
    }
    startLiving(site);
  }
  const e = living;
  if (
    t - e.start > 110 ||
    framingPhoto ||
    (missionPin && distanceTo(missionPin) < 6)
  )
    return dropLiving();
  e.def.frame?.(e, dt);
  if (!living) return;
  const d = Math.hypot(player.x - e.x, player.y - e.z);
  if (!e.racing && d > 21 && d > (e.closest ?? d) + 9) return dropLiving(1);
  e.closest = Math.min(e.closest ?? Infinity, d);
  if (d > (mounted ? 65 : 34) || (e.def.when && !e.def.when()))
    return dropLiving();
  const y = elevation(e.z);
  livingRoot.position.set(e.x, y, e.z);
  livingMark.sprite.visible = livingMark.circle.visible =
    d < 46 && !crossingClosed();
  livingMark.sprite.position.set(
    e.x,
    y + (e.def.height || 2.65) + 0.1 * Math.sin(t * 2),
    e.z,
  );
  livingMark.sprite.scale.setScalar(clamp(d * 0.11, 0.8, 2.6));
  livingMark.circle.position.set(e.x, y + 0.24, e.z);
  roadsideTarget = e;
  roadsideAction.hidden =
    !e.racing && d > (mounted ? Math.max(8, Math.abs(speedBike) * 1.7) : 6);
  const label =
    Math.abs(speedBike) > 2 && !e.racing ? "↓ " + e.def.name : e.action;
  if (!roadsideAction.hidden && roadsideAction.textContent !== label)
    roadsideAction.textContent = label;
}
function livingAction() {
  if (!living || !livingAllowed()) return;
  if (living.racing) return say("Ikuti lampu biru ke utara");
  if (Math.abs(speedBike) > 2) return say("Rem dulu untuk berhenti");
  living.def.open(living);
}
const shelterCat = roadsideCat.clone();
registerLiving(
  {
    id: "cat",
    name: "Kucing berteduh",
    hint: "Teras minimarket saat hujan",
    action: "Sapa kucing",
    when: () => roadRain > 0.22,
    chance: () => (roadRain > 0.7 ? 0.97 : 0.72),
    spawn() {
      livingRoot.add(shelterCat);
    },
    frame(e) {
      shelterCat.rotation.y = Math.atan2(player.x - e.x, player.y - e.z);
      shelterCat.position.y = 0.08 + 0.024 * Math.sin(t * 4);
    },
    open(e) {
      cityPanel(
        e.def.name,
        "<p>Kucing putih mundur saat didekati. Bagaimana kamu mengajaknya keluar?</p>",
      );
      livingChoice(e, "Dekati perlahan", () => {
        cityPanel("Kucing mulai mendekat", "<p>Ia mengendus tanganmu.</p>");
        livingChoice(
          e,
          "Elus kepalanya",
          () => {
            bikeTone(630, 0.33, 0.07);
            finishLiving(e, "Kucing mendengkur · jejak tersimpan");
          },
          true,
        );
      });
      livingChoice(e, "Panggil keras", () => {
        panel.close();
        say("Ia terkejut. Coba lebih pelan.");
      });
    },
  },
  [
    [-4.7, -101],
    [10, -7],
  ],
);

function livingPerson(n, x, y, z) {
  const person = roadsidePeople[n].clone();
  person.position.set(x, y, z);
  person.visible = true;
  person.rotation.y = -Math.PI / 2;
  return person;
}
const stranded = livingPerson(1, 0.5, 0, 1.1),
  brokenBike = guestBike.clone();
brokenBike.rotation.y = Math.PI / 2;
registerLiving(
  {
    id: "starter",
    name: "Motor mogok",
    hint: "Tugu dan jalur Jakal",
    action: "Bantu pengendara",
    spawn(e) {
      livingRoot.add(stranded, brokenBike);
      e.fault = Math.floor(Math.random() * 3);
    },
    frame() {
      stranded.rotation.z = 0.1 * Math.sin(t * 3);
    },
    open(e) {
      const clues = [
        "Lampu terang, tetapi sakelar mesin masih OFF.",
        "Bensin ada. Kabel busi terlepas saat melewati lubang.",
        "Lampu redup dan aki lemah. Ada turunan kecil di depan.",
      ];
      cityPanel(
        e.def.name,
        "<p>" + clues[e.fault] + "</p><p id=livingReply role=status></p>",
      );
      ["Geser ke RUN", "Pasang kabel busi", "Bantu dorong"].forEach(
        (label, i) =>
          livingChoice(e, label, () => {
            if (i !== e.fault) {
              $("livingReply").textContent =
                "Belum menyala. Coba periksa lagi.";
              bikeTone(58, 0.16, 0.06);
              return;
            }
            bikeTone(92, 0.8, 0.14);
            historyBike.helped = (historyBike.helped || 0) + 1;
            saveBike();
            finishLiving(e, "Mesin menyala lagi", 25000);
          }),
      );
    },
  },
  [
    [-5.6, 14],
    [ridge(-256) + 4, -256],
    [ridge(-690) - 4, -690],
    [ridge(-1260) + 4, -1260],
  ],
);
const vendor = livingPerson(3, 0.64, 0, 0);
box(0, 0.16, 0, 1.1, 0.73, 2.6, 0x874f39);
box(0, 0.89, 0, 1.4, 0.1, 2.8, 0xe5ad68);
for (const s of [-1, 1]) {
  box(0, 0, s * 1.24, 0.09, 2.28, 0.09, 0x744135);
  box(-0.4, 1.73, s * 1.05, 0.22, 0.32, 0.22, lamp);
}
box(0, 2.21, 0, 2.1, 0.17, 3.24, 0xb93739);
for (let i = -3; i <= 3; i++)
  box(-0.28, 1, i * 0.27, 0.42, 0.16, 0.19, i % 2 ? gold : cream);
const cart = batch();
cart.visible = false;
registerLiving(
  {
    id: "cart",
    name: "Angkringan tengah malam",
    hint: "Tugu & Jakal · 00.00–02.59",
    action: "Pesan di angkringan",
    height: 3.05,
    when: () => nightMinutes() < 180,
    chance: () => 0.95,
    spawn() {
      livingRoot.add(cart, vendor);
      cart.visible = true;
    },
    open(e) {
      cityPanel(
        "Angkringan tengah malam",
        "<p>Pesanan terakhir sebelum gerobak pulang. Pilih satu untuk dibawa.</p>",
      );
      for (const [item, cost] of [
        ["Nasi kucing", 4000],
        ["Wedang jahe", 6000],
        ["Sate usus", 3000],
      ])
        livingChoice(e, item + " · " + rupiah(cost), () => {
          if (!payment(-cost, item)) {
            panel.close();
            return;
          }
          const souvenir = item + " · Angkringan tengah malam";
          if (!account.bag.includes(souvenir)) account.bag.push(souvenir);
          finishLiving(e, item + " masuk tas");
        });
    },
  },
  [
    [5, -26],
    [ridge(-431) + 4.8, -431],
    [ridge(-1084) + 4.8, -1084],
  ],
);
const singer = livingPerson(2, 0, 0.35, 0),
  fans = [0, 1, 3].map((n, i) => livingPerson(n, -1.48, 0, i - 1));
box(0, 0.03, 0, 2, 0.32, 4, ink);
for (const s of [-1, 1]) {
  box(0, 0.35, 1.63 * s, 0.74, 1.18, 0.65, slate);
  box(-0.38, 0.56, 1.63 * s, 0.05, 0.44, 0.44, ink);
  box(-0.4, 1.21, 1.63 * s, 0.06, 0.16, 0.42, s < 0 ? pink : cyan);
}
box(-0.54, 0.35, 0, 0.05, 1.25, 0.05, dark);
box(-0.47, 1.57, 0, 0.21, 0.1, 0.1, cream);
const gig = batch();
gig.visible = false;
const gigNotes = [293.66, 369.99, 440],
  gigLabels = ["Do", "Mi", "Sol"];
registerLiving(
  {
    id: "gig",
    name: "Konser Malioboro",
    action: "Ikut main musik",
    hint: "Malioboro · 20.00–23.59",
    height: 3,
    when: () => nightMinutes() >= 1200,
    chance: () => (roadRain > 0.9 ? 0.65 : 0.93),
    spawn(e) {
      livingRoot.add(gig, singer, ...fans);
      gig.visible = true;
      e.song = [0, 1, 2, 1, 0, 2, 1, 0];
      e.beat = 0;
      e.next = t;
      e.seq = Array.from({ length: 3 }, () => Math.floor(Math.random() * 3));
      e.played = 0;
    },
    frame(e) {
      singer.position.y = 0.37 + 0.05 * Math.sin(t * 6);
      fans.forEach((f, i) => {
        f.rotation.y = Math.PI / 2;
        f.rotation.z = 0.11 * Math.sin(t * 4 + i);
      });
      if (t >= e.next && Math.hypot(player.x - e.x, player.y - e.z) < 18) {
        bikeTone(gigNotes[e.song[e.beat++ % 8]], 0.56, 0.038);
        e.next = t + 0.46;
      }
    },
    open(e) {
      cityPanel(
        e.def.name,
        "<p>Ikuti tiga nada pemain musik.</p><p id=livingReply role=status></p>",
      );
      const show = () => {
        $("livingReply").textContent = e.seq
          .map((v, i) => (i < e.played ? "✓ " : "") + gigLabels[v])
          .join(" → ");
      };
      show();
      gigLabels.forEach((label, i) =>
        livingChoice(e, label, () => {
          bikeTone(gigNotes[i], 0.55, 0.11);
          if (e.seq[e.played] !== i) {
            e.played = 0;
            show();
            $("livingReply").textContent += " · Ulangi";
            return;
          }
          if (++e.played === 3)
            finishLiving(e, "Duet selesai · konser Malioboro", 35000);
          else show();
        }),
      );
      livingChoice(e, "Dengarkan saja", () => panel.close());
    },
  },
  [
    [5.8, 64],
    [5.8, 88],
  ],
);

// Moving hazards apply only to local manual movement. Never alter the pathfinding grid.
function livingBlocks(x, z) {
  if (!living || casualRideMode || cruise || !livingAllowed()) return false;
  const e = living;
  if (e.def.id === "rail" && e.bell != null)
    return (
      betweenPortals(x, z, mounted ? 5.2 : 4.45) &&
      (!betweenPortals(player.x, player.y, mounted ? 5.2 : 4.45) ||
        Math.abs(z - e.z) < Math.abs(player.y - e.z))
    );
  if (e.def.id === "tree")
    return (
      Math.abs(x - e.x) < 2.2 &&
      Math.abs(z - e.z) < 1.25 &&
      Math.abs(z - e.z) < Math.abs(player.y - e.z)
    );
  return false;
}
const logPile = eventPieces[3].clone();
logPile.visible = true;
logPile.position.set(0, 0, 0);
for (const side of [-1, 1]) {
  box(1.7, 0, side * 0.85, 0.34, 0.56, 0.34, 0xf06026);
  box(1.7, 0.3, side * 0.85, 0.36, 0.1, 0.36, cream);
}
const cones = batch();
cones.visible = false;
registerLiving(
  {
    id: "tree",
    name: "Pohon tumbang",
    hint: "Hutan Kaliurang · sisi kiri tertutup",
    action: "Periksa pohon",
    spawn(e) {
      livingRoot.add(logPile, cones);
      cones.visible = true;
      e.side = Math.sign(player.y - e.z) || 1;
    },
    frame(e) {
      if (e.side * (player.y - e.z) < -2 && Math.abs(player.x - e.x) < 9)
        finishLiving(e, "Berhasil melewati pohon", 10000);
    },
    open(e) {
      cityPanel(
        e.def.name,
        "<p>Cabang menutup setengah jalan. Lewat jalur terbuka di sebelah kerucut, atau bantu singkirkan cabang.</p>",
      );
      livingChoice(e, "Singkirkan cabang", () => {
        cityPanel(
          "Geser ke bahu jalan",
          "<p>Angkat ujung cabang lebih dulu.</p>",
        );
        livingChoice(
          e,
          "Angkat ujung",
          () => {
            cityPanel(
              "Cabang terangkat",
              "<p>Jaga agar jalan tetap kosong.</p>",
            );
            livingChoice(
              e,
              "Geser ke bahu jalan",
              () => finishLiving(e, "Jalur terbuka kembali", 15000),
              true,
            );
          },
          true,
        );
      });
      livingChoice(e, "Lewati kerucut", () => panel.close());
    },
  },
  [-842, -1150, -1740].map((z) => [ridge(z) - 2.3, z]),
);

// Clip this train to the two portals in the station district. It uses
// the same local vertices as Peron 1, but never moves that train's doors.
const passingCoach = express.clone();
passingCoach.position.set(0, -0.266, -railCrossing.z);
passingCoach.frustumCulled = false;
passingCoach.visible = false;
for (const side of [-1, 1]) {
  const z = side * railCrossing.gate;
  box(side * 5.72, 1.7, z, 0.33, 0.31, 0.35, 0xff3333);
}
const crossingLights = batch();
for (const side of [-1, 1]) {
  const z = side * railCrossing.gate;
  for (let i = -6; i <= 6; i++)
    box(i * 0.86, 1.06, z, 0.855, 0.14, 0.16, i % 2 ? white : 0xd93235);
}
const barriers = batch();
barriers.visible = false;

function crossingClosed() {
  return living?.def.id === "rail" && living.bell != null;
}
function betweenPortals(x, z, margin) {
  return (
    x > railCrossing.west - 1 &&
    x < railCrossing.east + 1 &&
    Math.abs(z - railCrossing.z) < margin
  );
}
function crossingOccupied() {
  // Check the simulated position, even when a vehicle is outside the camera.
  return traffic.some(
    (car) =>
      car.vertical &&
      !car.highway &&
      Math.abs(car.s * car.direction - railCrossing.z) <
        railCrossing.stop - 0.001,
  );
}
registerLiving(
  {
    id: "rail",
    name: "Kereta melintas",
    hint: "Perlintasan di dekat Stasiun Tugu",
    action: "Tunggu kereta",
    when: () => Math.abs(player.x) < 15,
    spawn(e) {
      livingRoot.add(crossingLights, passingCoach, barriers);
      crossingLights.visible = passingCoach.visible = barriers.visible = false;
      e.bell = null;
      e.elapsed = 0;
    },
    frame(e, dt) {
      const gap = Math.abs(player.y - e.z);
      if (e.bell === null) {
        if (
          gap > 20 ||
          gap < 5.35 ||
          Math.abs(player.x) > 7 ||
          (!mounted && betweenPortals(bikePin.x, bikePin.z, 4.6))
        )
          return;
        e.bell = t;
        e.ping = 0;
      }
      // Announce the closure, then let committed vehicles clear the rails.
      // The animation clock stops in menus or while the crossing is occupied.
      const waiting = e.elapsed < 0.5 && crossingOccupied();
      if (waiting && t - e.bell > 6) return dropLiving(2);
      if (!waiting) e.elapsed += dt;
      const age = e.elapsed;
      if (age >= 8) {
        if (gap < 18) finishLiving(e, "Palang terbuka · silakan lanjut");
        else dropLiving();
        return;
      }
      e.action = waiting
        ? "Tunggu kendaraan lewat"
        : "Tunggu · " + Math.ceil(8 - age) + " dtk";
      crossingLights.visible = Math.floor((t - e.bell) * 4) % 2 === 0;
      barriers.visible = age >= 0.5;
      barriers.position.y = clamp(Math.max(1.5 - age, age - 7), 0, 1) * 1.9;
      passingCoach.visible = age > 1.5 && age < 7;
      if (passingCoach.visible)
        positionCoaches(
          passingCoach,
          railCrossing,
          32 + (age - 4.25) * 8.25,
          0,
        );
      if (t >= e.ping) {
        bikeTone(Math.floor((t - e.bell) / 0.46) % 2 ? 523 : 392, 0.45, 0.062);
        e.ping = t + 0.46;
      }
    },
    open(e) {
      say(
        e.bell === null
          ? "Dekati palang dari jalan utama"
          : "Tunggu sampai palang terangkat",
      );
    },
  },
  [[0, railCrossing.z]],
);

const ghostBike = fleet[4].mesh.clone();
ghostBike.visible = true;
ghostBike.position.set(0, 0, 0);
box(0, 1.98, 0, 0.36, 0.1, 0.36, cyan);
box(0, 0.54, 0.94, 0.36, 0.16, 0.08, cyan);
const beacon = batch();
beacon.visible = false;
registerLiving(
  {
    id: "ghost",
    name: "Pengendara misterius",
    hint: "Naik EDAN di Jakal Atas · setelah 22.00",
    action: "Ikuti lampu biru",
    when: () => mounted && (nightMinutes() >= 1320 || nightMinutes() < 180),
    spawn(e) {
      livingRoot.add(ghostBike, beacon);
      beacon.visible = true;
      ghostBike.rotation.y = Math.PI / 2;
      e.from = e.z;
    },
    frame(e, dt) {
      if (!e.racing) return;
      const gap = player.y - e.z;
      if (gap > 44 || gap < -15) {
        dropLiving();
        say("Jejak hilang. Coba lagi lain waktu.");
        return;
      }
      e.z = Math.max(e.from - 125, e.z - dt * clamp(9 - gap * 0.13, 4, 10));
      e.x = ridge(e.z) - 1.7;
      ghostBike.rotation.y = Math.atan2(2, ridge(e.z - 1) - ridge(e.z + 1));
      beacon.position.y = 0.09 * Math.sin(t * 6);
      const left = Math.ceil(125 + e.z - e.from);
      e.action = left > 0 ? "Ikuti · " + left + " m" : "Dekati pengendara";
      if (!left && Math.hypot(player.x - e.x, player.y - e.z) < 7) {
        if (!account.bag.includes("Pin lampu biru"))
          account.bag.push("Pin lampu biru");
        finishLiving(e, "Pin lampu biru masuk tas", 50000);
      }
    },
    open(e) {
      if (e.racing) return;
      cityPanel(
        e.def.name,
        "<p>Ikuti lampu biru ke utara sejauh 125 m. Jangan tertinggal lebih dari 44 m. Tidak perlu menyalip.</p>",
      );
      livingChoice(
        e,
        "Mulai mengikuti",
        () => {
          panel.close();
          e.racing = true;
          e.from = e.z = Math.min(player.y - 5, e.z);
          e.start = t;
          bikeYaw = Math.atan2(ridge(player.y - 4) - ridge(player.y), -4);
          aim = angle = bikeYaw + Math.PI;
          heading = bikeYaw;
          speedBike = 0;
          rideLookUntil = 0;
        },
        true,
      );
      livingChoice(e, "Lewati", () => {
        panel.close();
        dropLiving();
      });
    },
  },
  [-369, -752, -1310, -1850].map((z) => [ridge(z) - 1.7, z]),
);
