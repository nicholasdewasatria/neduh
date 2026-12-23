const districts = [
  "Tugu Jogja",
  "Prambanan",
  "Terban",
  "Gang Sela",
  "Malioboro",
  "Little Tokyo",
  "Taman Selatan",
  "Monas · Bonus",
  "Stasiun Tugu",
  "UII Jakal",
  "Jalan Magelang",
  "UTY · Jombor",
  "Ring Road Utara",
  "Condongcatur",
  "Jakal Atas",
  "Pakem",
  "Hutan Kaliurang",
  "Telaga Putri",
  "Gardu Pandang",
  "Titik Nol KM",
  "Alun-alun Kidul",
  "Parangtritis",
  "Jakal Bawah",
  "AM Sangaji",
  "Sudirman",
  "Kentungan",
  "Monjali",
  "Gejayan",
  "Jalan Solo",
  "Jetis",
  "Colombo",
  "Wolter Monginsidi",
  "Sagan",
  "C. Simanjuntak",
  "Alun-alun Utara",
  "Keraton",
  "Ahmad Yani · Margo Mulyo",
];
function region(x, z) {
  if (edge(x, z)) return northRegion(x, z);
  if (Math.abs(x - 26) < 4 && z < -8) return 33;
  if (z >= 25 && z < 46 && x >= -46 && x < 6) return 8;
  if (z < -23 && x >= -18 && x < 20) return 23;
  if (x > 23 && Math.abs(z) < 15) return 24;
  if (z < -26) return x < -18 ? 29 : 2;
  if (z < 26) return x < -26 ? 3 : 0;
  if (z < 70) return x < 26 ? 4 : 5;
  return z < 86 ? 6 : 36;
}
const accents = [
  0x2ad6ff, 0xffc066, 0xeb4647, 0xfe9851, 0xff9742, 0xff2683, 0x3dd6b9,
  0x65cfff, 0xffb04d, 0x88bbfc,
];
function neighborhood(u, v) {
  let k = region(u, v),
    color = accents[k] ?? 0xf6b957,
    home = k === 29 || k === 3 || k === 4;
  let h = home
    ? 3.6 + Math.floor(rand() * 2) * 2
    : k === 7
      ? 7 + Math.floor(rand() * 4) * 1.75
      : 5 + Math.floor(rand() * 4) * 2.5;
  if (k === 36 && Math.abs(u) < 23) {
    box(u, 0.19, v, 12, 0.43, 12, 0x294638);
    for (let a of [-1, 1]) for (let b of [-1, 1]) tree(u + 4 * a, v + 4 * b);
    box(u, 0.6, v, 6, 0.45, 6, slate);
    box(u, 1.06, v, 5.5, 0.1, 5.5, 0x1c82ab);
    box(u, 1.17, v, 0.39, 2, 0.39, cyan);
    return;
  }
  if (k === 1) {
    box(u, 0.2, v, 12, 0.39, 12, 0x283d3c);
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) if (i || j) tree(u + 4 * i, v + 4 * j);
    for (let j = 0; j < 6; j++)
      box(
        u,
        0.6 + 0.45 * j,
        v,
        4 - j * 0.48,
        0.45,
        4 - j * 0.48,
        j % 2 ? 0x66526b : 0x8e6947,
      );
    box(u, 3.3, v, 0.45, 1, 0.45, gold);
    return;
  }
  box(u, 0.2, v, 12, h, 12, home ? 0x58434c : k === 7 ? 0x232b48 : 0x31294c);
  box(u, h + 0.2, v, 12.4, 0.32, 12.4, home ? 0x743338 : slate);
  if (home) {
    for (let j = 0; j < 6; j++)
      box(
        u,
        h + 0.51 + j * 0.38,
        v,
        12.3 - j * 1.72,
        0.4,
        12.3 - j * 1.72,
        j % 2 ? 0x873b41 : 0x9c4943,
      );
  } else {
    box(u + 2, h + 0.52, v - 1, 3, 0.85, 2.2, blue);
    box(u - 3, h + 0.52, v, 0.14, 1.7, 0.14, dark);
    box(u - 3, h + 2.22, v, 0.22, 0.21, 0.22, pink);
  }
  for (let f of [-1, 1]) {
    for (let i = -4; i < 6; i += 2)
      for (let y = 1; y < h - 0.8; y += 2.6) {
        let c =
          rand() < 0.53 ? (k === 7 && rand() < 0.55 ? 0x6b99c7 : gold) : ink;
        box(u + i, y, v + f * 6, 1.16, 1.2, 0.08, c);
        box(u + f * 6, y, v + i, 0.08, 1.2, 1.16, rand() < 0.55 ? lamp : ink);
      }
    box(u + f * 6, 2.7, v, 0.55, 0.15, 12, color);
    box(u, 2.7, v + f * 6, 12, 0.15, 0.55, color);
    if (home || k === 5) {
      for (let j = -5; j <= 5; j++) {
        box(u + j, 2.63, v + f * 6.3, 0.98, 0.33, 1, j % 2 ? color : 0x8b3441);
        if (k === 5 && j % 2) {
          box(u + j, 1.8, v + f * 6.58, 0.44, 0.63, 0.44, pink);
          box(u + j, 2, v + f * 6.58, 0.46, 0.15, 0.46, lamp);
        }
      }
      box(u, 0.2, v + f * 6, 1.4, 2.35, 0.12, ink);
    }
  }
  if (k === 5) {
    for (let j = 0; j < 3; j++)
      box(u + 6.09, 3.35 + j * 0.45, v, 0.13, 0.19, 11, j === 2 ? cyan : pink);
    sign(u, 3, v + 6.08, "RAMEN", 0xda1752, 0.19);
  } else if (k === 4 || k === 3)
    sign(u, 2.99, v + 6.09, k === 3 ? "KOS" : "SATE", 0x975126, 0.14);
}
function districtDetails() {
  // Landscaped median and three pedestrian crossings.
  for (let x = -81; x <= 81; x += 2) {
    if (offset(x) < 6) continue;
    box(x, 0.19, 78, 2, 0.06, 11.8, 0x204533);
    for (let j = 0; j < 6; j++)
      box(
        x + rand() * 1.6 - 0.8,
        0.25,
        73 + rand() * 10,
        rand() * 1.4,
        0.035,
        0.12,
        j % 3 ? 0x438a50 : 0xd48356,
      );
    for (let z of [72.4, 83.6]) {
      box(x, 0.22, z, 2, 0.34, 0.39, slate);
      box(x, 0.48, z, 0.23, 0.8, 0.23, blue);
      box(x, 1.21, z, 2, 0.12, 0.18, 0xa69181);
      if (x % 8 === 0) box(x, 1.33, z, 0.38, 0.46, 0.38, lamp);
    }
  }
  for (let x of avenues) {
    box(x, 0, 78, 10, 0.32, 12, 0x624349);
    for (let a of [-1, 1]) {
      for (let j = 0; j <= 6; j++) {
        box(x + 4.8 * a, 0.29, 72 + 2 * j, 0.31, 1.6, 0.3, 0xaa3535);
        box(x + 4.8 * a, 1.9, 72 + 2 * j, 0.41, 0.22, 0.4, j % 3 ? ink : gold);
      }
      for (let h of [0.83, 1.48])
        box(x + 4.8 * a, h, 78, 0.18, 0.15, 12, 0xe74a33);
    }
    for (let j = 0; j < 23; j++)
      box(x, 0.32, 72 + j * 0.53, 9.5, 0.025, 0.045, dark);
  }
  // Railway concourse
  for (let j of [-1, 1])
    for (let l of [-1, 1]) box(52 + j * 5, 0, -52 + l * 2, 0.5, 5, 0.5, blue);
  box(52, 5, -52, 13, 0.38, 6, slate);
  box(52, 5.39, -52, 13, 0.21, 6, pink);
  sign(52, 4.08, -49, "TERBAN", 0x21479b, 0.162);

  // Malioboro food market
  for (let n = 0; n < 5; n++) {
    let x = -38 + n * 7,
      z = 47.3;
    box(x, 0, z, 4, 1.2, 1.87, 0x8d4928);
    for (let a of [-1, 1]) box(x + a * 1.92, 0, z, 0.15, 3, 0.15, 0x583532);
    for (let j = -4; j <= 4; j++)
      box(x + j * 0.52, 3, z, 0.52, 0.24, 2.9, j % 2 ? 0xff6544 : cream);
    for (let j = -2; j <= 2; j++)
      box(x + j * 0.67, 1.22, z, 0.49, 0.29, 0.6, j % 2 ? gold : pink);
    box(x, 2.32, z, 0.48, 0.52, 0.48, lamp);
  }
  // Torii gateway
  for (let a of [-1, 1]) {
    box(52 + 4.4 * a, 0, 52, 0.67, 6, 0.67, 0xeb392e);
    box(52 + 4.4 * a, 0, 52, 0.88, 1, 0.88, ink);
  }
  box(52, 4, 52, 10.5, 0.55, 0.53, 0xd52f31);
  box(52, 5.88, 52, 12, 0.48, 0.9, 0xf5442e);
  box(52, 6.36, 52, 13, 0.35, 1.14, ink);
  for (let x = -4; x <= 4; x += 2) {
    box(52 + x, 3, 52, 0.64, 0.92, 0.56, roseTint());
    box(52 + x, 3.22, 52, 0.66, 0.28, 0.57, lamp);
  }
  function roseTint() {
    return 0xdb173c;
  }
}
districtDetails();
batch();

