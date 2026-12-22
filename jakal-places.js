// Wayfinding follows the riding direction. Signs and their supports share a culling group.
function jakalSign(x, z, yaw, text, bg = "#084c43") {
  const y = elevation(z);
  landmark(x, z, (g) => {
    box(x, y - 0.4, z, 0.14, 4.3, 0.14, slate);
    printBoard(
      g,
      x + Math.sin(yaw) * 0.14,
      y + 3.4,
      z + Math.cos(yaw) * 0.14,
      yaw,
      4.9,
      0.96,
      text,
      bg,
      "#fff5ce",
    );
  });
}
for (const [d, text] of [
  [360, "PASAR KOLOMBO"],
  [942, "PASAR GENTAN"],
  [1357, "BESI JANGKANG →"],
  [1539, "PAMUNGKAS →"],
  [1714, "DEGOLAN →"],
]) {
  const z = 6 - d;
  jakalSign(ridge(z) + 8, z, -0.85, text);
}
jakalSign(746, -2053, 0.85, "RS PANTI NUGROHO", "#235e96");
jakalSign(751, -2081, 0.5, "↑ KALIURANG");
jakalSign(746, -2147, 0, "← TURI    PAKEM →");
jakalSign(799, -2134, -1.4, "← KALIURANG");
jakalSign(800, -2099, -1.22, "TERMINAL PAKEM", "#20528a");
jakalSign(ridge(-3141) - 9, -3141, 0.18, "← MUSEUM MERAPI", "#794235");
jakalSign(940, -3624, 0.45, "TAMAN KALIURANG", "#794235");
jakalSign(961, -3645, -0.54, "↖ GARDU     TLOGO →");
for (const [x, z] of [
  [738, -2058],
  [738, -2098],
  [739, -2114],
  [766, -2104],
  [768, -2122],
  [752, -2154],
  [771, -2155],
  [811, -2102],
  [812, -2117],
  [808, -2143],
  [802, -2158],
  [776, -2171],
]) {
  sector(
    x,
    z,
    () => {
      cabin(x, z, x === 738 ? 0xada19c : 0x754551);
      lantern(x + 6, z, elevation(z));
    },
    11,
  );
}
// Paired collection booths leave the centre unobstructed for both directions.
{
  const z = -3316,
    x = ridge(z),
    y = elevation(z);
  landmark(x, z, (g) => {
    for (const s of [-1, 1]) {
      const a = x + 7 * s;
      box(a, y - 0.6, z, 2.65, 3.48, 4.6, 0x85544a);
      box(a, y + 1, z, 2.7, 1.5, 4.67, 0xffb868);
      for (const k of [-1, 1]) {
        box(a, y - 0.5, z + 2.2 * k, 0.45, 5.8, 0.45, cream);
        box(a, y + 2.64, z + 2.33 * k, 2.9, 0.15, 0.2, lamp);
      }
      box(a, y + 2.83, z, 3, 2.54, 1.3, 0x65383c);
      box(a, y + 3.12, z + 0.68, 1.3, 1.25, 0.08, 0xffcb68);
    }
    box(x, y + 4.64, z, 16, 1.3, 1.25, 0x57383a);
    box(x, y + 4.53, z, 16.8, 0.14, 1.56, gold);
    for (let j = 0; j < 6; j++)
      box(
        x,
        y + 5.92 + j * 0.38,
        z,
        20 - j * 2,
        0.42,
        6.6 - j * 0.91,
        j % 2 ? 0x894835 : 0x703b37,
      );
    box(x, y + 8.18, z, 11, 0.22, 1, 0x412933);
    printBoard(
      g,
      x,
      y + 5.29,
      z + 0.68,
      0,
      9.64,
      1.19,
      "KALIURANG",
      "#453233",
      "#ffdf8b",
    );
    printBoard(
      g,
      x,
      y + 5.29,
      z - 0.68,
      Math.PI,
      9.64,
      1.19,
      "YOGYAKARTA",
      "#453233",
      "#ffdf8b",
    );
  });
  for (const s of [-1, 1]) shine(x + s * 7, y + 2.6, z + 2.41, "#ffc77b", 2.8);
}
// Walk the normal to each branch, so trees stay outside switchbacks.
for (const points of [
  spine.slice(spine.findIndex((p) => p[1] < -3488)),
  roadsNorth[1],
  roadsNorth[2],
]) {
  const line = roadProfile(points);
  for (let start = 0; start < line.at(-1)[2]; start += 36) {
    const [cx, cz] = sampleRoad(line, start + 18);
    sector(
      cx,
      cz,
      () => {
        for (let i = start; i < Math.min(start + 36, line.at(-1)[2]); i += 6) {
          const [x, z] = sampleRoad(line, i),
            [a, b] = sampleRoad(line, i + 2);
          const k = Math.hypot(a - x, b - z) || 1;
          for (const s of [-1, 1]) {
            const n = i / 6 + (s === 1 ? 3 : 0);
            for (const width of [8, 19]) {
              const u = x + (s * (z - b) * width) / k,
                v = z + (s * (a - x) * width) / k;
              if (
                roadGap(u, v) < 6.6 ||
                inPlaza(u, v) ||
                (u < 902 && v < -3650) ||
                (u > 1081 && v > -3721) ||
                (u < 944 && u > 924 && v < -3610 && v > -3651)
              )
                continue;
              if (width === 19 && n % 6 === 0 && roadGap(u, v) > 11)
                cabin(u, v, 0x87564c);
              else if (width === 8 && n % 5 === 0) lantern(u, v, elevation(v));
              else if (width === 8 && n % 3 === 0)
                shadeTree(u, elevation(v), v, s, n);
              else pine(u, elevation(v), v, n);
            }
          }
        }
      },
      42,
    );
  }
}
sector(
  934,
  -3631,
  () => {
    const y = elevation(-3631);
    for (let i = 0; i < 5; i++) {
      const z = -3616 - i * 7;
      pine(926, y, z, i);
      lantern(938, z, y);
      box(934, y + 0.48, z, 1.1, 0.18, 3, 0xad7241);
      for (const s of [-1, 1]) box(934, y, z + s, 0.64, 0.5, 0.22, ink);
    }
    cabin(919, -3620, 0x7c4841);
  },
  26,
);

sector(
  752,
  -2111,
  () => {
    for (let k = 0; k < 11; k++) {
      const z = -2076 - k * 8;
      for (const x of [722, 735, 764, 822]) {
        if (roadGap(x, z) > 9) pine(x, 0, z, k);
      }
    }
    for (let k = 0; k < 6; k++) pine(730 + k * 11, 0, -2165, k);
    for (const [x, z] of [
      [765, -2099],
      [745, -2082],
      [785, -2140],
      [770, -2109],
      [761, -2130],
    ])
      shadeTree(x, 0, z, 1, 3);
  },
  65,
);
sector(
  1106,
  -3696,
  () => {
    const y = elevation(-3696);
    for (let i = 0; i < 21; i++) {
      pine(1120, y, -3750 + i * 5, i);
      pine(1040 + i * 4, y, -3674, i);
    }
    for (let j = 0; j < 8; j++)
      box(1128, y + j * 2, -3695, 12, 2.1, 99 - j * 10, 0x1e404a);
    cabin(1107, -3680, 0x974334);
  },
  56,
);
