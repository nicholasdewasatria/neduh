// v1.3 · compact city connectors. Positive X is east, negative Z is north.
// A single centreline drives collision, route planning, lane paint and the walking atlas.
const cityLinks = [
  // west shortcut, Ring Road, Gejayan and Colombo
  [-140, -104, 0, -104, 5.2],
  [59, -154, 104, -154, 8],
  [104, -154, 104, 0, 6.3],
  [68, -52, 104, -52, 5.95],
  [68, 0, 106, 0, 6],
  [106, 0, 126, -7, 6],
  [126, -7, 148, -23, 6],
  [148, -23, 148, -43, 5],
  // quieter street between Colombo and the east end of Sudirman
  [81, -52, 81, 0, 3.25],
  [104, -100, 79, -100, 3.4],
  [79, -100, 79, -52, 3.4],
].map(([x, z, u, v, w]) => ({
  x,
  z,
  u,
  v,
  w,
  dx: u - x,
  dz: v - z,
  len: Math.hypot(u - x, v - z),
}));
function alongLinks(x, z, riding) {
  if (z < -162 || z > 8 || x < -148 || x > 163) return false;
  for (const p of cityLinks) {
    const w = riding ? Math.min(3.5, p.w - 1.5) : p.w;
    if (
      x < Math.min(p.x, p.u) - w ||
      x > Math.max(p.x, p.u) + w ||
      z < Math.min(p.z, p.v) - w ||
      z > Math.max(p.z, p.v) + w
    )
      continue;
    const t = Math.min(
      1,
      Math.max(0, ((x - p.x) * p.dx + (z - p.z) * p.dz) / (p.len * p.len)),
    );
    if ((x - p.x - p.dx * t) ** 2 + (z - p.z - p.dz * t) ** 2 < w * w)
      return true;
  }
  return false;
}
function templeCourt(x, z) {
  if (x < 132 || x > 164 || z < -66 || z > -40) return false;
  for (const q of [-1, 0, 1])
    if (
      Math.abs(x - 148 - q * 7) < 3.28 &&
      Math.abs(z + 54 + Math.abs(q) * 5) < 3.4
    )
      return false;
  return true;
}
function mapLinks(c) {
  c.save();
  c.lineCap = "round";
  c.strokeStyle = "#536b8b";
  for (const p of cityLinks) {
    c.lineWidth = p.w * 2;
    c.beginPath();
    c.moveTo(p.x, p.z);
    c.lineTo(p.u, p.v);
    c.stroke();
  }
  c.fillStyle = "#635562";
  c.fillRect(132, -66, 32, 26);
  c.restore();
}
for (const p of cityLinks) {
  const { x, z, u, v, w, len } = p;
  const cosine = p.dx / len,
    sine = p.dz / len;
  const paint = (d, offset, l, b, tint) => {
    box(
      x + cosine * d - sine * offset,
      0.017,
      z + sine * d + cosine * offset,
      l,
      0.015,
      b,
      tint,
    );
    data.at(-1)[7] = -Math.atan2(sine, cosine);
  };
  for (let a = 0; a < len; a += 44) {
    sector(
      x + cosine * (a + 20),
      z + sine * (a + 20),
      () => {
        for (let d = a + 2; d < Math.min(a + 44, len); d += 4) {
          if (d < 5 || d > len - 5) continue;
          if (w > 4) paint(d, 0, 1.85, 0.12, cream);
          for (const s of [-1, 1]) {
            const sx = x + cosine * d - sine * s * (w + 1.4),
              sz = z + sine * d + cosine * s * (w + 1.4);
            if (
              alongLinks(sx, sz, false) ||
              Math.abs(sx - 52) < 7 ||
              Math.abs(sx + 140) < 8 ||
              Math.abs(sx) < 6 ||
              Math.abs(sz + 154) < 8 ||
              templeCourt(sx, sz)
            )
              continue;
            paint(d, s * (w - 0.36), 4, 0.105, w > 4 ? white : gold);
            if ((d - 2) % 16 === 0 && w > 4) lantern(sx, sz);
          }
        }
      },
      26,
    );
  }
}
// Keep the frontages in small groups, loaded only near a rider.
for (const z of [-128, -76, -26]) {
  sector(104, z, () => {
    for (let j = -1; j <= 1; j++) {
      const u = z + j * 11;
      for (const s of [-1, 1]) {
        const x = 104 + s * 12;
        shopFront(
          x,
          u,
          9,
          4 + (((j + 1) * 2 + (s + 1) + (z + 128) / 17) % 6),
          j === 1 ? 0x78caff : 0xffb559,
        );
        box(x - s * 4.8, 0, u, 4, 0.15, 11, 0x41455f);
        if (j !== 1) {
          box(x - s * 5.1, 0.16, u, 0.56, 0.53, 1.83, ink);
          box(
            x - s * 5.1,
            0.69,
            u,
            0.53,
            0.32,
            1.08,
            s === 1 ? 0xb42942 : blue,
          );
        }
        if (j === 0)
          sign(
            x - s * 4.96,
            3.48,
            u,
            s === 1 ? "KOPI" : "SATE",
            s === 1 ? 0x155c5a : 0xc67029,
            0.16,
            true,
          );
        const c = s < 0 ? 0xa03e49 : 0x23665b;
        box(x - s * 4.52, 2.57, u, 0.58, 0.5, 8.94, c);
        box(x - s * 4.98, 2.48, u, 0.43, 0.12, 8.9, gold);
        for (let k = -1; k <= 1; k++)
          box(
            x - s * 4.52,
            0.36,
            u + k * 2.45,
            0.18,
            1.92,
            1.75,
            k === j ? 0xffcc8a : 0x45627a,
          );
        if (j === 0) tree(x - s * 4.87, u - 3.9);
      }
    }
  });
}
for (const [x, z] of [
  [-105, -104],
  [-64, -104],
  [-24, -104],
]) {
  sector(x, z, () => {
    for (const d of [-12, 0, 12]) {
      shopFront(x + d, z - 12, 10, 5, 0xf6b571);
      if ((x + d) % 2 === 0) tree(x + d, z + 8);
      else shopFront(x + d, z + 12, 10, 4, 0x81b2ed);
      if (d === 0) {
        sign(x, 3.6, z - 7.4, x === -64 ? "KOS" : "MIE", 0x226b72, 0.15);
        tree(x + 6, z - 8);
      }
    }
  });
}
sector(132, -6, () => {
  for (const [x, z] of [
    [119, 11],
    [135, 3],
    [151, -7],
    [129, -30],
  ])
    shopFront(x, z, 11, 6, 0xffc667);
  for (const [x, z] of [
    [118, -15],
    [134, -28],
    [153, -13],
    [159, -32],
    [125, -39],
  ])
    tree(x, z);
});
sector(
  148,
  -54,
  () => {
    for (const s of [-1, 1])
      box(148 + s * 2.9, 0.01, -45.5, 0.07, 0.035, 10, 0xd4a359);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        box(148 + s * 15.8, 0, -42 - i * 5, 0.6, 0.65, 5, slate);
        lantern(148 + s * 16, -42 - i * 5);
      }
      for (let i = 0; i < 3; i++) tree(148 + s * (8 + i * 5), -69);
      box(148 + s * 9, 0, -40, 10, 0.45, 0.54, 0x856757);
      for (let i = 0; i < 4; i++)
        box(
          148 + s * 5,
          0.45 + i * 0.56,
          -40,
          2.5 - i * 0.4,
          0.56,
          1.9 - i * 0.34,
          0xa17c54,
        );
    }
    for (let j = -3; j <= 3; j++) {
      box(148 + j * 4.5, 0, -66, 4.5, 0.76, 0.54, slate);
      box(148 + j * 4.5, 0.76, -66, 0.41, 0.41, 0.41, lamp);
    }
    templeTowers(148, -54);
  },
  22,
);
for (const [title, x, z, yaw] of [
  ["JL. C. SIMANJUNTAK", 22, -11, 0.6],
  ["JL. CIK DI TIRO", 58, -12, -0.6],
  ["JL. COLOMBO", 96, -45, 1.15],
  ["JL. AFFANDI · GEJAYAN", 97, -19, 0.44],
  ["CONDONGCATUR", 111, -142, -0.4],
  ["KENTUNGAN  /  JOMBOR", 92, -146, 1.3],
  ["JL. SOLO   →   PRAMBANAN", 113, 6, -1.45],
  ["PRAMBANAN", 142, -39, 0.2],
  ["JL. W. MONGINSIDI", -33, -110, 1.25],
  ["KARANGWARU", -131, -98, -1.3],
  ["PASAR GEJAYAN", 111, -81, -0.92],
  ["SAGAN", 86, -32, -0.87],
])
  streetBoard(title, x, z, yaw);
batch();

// Low-cost silhouettes close the gap between playable blocks at the new junctions.
for (const [x, z, w, h] of [
  [34, -136, 16, 7],
  [16, -136, 13, 10],
  [72, -131, 16, 6],
  [89, -168, 12, 5],
  [121, -154, 16, 7],
  [73, -115, 12, 8],
  [63, -20, 8, 6],
  [135, -88, 25, 7],
  [141, -127, 24, 10],
  [127, 18, 42, 9],
  [161, 1, 16, 7],
  [-54, -126, 18, 8],
  [-16, -128, 11, 6],
]) {
  sector(
    x,
    z,
    () => {
      box(x, 0, z, w, h, 14, 0x272941);
      box(x, h, z, w + 0.24, 0.44, 14.3, 0x433652);
      for (let k = 1; k < h; k += 2.5)
        for (const s of [-1, 1]) {
          box(
            x,
            k,
            z + 7.04 * s,
            w * 0.83,
            0.62,
            0.12,
            k === 1 ? 0xfca64c : 0x415778,
          );
          box(x + (w / 2 + 0.05) * s, k, z, 0.12, 0.62, 11, 0x556281);
        }
    },
    16,
  );
}