// The lit railing marks the playable edge. A lower-detail skyline continues beyond it.
for (const a of [-1, 1]) {
  const x = a * 72,
    z = a * 98 + 26;
  if (a === 1) {
    for (const [u, w] of [
      [-65, 14],
      [-26, 40],
      [65, 118],
    ])
      box(x, 0, u, 0.26, 0.96, w, slate);
  } else
    for (const [u, w] of [
      [-40, 64],
      [53, 90],
      [117, 14],
    ])
      box(x, 0, u, 0.26, 0.96, w, slate);
  if (a === 1) {
    for (const side of [-1, 1]) box(side * 39, 0, z, 66, 0.96, 0.26, slate);
  } else
    for (const [u, w] of [
      [-39, 66],
      [26, 40],
      [65, 14],
    ])
      box(u, 0, z, w, 0.96, 0.26, slate);
  for (let j = -16; j <= 16; j++) {
    if (
      (a > 0 || Math.abs(26 + j * 6 - 104) > 6) &&
      Math.abs(26 + j * 6) > 8 &&
      (a < 0 || Math.abs(78 + j * 6) > 6)
    )
      box(x, 0.9, 26 + j * 6, 0.39, 0.39, 0.39, j % 2 ? gold : cyan);
    if (Math.abs(j) <= 12 && (a === 1 ? Math.abs(j) > 1 : offset(j * 6) > 6))
      box(j * 6, 0.9, z, 0.39, 0.39, 0.39, j % 2 ? gold : cyan);
  }
}
for (let dir = 0; dir < 4; dir++) {
  for (let j = -12; j <= 12; j++) {
    const line = dir % 2 === 0,
      a = dir < 2 ? 1 : -1;
    let x = line ? j * 10 : a * 107,
      z = line ? 26 + a * 129 : 26 + j * 10,
      h = rand() * 13 + 4;
    if (dir === 1 && z < 18) continue;
    if (dir >= 2 || (dir === 0 && Math.abs(j) < 4)) continue;
    box(x, 0, z, 9, h, 9, 0x1f2743);
    for (let i = 1; i < h; i += 2.5) {
      if (line)
        box(
          x,
          i,
          z - 4.5 * a,
          6,
          0.56,
          0.05,
          rand() < 0.4 ? 0xd9954a : 0x43476d,
        );
      else
        box(
          x - 4.5 * a,
          i,
          z,
          0.05,
          0.56,
          6,
          rand() < 0.4 ? 0xe99151 : 0x43476d,
        );
    }
  }
  batch();
}

