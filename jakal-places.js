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
  [234, "PASAR KOLOMBO"],
  [377, "PASAR GENTAN"],
  [493, "BESI JANGKANG →"],
  [675, "PAMUNGKAS →"],
  [850, "DEGOLAN →"],
]) {
  const z = 6 - d;
  jakalSign(ridge(z) + 8, z, -0.85, text);
}
jakalSign(266, -1189, 0.85, "RS PANTI NUGROHO", "#235e96");
jakalSign(271, -1217, 0.5, "↑ KALIURANG");
jakalSign(266, -1283, 0, "← TURI    PAKEM →");
jakalSign(319, -1270, -1.4, "← KALIURANG");
jakalSign(320, -1235, -1.22, "TERMINAL PAKEM", "#20528a");
jakalSign(ridge(-2277) - 9, -2277, 0.18, "← MUSEUM MERAPI", "#794235");
jakalSign(460, -2760, 0.45, "TAMAN KALIURANG", "#794235");
jakalSign(481, -2781, -0.54, "↖ GARDU     TLOGO →");
for (const [x, z] of [
  [258, -1194],
  [258, -1234],
  [259, -1250],
  [286, -1240],
  [288, -1258],
  [272, -1290],
  [291, -1291],
  [331, -1238],
  [332, -1253],
  [328, -1279],
  [322, -1294],
  [296, -1307],
]) {
  sector(
    x,
    z,
    () => {
      cabin(x, z, x === 258 ? 0xada19c : 0x754551);
      lantern(x + 6, z, elevation(z));
    },
    11,
  );
}
// Paired collection booths leave the centre unobstructed for both directions.
{
  const z = -2452,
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
  spine.slice(spine.findIndex((p) => p[1] < -2624)),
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
                (u < 422 && v < -2786) ||
                (u > 601 && v > -2857) ||
                (u < 464 && u > 444 && v < -2746 && v > -2787)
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
  454,
  -2767,
  () => {
    const y = elevation(-2767);
    for (let i = 0; i < 5; i++) {
      const z = -2752 - i * 7;
      pine(446, y, z, i);
      lantern(458, z, y);
      box(454, y + 0.48, z, 1.1, 0.18, 3, 0xad7241);
      for (const s of [-1, 1]) box(454, y, z + s, 0.64, 0.5, 0.22, ink);
    }
    cabin(439, -2756, 0x7c4841);
  },
  26,
);

sector(
  272,
  -1247,
  () => {
    for (let k = 0; k < 11; k++) {
      const z = -1212 - k * 8;
      for (const x of [242, 255, 284, 342]) {
        if (roadGap(x, z) > 9) pine(x, 0, z, k);
      }
    }
    for (let k = 0; k < 6; k++) pine(250 + k * 11, 0, -1301, k);
    for (const [x, z] of [
      [285, -1235],
      [265, -1218],
      [305, -1276],
      [290, -1245],
      [281, -1266],
    ])
      shadeTree(x, 0, z, 1, 3);
  },
  65,
);
sector(
  626,
  -2832,
  () => {
    const y = elevation(-2832);
    for (let i = 0; i < 21; i++) {
      pine(640, y, -2886 + i * 5, i);
      pine(560 + i * 4, y, -2810, i);
    }
    for (let j = 0; j < 8; j++)
      box(648, y + j * 2, -2831, 12, 2.1, 99 - j * 10, 0x1e404a);
    cabin(627, -2816, 0x974334);
  },
  56,
);
