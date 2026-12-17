// Night shop counter inside the existing northeast building.
let shopping = false,
  porch = false,
  selection = -1;
const snacks = ["Roti cokelat", "Susu stroberi", "Bintang kaca"];
const descriptions = [
  "Roti masih hangat dari oven.",
  "Susu dingin, hujan di luar makin deras.",
  "Bintang kaca kini menemanimu. Atur di Pengaturan.",
];
box(13, 0.16, -13, 7.96, 0.12, 7.96, 0x6299a1);
box(13, 3.85, -13, 7.96, 0.15, 7.96, 0x256375);
box(13, 0.2, -16.83, 7.8, 3.7, 0.15, 0x163b53);
for (const a of [-1, 1]) {
  box(13 + a * 3.84, 0.2, -13, 0.18, 3.7, 7.8, 0x335265);
  box(13 + a * 1.88, 3.76, -13, 0.32, 0.09, 6.9, white);
  const x = 13 + a * 2.49;
  box(x, 0.3, -15.8, 2.25, 2.86, 0.27, 0x4f7791);
  box(x, 3.1, -15.55, 2.3, 0.2, 0.49, cyan);
  for (let j = 0; j < 4; j++) {
    const h = 0.58 + j * 0.63;
    box(x, h, -15.44, 2.23, 0.09, 0.65, cream);
    for (let k = 0; k < 7; k++) {
      const u = x - 0.91 + k * 0.3;
      box(
        u,
        h + 0.09,
        -15.45,
        0.235,
        0.41,
        0.25,
        [pink, 0xffb536, 0x2fb5af, 0xfef3bf][(k + j) % 4],
      );
      box(u, h + 0.22, -15.32, 0.2, 0.105, 0.024, white);
      box(u, h + 0.5, -15.45, 0.14, 0.067, 0.15, 0xffdead);
    }
  }
  box(x, 0.2, -12.65, 1.42, 1.37, 2.6, 0x347585);
  for (let j = 0; j < 3; j++) {
    box(x, 0.55 + j * 0.5, -11.23, 1.42, 0.084, 0.4, cream);
    for (let k = 0; k < 5; k++)
      box(
        x - 0.54 + k * 0.27,
        0.64 + j * 0.5,
        -11.27,
        0.22,
        0.31,
        0.28,
        [gold, pink, cream][j],
      );
  }
}
sign(13, 3.43, -16.48, "NEDUH", 0xb02852, 0.092);
box(13, 0.22, -12.85, 3.77, 1.04, 0.88, 0x21616c);
box(13, 1.1, -12.85, 3.79, 0.08, 0.9, cyan);
box(13, 1.26, -12.85, 3.85, 0.12, 1, 0xffcb8b);
box(14.15, 1.38, -12.98, 0.74, 0.52, 0.34, ink);
box(14.15, 1.46, -12.8, 0.58, 0.33, 0.04, 0x55e4cf);
box(14.15, 1.59, -12.77, 0.34, 0.05, 0.025, white);
// Shopkeeper with striped apron
box(13, 0.88, -13.73, 0.78, 1, 0.44, 0xc23758);
box(13, 1.56, -13.5, 0.76, 0.095, 0.05, cream);
box(13, 1.88, -13.73, 0.68, 0.63, 0.63, 0xffb37d);
box(13, 2.4, -13.73, 0.76, 0.23, 0.72, 0x32223b);
box(13, 2.61, -13.7, 0.79, 0.12, 0.89, 0x218689);
for (const a of [-1, 1]) {
  box(13 + a * 0.15, 2.15, -13.4, 0.06, 0.1, 0.034, ink);
  box(13 + a * 0.45, 1.4, -13.53, 0.19, 0.35, 0.56, 0xffb780);
  box(13 + a * 0.23, 2.06, -13.402, 0.106, 0.04, 0.02, 0xf4766d);
}
box(13, 2, -13.4, 0.11, 0.04, 0.025, 0x994237);
const interior = batch();
interior.position.z = corners.shop[1];
interior.visible = false;
const products = [];
for (let i = 0; i < 3; i++) {
  const z = -12.72;
  if (!i) {
    box(13, 1.38, z, 0.7, 0.07, 0.52, white);
    box(13, 1.45, z, 0.54, 0.18, 0.36, 0xd1813e);
    box(13, 1.63, z, 0.43, 0.06, 0.32, 0x894328);
    for (const a of [-1, 0, 1])
      box(13 + a * 0.14, 1.69, z, 0.064, 0.03, 0.076, cream);
  } else if (i === 1) {
    box(13, 1.38, z, 0.29, 0.5, 0.32, 0xff6689);
    box(13, 1.87, z, 0.29, 0.1, 0.2, white);
    box(13, 1.53, z + 0.16, 0.2, 0.16, 0.02, cream);
    box(13, 1.56, z + 0.18, 0.11, 0.1, 0.02, pink);
  } else {
    for (const a of [-1, 1]) {
      box(13, 1.38, z, 0.36, 0.09, 0.36, 0x407596);
      box(13 + a * 0.09, 1.62, z, 0.06, 0.065, 0.06, cyan);
    }
    box(13, 1.47, z, 0.058, 0.4, 0.066, lamp);
    box(13, 1.65, z, 0.35, 0.054, 0.064, lamp);
    box(13, 1.59, z, 0.16, 0.16, 0.15, white);
  }
  products.push(batch());
  products[i].position.z = corners.shop[1];
  products[i].visible = false;
}
function shopView(outside) {
  porch = outside;
  stall.querySelectorAll("[data-order]").forEach((b) => (b.hidden = outside));
  stall.classList.remove("quiet");
  stall.classList.toggle("balcony", outside);
  $("quiet").textContent = "Nikmati hujan";
  angle = aim = outside ? Math.atan2(6.76, -16.35) : 0;
  pitch = outside ? 0.24 : -0.105;
  interior.visible = !outside;
  products.forEach((item, i) => (item.visible = !outside && selection === i));
  $("lookOut").textContent = outside ? "Dalam toko" : "Ke teras";
  $("orderText").textContent =
    selection < 0
      ? outside
        ? "Teras minimarket"
        : "Selamat datang di minimarket!"
      : descriptions[selection];
  mirrorTick = -1;
}