function templeTowers(cx, cz) {
  // Temple complex
  for (let q of [-1, 0, 1]) {
    let x = cx + q * 7,
      z = cz - Math.abs(q) * 5;
    for (let i = 0; i < 19; i++) {
      const w = [
          6.3, 6, 6.1, 5.2, 4.9, 5.4, 4.5, 4.4, 4.85, 3.65, 3.95, 3.3, 3.55,
          2.8, 2.94, 2.16, 1.73, 1.45, 0.69,
        ][i],
        dh = q ? 0.5 : 0.82;
      if ([5, 8, 10, 12, 14].includes(i))
        for (const a of [-1, 1])
          for (const b of [-1, 1]) {
            const u = x + a * (w * 0.48),
              v = z + b * (w * 0.48);
            box(u, (i + 1) * dh, v, 0.5, 0.52, 0.5, 0x927254);
            box(u, (i + 1) * dh + 0.52, v, 0.25, 0.61, 0.25, 0xcca05e);
          }
      box(x, i * dh, z, w, dh, w, i % 2 ? 0x594256 : 0x896655);
      for (let a of [-1, 1])
        for (let b of [-1, 1])
          box(
            x + w * 0.46 * a,
            i * dh,
            z + w * 0.46 * b,
            0.35,
            0.74,
            0.35,
            i % 4 ? 0x553d50 : 0xba8251,
          );
    }
    for (const s of [-1, 1]) {
      box(x + 1.21 * s, 0.15, z + 2.92, 0.51, 3.61, 0.63, 0x997a56);
      box(x + 1.21 * s, 0.42, z + 3.25, 0.22, 2.81, 0.09, 0xdeb367);
      for (let j = 0; j < 4; j++)
        box(x + 1.96 * s, 0.53 + j * 0.86, z + 2.85, 0.4, 0.48, 0.5, 0xb48962);
    }
    box(x, 0.08, z + 2.96, 1.9, 3.51, 0.49, ink);
    for (let j = 0; j < 4; j++)
      box(
        x,
        3.36 + j * 0.34,
        z + 2.91,
        3.43 - j * 0.72,
        0.35,
        0.78,
        j === 0 ? 0xd49c54 : 0x805e49,
      );
    for (let j = 0; j < 5; j++)
      box(x, j * 0.17, z + 4.3 - j * 0.28, 2.34, 0.17, 0.29, 0xa38260);
    for (let i of [-1, 1])
      box(x + i * 1.47, 0.45, z + 3, 0.35, 0.91, 0.37, gold);
  }
}

