// Short southern extension after the original plaza. Leave the old landmarks intact.
sector(0, 167, () => {
  for (const s of [-1, 1]) {
    const x = 16 * s;
    box(x, 0, 164, 14, 8, 28, 0xc1b6ac);
    box(x, 8, 164, 15, 0.5, 29, cream);
    box(x, 8.5, 164, 13, 2, 27, 0x4b3c4b);
    for (const h of [0, 4]) {
      box(x, h + 3.7, 164, 15, 0.4, 29, cream);
      for (let i = -3; i <= 3; i++) {
        box(
          8.91 * s,
          h + 0.5,
          164 + i * 3.9,
          0.18,
          2.8,
          2.24,
          i % 3 ? 0xffd49b : 0x586985,
        );
        box(8.6 * s, h, 165.9 + i * 3.9, 0.77, 3.84, 0.7, white);
      }
    }
    for (let i = 0; i < 4; i++) lantern(s * 7, 145 + i * 12);
    box(x, 0, 146, 7, 11, 7, 0xd7c7aa);
    for (let j = 0; j < 5; j++)
      box(x, 11 + j * 0.6, 146, 8 - j * 1.52, 0.6, 8 - j * 1.52, 0x5c4250);
    box(x, 6, 142.42, 2.5, 3, 0.12, lamp);
  }
});
sector(0, 230, () => {
  for (const s of [-1, 1]) {
    const x = 6 * s;
    box(x, 0, 230, 2.4, 8, 2.4, 0x544032);
    for (let i = -2; i <= 2; i++) {
      box(x + i * 2, 5 + Math.cos(i), 230, 3, 5, 10, 0x214939);
      box(x + i * 2, 10, 230, 3, 2, 7, 0x33664b);
      box(x + i * 1.1, 3, 226, 0.19, 3.6, 0.2, 0x674433);
    }
    for (let i = 0; i < 7; i++) lantern(s * 16, 200 + i * 10);
    for (let j = 0; j < 4; j++) {
      const z = 210 + j * 12;
      box(s * 18, 0, z, 2, 1.1, 4, 0x876347);
      box(s * 18, 1.1, z, 2, 0.21, 4, lamp);
      box(s * 18, 2.6, z, 3, 0.34, 5, j % 2 ? pink : cyan);
    }
  }
});
for (let j = 0; j < 3; j++)
  sector(0, 286 + 42 * j, () => {
    for (let k = 0; k < 6; k++)
      for (const s of [-1, 1]) {
        const z = 265 + 42 * j + k * 7;
        if (z < 360) pine(s * (9 + (k % 3)), 0, z, k);
        if (k % 3 === 0) lantern(s * (z < 360 ? 7 : 19), z);
        if (z >= 360) {
          box(22 * s, 0, z, 0.6, 6, 0.6, 0x614535);
          for (const d of [-1, 1]) box(22 * s, 5.9, z, 7, 0.64, 1.5, 0x337965);
          box(22 * s, 6, z, 1.5, 0.65, 7, 0x26715a);
        }
      }
  });
sector(0, 390, () => {
  for (let i = -9; i <= 9; i++) {
    const d = Math.sin(i * 27);
    box(i * 11, 0, 416 + d * 5, 10, 1.3 + d, 6, 0x283650);
  }
  for (const s of [-1, 1]) cabin(27 * s, 378, 0x655059);
});
streetBoard("TITIK NOL KM", 6, 146, Math.PI + 0.4);
streetBoard("ALUN-ALUN KIDUL", -7, 201, Math.PI - 0.47);
streetBoard("PARANGTRITIS", 7, 358, Math.PI + 0.45);
batch();
