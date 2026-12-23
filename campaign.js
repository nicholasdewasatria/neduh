// Each checkpoint owns its location, prompt and interaction. Save only plain data.
const [homeStop, coffeeStop, chickenStop] = studentStops;
const photoSpots = [
  [-117, -142, "UTY", Math.PI, 8],
  [0, 17, "Tugu Jogja", 0, 3],
  [-1, 35, "Stasiun Tugu", Math.PI / 2, 6],
  [6, 48, "Malioboro", -Math.PI / 2, 2],
  [0, 164, "Titik Nol KM", -Math.PI / 2, 9],
];
const fork = ridge(-1996);
const stationParking = [-5.7, 39.5];
const chapters = [
  [
    "Stasiun Tugu",
    [
      [-23, 37, "Periksa tiket", "ticket"],
      [-32, 38, "Cocokkan koper", "case"],
      [-7, 35, "Keluar stasiun", "exit"],
    ],
  ],
  [
    "EDAN",
    [
      [...stationParking, "Temukan kunci", "plate"],
      [...stationParking, "Naik EDAN", "ride"],
      [-32, -160, "Isi bensin di SPBU Ring Road", "pump"],
    ],
  ],
  [
    "Kostan Ungu",
    [
      [ridge(-642) - 4, -642, "Cari gang berplang ungu", "alley"],
      [...homeStop.slice(0, 2), "Buka kamar", "key"],
      [...homeStop.slice(0, 2), "Simpan koper", "unpack"],
    ],
  ],
  [
    "Ayam Rempah",
    [
      [...chickenStop.slice(0, 2), "Pesan nasi ayam", "chicken"],
      [...chickenStop.slice(0, 2), "Ambil pesanan", "meal"],
    ],
  ],
  [
    "UII Jakal",
    [
      [campusX - 4, campusZ, "Masuk gerbang UII", "campus"],
      [campusX - 17, campusZ - 7, "Baca denah selasar", "plan"],
      [campusX - 35, campusZ + 3, "Ambil KTM", "card"],
    ],
  ],
  [
    "Kopi & Roti",
    [
      [...coffeeStop.slice(0, 2), "Pesan minuman", "drink"],
      [...coffeeStop.slice(0, 2), "Beli camilan", "snack"],
      [...coffeeStop.slice(0, 2), "Hubungkan WiFi", "wifi"],
      [...coffeeStop.slice(0, 2), "Ambil kartu pos", "postcard"],
    ],
  ],
  [
    "Lima sudut Jogja",
    photoSpots.map(([x, z, n]) => [x, z, "Foto · " + n, "photo"]),
  ],
  [
    "Kabut Kaliurang",
    [
      [ridge(-1586), -1586, "Singgah di Pos Pinus", "forest"],
      [fork, -1996, "Cari lampu biru", "trail"],
      [fork + 26, -1996, "Buka kotak kode", "code"],
      [430, -2847, "Duduk di gardu", "finish"],
    ],
  ],
];
account.quest ??= {
  chapter: 0,
  step: 0,
  clues: [],
  photos: {},
  started: false,
};
const quest = account.quest;
let campaign = false,
  shotKey = null;
const currentStep = () =>
  campaign ? chapters[quest.chapter]?.[1][quest.step] : null;
const stageIs = (key) => currentStep()?.[3] === key;
const objectivePin = makeBadge(0, 0, "!", "#ffd071");
badges.pop();
const mysteryPin = makeBadge(0, 0, "?", "#cc92ff");
badges.pop();
const brief = document.createElement("button");
brief.id = "brief";
brief.hidden = true;
game.append(brief);
const missionStart = document.createElement("button");
missionStart.id = "missionStart";
missionStart.textContent =
  quest.chapter >= 8
    ? "Free Roam"
    : quest.started
      ? "Lanjut misi"
      : "Mulai misi";
