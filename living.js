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
    "Living Jogja",
    "<p>Dekati tanda bintang hijau, lalu berhenti. Semua kejadian boleh dilewati. Auto Ride dan Motoran Santai bebas kejadian.</p>",
  );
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
    if (encounter || t < nextLiving || t < livingScan) return;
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
    const site = choices[Math.floor(Math.random() * choices.length)];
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
  if (d > 65 || (e.def.when && !e.def.when())) return dropLiving();
  const y = elevation(e.z);
  livingRoot.position.set(e.x, y, e.z);
  livingMark.sprite.visible = livingMark.circle.visible = d < 46;
  livingMark.sprite.position.set(
    e.x,
    y + (e.def.height || 2.65) + 0.1 * Math.sin(t * 2),
    e.z,
  );
  livingMark.sprite.scale.setScalar(clamp(d * 0.11, 0.8, 2.6));
  livingMark.circle.position.set(e.x, y + 0.24, e.z);
  roadsideTarget = e;
  roadsideAction.hidden = d > (mounted ? 15 : 6);
  const label = Math.abs(speedBike) > 2 ? "↓ " + e.def.name : e.action;
  if (roadsideAction.textContent !== label) roadsideAction.textContent = label;
}
function livingAction() {
  if (!living || !livingAllowed()) return;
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
            finishLiving(e, "Duet selesai · penonton bertepuk tangan", 35000);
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
