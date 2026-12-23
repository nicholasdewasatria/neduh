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
// North square, Pagelaran and twin bypasses to Alun-alun Kidul.
sector(
  0,
  196,
  () => {
    const green = 0x19534c,
      ivory = 0xf3dfbc,
      roof = 0x533939;
    for (const side of [-1, 1]) {
      const x = side * 5.5;
      box(x, 0, 186, 1.2, 4.3, 1.4, 0x78564b);
      for (let i = -2; i <= 2; i++) {
        box(
          x + i * 1.18,
          3.35 + 0.22 * Math.cos(i),
          186,
          1.64,
          2.6 - Math.abs(i) * 0.45,
          5.3 - Math.abs(i) * 0.58,
          i % 2 ? 0x1c493b : 0x215740,
        );
        box(x + i * 0.77, 5.4, 186, 1.16, 1.1, 3.45, 0x264b3a);
      }
      for (const a of [-1, 1]) {
        box(x + a * 1.4, 0, 186, 0.09, 0.51, 2.82, green);
        box(x, 0, 186 + a * 1.4, 2.82, 0.51, 0.09, green);
      }
      for (let i = 0; i < 7; i++) {
        const z = 182 + i * 5;
        box(side * 15.15, 0.01, z, 0.37, 1.8, 5, ivory);
        box(side * 15.15, 1.8, z, 0.61, 0.15, 5, green);
        if (i % 2 === 0) {
          lantern(side * 15.58, z);
          tree(side * 19, z);
        }
        if (i >= 2 && i <= 5)
          box(side * 12, 0.016, z, 0.095, 0.018, 2.15, cream);
      }
      box(side * 8.7, 0, 201, 1.1, 2.8, 14, ivory);
      box(side * 8.7, 2.8, 201, 1.26, 0.26, 14, green);
      box(side * 8.7, 0, 194.4, 1.33, 3.39, 1.33, ivory);
      box(side * 8.7, 3.39, 194.4, 1.43, 0.36, 1.43, gold);
      for (let i = 0; i < 3; i++)
        box(
          side * 8.7,
          3.75 + 0.32 * i,
          194.4,
          1.3 - i * 0.36,
          0.34,
          1.3 - i * 0.36,
          green,
        );
    }
    box(0, 0, 201, 17, 0.42, 14, ivory);
    box(0, 0.42, 202, 16, 3.9, 8, 0xb38151);
    for (let i = -4; i <= 4; i++) {
      const x = i * 1.8;
      box(x, 0.42, 195, 0.26, 4.1, 0.26, green);
      for (const y of [0.44, 1.18, 3.83, 4.26])
        box(x, y, 195, 0.38, 0.16, 0.38, gold);
      box(x, 0.72, 197.92, 1.47, 3.2, 0.12, i % 2 ? 0x63372c : 0xffc169);
      if (i % 2 === 0) box(x, 3.55, 194.73, 0.32, 0.49, 0.34, lamp);
    }
    box(0, 4.4, 200.7, 18.5, 0.38, 14.5, green);
    box(0, 4.77, 200.7, 18.7, 0.13, 14.7, gold);
    for (let i = 0; i < 10; i++) {
      const w = 19 - i * 1.28,
        d = 15 - i * 1.54;
      box(0, 4.89 + i * 0.366, 200.7, w, 0.37, d, i % 2 ? roof : 0x713d32);
      if (i <= 4)
        box(
          0,
          4.89 + i * 0.366,
          200.7 - d / 2 - 0.08,
          w,
          0.085,
          0.15,
          0x9e6441,
        );
    }
    box(0, 8.5, 200.7, 7, 0.36, 1.1, green);
    for (const s of [-1, 1]) box(3.46 * s, 8.77, 200.7, 0.34, 0.63, 0.63, gold);
    for (let i = -4; i <= 4; i++)
      box(i * 1.8, 0.44, 205, 1.1, 2.7, 0.13, green);
    box(0, 0.36, 208, 16, 2.55, 0.31, ivory);
    box(0, 2.91, 208, 16.3, 0.29, 0.48, green);
  },
  29,
);
streetBoard("ALUN-ALUN UTARA", 7, 177, Math.PI + 0.4);
streetBoard("KERATON", 9.42, 194, Math.PI + 0.44);
streetBoard("← ALKID →", -9.42, 194, Math.PI - 0.44);
streetBoard("JL. PARANGTRITIS", 6.5, 271, Math.PI + 0.37);
batch();
// An optional spur keeps the Jakarta cameo out of the main Yogyakarta axis.
sector(
  -126,
  104,
  () => {
    const start = data.length;
    drawMonas();
    for (let j = start; j < data.length; j++) data[j][0] -= 126;
    for (const s of [-1, 1]) {
      for (let i = -3; i <= 3; i++) {
        box(-126 + i * 5, 0.01, 104 + s * 16, 5, 0.58, 0.5, slate);
        box(-126 + i * 5, 0.59, 104 + s * 16, 0.33, 0.4, 0.33, gold);
        if (i % 2) tree(-126 + i * 5, 104 + s * 19);
      }
      for (let j = 0; j < 7; j++) {
        const x = -76 - j * 5;
        box(x, 0.01, 104 + 6 * s, 5, 0.65, 0.45, 0x1e3555);
        box(x, 0.68, 104 + 6 * s, 5, 0.09, 0.46, 0x86a3df);
        if (j % 3 === 0) lantern(x, 104 + 6 * s);
      }
    }
    for (const x of [-144, -108]) for (const z of [92, 116]) lantern(x, z);
    for (let i = -3; i <= 3; i++) box(-146, 0, 104 + i * 5, 1, 1, 5, blue);
  },
  53,
);
streetBoard("BONUS  /  MONAS", -74, 98, 1.38);
streetBoard("KEMBALI KE JOGJA", -90, 110, -1.75);
batch();
