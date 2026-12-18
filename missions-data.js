const stories = [
  {
    // Keep its slot for saved stages, earned dyes and the EDAN map marker.
    hidden: true,
    title: "Satu Payung Berdua",
    prize: "Merah delima",
    color: 0xec406b,
    drops: 30,
    intro:
      "Nara harus mengantar surat ke stasiun. Temani dia agar suratnya tetap kering.",
    ending: "Ibu Nara sudah menunggu di pintu stasiun. Suratnya tetap kering.",
    steps: [
      [-4, 12, "Sapa Nara", "Cari Nara di selatan Tugu."],
      [-5, 22, "Tunjukkan jalan", "Berbagi payung sampai penyeberangan."],
      [-7, 35, "Pamit pada Nara", "Antar Nara ke pintu Stasiun Tugu."],
    ],
  },
  {
    title: "Kucing Pembawa Bintang",
    prize: "Pendar mint",
    color: 0x39ebde,
    drops: 100,
    intro:
      "Ada cahaya di ekor kucing kecil di timur Tugu. Ikuti dia untuk memulangkan bintang yang jatuh.",
    ending: "Bintang terakhir naik ke langit. Si kecil menemukan jalan pulang.",
    steps: [
      [5, 10, "Panggil si kucing", "Cari kucing bercahaya di timur Tugu."],
      [10, 5, "Sentuh bintang pertama", "Ikuti kucing ke tikungan."],
      [16, 5, "Sentuh bintang kedua", "Susuri jalan timur bersama si kucing."],
      [22, 5, "Lepaskan bintang", "Kembalikan bintang ke langit."],
    ],
  },
  {
    title: "Kereta 00:00",
    prize: "Biru tengah malam",
    color: 0x5861eb,
    drops: 100,
    intro:
      "Sebuah tiket tanpa nama menyimpan jadwal rahasia. Cari mesin tiket di Stasiun Tugu.",
    ending: "Namamu muncul di balik tiket. Kereta biru akan mengingatmu.",
    steps: [
      [-21, 36, "Ambil tiket misterius", "Periksa mesin tiket Stasiun Tugu."],
      [
        -32,
        38,
        "Tunggu tengah malam",
        "Duduk di bangku Peron 1 untuk mempercepat waktu.",
      ],
      [
        -26,
        33,
        "Ambil cap tengah malam",
        "Tunggu di belakang garis kuning. Ambil cap saat pintu kereta biru terbuka.",
      ],
    ],
  },
];
const journalKey = "neduh.stories.v1";
let oldJournal = {};
try {
  oldJournal = JSON.parse(localStorage.getItem(journalKey)) || {};
} catch {}
const stages = stories.map((q, i) => {
  const n = oldJournal.steps?.[i];
  return Number.isInteger(n) ? clamp(n, 0, q.steps.length) : 0;
});
const complete = (i) => stages[i] === stories[i].steps.length;
let activeQuest =
  Number.isInteger(oldJournal.active) &&
  stories[oldJournal.active] &&
  !stories[oldJournal.active].hidden &&
  !complete(oldJournal.active)
    ? oldJournal.active
    : -1;
function midnight() {
  return activeQuest === 2 && stages[2] === 2 && eventMode === 2;
}
function saveJournal() {
  try {
    localStorage.setItem(
      journalKey,
      JSON.stringify({ steps: stages, active: activeQuest }),
    );
    return true;
  } catch {
    return false;
  }
}
function dyeAvailable(i) {
  return i < 8 || complete(i - 8);
}

const recordBike = "neduh.edan.v1";
let historyBike = { wins: 0, fast: 0, high: 0, clean: false };
try {
  Object.assign(historyBike, JSON.parse(localStorage.getItem(recordBike)));
} catch {}
function saveBike() {
  try {
    localStorage.setItem(recordBike, JSON.stringify(historyBike));
    return true;
  } catch {
    return false;
  }
}

function wearable(key, i) {
  return key === "top" && i === 7
    ? historyBike.high >= 1500
    : key !== "rain" || dyeAvailable(i);
}
