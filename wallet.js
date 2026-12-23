const citySave = "neduh.city.v1",
  account = {
    cash: 1_000_000_000,
    fuel: 10,
    reserve: 0,
    checks: 0,
    awards: [],
    bag: [],
    log: [],
    month: Math.floor(Date.now() / 2592000000),
  };
try {
  Object.assign(account, JSON.parse(localStorage.getItem(citySave) || "{}"));
} catch {}
let casualRideMode = false,
  fueling = false,
  lastCityTick = -1,
  lastFuelSave = 0;
const rupiah = (n) => "Rp" + Math.round(n).toLocaleString("id-ID");
function citySaveNow() {
  try {
    localStorage.setItem(citySave, JSON.stringify(account));
  } catch {
    say("Penyimpanan perangkat tidak tersedia");
  }
}
addEventListener("pagehide", citySaveNow);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) citySaveNow();
});
function payment(amount, name) {
  if (account.cash + amount < 0) {
    say("Saldo kurang");
    return false;
  }
  account.cash += amount;
  account.log.unshift(
    name + " · " + (amount > 0 ? "+" : "−") + rupiah(Math.abs(amount)),
  );
  account.log.length = Math.min(8, account.log.length);
  citySaveNow();
  return true;
}
function honor(name) {
  if (account.awards.includes(name)) return;
  account.awards.push(name);
  payment(100000, name);
  chime(true);
}
if (account.month < Math.floor(Date.now() / 2592000000)) {
  account.month = Math.floor(Date.now() / 2592000000);
  payment(3000000, "Uang bulanan");
}
const walletButton = document.createElement("button");
walletButton.id = "saldo";
walletButton.setAttribute("aria-label", "Ponsel dan saldo");
walletButton.title = "Ponsel · Dompet";
rate.after(walletButton);
const fuelBar = document.createElement("div");
fuelBar.id = "fuelBar";
fuelBar.innerHTML =
  '<meter min="0" max="12" low="2.4" high="6" optimum="12"></meter><span></span>';
