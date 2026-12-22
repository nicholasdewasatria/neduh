// Set back each stall from the full width of the curved road, not just its midpoint.
const hillStalls = [
  [654, -1, "Bakmi Jawa", 0xb33e36],
  [756, 1, "Sate Kelinci", 0x23775c],
  [2215, -1, "Kopi Arang", 0x9b4934],
  [2402, -1, "Wedang Ronde", 0xb23952],
  [2544, 1, "Soto Ayam", 0x117775],
  [2634, -1, "Angkringan", 0xab552a],
  [2795, 1, "Pisang Bakar", 0x236958],
  [2905, -1, "Kopi Merapi", 0x803d4c],
  [3006, 1, "Sekoteng", 0xb0472b],
  [3194, -1, "Jadah Bakar", 0x276e72],
].map(([d, s, name, color], i) => {
  const z = -d,
    y = elevation(z),
    width = roadWidth(z);
  const bend = Math.max(
    0,
    s * (ridge(z - 5) - ridge(z)),
    s * (ridge(z + 5) - ridge(z)),
  );
  const x = ridge(z) + s * (width + 1.17 + bend);
  const stop = [ridge(z) + s * (width - 1.92), z, name, "Singgah"];
  return { x, y, z, s, name, color, stop, style: i % 3 };
});
function nearStall(z, s, margin = 10) {
  return hillStalls.some((p) => p.s === s && Math.abs(z - p.z) < margin);
}
// The vendor and customers share the same sector as the furniture.
function regular(part, a, b, c, coat, cap, seated, dir = -1) {
  const skin = 0xf5ac77;
  part(a, b + 0.58, c, 0.36, 0.61, 0.48, coat);
  part(a, b + 1.17, c, 0.43, 0.43, 0.44, skin);
  part(a, b + 1.5, c, 0.51, 0.21, 0.51, cap);
  part(a + 0.19 * dir, b + 1.48, c, 0.39, 0.065, 0.5, cap);
  for (const k of [-1, 1]) {
    part(a + dir * 0.225, b + 1.32, c + k * 0.126, 0.024, 0.07, 0.048, ink);
    part(a, b + 0.85, c + k * 0.29, 0.21, 0.32, 0.14, coat);
    part(a + dir * 0.18, b + 0.79, c + k * 0.29, 0.43, 0.16, 0.146, skin);
    if (seated) {
      part(a + dir * 0.13, b + 0.5, c + k * 0.13, 0.53, 0.17, 0.2, blue);
      part(a + dir * 0.34, b + 0.14, c + k * 0.13, 0.17, 0.42, 0.19, blue);
    } else part(a, b, c + k * 0.13, 0.22, 0.61, 0.21, ink);
  }
}
function hillWarung({ x, y, z, s, color, style }) {
  const part = (a, b, c, w, h, d, tint) =>
    box(x + s * a, y + b, z + c, w, h, d, tint);
  const wood = style === 1 ? 0x814331 : 0x855944;
  const warm = style === 2 ? 0xffac58 : 0xffd080;
  // The projecting board is held clear of the eaves.
  for (const k of [-1, 1]) {
    part(-0.68, 3.42, k * 1.17, 1.2, 0.11, 0.12, ink);
    part(-1.15, 3.42, k * 1.17, 0.12, 0.31, 0.12, ink);
    const u = z + k * 7.9;
    pine(ridge(u) + s * (roadWidth(u) + 8), elevation(u), u, style + k + 4);
    pine(ridge(u) + s * (roadWidth(u) + 12), elevation(u), u + 1, style + 6);
    box(
      ridge(u) + s * (roadWidth(u) + 5),
      elevation(u) - 0.45,
      u,
      4.2,
      1.88,
      3.7,
      0x275642,
    );
  }
  // Raised terrace, recessed kitchen, tiled or canvas roof.
  part(3, -0.92, 0, 6, 1.05, 9.35, 0x56515c);
  part(3, 0.12, 0, 6, 0.12, 9.45, wood);
  part(5, 0.21, 0, 2, 3.64, 9.36, style === 1 ? 0x276463 : 0x723f3b);
  part(3.93, 0.73, 0, 0.16, 2.05, 8.94, ink);
  for (let i = -2; i <= 2; i++) {
    part(3.81, 0.89, i * 1.7, 0.1, 1.72, 1.55, i === 0 ? 0xa46245 : warm);
    part(3.74, 1.59, i * 1.7, 0.08, 0.09, 1.55, wood);
  }
  for (let i = 0; i < (style === 1 ? 1 : 4); i++)
    part(
      3.25,
      3.05 + i * 0.46,
      0,
      7.6 - i * 1.68,
      0.48,
      10.2 - i * 0.57,
      style === 2 ? 0x2d505b : 0x763741,
    );
  part(-0.5, 2.95, 0, 0.34, 0.45, 10, color);
  for (let i = -5; i <= 5; i++)
    part(-0.64, 2.74, i * 0.896, 0.14, 0.31, 0.89, i % 2 ? color : cream);
  for (const k of [-1, 1]) {
    part(0, 0.15, k * 4.27, 0.18, 3, 0.18, wood);
    part(0.4, 2.32, k * 3.48, 0.38, 0.45, 0.38, style === 1 ? warm : 0xff6742);
    part(0.4, 2.76, k * 3.48, 0.07, 0.4, 0.07, ink);
    part(0.4, 2.24, k * 3.48, 0.22, 0.08, 0.22, ink);
    part(2.7, 2.98, k * 2.1, 0.28, 0.12, 3.5, 0xffebbd);
    part(0.12, 0.19, k * 4.24, 0.73, 0.52, 0.79, 0xb05b38);
    part(0.12, 0.7, k * 4.24, 0.92, 0.76, 0.97, 0x357758);
  }
  regular(part, 2.25, 0.24, -2.05, color, cream, false);
  part(2.05, 0.91, -2.05, 0.06, 0.46, 0.41, cream);
  regular(part, 2.88, 0.11, 2.12, style === 0 ? 0x3a91a3 : 0xc85936, ink, true);
  if (style !== 0)
    regular(
      part,
      0.98,
      0.11,
      2.47,
      0x305484,
      style === 1 ? gold : 0x974066,
      true,
      1,
    );
  // Parked scooters stand on the downhill shoulder with the front wheel turned in.
  const v = z + 5.73;
  const u = ridge(v) + s * (roadWidth(v) + 2.08),
    h = elevation(v);
  for (const k of [-1, 1]) {
    box(u + s * k * 0.62, h - 0.08, v, 0.46, 0.52, 0.21, ink);
    box(u + s * k * 0.62, h + 0.07, v, 0.2, 0.21, 0.24, slate);
  }
  box(u, h + 0.29, v, 1.09, 0.27, 0.43, color);
  box(u + s * 0.48, h + 0.49, v, 0.44, 0.48, 0.41, color);
  box(u - s * 0.3, h + 0.56, v, 0.85, 0.15, 0.42, ink);
  box(u + s * 0.41, h + 0.98, v, 0.09, 0.1, 0.75, slate);
  box(u - s * 0.76, h + 0.51, v, 0.15, 0.12, 0.28, 0xff3345);
  // Serving counter, kettle, trays and stools beside the open window.
  part(1.48, 0.17, -2.35, 1, 0.82, 3.2, wood);
  part(1.48, 0.96, -2.35, 1.15, 0.1, 3.35, 0xd39460);
  part(0.91, 0.4, -2.35, 0.14, 0.39, 2.86, color);
  part(1.51, 1.06, -2.9, 0.56, 0.55, 0.49, 0x908f97);
  part(1.51, 1.61, -2.9, 0.61, 0.07, 0.55, ink);
  for (let i = 0; i < 4; i++) {
    part(1.27, 1.06, -1.18 - i * 0.34, 0.49, 0.06, 0.28, cream);
    part(
      1.25,
      1.12,
      -1.18 - i * 0.34,
      0.31,
      0.16,
      0.22,
      i % 2 ? 0xdf782d : 0xffc548,
    );
  }
  part(1.92, 0.84, 2.26, 1.48, 0.13, 2.46, wood);
  for (const k of [-1, 1]) {
    part(1.92, 0.18, 2.26 + k * 0.91, 0.95, 0.66, 0.12, ink);
    part(1.92 + k * 0.94, 0.18, 2.26, 0.4, 0.44, 2.32, wood);
    part(1.81, 0.97, 2.26 + k * 0.68, 0.2, 0.26, 0.2, cream);
  }
  if (style === 1) {
    // Grill under a long awning, with a small chimney.
    part(3.3, 3.5, 0, 7, 0.16, 9.8, 0x344654);
    part(3.4, 3.66, -2.8, 0.78, 1.35, 0.85, slate);
    part(3.4, 5.01, -2.8, 0.93, 0.14, 0.97, ink);
    for (let i = 0; i < 4; i++)
      part(1.32, 1.31, -1.18 - i * 0.34, 0.87, 0.035, 0.045, cream);
  } else if (style === 2) {
    for (let i = -2; i <= 2; i++) {
      const drop = 0.35 - 0.065 * i * i;
      part(-0.25, 2.52 - drop, i * 0.84, 0.048, 0.56 + drop, 0.048, ink);
      part(-0.25, 2.33 - drop, i * 0.84, 0.17, 0.22, 0.17, lamp);
    }
  } else {
    part(0.55, 0.2, 3.43, 0.58, 2.22, 0.89, 0x8f3524);
    part(0.22, 0.59, 3.43, 0.12, 1.63, 0.72, 0xff9855);
    for (let i = 0; i < 4; i++)
      part(0.15, 0.64 + i * 0.38, 3.43, 0.13, 0.05, 0.74, wood);
  }
}
for (const p of hillStalls) {
  sector(p.x, p.z, () => hillWarung(p), 12);
  shine(p.x + p.s * 0.38, p.y + 2.42, p.z + 3.44, "#ff9a45", 1.8);
  shine(p.x + p.s * 0.38, p.y + 2.42, p.z - 3.44, "#ffb26b", 1.8);
}
