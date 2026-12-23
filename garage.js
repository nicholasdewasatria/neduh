// Earned points never go down. Only the cost of permanent unlocks is debited.
const riderRanks = [
  [0, "Rookie"],
  [5000, "Street Rider"],
  [15000, "Night Rider"],
  [30000, "Rain Rider"],
  [60000, "Midnight Rider"],
  [100000, "Jogja Legend"],
];
const locker = (historyBike.locker ??= {
  spent: 0,
  owned: [],
  gear: {},
  edanMeters: historyBike.meters || 0,
  perfect: false,
});
const pointsText = (n) => n.toLocaleString("id-ID");
function balancePts() {
  return raceBook.total - locker.spent;
}
function rankIndex() {
  return riderRanks.findLastIndex(([goal]) => raceBook.total >= goal);
}
const awardsList = () => [
  ["Perfect Run", "Juara 1 dengan semua gerbang emas", locker.perfect],
  [
    "Under 43",
    "Sprint Jakal di bawah 43 detik",
    raceBook.fast > 0 && raceBook.fast < 43,
  ],
  [
    "Anak Jakal",
    Math.min(raceBook.wins, 10) + " / 10 kemenangan Sprint Jakal",
    raceBook.wins >= 10,
  ],
  [
    "Setia Sama EDAN",
    Math.floor(locker.edanMeters / 1000) + " / 100 km dengan EDAN",
    locker.edanMeters >= 100000,
  ],
];
const stockParts = [
  {
    id: "stock",
    slot: "paint",
    name: "Bawaan EDAN",
    price: 0,
    color: "#202433",
    desc: "Warna dari misi EDAN",
  },
  {
    id: "lagoon",
    slot: "paint",
    name: "Hijau toska",
    price: 1000,
    color: "#13bca1",
    desc: "Cat bodi EDAN",
  },
  {
    id: "pearl",
    slot: "paint",
    name: "Putih mutiara",
    price: 1000,
    color: "#eee6d4",
    desc: "Cat bodi EDAN",
  },
  {
    id: "berry",
    slot: "paint",
    name: "Merah marun",
    price: 1000,
    color: "#ca335d",
    desc: "Cat bodi EDAN",
  },
];
styleBike();
const shopBtn = document.createElement("button");
shopBtn.id = "openGarage";
shopBtn.innerHTML =
  '<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" d="M3 21V8l9-5 9 5v13M7 21V11h10v10M7 15h10M7 19h10"/></svg>Garasi';
startMini.after(shopBtn);
const shop = document.createElement("dialog");
shop.id = "bikeShop";
shop.setAttribute("aria-label", "Garasi");
shop.innerHTML = `<div class="shopHead"><div>Garasi <small id="shopLevel"></small></div><button id="shopClose" aria-label="Kembali ke menu">✕</button></div>
<div class="shopBalance"><b id="availablePts"></b><small id="rankGoal"></small></div>
<div id="rankLine"><i></i></div>
<div id="showroom"></div>
<nav id="shopTabs"></nav>
<section id="stockList"></section>
<div id="checkout"><div id="shopMsg" role="status"></div><button id="getPart"></button></div>`;
game.append(shop);
const shopSections = ["Modifikasi", "Prestasi"];
let shopPage = 0,
  choice,
  confirming = false;
function ownedPart(part) {
  return !part.price || locker.owned.includes(part.id);
}
function wearing(part) {
  return (locker.gear[part.slot] || "stock") === part.id;
}
function shopOpen() {
  shopPage = 0;
  shop.showModal();
  changeShelf(0);
}
shopBtn.onclick = shopOpen;
$("shopClose").onclick = () => shop.close();
function changeShelf(index) {
  shopPage = index;
  confirming = false;
  choice = stockParts.find(wearing);
  renderStore();
  $("stockList").scrollTop = 0;
}
function updateShopHead() {
  const i = rankIndex(),
    next = riderRanks[i + 1]?.[0],
    start = riderRanks[i][0];
  $("shopLevel").textContent = "Lv. " + (i + 1) + " · " + riderRanks[i][1];
  $("availablePts").textContent = pointsText(balancePts()) + " poin";
  $("rankGoal").textContent =
    pointsText(raceBook.total) +
    (next ? " / " + pointsText(next) : " poin karier");
  $("rankLine").firstChild.style.width =
    (next ? (100 * (raceBook.total - start)) / (next - start) : 100) + "%";
}
function renderStore(message = "") {
  updateShopHead();
  const medals = shopSections[shopPage] === "Prestasi";
  $("shopTabs").innerHTML = shopSections
    .map(
      (s, i) =>
        '<button aria-pressed="' + (i === shopPage) + '">' + s + "</button>",
    )
    .join("");
  Array.from($("shopTabs").children).forEach(
    (btn, i) => (btn.onclick = () => changeShelf(i)),
  );
  $("checkout").hidden = medals;
  const body = $("stockList"),
    top = body.scrollTop;
  body.replaceChildren();
  if (medals) {
    for (const [title, goal, done] of awardsList().sort(
      (a, b) => Number(b[2]) - Number(a[2]),
    )) {
      const row = document.createElement("div");
      row.className = "stockRow" + (done ? " won" : "");
      row.innerHTML =
        "<i>" +
        (done ? "★" : "☆") +
        "</i><span>" +
        title +
        "<small>" +
        goal +
        "</small></span>";
      body.append(row);
    }
    return;
  }
  for (const part of stockParts) {
    const btn = document.createElement("button");
    btn.className = "stockRow";
    btn.dataset.item = part.id;
    btn.setAttribute("aria-pressed", choice === part);
    btn.innerHTML =
      '<i style="background:' +
      part.color +
      '"></i><span>' +
      part.name +
      "<small>" +
      part.desc +
      "</small></span><b>" +
      (wearing(part)
        ? "Dipakai"
        : ownedPart(part)
          ? "Milikmu"
          : pointsText(part.price) + " pt") +
      "</b>";
    btn.onclick = () => {
      choice = part;
      confirming = false;
      renderStore();
    };
    body.append(btn);
  }
  body.scrollTop = top;
  const buy = $("getPart"),
    cost = ownedPart(choice) ? 0 : choice.price,
    gap = cost - balancePts();
  buy.disabled = wearing(choice) || gap > 0;
  buy.textContent = wearing(choice)
    ? "Dipakai"
    : gap > 0
      ? "Terkunci"
      : !cost
        ? "Pakai"
        : confirming
          ? "Ya, beli"
          : "Beli · " + pointsText(cost);
  $("shopMsg").textContent =
    message ||
    (gap > 0
      ? "Kurang " + pointsText(gap) + " poin"
      : confirming
        ? "Beli " + choice.name + " seharga " + pointsText(cost) + " poin?"
        : choice.name);
}
$("getPart").onclick = () => {
  const cost = ownedPart(choice) ? 0 : choice.price;
  if (wearing(choice) || cost > balancePts()) return;
  if (cost && !confirming) {
    confirming = true;
    renderStore();
    return;
  }
  confirming = false;
  const prev = JSON.stringify(locker);
  if (cost) {
    locker.spent += cost;
    locker.owned.push(choice.id);
  }
  locker.gear[choice.slot] = choice.id;
  if (!saveBike()) {
    Object.assign(locker, JSON.parse(prev));
    renderStore("Gagal menyimpan. Saldo tetap.");
    return;
  }
  styleBike();
  renderStore(choice.name + " dipakai");
};
