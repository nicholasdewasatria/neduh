const studentStops = [
  [ridge(-506) - 13, -506, "Kostan Ungu"],
  [ridge(-548) + 4, -548, "Kopi & Roti"],
  [ridge(-578) + 4, -578, "Ayam Rempah"],
];
const pumps = [
  [-134, -115, "SPBU Magelang"],
  [-32, -160, "SPBU Ring Road"],
  [ridge(-600) + 4, -600, "SPBU Jakal"],
  [7, -702, "SPBU Pakem"],
];
landmark(ridge(-506) - 14, -506, (g) => {
  const x = ridge(-506),
    z = -506;
  box(x - 12, 0, z, 15, 0.08, 5.9, 0x545065);
  box(x - 18, 0, z, 6, 6.6, 14, 0x9167ba);
  for (const level of [0, 3.25]) {
    box(x - 14, level + 0.1, z, 2, 0.15, 14, 0xd4badb);
    for (let i = -1; i <= 1; i++) {
      let u = z + i * 4.5;
      box(x - 14.9, level + 0.26, u, 0.16, 2.35, 1.3, 0x473055);
      box(x - 14.7, level + 1.3, u + 0.49, 0.2, 0.1, 0.1, gold);
      box(x - 14.87, level + 1, u + 1.59, 0.16, 1.22, 1.35, lamp);
      box(x - 14.8, level + 2.78, u, 0.3, 0.09, 1, white);
    }
  }
  for (let j = -6; j <= 6; j++) box(x - 13, 3.45, z + j, 0.08, 1, 0.08, ink);
  box(x - 13, 4.45, z, 0.12, 0.1, 14, ink);
  box(x - 17, 6.6, z, 9, 0.36, 15, 0x402660);
  printBoard(
    g,
    x - 12.9,
    3.6,
    z,
    1.57,
    5,
    1.1,
    "KOSTAN UNGU",
    "#632f87",
    "#fff2f4",
  );
  printBoard(
    g,
    x - 6,
    2,
    z - 2.8,
    1.34,
    3.5,
    0.85,
    "← KOSTAN UNGU",
    "#632f87",
    "#fff2f4",
  );
  box(x - 6, 0, z - 2.8, 0.14, 2, 0.14, white);
});
for (const [x, z, n] of pumps.slice(0, 3)) {
  landmark(x, z, (g) => {
    const ring = z === -160;
    const u = ring ? 0 : 1,
      v = ring ? -1 : 0;
    const tile = (a, y, b, w, h, d, c) =>
      box(
        x + a * u - b * v,
        y,
        z + a * v + b * u,
        ring ? d : w,
        h,
        ring ? w : d,
        c,
      );
    tile(4, 3.9, 0, 7, 0.52, 11, 0xdf303c);
    tile(4, 3.8, 0, 7, 0.1, 11, white);
    for (const b of [-3, 3]) {
      tile(3, 0, b, 0.55, 4, 0.55, white);
      tile(2, 0, b, 1, 1.85, 1.35, 0xd52539);
      tile(1.48, 1.13, b, 0.08, 0.52, 1, cyan);
    }
    printBoard(
      g,
      x + 0.45 * u,
      4.2,
      z + 0.45 * v,
      ring ? 0 : -1.57,
      6,
      1,
      n.toUpperCase(),
      "#b01a30",
      "#ffffff",
    );
  });
}