$("startChoices").prepend(missionStart);
$("startFPS").innerHTML = $("startFPS").innerHTML.replace(
  "Naik EDAN",
  "Motoran Santai",
);
$("startChoices").querySelector("span").hidden = true;
missionStart.onclick = () => {
  $("walkTugu").click();
  startCampaign();
};
function checkpoint() {
  if (!campaign || eventMode !== 2 || runBike || activeQuest >= 0) return;
  quest.map13 = true;
  quest.campusZ = campusZ;
  quest.position = [
    player.x,
    player.y,
    angle,
    bikePin.x,
    bikePin.z,
    bikeYaw,
    mounted,
  ];
  citySaveNow();
}
window.addEventListener("pagehide", checkpoint);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) checkpoint();
});
// Move both rider and EDAN when loading a save from the short map.
function migrateCampusSave() {
  const pos = quest.position;
  if (!pos || quest.map13) return;
  quest.map13 = true;
  if (quest.campusZ === campusZ) {
    relocateJakal(pos);
    relocateJakal(pos, 3);
    return;
  }
  const old = quest.campusZ ?? -650;
  for (const i of [0, 3]) {
    const x = pos[i],
      z = pos[i + 1];
    if (old === -1642 && z < -160) {
      [pos[i], pos[i + 1]] = compactJakal(x, z);
      if (!free(pos[i], pos[i + 1])) pos[i] = ridge(pos[i + 1]);
    } else if (Math.abs(z - old) < 12 && (x < -5.8 || quest.chapter === 4)) {
      pos[i] = campusX + x;
      pos[i + 1] = campusZ + z - old;
      if (!free(pos[i], pos[i + 1])) {
        pos[i] = campusX - 4;
        pos[i + 1] = campusZ;
      }
    } else if (z < -166) {
      const point = projectOldStop(z);
      pos[i] = point[0];
      pos[i + 1] = point[1];
    }
  }
  quest.campusZ = campusZ;
}
function startCampaign() {
  migrateCampusSave();
  panel.close();
  if (mounted) parkBike();
  casualRideMode = false;
  campaign = true;
  activeQuest = -1;
  saveJournal();
  perspective(true);
  const [x, z, yaw, bx, bz, by, ride] = quest.position || [
    -23,
    37,
    0.4,
    ...stationParking,
    Math.PI,
    false,
  ];
  player.x = x;
  player.y = z;
  if (z > 178 && z < 211 && !free(x, z)) {
    player.x = 0;
    player.y = 190;
  }
  angle = aim = yaw;
  pitch = 0;
  // Old saves left EDAN on the track outside the station.
  if (!ride && bx === -5.8 && bz === 29)
    [bikePin.x, bikePin.z] = stationParking;
  else {
    bikePin.x = bx;
    bikePin.z = bz;
    if (bz > 178 && bz < 211 && !free(bx, bz)) {
      bikePin.x = 0;
      bikePin.z = 190;
    }
  }
  bikeYaw = by;
  if (ride) mountBike();
  else exitCruise();
  if (!quest.started) {
    if (!account.checks && account.fuel === 10) account.fuel = 2.4;
    railActive = true;
    railTime = 17;
    quest.started = true;
  }
  checkpoint();
  syncGoal();
  wakeHUD();
  say(
    missionPin
      ? "Misi " + (quest.chapter + 1) + " · " + chapters[quest.chapter][0]
      : "Free Roam",
  );
}
function syncGoal() {
  const step = currentStep();
  missionPin = step
    ? [...step.slice(0, 3), quest.chapter >= 6 ? "?" : "!"]
    : null;
  resetAssist();
  setGPS(missionPin);
  lessonStart = t;
  game.classList.toggle("onboarding", introActive());
  brief.hidden = !missionPin;
  if (step)
    brief.innerHTML =
      "<strong>" +
      (quest.chapter + 1) +
      " / 8 · " +
      chapters[quest.chapter][0] +
      "</strong>" +
      step[2];
}
function advance(item) {
  if (!currentStep()) return;
  if (item) account.bag.push(item);
  const [title, steps] = chapters[quest.chapter];
  const done = ++quest.step >= steps.length;
  if (done) {
    quest.step = 0;
    quest.chapter++;
    const bonus = quest.chapter >= 7 ? 750000 : 250000;
    payment(bonus, title);
    say("Misi selesai · " + title + " +" + rupiah(bonus));
  } else say(steps[quest.step][2], 1800);
  panel.close();
  cityAction.hidden = true;
  syncGoal();
  checkpoint();
  chime(true);
  if (quest.chapter === 8) beginFinale();
}
function showFreeRoam() {
  aim = Math.PI / 2;
  pitch = -0.14;
  cityPanel(
    "Free Roam",
    "<div class=balance>8 / 8 misi selesai<strong>Gardu Pandang</strong>Bonus misteri +Rp750.000</div><p>Semua petunjuk tersimpan di ponsel. Atur jam dan hujan dari menu ponsel.</p>",
  );
  cityChoice("Jelajahi Jogja", () => panel.close(), true);
  cityChoice("Kembali ke Kostan Ungu", returnHome);
}
function returnHome() {
  panel.close();
  if (mounted) parkBike();
  player.x = homeStop[0];
  player.y = -642;
  bikePin.x = player.x + 3;
  bikePin.z = -642;
  bikeYaw = 1.57;
  aim = angle = 1.57;
  pitch = 0;
  setGPS(null);
  checkpoint();
}
function quiz(question, choices, right, next) {
  cityPanel(
    currentStep()[2],
    "<p>" + question + '</p><p id="response" role="status"></p>',
  );
  for (const answer of choices)
    cityChoice(answer, () => {
      if (answer === right) next();
      else $("response").textContent = "Belum cocok. Coba lagi.";
    });
}
function bookMission() {
  if (!campaign) {
    cityPanel(
      "Misi utama",
      "<p>Delapan misi dari Stasiun Tugu sampai Kaliurang. Posisi saat ini akan berpindah ke checkpoint misi.</p>",
    );
    cityChoice(
      quest.started ? "Lanjutkan" : "Mulai di stasiun",
      startCampaign,
      true,
    );
    return;
  }
  cityPanel("Jurnal · " + Math.min(8, quest.chapter + 1) + "/8");
  const s = currentStep();
  if (s) {
    const title = chapters[quest.chapter][0];
    entries.innerHTML =
      '<div class="balance">' +
      title +
      "<strong>" +
      s[2] +
      "</strong>" +
      missionDistance() +
      " m · " +
      (quest.step + 1) +
      " / " +
      chapters[quest.chapter][1].length +
      "</div>";
    cityChoice(
      "Tandai di GPS",
      () => {
        setGPS(missionPin);
        panel.close();
      },
      true,
    );
    if (!mounted)
      cityChoice("Jalan ke penanda", () => {
        panel.close();
        route(...s);
      });
    if (!mounted && quest.chapter >= 2)
      cityChoice("Cari " + activeMotor.name, () => {
        panel.close();
        edanKey.click();
      });
  }
  cityChoice("Petunjuk & foto", clueBook);
  cityChoice(
    account.tips === false ? "Aktifkan bantuan" : "Matikan bantuan",
    toggleAssist,
  );
  for (const [i, [name]] of chapters.entries()) {
    const line = document.createElement("p");
    line.textContent =
      (i < quest.chapter ? "✓ " : i === quest.chapter ? "◆ " : "· ") +
      (i + 1) +
      "  " +
      name;
    entries.append(line);
  }
}

