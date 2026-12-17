// Platform 1 lies behind the historic eastern entrance. Keep the canopy separate
// so that the overhead view can see the people and platform furniture.
let stationRoof;
landmark(-31, 35, (g) => {
  const teal = 0x174350,
    wood = 0x985335;
  box(-32, 5.14, 36.75, 26, 0.22, 11.5, 0x24304a);
  for (let j = 0; j < 7; j++) {
    box(-20 - j * 4, 4.92, 36.75, 0.19, 0.23, 11.4, teal);
    for (const side of [-1, 1]) {
      box(-20 - j * 4, 4.82, 36.75 + side * 2.8, 2.82, 0.11, 0.27, lamp);
    }
  }
  stationRoof = batch(g);
  box(-32, 0.19, 36.75, 26, 0.06, 11.5, 0x615973);
  for (let i = 0; i < 26; i++) {
    const x = -44.5 + i;
    box(x, 0.25, 36.75, 0.978, 0.012, 11.45, i % 2 ? 0x746976 : 0x796e79);
    box(x, 0.2, 29.2, 0.35, 0.04, 2.8, 0x70504c);
    box(x, 0.27, 31.97, 0.94, 0.024, 0.28, gold);
    box(x, 0.26, 31.17, 0.97, 0.03, 0.21, i % 2 ? ink : cream);
  }
  box(-32, 0.19, 29.06, 26, 0.014, 3.86, 0x272537);
  for (const z of [28.31, 29.89]) box(-32, 0.24, z, 26, 0.11, 0.12, 0xb0b4ce);
  barrier(-32, 27.7, 26, 6.88);
  for (let i = 0; i < 7; i++) {
    const x = -20 - i * 4;
    box(x, 0.2, 25.8, 3.97, 3.76, 0.35, 0x50394c);
    box(x, 1.26, 26, 3.5, 1.87, 0.08, 0x172345);
    for (const a of [-1, 1])
      box(x + a, 1.34, 26.1, 0.38, 1.62, 0.12, i % 3 ? gold : 0x437297);
    box(x, 3.88, 25.8, 4, 0.29, 1.2, teal);
  }
  barrier(-32, 25.8, 26, 0.46);
  for (const x of [-44.65, -19.35]) {
    box(x, 0.2, 29, 0.52, 4.6, 3.96, ink);
    box(x, 4.8, 29, 0.65, 0.58, 4.46, teal);
  }
  for (const x of [-43, -37, -29, -21]) {
    box(x, 0.23, 39.93, 0.26, 4.79, 0.26, teal);
    box(x, 0.23, 39.93, 0.54, 0.87, 0.54, 0x345362);
    barrier(x, 39.93, 0.54, 0.54);
    box(x, 3, 39.93, 0.52, 0.65, 0.52, lamp);
    shine(x, 3.25, 39.93, "#ffa130", 2);
  }
  for (const x of [-39.5, -31.8, -24.7]) {
    for (let j = 0; j < 4; j++) {
      box(x, 0.7, 39 + j * 0.18, 3.34, 0.085, 0.16, wood);
      box(x, 0.86 + 0.16 * j, 39.6, 3.34, 0.13, 0.12, wood);
    }
    for (const a of [-1, 1])
      box(x + 1.36 * a, 0.24, 39.3, 0.11, 0.47, 0.72, ink);
    barrier(x, 39.31, 3.4, 0.82);
  }
  for (const x of [-43, -34.7, -21.3]) {
    planter(x, 38.9);
    barrier(x, 38.9, 0.75, 0.75);
  }
  for (const x of [-40, -25]) {
    box(x, 3.69, 31.7, 4.25, 0.77, 0.14, 0x162344);
    printBoard(
      g,
      x,
      4.07,
      31.8,
      0,
      4.15,
      0.69,
      "YOGYAKARTA",
      "#102c45",
      "#ffebac",
    );
    for (const a of [-1, 1])
      box(x + a * 1.6, 4.43, 31.7, 0.05, 0.64, 0.05, ink);
  }
  // Ticket counter, vending kiosk and wall map.
  for (const [x, z, c] of [
    [-21.4, 32.77, 0x255c7b],
    [-35.95, 39, 0xc3333e],
  ]) {
    box(x, 0.25, z, 1.25, 2.25, 0.83, c);
    barrier(x, z, 1.25, 0.83);
    const side = z > 35 ? -1 : 1;
    box(x, 1.05, z + 0.43 * side, 1, 0.99, 0.06, ink);
    for (let j = 0; j < 6; j++)
      box(
        x + ((j % 3) - 1) * 0.26,
        1.2 + 0.38 * Math.floor(j / 3),
        z + 0.47 * side,
        0.16,
        0.27,
        0.06,
        [gold, cyan, pink][j % 3],
      );
    box(x, 2.17, z + 0.43 * side, 0.92, 0.18, 0.1, lamp);
    box(x, 0.58, z + 0.43 * side, 0.69, 0.23, 0.1, ink);
  }
  printBoard(g, -21.4, 2.84, 32.85, 0, 2, 0.49, "TIKET", "#12274a", "#ffe598");
  box(-42.8, 0.25, 34, 1.8, 0.99, 0.9, wood);
  barrier(-42.8, 34, 1.8, 0.9);
  printBoard(g, -42.8, 0.81, 34.49, 0, 1.7, 0.46, "INFO", "#153847", "#ffe793");
});
const platformSpots = [
  [
    -23,
    35,
    "Peron 1",
    "Lihat jalur satu",
    "Di balik garis kuning, dua rel berkilau diterpa hujan.",
    0.89,
  ],
  [
    -21,
    34,
    "Mesin tiket",
    "Cetak tiket",
    "Tiket Peron 1 tersimpan di saku.",
    0.25,
  ],
  [
    -32,
    38,
    "Bangku peron",
    "Duduk menunggu",
    "Hujan menari di sepanjang rel.",
    0,
  ],
  [
    -36,
    38,
    "Mesin minuman",
    "Ambil minuman",
    "Teh hangat jatuh ke baki mesin.",
    Math.PI,
  ],
  [
    -43,
    36,
    "Loket informasi",
    "Tanya petugas",
    "Kereta malam berhenti di jalur satu.",
    0,
  ],
];
const railMemory = new Map();
function railAction(i) {
  const spot = railMemory.get(i);
  if (!spot) return false;
  if (spot === platformSpots[2]) {
    if (fps) {
      aim = 0;
      pitch = 0.025;
    }
    relax();
  } else say(spot[4]);
  return true;
}
