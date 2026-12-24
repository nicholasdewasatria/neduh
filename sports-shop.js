const clubStock = [
  ["mint", "racket", "Raket Mint", 0x42ffce, 650],
  ["pink", "racket", "Raket Sakura", 0xff6fa8, 650],
  ["racketIce", "racket", "Raket Biru", 0x716cff, 850],
  ["blueBall", "ball", "Bola Biru Langit", 0x6cdaff, 850],
  ["pinkBall", "ball", "Bola Sakura", 0xff6194, 850],
  ["goldBall", "ball", "Bola Emas", 0xffcd54, 1200],
  ["jade", "jersey", "Jersey Jakal", 0x009985, 1100],
  ["sun", "jersey", "Jersey Jingga", 0xe55a28, 1100],
  ["indigo", "jersey", "Jersey Nila", 0x6340d9, 1300],
  ["fly", "shoe", "Sepatu badminton", 0x36e4bc, 900],
  ["street", "shoe", "Sepatu basket", 0xfe5441, 900],
  ["band", "headband", "Headband", 0xffed98, 450],
  ["wrist", "wrist", "Wristband", 0xff6858, 450],
];
function refreshStreetKit() {
  animateTraveler.dispose();
  animateTraveler = createTraveler(savedLook);
  mirrorTick = -1;
}
function sportsShop(back, confirm = null, msg = "") {
  const s = sportsSave,
    kit = s.kit;
  const apply = (slot, value, item = null) => {
    const old = JSON.stringify(s),
      spent = locker.spent;
    if (item) {
      if (item[4] > balancePts())
        return sportsShop(back, null, "Poin belum cukup.");
      s.owned.push(item[0]);
      locker.spent += item[4];
    }
    if (kit[slot] === value) delete kit[slot];
    else kit[slot] = value;
    if (!saveBike()) {
      Object.assign(s, JSON.parse(old));
      locker.spent = spent;
      return sportsShop(back, null, "Gagal menyimpan. Saldo tetap.");
    }
    refreshStreetKit();
    sportsShop(back, null, item ? "Dibeli dan dipakai." : "Pilihan tersimpan.");
  };
  if (confirm) {
    const [, slot, name, color, cost] = confirm;
    return clubMenu(
      name,
      "Beli dan pakai seharga " + pointsText(cost) + " poin?",
      [
        [
          "confirmKit",
          "Beli dan pakai",
          "Saldo akhir " + pointsText(balancePts() - cost),
          () => apply(slot, color, confirm),
        ],
        ["cancelKit", "Batal", "", () => sportsShop(back)],
      ],
      () => sportsShop(back),
    );
  }
  const rows = clubStock.map(([id, slot, name, value, price], i) => {
    const owned = s.owned.includes(id),
      used = kit[slot] === value;
    return [
      "kit-" + id,
      name,
      used ? "Lepas" : owned ? "Pakai" : pointsText(price) + " pt",
      () => {
        const scroll = sportDialog.scrollTop;
        if (owned) apply(slot, value);
        else if (balancePts() >= price) return sportsShop(back, clubStock[i]);
        else
          return clubMenu(
            name,
            "Kurang " +
              pointsText(price - balancePts()) +
              " poin. Selesaikan pertandingan untuk menambah saldo.",
            [["shopReturn", "Kembali", "", () => sportsShop(back)]],
            () => sportsShop(back),
          );
        sportDialog.scrollTop = scroll;
      },
    ];
  });
  clubMenu(
    "Sports Shop",
    "Saldo " + pointsText(balancePts()) + " poin" + (msg ? " · " + msg : ""),
    [
      [
        "streetKit",
        "Pakai saat jalan",
        s.street ? "Aktif" : "Nonaktif",
        () => {
          s.street = !s.street;
          if (!saveBike()) s.street = !s.street;
          refreshStreetKit();
          sportsShop(back);
        },
      ],
      [
        "kitNumber",
        "Nomor punggung",
        "No. " + (kit.number || "07") + " · Ganti",
        () => {
          const list = ["07", "11", "23", "45", "99"];
          apply(
            "number",
            list[(list.indexOf(kit.number || "07") + 1) % list.length],
          );
        },
      ],
      ...rows,
    ],
    back,
  );
  clubStock.forEach(([id, slot, , value]) => {
    const row = $("kit-" + id);
    row.style.borderLeft = "7px solid #" + value.toString(16).padStart(6, "0");
    if (kit[slot] === value) row.classList.add("worn");
  });
}
function sportsDay(now = new Date()) {
  const date =
    now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
  if (sportsSave.day?.date !== date)
    sportsSave.day = { date, bird: false, hoop: false };
  return sportsSave.day;
}
function sportHonors() {
  const b = sportsSave.best;
  return [
    ["Pemain kampus", "Selesaikan satu pertandingan", sportsSave.played >= 1],
    ["Kuasai net", "Rally 20 pukulan", b.rally >= 20],
    ["Tepat sasaran", "Kenai lima target smash", b.smash >= 5],
    ["Juara GOR", "Menangkan turnamen", b.cup >= 15],
    ["Tangan panas", "5 tembakan beruntun", sportsSave.streak >= 5],
    ["Keliling lapangan", "Selesaikan Around the World", !!sportsSave.tour],
    [
      "Dua lapangan",
      "Menang badminton dan basket",
      sportsSave.hoopWin && sportsSave.birdWin,
    ],
  ];
}
function recordSports(a, win) {
  const s = sportsSave,
    day = sportsDay(),
    kind = a.g.hoop ? "hoop" : "bird";
  const before = sportHonors()
    .filter((h) => h[2])
    .map((h) => h[0]);
  const perfect = a.basket?.perfect || a.bad?.perfect || 0;
  const bonus = perfect && !day[kind] ? 500 : 0;
  if (perfect) day[kind] = true;
  s.perfect += perfect;
  s.played++;
  if (win) {
    s.wins++;
    s[kind + "Win"] = true;
    if (a.mode.id === "around") s.tour = true;
  }
  s.streak = Math.max(s.streak || 0, a.basket?.best || 0);
  return { bonus, before };
}
function clubAwards(back) {
  const day = sportsDay();
  const detail =
    '<div class="clubHonors">' +
    sportHonors()
      .map(
        ([label, desc, done]) =>
          "<div><strong>" +
          (done ? "★ " : "☆ ") +
          label +
          "</strong><small>" +
          desc +
          "</small></div>",
      )
      .join("") +
    "</div>";
  clubMenu(
    "Prestasi",
    "Harian · 500 poin untuk perfect smash dan 500 untuk perfect shot. Hadiah masuk setelah pertandingan.",
    [
      [
        "dailyBird",
        "Badminton",
        day.bird ? "✓ Tercapai" : "Perfect smash",
        () => clubPick(gyms[0]),
      ],
      [
        "dailyBall",
        "Basket",
        day.hoop ? "✓ Tercapai" : "Perfect shot",
        () => clubPick(gyms[1]),
      ],
    ],
    back,
    detail,
  );
}
