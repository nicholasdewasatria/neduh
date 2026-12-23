// Optional short routes. Only completed contracts are persistent.
account.jobs ??= [];
let jobPin = null,
  jobIndex = -1,
  jobStep = 0,
  jobTime = 0;
const errands = [
  [
    "Helm tertukar",
    [
      [...homeStop.slice(0, 2), "Cek label helm"],
      [campusX - 5, campusZ, "Tukar helm UII"],
    ],
  ],
  [
    "Antar kopi",
    [
      [...coffeeStop.slice(0, 2), "Ambil kopi"],
      [campusX - 5, campusZ, "Antar pesanan"],
    ],
    70,
  ],
  [
    "Foto malam",
    [
      [0, 17, "Potret Tugu"],
      [-1, 35, "Potret stasiun"],
      [9, 47, "Potret Malioboro"],
    ],
  ],
  [
    "Kereta terakhir",
    [
      [0, 17, "Ambil tiket"],
      [-23, 37, "Cap tiket peron"],
    ],
    75,
  ],
  [
    "Gang rahasia",
    [
      [-52, -6, "Cari gambar kucing"],
      [-52, 20, "Ikuti jejak di gang"],
    ],
  ],
  [
    "Cari SPBU",
    [
      [0, 17, "Ambil jeriken kosong"],
      [-134, -115, "Ambil bensin cadangan"],
    ],
    100,
  ],
  [
    "Jelajah kampus",
    [
      [campusX - 4, campusZ, "Periksa gerbang"],
      [campusX - 17, campusZ - 7, "Cek selasar"],
      [campusX - 35, campusZ + 3, "Cari kubah"],
    ],
  ],
  [
    "Tempat berteduh",
    [
      [56, -81, "Tandai teras"],
      [ridge(-216) + 4, -216, "Tandai warung"],
      [...coffeeStop.slice(0, 2), "Tandai kedai"],
    ],
  ],
  [
    "Lampu mati",
    [
      [ridge(-1128) - 4, -1128, "Pinjam sekring"],
      [ridge(-1158) + 4, -1158, "Perbaiki panel"],
    ],
  ],
  [
    "Paket gunung",
    [
      [...homeStop.slice(0, 2), "Ambil paket"],
      [ridge(-1856) - 4, -1856, "Serahkan ke vila"],
    ],
    185,
  ],
  [
    "Jajanan Jogja",
    [
      [-38, 50, "Cicipi sate"],
      [-31, 50, "Coba kopi joss"],
      [...chickenStop.slice(0, 2), "Cicipi ayam"],
    ],
  ],
  [
    "Parkir rahasia",
    [
      [ridge(-1586), -1586, "Cari jejak ban"],
      [fork + 18, -1996, "Parkir di lampu biru"],
    ],
  ],
];
function jobBoard() {
  cityPanel(
    "Misi tambahan",
    "<p>Ikuti bintang di GPS. Satu rute aktif per sesi. Misi utama tetap tersimpan.</p>",
  );
  if (jobPin) {
    cityChoice(
      jobPin[2] + " · GPS",
      () => {
        panel.close();
        setGPS(jobPin);
      },
      true,
    );
    cityChoice("Batalkan rute", () => {
      jobPin = null;
      setGPS(missionPin);
      panel.close();
    });
    return;
  }
  errands.forEach(([title, steps, limit], i) => {
    const done = account.jobs.includes(i);
    const b = cityChoice(
      (done ? "✓ " : "") +
        title +
        (limit ? " · " + limit + " dtk" : "") +
        " · " +
        rupiah(50000 + i * 8000),
      () => {
        jobIndex = i;
        jobStep = 0;
        jobTime = 0;
        nextErrand();
      },
    );
    b.disabled = done;
  });
}
function nextErrand() {
  panel.close();
  const [title, steps, limit] = errands[jobIndex];
  if (jobStep === steps.length) {
    jobPin = null;
    account.jobs.push(jobIndex);
    const pay = 50000 + jobIndex * 8000;
    if (jobIndex === 5) account.reserve++;
    payment(pay, title);
    say(title + " +" + rupiah(pay));
    setGPS(missionPin);
    chime(true);
    return;
  }
  jobPin = [...steps[jobStep], "★"];
  setGPS(jobPin);
  say(jobPin[2] + (limit && jobStep ? " · " + limit + " detik" : ""));
}
function offerJob() {
  if (!jobPin) return false;
  const [title, , limit] = errands[jobIndex];
  if (limit && jobStep && t - jobTime > limit) {
    jobPin = null;
    setGPS(missionPin);
    say(title + " · waktu habis. Ulang dari ponsel.");
    return false;
  }
  if (distanceTo(jobPin) > 3.5) return false;
  cityPrompt(jobPin[2], () => {
    if (jobIndex === 8 && jobStep) {
      cityPanel(
        "Panel lampu",
        "<p>Hubungkan 3 sekring yang jumlahnya 10 A.</p>",
      );
      for (const option of ["2 + 3 + 4", "4 + 2 + 4", "1 + 5 + 3"])
        cityChoice(option, () => {
          if (option === "4 + 2 + 4") {
            jobStep++;
            nextErrand();
          } else {
            panel.close();
            say("Arus belum sesuai");
          }
        });
      return;
    }
    if (jobIndex === 11 && !mounted) return say("Bawa EDAN ke sini");
    if (jobIndex === 2) photograph = true;
    if (jobIndex === 10 && !payment(-5000, "Jajanan")) return;
    jobStep++;
    jobTime = t;
    nextErrand();
  });
  return true;
}
let mileageTest = null;
function recordRide(distance) {
  if (!mileageTest && Math.hypot(player.x, player.y) < 23)
    mileageTest = [account.fuel, account.checks, 0];
  if (!mileageTest) return;
  mileageTest[2] += distance;
  if (account.checks !== mileageTest[1]) mileageTest = null;
  else if (player.y <= -1356) {
    if (mileageTest[2] >= 1336) {
      honor("Anak Gunung");
      if (mileageTest[0] - account.fuel <= 0.065) honor("Hemat Bensin");
    }
    mileageTest = null;
  }
}
