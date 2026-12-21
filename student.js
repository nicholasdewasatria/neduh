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
  // Hollow room 07, seen from the bed through the front window.
  box(x - 18, 3.2, z, 6, 3.4, 14, 0x9167ba);
  box(x - 18, 0.02, z, 6, 0.1, 14, 0x765053);
  box(x - 21, 0, z, 0.15, 3.2, 14, 0x856298);
  for (const s of [-1, 1]) {
    box(x - 18, 0, z + 4.6 * s, 6, 3.2, 4.8, 0x9167ba);
    box(x - 18, 0, z + 2.2 * s, 6, 3.2, 0.12, 0xbc92c7);
  }
  box(x - 15, 0, z - 1.43, 0.15, 3.2, 1.45, 0x9167ba);
  box(x - 15, 0, z + 1.45, 0.15, 0.85, 1.5, 0x9167ba);
  box(x - 15, 2.45, z, 0.15, 0.8, 4.4, 0x9167ba);
  box(x - 15, 0, z + 1.38, 0.11, 3.1, 0.08, 0x442344);
  box(x - 20, 0.13, z + 1.2, 1.5, 0.45, 1.9, cream);
  box(x - 19.6, 0.57, z + 1, 1, 0.09, 1.4, 0x9272b5);
  box(x - 17, 0.1, z + 1.9, 2, 0.65, 0.5, 0x513240);
  box(x - 17, 0.75, z + 1.78, 0.94, 0.58, 0.06, 0x14223a);
  box(x - 17, 0.79, z + 1.73, 0.8, 0.43, 0.02, 0x75bee8);
  box(x - 15.6, 0.12, z - 1.54, 1, 2, 1.12, 0x774747);
  box(x - 16.8, 2.85, z, 1.2, 0.12, 0.6, lamp);
  box(x - 16.9, 0.78, z + 1.35, 0.94, 0.08, 0.68, ink);
  box(x - 17.63, 0.77, z + 1.7, 0.22, 0.33, 0.24, cream);
  box(x - 17.64, 1.08, z + 1.7, 0.19, 0.03, 0.19, 0x40251f);
  for (let i = 0; i < 4; i++)
    box(
      x - 15.2,
      1.1,
      z + 0.74 + i * 0.13,
      0.18,
      0.35 + i * 0.07,
      0.18,
      0x8f6baa,
    );
  box(x - 15, 1.04, z + 1.32, 0.15, 0.05, 1.66, ink);
  box(x - 18, 0.14, z, 0.95, 0.41, 0.93, 0x563452);
  box(x - 18, 0.55, z, 1, 0.08, 1, 0xaa8765);
  for (const level of [0, 3.25]) {
    box(x - 14, level + 0.1, z, 2, 0.15, 14, 0xd4badb);
    for (let i = -1; i <= 1; i++) {
      let u = z + i * 4.5;
      box(x - 14.9, level + 0.26, u, 0.16, 2.35, 1.3, 0x473055);
      box(x - 14.7, level + 1.3, u + 0.49, 0.2, 0.1, 0.1, gold);
      if (level || i)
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
  printBoard(
    g,
    x - 14.76,
    1.94,
    z,
    Math.PI / 2,
    0.85,
    0.38,
    "07",
    "#352342",
    "#ffda86",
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