function drawMonas() {
  // Monas, lit from the base.
  for (let i = 0; i < 4; i++)
    box(0, i * 0.27, 104, 9 - i * 0.8, 0.27, 9 - i * 0.8, cream);
  for (let j = 0; j < 6; j++)
    box(
      0,
      1.08 + j * 0.28,
      104,
      3.8 + j * 0.8,
      0.28,
      3.8 + j * 0.8,
      j === 5 ? gold : white,
    );
  for (let j = 0; j < 15; j++)
    box(0, 2.76 + j * 0.96, 104, 2.1 - j * 0.055, 0.96, 2.1 - j * 0.055, cream);
  box(0, 17.15, 104, 3.7, 0.54, 3.7, white);
  box(0, 17.69, 104, 2.3, 0.69, 2.3, 0x544963);
  box(0, 18.38, 104, 3, 0.18, 3, gold);
  for (let j = 0; j < 8; j++)
    box(
      Math.sin(j * 0.85) * 0.27,
      18.55 + j * 0.31,
      104,
      1.52 - j * 0.16,
      0.32,
      1.5 - j * 0.16,
      j % 2 ? gold : 0xff8124,
    );
  for (let a of [-1, 1])
    for (let b of [-1, 1])
      box(a * 3.8, 1.1, 104 + b * 3.8, 0.48, 0.48, 0.48, lamp);
}
