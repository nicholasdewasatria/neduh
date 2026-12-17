// Angkringan: a fixed seat in the same scene, with two viewing directions.
const stall = $("stall");
let savedView;
function sitDown(fresh, cafe = false, shop = false) {
  shopping = shop;
  selection = -1;
  cafeVisit = cafe;
  ordered = false;
  stall.setAttribute(
    "aria-label",
    shop ? "Minimarket" : cafe ? "Kafe Ndalem" : "Angkringan Tugu",
  );
  stall.querySelectorAll("[data-order]").forEach((b, i) => {
    b.hidden = cafe && i !== 1;
    b.textContent = shop
      ? snacks[i]
      : cafe
        ? "Pesan kopi"
        : ["Wedang jahe", "Kopi", "Nasi kucing"][i];
  });
  $("standUp").textContent = shop || cafe ? "Keluar" : "Berdiri";
  savedView = { fps, third, angle, aim, pitch, zoom: zoom.value };
  perspective(true);
  zoom.value = 100;
  angle = aim = Math.PI / 2;
  pitch = -0.13;
  game.classList.add("seated");
  note.hidden = info.hidden = true;
  $("orderText").textContent =
    (fresh ? "★ " + found.size + "/" + spots.length + " · " : "") +
    "Mau pesan apa malam ini?";
  $("lookOut").textContent = "Lihat Tugu";
  if (cafe) {
    cafeSeat(false);
    $("orderText").textContent = "Kafe Ndalem · Lantai dua";
  }
  if (shop) shopView(false);
  stall.showModal();
}
stall.onclose = () => {
  stall.classList.remove("balcony", "quiet");
  cafeVisit = balcony = cafeInterior.visible = coffeeCup.visible = false;
  shopping = porch = interior.visible = false;
  products.forEach((p) => (p.visible = false));
  game.classList.remove("seated");
  perspective(savedView.fps, false, false, savedView.third);
  ({ angle, aim, pitch } = savedView);
  zoom.value = savedView.zoom;
  for (const dish of dishes) dish.visible = false;
};
$("quiet").onclick = () => {
  $("quiet").textContent = stall.classList.toggle("quiet")
    ? "Menu"
    : "Nikmati hujan";
};
$("standUp").onclick = () => stall.close();
function lookAtStall() {
  aim = Math.PI / 2;
  pitch = -0.13;
  $("lookOut").textContent = "Lihat Tugu";
  mirrorTick = -1;
}
$("lookOut").onclick = () => {
  if (shopping) return shopView(!porch);
  if (cafeVisit) return cafeSeat(!balcony);
  if (aim === Math.PI / 2) {
    aim = Math.atan2(-8.36, 16);
    pitch = 0.25;
    $("lookOut").textContent = "Lihat gerobak";
    mirrorTick = -1;
  } else lookAtStall();
};
const dishes = [];
for (let i = 0; i < 3; i++) {
  if (i < 2) {
    box(-7.17, 1.4, 13, 0.22, 0.26, 0.22, i ? 0x60bbab : cream);
    box(-7.17, 1.665, 13, 0.185, 0.01, 0.185, i ? 0x391920 : 0xc96519);
    box(-7.17, 1.47, 12.85, 0.06, 0.12, 0.1, i ? 0x60bbab : cream);
  } else {
    box(-7.25, 1.4, 13, 0.42, 0.035, 0.46, white);
    box(-7.25, 1.44, 13, 0.3, 0.11, 0.38, 0x47834b);
    box(-7.25, 1.55, 13, 0.24, 0.11, 0.31, 0xffefc9);
    box(-7.25, 1.66, 13, 0.18, 0.04, 0.15, 0xd45020);
  }
  const dish = batch();
  dish.position.set(corners.stall[0], 0, corners.stall[1]);
  dish.visible = false;
  dishes.push(dish);
}
const responses = [
  "Wedang jahe hangat. Hati-hati, masih panas.",
  "Kopi tubruk siap. Tunggu ampasnya turun, ya.",
  "Nasi kucing sambal teri. Selamat makan!",
];
stall.querySelectorAll("[data-order]").forEach((button, i) => {
  button.onclick = () => {
    if (shopping) {
      if (i === 2) {
        $("starOption").hidden = false;
        charmToggle.checked = true;
        saveCharm();
      }
      selection = i;
      shopView(false);
      chime(true);
      return;
    }
    if (cafeVisit) {
      ordered = true;
      cafeSeat(balcony);
      $("orderText").textContent = "Kopi tubruk hangat untukmu.";
      return;
    }
    lookAtStall();
    dishes.forEach((dish, j) => (dish.visible = i === j));
    $("orderText").textContent = responses[i];
  };
});