let lessonStart = 0;
function introActive() {
  return (
    campaign && (quest.chapter === 0 || (quest.chapter === 1 && quest.step < 2))
  );
}
function lessonText() {
  if (!currentStep() || account.tips === false) return "";
  const age = t - lessonStart;
  if (stageIs("ticket"))
    return touch
      ? "Geser kanan layar untuk melihat sekitar"
      : "Seret mouse untuk melihat sekitar";
  if (stageIs("case"))
    return touch
      ? "Geser sisi kiri untuk berjalan"
      : "Berjalan dengan WASD · E untuk aksi";
  if (stageIs("exit")) return "Ikuti garis kuning di peta";
  if (stageIs("plate")) return "Byson hitam · AB 5033 UY";
  if (stageIs("pump")) {
    const d = distanceTo(currentStep());
    if (
      d < 5.5 &&
      Math.abs(speedBike) < 1 &&
      (mounted ||
        Math.hypot(bikePin.x - currentStep()[0], bikePin.z - currentStep()[1]) <
          7)
    )
      return account.fuel >= 12
        ? "Cek tangki untuk melanjutkan"
        : "Pilih Isi bensin · tetap di motor";
    if (!mounted) return "Dekatkan motor ke pompa";
    if (d < 22 && Math.abs(speedBike) < 1) return "Maju ke penanda pompa";
    if (d < 22)
      return touch ? "Tahan Rem hingga berhenti" : "Tahan S hingga berhenti";
    if (age < 5)
      return touch
        ? "Tahan Gas · geser kiri layar untuk belok"
        : "W untuk gas · A dan D untuk belok";
    if (age < 12)
      return touch
        ? "Rem untuk berhenti · tahan untuk mundur"
        : "S untuk rem · tahan untuk mundur";
  }
  if (stageIs("alley")) return "Cari plang ungu di sisi kiri";
  if (stageIs("campus"))
    return mounted ? "Berhenti di depan gerbang" : "Masuk lewat gerbang kampus";
  if (stageIs("drink"))
    return distanceTo(currentStep()) < 2.65
      ? "Pilih minuman lalu camilan"
      : "Ikuti arah ke kedai kopi";
  return "";
}
brief.onclick = bookMission;
function clueBook() {
  cityPanel(
    "Petunjuk",
    "<p>" + account.bag.map(escapeCity).join("<br>") + "</p>",
  );
  if (quest.clues.length)
    entries.insertAdjacentHTML(
      "beforeend",
      "<p>Susun lokasi dari selatan ke utara.</p>",
    );
  for (const [i, digit] of quest.clues.entries()) {
    const row = document.createElement("p");
    row.textContent = photoSpots[i][2] + " · " + digit;
    if (quest.photos[i]) {
      const img = new Image();
      img.src = quest.photos[i];
      img.width = 76;
      row.prepend(img);
    }
    entries.append(row);
  }
}
function missionTick(show) {
  const step = currentStep(),
    visible = !!step && show && !runBike && activeQuest < 0;
  brief.hidden = !visible || !!cruise;
  objectivePin.sprite.visible =
    objectivePin.circle.visible =
    mysteryPin.sprite.visible =
    mysteryPin.circle.visible =
      false;
  updateAssist(visible);
  photoGuide(visible);
  if (!visible || rideQuiet) return;
  let tip = brief.querySelector("small");
  if (!tip) {
    tip = document.createElement("small");
    brief.append(tip);
  }
  const msg = assistTip || lessonText();
  if (tip.textContent !== msg) tip.textContent = msg;
  const d = distanceTo(step),
    [x, z] = step;
  if (d < 55 && !framingPhoto) {
    const { sprite, circle } = quest.chapter >= 6 ? mysteryPin : objectivePin;
    sprite.visible = circle.visible = true;
    sprite.position.set(x, elevation(z) + 2.45 + 0.09 * Math.sin(t * 2), z);
    sprite.scale.setScalar(clamp(d * 0.1, 0.7, 2.2));
    circle.position.set(x, elevation(z) + 0.31, z);
  }
}
function offerMission() {
  const step = currentStep();
  if (
    !step ||
    Math.abs(speedBike) > 1 ||
    distanceTo(step) > (mounted ? 4.8 : 2.65)
  )
    return false;
  if (stageIs("pump") || (!mounted && stageIs("photo") && path.length))
    return false;
  const action = mounted
    ? stageIs("campus")
      ? "Parkir & masuk UII"
      : "Parkir & turun"
    : step[2];
  cityPrompt(action, () => {
    if (mounted) {
      parkBike();
      cityAction.hidden = true;
      if (
        stageIs("campus") ||
        stageIs("alley") ||
        stageIs("trail") ||
        stageIs("forest")
      )
        performStep(step[3]);
      else if (distanceTo(step) > 2.6) route(...step);
      return;
    }
    if (currentStep() === step && distanceTo(step) < 3) performStep(step[3]);
  });
  return true;
}
function performStep(kind) {
  const ok = () => advance();
  switch (kind) {
    case "ticket":
      cityPanel(
        "Tiket · Peron 1",
        "<div class=balance>YOGYAKARTA<strong>Bagasi YK-37</strong>Rak dekat bangku peron</div>",
      );
      cityChoice("Simpan tiket", () => advance("Tiket · YK-37"));
      break;
    case "case":
      quiz(
        "Cocokkan label dengan tiket di tas.",
        ["YK-73", "YK-37", "YK-27"],
        "YK-37",
        () => advance("Koper"),
      );
      break;
    case "exit":
      ok();
      break;
    case "plate":
      quiz(
        "Pilih gantungan kunci untuk Byson hitam. Pelat pada surat kendaraan AB 5033 UY.",
        ["AB 5033 YU", "AB 5303 UY", "AB 5033 UY"],
        "AB 5033 UY",
        () => advance("Kunci " + activeMotor.name),
      );
      break;
    case "ride":
      [bikePin.x, bikePin.z] = stationParking;
      bikeYaw = Math.PI;
      mountBike();
      ok();
      break;
    case "alley":
      advance("Kuitansi kos · KU-07");
      break;
    case "key":
      quiz("Kuitansi KU-07. Pilih nomor pintu.", ["70", "07", "17"], "07", () =>
        advance("Kunci 07"),
      );
      break;
    case "unpack":
      account.bag = account.bag.filter((n) => n !== "Koper");
      ok();
      roomView();
      break;
    case "chicken":
      studentShop(2);
      break;
    case "meal":
      quiz("Ambil pesanan sesuai struk.", ["12", "21", "07"], "21", () => {
        ok();
        startTable(false);
      });
      entries.insertAdjacentHTML("afterbegin", receipt());
      break;
    case "campus":
      advance(
        Math.hypot(bikePin.x - campusX + 4, bikePin.z - campusZ) < 6
          ? "Tiket parkir UII"
          : "Akses pejalan kaki UII",
      );
      break;
    case "plan":
      quiz(
        "Dari selasar, ke arah mana kamu harus berjalan untuk mengambil KTM?",
        ["Utara", "Barat", "Timur"],
        "Barat",
        ok,
      );
      entries.insertAdjacentHTML("afterbegin", campusMap);
      break;
    case "card":
      advance("KTM UII");
      break;
    case "drink":
    case "snack":
      studentShop(1);
      break;
    case "wifi":
      if (!tableMode) {
        chooseSeat();
        break;
      }
      quiz(
        "WiFi kedai · Gabungkan nomor kamar dan antrean makan.",
        ["2107", "0721", "0707"],
        "0721",
        ok,
      );
      cityChoice("Lihat kuitansi & struk", () => {
        $("response").textContent = "Kamar 07 · Antrean 21";
      });
      break;
    case "postcard":
      leaveTable();
      advance("Kartu pos · urutkan foto dari selatan ke utara");
      break;
    case "photo":
      takeClue();
      break;
    case "forest":
      advance("Peta hutan · cari deretan lampu biru di timur");
      break;
    case "trail":
      ok();
      break;
    case "code":
      codeLock();
      break;
    case "finish":
      perspective(true);
      ok();
      break;
  }
}
function takeClue() {
  const [x, z, name, yaw, digit] = photoSpots[quest.step];
  const delta = yaw - angle;
  if (!fps || third) {
    perspective(true);
    pitch = 0.06;
    return say("Geser kamera ke arah " + name);
  }
  if (Math.cos(delta) < 0.85 || Math.abs(pitch) > 0.57) {
    const hint =
      Math.abs(pitch) > 0.57
        ? "Sejajarkan kamera"
        : Math.sin(delta) > 0
          ? "Geser pandangan ke kiri"
          : "Geser pandangan ke kanan";
    say(hint + " · " + name);
    return;
  }
  shotKey = quest.step;
  photoGuide(false);
  game.classList.add("shutter");
  setTimeout(() => game.classList.remove("shutter"), 200);
  quest.clues.push(digit);
  advance();
  say(name + " · angka " + digit + " tersimpan di ponsel");
}
function saveClue() {
  if (shotKey === null) return;
  const shot = document.createElement("canvas");
  // Preserve the entire view, including tall landmarks on portrait displays.
  const scale = 240 / Math.max(view.width, view.height);
  shot.width = Math.max(1, Math.round(view.width * scale));
  shot.height = Math.max(1, Math.round(view.height * scale));
  shot.getContext("2d").drawImage(view, 0, 0, shot.width, shot.height);
  quest.photos[shotKey] = shot.toDataURL("image/jpeg", 0.68);
  shotKey = null;
  citySaveNow();
}
let failedCodes = 0;
function codeLock() {
  cityPanel(
    "Kotak di hutan",
    "<p>Urutkan kelima angka dari selatan ke utara.</p><p>" +
      quest.clues.map((d, i) => photoSpots[i][2] + " · " + d).join("<br>") +
      '</p><input id="combination" inputmode="numeric" maxlength="5" placeholder="– – – – –" aria-label="Kode lima angka"><p id="response" role="status"></p>',
  );
  cityChoice(
    "Buka",
    () => {
      if (
        $("combination").value !==
        photoSpots
          .slice()
          .sort((a, b) => b[1] - a[1])
          .map((p) => p[4])
          .join("")
      ) {
        failedCodes++;
        $("response").textContent = [
          "Lihat arah utara pada peta. Baca dari bawah ke atas.",
          "Mulai dari Titik Nol, tempat paling selatan.",
          "Titik Nol → Malioboro → Stasiun → Tugu → UTY.",
        ][Math.min(2, failedCodes - 1)];
        if (failedCodes >= 4 && !$("showAnswer"))
          cityChoice("Tampilkan kode", () => {
            $("response").textContent = "92638";
          }).id = "showAnswer";
        $("combination").select();
        return;
      }
      advance("Akses gardu rahasia");
    },
    true,
  );
}

