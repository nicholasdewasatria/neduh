// Race XP, wallet and daily objectives share the existing local save transaction.
const riderRanks = [
  [0, "Rookie"],
  [1000, "Street Rider", "Sunset Jingga", "#ff7545"],
  [3000, "Night Rider", "Biru Tengah Malam", "#2858cf"],
  [7500, "Jakal Racer", "Hijau Pinus", "#289865"],
  [15000, "Midnight King", "Fuchsia Neon", "#ff427e"],
  [30000, "Legend of Jogja", "Tembaga Keraton", "#e78944"],
];
function migrateXP(total) {
  // Keep at least the level previously earned using lifetime points.
  const level = [0, 5000, 15000, 30000, 60000, 100000].findLastIndex(
    (n) => total >= n,
  );
  return Math.max(riderRanks[level][0], Math.floor(total / 5));
}
const medalNames = ["", "Bronze", "Silver", "Gold", "Platinum"];
function raceMedal(r, won, failed) {
  switch (miniMode.id) {
    case "endless":
      return [200, 600, 1100, 2200].filter((n) => raceDistance(r) >= n).length;
    case "rush":
      return [3, 7, 12, 16].filter((n) => r.passes >= n).length;
    case "elim":
      return !r.index
        ? 0
        : won
          ? r.collisions === 0 && r.hits === r.index
            ? 4
            : 3
          : r.elapsed >= 40
            ? 2
            : r.elapsed >= 20
              ? 1
              : 0;
    case "delivery":
      return failed
        ? 0
        : 1 +
            Number(!r.collisions) +
            Number(r.elapsed < 60) +
            Number(r.elapsed < 55);
    default:
      if (failed) return 0;
      if (!won) return r.place === 2 ? 2 : 1;
      if (r.hits === r.gates.length && !r.collisions) return 4;
      return r.hits >= r.gates.length * 0.75 ? 3 : 2;
  }
}
const dailyPools = [
  [
    [
      "Juara Sprint dengan 8 gerbang",
      1,
      2000,
      (r, won, id) => +(id === "sprint" && won && r.hits === 8),
      "sprint",
    ],
    ["Salip rapat (near miss)", 10, 1500, (r) => r.near, "rush"],
    [
      "Finis Downhill di bawah 75 detik",
      1,
      2500,
      (r, won, id) => +(id === "downhill" && r.d >= r.finish && r.elapsed < 75),
      "downhill",
    ],
  ],
  [
    [
      "Antar semua paket dan finis",
      1,
      2000,
      (r, won, id) => +(id === "delivery" && won),
      "delivery",
    ],
    [
      "Salip kendaraan di Traffic Rush",
      20,
      1500,
      (r, won, id) => (id === "rush" ? r.passes : 0),
      "rush",
    ],
    [
      "Juara Elimination",
      1,
      2500,
      (r, won, id) => +(id === "elim" && won),
      "elim",
    ],
  ],
  [
    [
      "Finis Time Attack",
      1,
      2000,
      (r, won, id) => +(id === "time" && won),
      "time",
    ],
    ["Lewati gerbang emas", 18, 1500, (r) => r.totalHits, "sprint"],
    [
      "Tempuh 1 km sekali Endless Ride",
      1,
      2500,
      (r, won, id) => +(id === "endless" && raceDistance(r) >= 1000),
      "endless",
    ],
  ],
];
function todayRace(now = new Date()) {
  const day = Math.floor(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000,
  );
  const career = historyBike.midnight;
  career.firstDay ??= day;
  if (career.daily?.day !== day)
    career.daily = { day, counts: [0, 0, 0], bonus: false };
  return {
    daily: career.daily,
    tasks:
      dailyPools[
        (((day - career.firstDay) % dailyPools.length) + dailyPools.length) %
          dailyPools.length
      ],
  };
}
function payDaily(r, won) {
  const { daily, tasks } = todayRace();
  let paid = 0;
  tasks.forEach(([, goal, reward, amount], i) => {
    if (daily.counts[i] === goal) return;
    daily.counts[i] = Math.min(
      goal,
      daily.counts[i] + amount(r, won, miniMode.id),
    );
    if (daily.counts[i] === goal) paid += reward;
  });
  if (!daily.bonus && tasks.every((task, i) => daily.counts[i] === task[1])) {
    daily.bonus = true;
    paid += 5000;
  }
  return paid;
}
function dailyCount() {
  const { daily, tasks } = todayRace();
  return tasks.filter((task, i) => daily.counts[i] === task[1]).length;
}
function careerPage() {
  const { daily, tasks } = todayRace();
  const rank = rankIndex(),
    next = riderRanks[rank + 1];
  raceScreen(
    "Tantangan harian",
    '<p class="racePath">' +
      riderRanks[rank][1] +
      " · " +
      pointsText(historyBike.midnight.xp) +
      " XP</p>" +
      (next
        ? "<small>" +
          pointsText(next[0]) +
          " XP → " +
          next[1] +
          " · Cat " +
          next[2] +
          "</small>"
        : "") +
      '<div id="dailyTasks">' +
      tasks
        .map(
          ([title, goal, reward], i) =>
            "<button><span>" +
            title +
            "<small>" +
            daily.counts[i] +
            " / " +
            goal +
            "</small></span><b>" +
            (daily.counts[i] === goal ? "✓" : "+" + pointsText(reward)) +
            "</b></button>",
        )
        .join("") +
      '</div><p class="racePath">' +
      (daily.bonus ? "✓ Bonus diterima" : "Selesaikan ketiganya") +
      " · +5.000 poin</p>" +
      "<small>Ketuk tantangan untuk memilih mode. Hadiah otomatis masuk saat hasil balapan keluar. Berganti pukul 00.00 waktu perangkat.</small>" +
      '<div class="medalBoard">' +
      miniModes
        .map(
          (m) =>
            "<span>" +
            m.title +
            "</span><b>" +
            (medalNames[m.record.medal] || "—") +
            "</b>",
        )
        .join("") +
      "</div>",
    [["raceMore", "Kembali", raceLobby]],
  );
  Array.from($("dailyTasks").children).forEach(
    (b, i) =>
      (b.onclick = () => {
        miniMode = miniModes.find((m) => m.id === tasks[i][4]);
        raceLobby();
      }),
  );
}
function creditRace(r, won, failed) {
  const record = miniMode.record;
  const tier = raceMedal(r, won, failed);
  record.medal = Math.max(record.medal || 0, tier);
  const daily = payDaily(r, won);
  const xp = Math.round(r.points / 6) + (won ? 75 : 0);
  historyBike.midnight.xp += xp;
  raceBook.total += r.points + daily;
  return { tier, daily, xp };
}
function scoreCard(r, bonus, prize, personal) {
  const { tier, daily, xp } = prize,
    id = miniMode.id;
  const main =
    id === "rush"
      ? ["Salipan", r.passes]
      : id === "delivery"
        ? ["Paket", r.hits + "/3"]
        : id === "endless"
          ? ["Putaran", r.lap]
          : [
              "Gerbang emas",
              id === "elim" && !r.index
                ? "—"
                : r.hits + "/" + (id === "elim" ? r.index : r.gates.length),
            ];
  const rows = [
    main,
    ["Near miss", r.near],
    ["Kecepatan puncak", r.top + " km/jam"],
    ["Benturan", r.collisions],
  ];
  if (id !== "rush")
    rows.push(
      ["Kombo ×" + r.bestStreak, "+" + r.combo],
      ["Bonus finis dan waktu", "+" + bonus],
    );
  rows.push([r.level.label + " ×" + r.level.mult, pointsText(r.points)]);
  if (daily) rows.push(["Hadiah harian", "+" + pointsText(daily)]);
  return (
    '<div class="racePath">' +
    miniMode.title +
    " · " +
    raceClock(r.elapsed) +
    (personal && id !== "time" ? " · Rekor baru" : "") +
    "</div>" +
    '<div class="raceAward"><span class="raceResult">+' +
    (r.points + daily) +
    " poin</span><b>+" +
    xp +
    " XP</b></div>" +
    '<div class="medalBoard">' +
    (tier
      ? '<strong>Medali</strong><strong class="tier' +
        tier +
        '">◆ ' +
        medalNames[tier] +
        "</strong>"
      : "") +
    rows
      .map(([key, value]) => "<span>" + key + "</span><b>" + value + "</b>")
      .join("") +
    "</div>"
  );
}
