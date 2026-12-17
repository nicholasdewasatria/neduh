// Upper floor of the corner house. All small props share one batch.
box(-14, 3.19, -14, 9, 0.2, 9, 0x783e32);
box(-14, 6.07, -14, 9, 0.17, 9, 0x733f33);
for (let j = 0; j < 12; j++) {
  box(
    -14,
    3.39,
    -18.125 + j * 0.75,
    9,
    0.02,
    0.73,
    j % 2 ? 0x995636 : 0xaf6d48,
  );
  box(
    -18.35,
    3.39,
    -18.125 + j * 0.75,
    0.25,
    2.69,
    0.735,
    j % 2 ? 0xc48755 : 0xd89c67,
  );
}
box(-14, 3.4, -18.41, 9, 2.7, 0.18, 0xc48755);
for (let y of [4, 4.65, 5.3]) {
  box(-18, y, -14, 0.6, 0.1, 7.6, 0x5d3029);
  for (let j = 0; j < 15; j++) {
    box(
      -17.98,
      y + 0.1,
      -17.4 + j * 0.48,
      0.23,
      0.31,
      0.25,
      [0x38786b, 0xc75c39, cream, 0x594039][j % 4],
    );
    box(-17.98, y + 0.41, -17.4 + j * 0.48, 0.24, 0.05, 0.26, gold);
  }
}
box(-16.52, 3.4, -14, 0.92, 1, 6.9, 0x5c3129);
box(-16.52, 4.4, -14, 1.1, 0.12, 7.1, 0xf2ac68);
for (let j = 0; j < 17; j++)
  box(-16.05, 3.45, -17.2 + j * 0.4, 0.05, 0.89, 0.27, 0xab5935);
for (let z of [-11.4, -14, -16.6]) {
  box(-15.98, 5.63, z, 0.065, 0.55, 0.065, dark);
  box(-15.98, 5.45, z, 0.54, 0.19, 0.54, 0xdf8933);
  box(-15.98, 5.33, z, 0.34, 0.13, 0.34, lamp);
  box(-16.38, 4.52, z, 0.36, 0.37, 0.35, 0x355e64);
  box(-16.38, 4.89, z, 0.36, 0.05, 0.35, cream);
  for (const side of [-1, 1]) {
    box(-16.24, 4.52, z + side * 0.48, 0.19, 0.21, 0.19, white);
    box(-16.24, 4.73, z + side * 0.48, 0.17, 0.018, 0.17, 0x533024);
  }
}
sign(-17.59, 5.01, -14, "KOPI", 0x184c47, 0.124, true);
for (let z of [-11.4, -16.5, -14]) {
  box(-13.66, 3.4, z, 0.14, 0.79, 0.14, ink);
  box(-13.66, 4.19, z, 1.55, 0.13, 1.32, 0xb16a42);
  for (const a of [-1, 1]) {
    box(-13.66, 3.41, z + a * 0.94, 0.71, 0.47, 0.53, 0x31554b);
    box(-13.66, 3.88, z + a * 1.19, 0.71, 0.66, 0.08, 0x306958);
  }
}
const cafeInterior = batch();
cafeInterior.position.z = corners.cafe[1];
cafeInterior.visible = false;
// Coffee cup with a loop handle and a saucer.
box(0, 0, 0, 0.42, 0.035, 0.42, cream);
box(0, 0.035, 0, 0.26, 0.25, 0.26, 0x38908b);
box(0, 0.286, 0, 0.25, 0.014, 0.25, 0x56291a);
box(0, 0.301, 0, 0.09, 0.012, 0.08, 0xe8b98b);
box(0, 0.12, -0.165, 0.07, 0.1, 0.095, 0x38908b);
const coffeeCup = batch();
coffeeCup.visible = false;
let cafeVisit = false,
  balcony = false,
  ordered = false;
function cafeSeat(outside) {
  balcony = outside;
  stall.classList.toggle("balcony", outside);
  stall.classList.remove("quiet");
  $("quiet").textContent = "Nikmati hujan";
  angle = aim = outside ? Math.atan2(-11.2, -11.5) : Math.PI / 2;
  pitch = outside ? 0.087 : -0.22;
  cafeInterior.visible = !outside;
  coffeeCup.visible = ordered;
  if (outside) coffeeCup.position.set(-10.62, 4.24, -10.86);
  else coffeeCup.position.set(-13.52, 4.32, -17);
  $("lookOut").textContent = outside ? "Dalam kafe" : "Ke balkon";
  mirrorTick = -1;
}