function freeSettings() {
  cityPanel("Free Roam", "<p>Pilih suasana malam</p>");
  for (const [label, value] of [
    ["Dinamis", null],
    ["Gerimis", 0.24],
    ["Hujan lebat", 1.24],
  ])
    cityChoice(label, () => {
      account.rain = value;
      citySaveNow();
      panel.close();
    });
  for (const hour of [20, 22, 0, 1])
    cityChoice(String(hour).padStart(2, "0") + ":00", () => {
      timeOffset = (timeOffset + 1440 + hour * 60 - nightMinutes()) % 1440;
      panel.close();
    });
  cityChoice("Pulang ke kos", returnHome);
}

let inRoom = false;
function roomView() {
  panel.close();
  perspective(true);
  inRoom = true;
  seatView = { x: ridge(-642) - 19.5, z: -641.65 };
  aim = angle = -1.85;
  pitch = -0.09;
  relax();
}
landmark(fork + 26, -1996, (g) => {
  const y = elevation(-1996);
  box(fork + 28, y, -1996, 1, 1.36, 1.48, 0x583d4e);
  box(fork + 27.45, y + 0.83, -1996, 0.14, 0.37, 1.12, cyan);
  for (let i = -2; i <= 2; i++)
    box(fork + 27.35, y + 0.87, -1996 + i * 0.19, 0.08, 0.26, 0.1, ink);
  printBoard(
    g,
    fork + 27.4,
    y + 1.58,
    -1996,
    -Math.PI / 2,
    2,
    0.42,
    "SELATAN  →  UTARA",
    "#212b55",
    "#f4eabf",
  );
});

function leaveCampaign() {
  checkpoint();
  jobPin = null;
  campaign = false;
  casualRideMode = false;
  syncGoal();
  missionStart.textContent =
    quest.chapter >= 8
      ? "Free Roam"
      : quest.started
        ? "Lanjut misi"
        : "Mulai misi";
}
