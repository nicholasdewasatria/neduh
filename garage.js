// Earned points never go down. Only the cost of permanent unlocks is debited.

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
  return riderRanks.findLastIndex(([goal]) => historyBike.midnight.xp >= goal);
}
const awardsList = () => [
  [
    "Raja Kaliurang",
    "Juara 1 di Downhill Kaliurang",
    historyBike.downhillRace.wins > 0,
  ],
  [
    "Lawan Waktu",
    "Finis Time Attack dalam 45 detik",
    historyBike.timeRace.wins > 0,
  ],
  [
    "Kolektor",
    collection.filter(ownedPart).length + " / 4 motor",
    collection.every(ownedPart),
  ],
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
  ...riderRanks
    .slice(1)
    .map(([xp, name, paint, color], i) => ({
      id: "rankDye" + i,
      slot: "paint",
      price: 0,
      xp,
      name: paint,
      color,
      desc: name + " · " + pointsText(xp) + " XP",
    })),
  ...tuningKits,
  {
    id: "reset",
    slot: "reset",
    price: 0,
    name: "Standar pabrik",
    desc: "Lepas semua modifikasi EDAN",
    color: "#191b24",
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
<div id="showroom"><canvas id="bikeView" width="592" height="320" aria-label="Geser untuk memutar motor"></canvas><button id="bikeLeft" aria-label="Putar motor ke kiri">‹</button><button id="bikeRight" aria-label="Putar motor ke kanan">›</button><span id="bikeLabel">EDAN · 360°</span></div>
<nav id="shopTabs"></nav>
<section id="stockList"></section>
<div id="checkout"><div id="shopMsg" role="status"></div><button id="getPart"></button></div>`;
game.append(shop);
setupPreview();
const shopSections = ["Motor", "Modifikasi", "Prestasi"];
let shopPage = 0,
  choice,
  confirming = false;
function ownedPart(part) {
  return part.xp
    ? historyBike.midnight.xp >= part.xp
    : !part.price || locker.owned.includes(part.id);
}
function wearing(part) {
  if (part.slot === "motor") return (locker.gear.motor || "edan") === part.id;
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
  choice = (index === 0 ? collection : stockParts).find(wearing);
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
    pointsText(historyBike.midnight.xp) +
    (next ? " / " + pointsText(next) : "") +
    " XP";
  $("rankLine").firstChild.style.width =
    (next ? (100 * (historyBike.midnight.xp - start)) / (next - start) : 100) +
    "%";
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
  $("showroom").hidden = $("checkout").hidden = medals;
  if (!medals) {
    styleBike(
      choice.id === "reset"
        ? { factory: true }
        : { ...locker.gear, motor: undefined, [choice.slot]: choice.id },
    );
    $("bikeLabel").textContent = activeMotor.name + " · 360°";
    previewDirty = true;
  }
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
  for (const part of shopPage === 0 ? collection : stockParts) {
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
          : part.xp
            ? "Terkunci"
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
  if (choice.xp && !ownedPart(choice)) {
    buy.disabled = true;
    buy.textContent = "Terkunci";
    $("shopMsg").textContent = choice.desc;
    return;
  }
  const removable = shopPage !== 0 && wearing(choice) && choice.price > 0;
  buy.disabled = (wearing(choice) && !removable) || gap > 0;
  buy.textContent = removable
    ? "Lepas"
    : wearing(choice)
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
        : choice.name +
          (shopPage === 1 && locker.gear.motor ? " · ganti ke EDAN" : ""));
}
$("getPart").onclick = () => {
  if (choice.xp && !ownedPart(choice)) return;
  const cost = ownedPart(choice) ? 0 : choice.price;
  if (shopPage === 0 && wearing(choice)) return;
  const remove = wearing(choice);
  if ((remove && !choice.price) || cost > balancePts()) return;
  if (cost && !confirming) {
    confirming = true;
    renderStore();
    return;
  }
  confirming = false;
  const prev = JSON.stringify(locker),
    oldPaint = historyBike.paint;
  if (cost) {
    locker.spent += cost;
    locker.owned.push(choice.id);
  }
  if (shopPage === 1) delete locker.gear.motor;
  if (choice.id === "reset") {
    locker.gear = {};
    historyBike.paint = 0;
  } else if (remove || choice.id === "stock" || choice.id === "edan")
    delete locker.gear[choice.slot];
  else locker.gear[choice.slot] = choice.id;
  if (!saveBike()) {
    Object.assign(locker, JSON.parse(prev));
    historyBike.paint = oldPaint;
    renderStore("Gagal menyimpan. Saldo tetap.");
    return;
  }
  const msg = choice.name + (remove ? " dilepas" : " dipakai");
  if (remove || choice.id === "reset") choice = stockParts.find(wearing);
  renderStore(msg);
};