bikeHud.append(fuelBar);
const cityAction = document.createElement("button");
cityAction.id = "cityAction";
cityAction.hidden = true;
game.append(cityAction);
function cityPanel(title, copy = "") {
  pauseWalk();
  gas = brake = false;
  options.hidden = true;
  entries.hidden = false;
  titleText.textContent = title;
  entries.innerHTML = copy;
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
}
function cityChoice(label, fn, emphasis = false) {
  const b = document.createElement("button");
  b.textContent = label;
  b.onclick = fn;
  if (emphasis) b.className = "cityPrimary";
  entries.append(b);
  return b;
}
function cityPhone() {
  cityPanel(
    "Ponsel",
    '<div class="balance">Dompet<strong>' +
      rupiah(account.cash) +
      "</strong>" +
      activeMotor.name +
      " · " +
      (casualRideMode ? "∞" : account.fuel.toFixed(3) + " / 12 L") +
      " · " +
      account.reserve +
      " jeriken</div>",
  );
  if (!runBike) cityChoice("Misi utama", bookMission, true);
  if (!mounted && bikeNear())
    cityChoice("Naik " + activeMotor.name, mountBike, true);
  cityChoice("Peta & GPS", mapOpen);
  if (!casualRideMode) cityChoice("Living Jogja · Kejadian", livingBook);
  cityChoice(
    account.tips === false ? "Aktifkan bantuan" : "Matikan bantuan",
    toggleAssist,
  );
  if (!runBike) !introActive() && cityChoice("Misi tambahan", jobBoard);
  cityChoice("Petunjuk & foto", clueBook);
  if (quest.chapter === 8)
    cityChoice("Free Roam · waktu & hujan", freeSettings);
  cityChoice("Dompet · transaksi", () =>
    cityPanel(
      "Dompet",
      "<p>" +
        rupiah(account.cash) +
        "</p>" +
        account.log.map((x) => "<p>" + escapeCity(x) + "</p>").join(""),
    ),
  );
  cityChoice("Tas & pencapaian", () =>
    cityPanel(
      "Koleksi",
      "<p>" +
        [...account.bag, ...account.awards].map(escapeCity).join("<br>") +
        "</p>",
    ),
  );
  if (!casualRideMode && (mounted || bikeNear()))
    cityChoice(activeMotor.name + " · bantuan bensin", fuelHelp);
  if (!mounted)
    cityChoice("Karakter", () => {
      panel.close();
      openLook();
    });
  if (!mounted && !introActive()) cityChoice("Jurnal sampingan", journal);
}
function escapeCity(val) {
  return String(val).replaceAll("&", "&amp;").replaceAll("<", "&lt;");
}
walletButton.onclick = cityPhone;
action("cityKey", "Ponsel", cityPhone);
function fuelHelp() {
  if (account.fuel >= 12) return say("Tangki penuh");
  cityPanel(
    "Bantuan " + activeMotor.name,
    "<p>AB 5033 UY · " + account.fuel.toFixed(3) + " L</p>",
  );
  function deliver(reserve) {
    if (!reserve && !payment(-15000, "Antar bensin")) return;
    if (reserve) account.reserve--;
    account.fuel = Math.min(12, account.fuel + 1);
    citySaveNow();
    panel.close();
    say("Bensin ditambahkan");
  }
  if (account.reserve) cityChoice("Pakai jeriken · 1 L", () => deliver(true));
  cityChoice("Antar 1 L · Rp15.000", () => deliver(false));
  cityChoice("GPS · SPBU terdekat", () => {
    setGPS([...pumps].sort((a, b) => distanceTo(a) - distanceTo(b))[0]);
    panel.close();
  });
}
function fuelStation(pump) {
  if (casualRideMode) return say("Motoran Santai · bensin tak terbatas");
  if (Math.hypot(bikePin.x - pump[0], bikePin.z - pump[1]) > 7)
    return say("Parkir motor di dekat pompa");
  if (Math.abs(speedBike) > 1) return say("Berhenti di dekat pompa");
  if (cruise) exitCruise();
  speedBike = 0;
  cityPanel(
    pump[2],
    '<div class="balance stationCard"><span><canvas id="fuelLogo" width="64" height="60" aria-hidden="true"></canvas> PERTAMINA</span>' +
      activeMotor.name +
      " · AB 5033 UY<strong>" +
      account.fuel.toFixed(3) +
      " / 12 L</strong>" +
      rupiah(account.cash) +
      '</div><div class="gpsBar"><select aria-label="Jenis BBM" id="fuelGrade">' +
      grades
        .map(
          ([name, price]) =>
            '<option value="' +
            price +
            '">' +
            name +
            " · " +
            rupiah(price) +
            "/L</option>",
        )
        .join("") +
      '</select></div><div class="gpsBar" id="fuelQty"></div><p id="quote" aria-live="polite"></p>',
  );
  fuelMark($("fuelLogo").getContext("2d"), 0, 0, 64);
  const grade = $("fuelGrade");
  let amount = Infinity,
    litres,
    cost;
  function quote() {
    grade.style.borderLeftColor = grades[grade.selectedIndex][2];
    for (const b of $("fuelQty").children)
      b.setAttribute("aria-pressed", String(+b.value === amount));
    litres = Math.min(12 - account.fuel, amount / +grade.value);
    cost = Math.round(litres * grade.value);
    $("quote").textContent = litres.toFixed(3) + " L · " + rupiah(cost);
    fill.disabled = !litres || cost > account.cash;
  }
  for (const a of [10000, 20000, 50000, Infinity]) {
    const b = cityChoice(a === Infinity ? "Full" : a / 1000 + "K", () => {
      amount = a;
      quote();
    });
    b.value = String(a);
    $("fuelQty").append(b);
  }
  const fill = cityChoice(
    "Isi bensin",
    () => {
      if (fueling || !litres || account.cash < cost) return;
      const before = account.fuel,
        kind = grades[grade.selectedIndex][0];
      const remount = mounted;
      if (remount) parkBike();
      fueling = true;
      bikeTone(74, 0.6, 0.09);
      updateEngine();
      cityPanel(
        "Mengisi " + activeMotor.name,
        '<progress id="fillMeter" max="1"></progress><p id="filled"></p>',
      );
      const start = performance.now(),
        meter = $("fillMeter");
      function pumpFrame() {
        if (!panel.open || !meter.isConnected) {
          fueling = false;
          return;
        }
        const f = Math.min(1, (performance.now() - start) / 3000);
        meter.value = f;
        $("filled").textContent =
          (litres * f).toFixed(3) + " L · " + rupiah(cost * f);
        if (f < 1) return requestAnimationFrame(pumpFrame);
        fueling = false;
        account.fuel = Math.min(12, before + litres);
        account.checks++;
        payment(-cost, kind);
        if (account.fuel >= 11.99999) honor("Full Tank");
        if (before <= 0.12) honor("Nyaris Mogok");
        if (account.checks === 20) honor("Langganan SPBU");
        panel.close();
        chime(true);
        if (remount) mountBike();
        say(kind + " · " + rupiah(cost));
        if (stageIs("pump")) advance("Struk SPBU");
      }
      requestAnimationFrame(pumpFrame);
    },
    true,
  );
  if (!mounted && bikeNear()) cityChoice("Naik " + activeMotor.name, mountBike);
  grade.onchange = quote;
  quote();
  cityChoice("Jeriken 1 L · Rp15.000", () => {
    if (account.cash >= 15000) {
      account.reserve++;
      payment(-15000, "Jeriken");
      panel.close();
      say("Jeriken masuk tas");
    }
  });
}
function studentShop(i) {
  if (mounted) parkBike();
  if (!i) {
    cityPanel("Kostan Ungu", "<p>Parkiran · Kamar 07</p>");
    if (bikeNear()) cityChoice("Naik " + activeMotor.name, mountBike, true);
    cityChoice("Duduk di kamar", roomView);
    cityChoice("Ganti pakaian", () => {
      panel.close();
      openLook();
    });
    cityChoice("Istirahat sampai tengah malam", () => {
      timeOffset = (timeOffset + 1440 - nightMinutes()) % 1440;
      panel.close();
      say("00.00 · Kostan Ungu");
    });
    cityChoice("Simpan progres", () => {
      checkpoint();
      citySaveNow();
      panel.close();
      say("Tersimpan");
    });
    return;
  }
  cityPanel(
    i === 1 && stageIs("snack") ? "Pilih camilan" : studentStops[i][2],
    "<p>" + rupiah(account.cash) + "</p>",
  );
  if (bikeNear()) cityChoice("Naik " + activeMotor.name, mountBike);
  for (const [item, price] of i === 1
    ? [
        ["Kopi susu", 18],
        ["Americano", 15],
        ["Cappuccino", 20],
        ["Matcha", 22],
        ["Kentang", 15],
        ["Cireng", 12],
        ["Pisang", 14],
        ["Croissant", 16],
      ]
    : [
        ["Nasi ayam", 15],
        ["Komplit", 20],
        ["Tempe", 3],
        ["Es teh", 4],
        ["Teh hangat", 3],
        ["Jeruk", 5],
      ]) {
    const snack = ["Kentang", "Cireng", "Pisang", "Croissant"].includes(item);
    if (
      (i === 2 && stageIs("chicken") && price < 15) ||
      (i === 1 && ((stageIs("snack") && !snack) || (stageIs("drink") && snack)))
    )
      continue;
    cityChoice(item + " · " + rupiah(price * 1000), () => {
      if (!payment(-price * 1000, item)) return;
      panel.close();
      if (i === 2 && stageIs("chicken")) {
        quest.meal = [item, price * 1000];
        advance("Struk Ayam Rempah · 21");
        performStep("meal");
        return;
      }
      if (i === 1 && (stageIs("drink") || stageIs("snack"))) {
        advance(item);
        if (stageIs("snack")) studentShop(1);
        else chooseSeat();
        return;
      }
      say(item + " · pesanan diterima");
      chime(true);
    });
  }
}
function cityPrompt(label, fn) {
  if (cityAction.textContent !== label) cityAction.textContent = label;
  cityAction.onclick = fn;
  cityAction.hidden = false;
}
function cityTick(distance) {
  if (mounted && !cruise && !runBike && distance) roadBumps(distance);
  if (mounted && !casualRideMode && distance > 0) {
    recordRide(distance);
    // 0.2% to campus, roughly 0.5% to the lookout. No drain when idling.
    const prev = account.fuel;
    account.fuel = Math.max(
      0,
      prev -
        distance *
          (player.y < -650 ? 0.000022 : 0.000036) *
          (0.96 + (0.04 * Math.abs(speedBike)) / 12),
    );
    if (prev > 2.4 && account.fuel <= 2.4)
      say("Bensin menipis · pilih F di peta");
    if ((prev && !account.fuel) || t - lastFuelSave > 5) {
      citySaveNow();
      lastFuelSave = t;
    }
  }
  if (t - lastCityTick < 0.12 && lastCityTick >= 0) return;
  lastCityTick = t;
  const show = eventMode === 2 && !rest && !startMenu.open && !stall.open;
  walletButton.hidden = !show;
  missionTick(show);
  const compact = account.cash === 1e9 ? "Rp1 M" : rupiah(account.cash);
  if (walletButton.textContent !== compact) walletButton.textContent = compact;
  if (mounted && !rideQuiet) {
    fuelBar.firstChild.value = casualRideMode ? 12 : account.fuel;
    fuelBar.lastChild.textContent = casualRideMode
      ? "∞"
      : (account.fuel / 0.12).toFixed(1) + "%";
  }
  cityAction.hidden = true;
  if (
    !show ||
    cruise ||
    runBike ||
    panel.open ||
    drawer.open ||
    cinemaAt !== null ||
    activeQuest >= 0
  )
    return;
  const pump = pumps.find((p) => distanceTo(p) < 5.5);
  if (
    pump &&
    !casualRideMode &&
    Math.abs(speedBike) < 1 &&
    (mounted || Math.hypot(bikePin.x - pump[0], bikePin.z - pump[1]) < 7)
  )
    return cityPrompt(
      stageIs("pump") && account.fuel >= 12 ? "Cek tangki penuh" : "Isi bensin",
      () =>
        stageIs("pump") && account.fuel >= 12
          ? advance("Tangki penuh")
          : fuelStation(pump),
    );
  if (mounted && !casualRideMode && !account.fuel)
    return cityPrompt("Bensin habis · Bantuan", fuelHelp);
  if (Math.abs(speedBike) > 1) return;
  if (offerMission() || offerJob()) return;
  const i = studentStops.findIndex((p) => distanceTo(p) < 3.7);
  if (i >= 0) cityPrompt(studentStops[i][2], () => studentShop(i));
}
// Localized bumps and roadwork keep a clear lane on the right.
const hazardSectors = [];
const roadHazards = [
  [-202, 0],
  [-343, 1],
  [-463, 2],
  [-535, 0],
  [-628, 0],
  [-788, 1],
  [-914, 2],
];
for (const [z, kind] of roadHazards) {
  const x = ridge(z),
    y = elevation(z);
  sector(
    x,
    z,
    () => {
      if (!kind) {
        for (let i = -5; i <= 5; i++)
          box(x + i * 0.9, y + 0.025, z, 0.9, 0.085, 0.68, i % 2 ? gold : ink);
      } else if (kind === 1) {
        for (let i = -1; i <= 1; i++)
          box(
            x - 2 + i * 0.65,
            y + 0.04,
            z,
            0.66,
            0.04,
            1.6 - Math.abs(i) * 0.6,
            0x171f33,
          );
      } else {
        for (let i = 0; i < 4; i++) {
          box(x - 4 + i, y - 0.13, z, 0.42, 0.92, 0.5, 0xff6226);
          box(x - 4 + i, y + 0.43, z, 0.45, 0.15, 0.53, white);
        }
        box(x - 2.5, y + 0.85, z, 4, 0.16, 0.24, gold);
      }
    },
    10,
  );
  hazardSectors.push(northParts.at(-1));
}
let bumpUntil = 0;
function roadBumps(distance) {
  if (t < bumpUntil || speedBike < 3) return;
  for (const [z, kind] of roadHazards) {
    if (Math.abs(player.y - z) > distance + 0.35) continue;
    const u = player.x - ridge(z);
    if (
      (kind === 1 && Math.abs(u + 2) > 1.3) ||
      (kind === 2 && (u > -0.45 || u < -4.55))
    )
      continue;
    speedBike *= kind === 2 ? 0.17 : kind ? 0.48 : 0.68;
    bumpUntil = t + 0.8;
    say(
      [
        "Polisi tidur · pelankan",
        "Lubang · hindari sisi kiri",
        "Perbaikan jalan · lewat sisi timur",
      ][kind],
      1200,
    );
    break;
  }
}

function kiosk(stop) {
  cityPanel(stop[2], "<p>Bensin eceran · 1 liter</p>");
  cityChoice(stop[3], () => {
    panel.close();
    visitStop(stop, true);
  });
  cityChoice("Beli botol cadangan · Rp15.000", () => {
    if (account.cash < 15000) return;
    account.reserve++;
    payment(-15000, "Bensin eceran");
    panel.close();
    say("Bensin cadangan masuk tas");
  });
}
