// Keep a clear shoulder for EDAN, and setbacks for campus, kos and existing food stalls.
function jakalBlock(z, s, i) {
  const r = ridge(z),
    x = r + s * (10.6 + (i % 3) * 0.55);
  const paint = [0x925963, 0x3d6362, 0x52567b, 0x977862, 0x814f43][i % 5];
  const trim = [0xd9434f, 0x1a9989, 0x3f6ca4, 0xd67034][i % 4];
  const light = [0xffb569, 0x88cce0, 0xffdd9c, 0x373953][i % 4];
  const face = (u, y, v, w, h, d, c) => box(x + u * s, y, z + v, w, h, d, c);
  const tall = i % 3 !== 1;
  const h = tall ? 6.4 : 3.7;
  face(4, 0, 0, 8, h, 9.6, paint);
  face(4, h, 0, 9, 0.29, 10.2, ink);
  if (i % 2) {
    for (let j = 0; j < 3; j++)
      face(4, h + 0.27 + j * 0.36, 0, 9 - j * 2, 0.39, 10 - j * 1.6, 0x663847);
  } else {
    face(4, h + 0.25, 1, 2, 1.45, 2, slate);
    face(4, h + 1.7, 1, 2.2, 0.14, 2.2, blue);
  }
  if (tall) {
    for (const j of [-3, 0, 3]) {
      face(-0.08, 4.04, j, 0.24, 1.6, 1.98, ink);
      face(-0.21, 4.16, j, 0.04, 1.38, 1.76, j === 3 ? 0x414469 : light);
      face(-0.25, 4.15, j, 0.08, 1.4, 0.08, blue);
    }
    face(-0.36, 3.74, 0, 1, 0.14, 9.8, blue);
    face(-0.75, 4.44, 0, 0.08, 0.09, 9.6, ink);
    for (let v = -4; v <= 4; v++) face(-0.75, 3.84, v, 0.07, 0.63, 0.07, ink);
  }
  face(-0.12, 0.23, 0, 0.25, 2.56, 8.5, ink);
  for (let j = -2; j <= 2; j++)
    face(
      -0.28,
      0.37,
      j * 1.68,
      0.09,
      2.27,
      1.54,
      j === 0 ? blue : j === 1 ? 0xaa775b : light,
    );
  for (const k of [-1, 1]) {
    face(-0.36, 0.38, k * 2.5, 0.16, 0.44, 3.27, 0x613d36);
    face(-0.35, 2.27, k * 2.5, 0.1, 0.21, 3.3, trim);
    face(-0.36, 0.72, k * 3.36, 0.14, 1.62, 0.06, blue);
    if (i % 2) {
      face(-1.95, 2.24, k * 2.7, 0.045, 0.42, 0.045, ink);
      face(-1.95, 1.88, k * 2.7, 0.38, 0.45, 0.38, k < 0 ? 0xff7546 : lamp);
      face(-1.95, 1.84, k * 2.7, 0.25, 0.07, 0.25, ink);
    }
  }
  face(-0.88, 2.93, 0, 2.32, 0.16, 9.7, trim);
  face(-1.55, 2.84, 0, 0.13, 0.08, 8.8, lamp);
  for (let j = -4; j <= 4; j++)
    face(-2, 2.49, j, 0.12, 0.5, 0.99, j % 2 ? trim : cream);
  for (let k of [-1, 1]) {
    face(-1.75, 0.05, 4 * k, 0.15, 2.9, 0.15, ink);
    face(-1, 0.04, k * 3, 0.68, 0.58, 1, 0x7a5147);
    face(-1, 0.6, k * 3, 0.85, 0.77, 1.22, 0x367254);
  }
  face(-1.54, 0.1, 0, 3.7, 0.13, 9.9, 0x51475a);
  if (i % 3 === 0) {
    const names = ["KOS", "SATE", "MIE", "ROTI", "KOPI"];
    face(-2, 3.2, 2.85, 0.13, 1.88, 0.12, ink);
    sign(
      x - s * 2,
      3.85,
      z + 3,
      names[i % 5],
      i % 2 ? 0xda3256 : 0x007d97,
      0.145,
    );
  }
}
// Align each frontage with its street. Test the two front corners in
// that same frame, so diagonal shop rows are not rejected as off-grid.
const shopRuns = [
  180, 230, 280, 330, 380, 430, 480, 530, 580, 630, 680, 730, 800, 860, 960,
  1010, 1060,
];
for (const start of shopRuns)
  sector(
    ridge(-start - 20),
    -start - 20,
    () => {
      for (let i = 0; i < 5; i++) {
        const z = -start - 10 * i,
          x = ridge(z);
        const yaw = Math.atan2(ridge(z + 4) - ridge(z - 4), 8);
        const c = Math.cos(yaw),
          b = Math.sin(yaw);
        for (const s of [-1, 1]) {
          if (
            Math.abs(z - campusZ) < 19 ||
            nearStall(z, s, 10) ||
            (s < 0 && Math.abs(z + 642) < 17) ||
            (s > 0 && Math.abs(z + 660) < 13) ||
            wayside.some(
              ([base, v, k]) => !base && s === k && Math.abs(z - v) < 9,
            ) ||
            (s === 1 && Math.abs(z + 372) < 15) ||
            [-5, 0, 5].some(
              (v) =>
                roadGap(x + s * 8.8 * c + v * b, z - s * 8.8 * b + v * c) <
                6.45,
            )
          )
            continue;
          const n = start / 10 + i + (s === 1 ? 5 : 0),
            first = data.length;
          if (n % 7 === 0) {
            shadeTree(x + s * 8.7, 0, z, s, n);
            cabin(x + s * 18, z, 0x56405c);
          } else {
            jakalBlock(z, s, n);
            if (n % 3 === 1) {
              // Parked scooters share the shophouse's static instance batch.
              for (const k of [-2, 1]) {
                for (const a of [-0.66, 0.66])
                  box(x + s * 7.55, 0.08, z + k + a, 0.24, 0.55, 0.48, ink);
                box(
                  x + s * 7.55,
                  0.51,
                  z + k,
                  0.54,
                  0.42,
                  1.55,
                  k < 0 ? 0xbc454b : 0x34476a,
                );
                box(x + s * 7.55, 0.93, z + k - 0.21, 0.56, 0.13, 1.1, ink);
                box(x + s * 7.55, 0.92, z + k + 0.55, 0.49, 0.32, 0.23, cream);
              }
            }
          }
          for (let j = first; j < data.length; j++) {
            const part = data[j],
              dx = part[0] - x,
              dz = part[2] - z;
            part[0] = x + c * dx + b * dz;
            part[2] = z - b * dx + c * dz;
            part[7] = (part[7] || 0) + yaw;
          }
        }
      }
    },
    39,
  );
// Add lamp halos to the existing glow buffer once, outside the streaming callbacks.
for (let i = 192; i < 2626; i += 24) {
  if (Math.abs(i + campusZ) < 18 || Math.abs(i - 660) < 9 || i === 696)
    continue;
  const s = i % 48 ? 1 : -1;
  if ((i > 1196 && i < 1301) || roadGap(ridge(-i) + s * 6.48, -i) < 5.8)
    continue;
  shine(
    ridge(-i) + s * (roadWidth(-i) + 0.68),
    elevation(-i) + 4.44,
    -i,
    "#ffb75b",
    2,
  );
}
// Low understory to break up the flat ground between the pine trunks.
for (let start = 1312; start < 2592; start += 48) {
  sector(
    ridge(-start - 24),
    -start - 24,
    () => {
      for (let i = 0; i < 12; i++) {
        const z = -start - 4 * i,
          y = elevation(z);
        for (const s of [-1, 1]) {
          if (s > 0 && Math.abs(z + 1996) < 13) continue;
          if (nearStall(z, s, 8)) continue;
          if ([2452, 1586, 1856, 2206, 2356].some((v) => Math.abs(z + v) < 8))
            continue;
          const x = ridge(z) + s * (8.92 + Math.sin(i * 4));
          if (roadGap(x, z) < 7.2) continue;
          box(
            x,
            y - 0.45,
            z,
            2.1,
            0.92 + 0.34 * Math.cos(i),
            2.45,
            i % 2 ? 0x235453 : 0x274745,
          );
          box(x + s * 1.2, y - 0.52, z + 0.8, 2.5, 1.67, 2.9, 0x1c373c);
          box(x + s * 12, y - 1, z, 8, 3.5 + (i % 5), 5.5, 0x122a37);
          if (i % 3 === 1) {
            box(x - s * 0.92, y + 0.22, z, 0.9, 0.45, 1.78, 0x43815b);
            box(x - s * 0.72, y + 0.62, z + 0.22, 0.83, 0.45, 0.92, 0x346d53);
          }
        }
      }
    },
    32,
  );
}
