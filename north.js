// Keep the existing city grid and open three streets through its old perimeter.

function northFree(x, z) {
  if (z >= -162 && (templeCourt(x, z) || alongLinks(x, z, false))) return true;
  if (x < -71 && z > 85) return bonusGround(x, z);
  if (z > 123) {
    if (z > 396) return false;
    if (z > 360) return Math.abs(x) < 18;
    if (z >= 179 && z <= 210) {
      const a = Math.abs(x);
      return (
        a < 14.9 &&
        !(z >= 193.4 && z <= 208.7 && a < 9.55) &&
        !(Math.abs(a - 5.5) < 1.85 && Math.abs(z - 186) < 1.85)
      );
    }
    if (z > 197 && z < 262)
      return (
        Math.abs(x) < 15 &&
        !(Math.abs(Math.abs(x) - 6) < 1.7 && Math.abs(z - 230) < 1.7)
      );
    return Math.abs(x) < 6.2;
  }
  if (z < -northEnd || x < -149 || x > (z < -162 ? 660 : 61) || z > 9)
    return false;
  const station = stationGround(x, z);
  if (station !== null) return station;
  if (z < -160 && x > -16) return highRoad(x, z);
  if (Math.abs(z + 154) < 9 && x >= -148) return true;
  if (z < -162) return false;
  if (Math.abs(x + 140) < 8 || (Math.abs(z) < 8 && x >= -140 && x < -71))
    return true;
  if (z < -71 && (Math.abs(x) < 6 || Math.abs(x - 52) < 6)) return true;
  return x >= -132 && x <= -105 && z >= -146 && z <= -132;
}
function highRoad(x, z) {
  if (Math.abs(z - campusZ) < 9 && x >= campusX - 36 && x < campusX - 4)
    return !solid.some(
      ([u, v, w, d]) => Math.abs(x - u) < w && Math.abs(z - v) < d,
    );
  if (Math.abs(z + 642) < 3 && x > ridge(-642) - 15 && x < ridge(z))
    return true;
  if (Math.abs(z + 1996) < 4 && x >= ridge(-1996) && x < ridge(-1996) + 34)
    return true;
  return inPlaza(x, z) || roadGap(x, z) < roadWidth(z);
}
function northRegion(x, z) {
  if (z > 85 && x < -71) return 7;
  if (z > 123)
    return z < 179 ? 19 : z < 190 ? 34 : z < 212 ? 35 : z < 266 ? 20 : 21;
  if (z < -2786) return x < 500 ? 18 : 17;
  if (z < -1316) return 16;
  if (Math.abs(z - campusZ) < 14) return 9;
  if (z < -1146) return 15;
  if (z < campusZ) return 14;
  if (z < -166) return 22;
  if (x > 128 && z < -36) return 1;
  if (x > 71 && z > -141) {
    if (z > -11 || x > 118) return 28;
    if (x < 96) return Math.abs(z + 52) < 7 ? 30 : 32;
    return 27;
  }
  if (x > 80) return 13;
  if (z > -110 && z < -98 && x > -134 && x < -6) return 31;
  if (x < -71 && z > -119) return 10;
  if (x < -96) return 11;
  if (x > 29) return z < -140 ? 25 : 22;
  if (z > -140 && Math.abs(x) < 7) return z > -96 ? 23 : 26;
  return 12;
}
function northMap(c) {
  mapLinks(c);
  c.strokeStyle = "#5c9489";
  c.lineWidth = 10;
  c.fillStyle = "#417674";
  c.fillRect(campusX - 45, campusZ - 11, 40, 22);
  c.fillStyle = "#77798d";
  c.fillRect(campusX - 37, campusZ - 8, 34, 16);
  c.fillStyle = "#417674";
  c.fillRect(campusX - 35, campusZ - 1, 25, 2);
  c.fillRect(ridge(-1996), -2000, 34, 8);
  c.stroke(jakalMap);
  c.fillStyle = "#536b8b";
  c.fillRect(-6, 123, 12, 272);
  c.fillRect(-15, 179, 30, 83);
  c.fillRect(-145, 89, 38, 30);
  c.fillRect(-107, 99, 36, 10);
  c.fillStyle = "#31243a";
  c.fillRect(-9, 194, 18, 14);
  c.fillRect(-131, 99, 10, 10);
  c.fillStyle = "#b5926d";
  c.fillRect(-18, 360, 36, 36);
  c.fillStyle = "#337fa5";
  c.fillRect(-62, 396, 124, 37);
  c.fillStyle = "#536b8b";
  for (const [x, z, w, d] of [
    [-147, -161, 14, 168],
    [-140, -6, 69, 12],
    [-140, -162, 199, 16],
    [-6, -154, 12, 83],
    [46, -154, 12, 83],
    [-133, -145, 28, 14],
  ])
    c.fillRect(x, z, w, d);
}
const northParts = [];
function sector(x, z, build, r = 35) {
  northParts.push({ x, z, build, r, mesh: null });
}
function streamNorth() {
  roadsideFrame();
  for (const p of northParts) {
    const d = Math.hypot(player.x - p.x, player.y - p.z) - p.r;
    if (d < (player.y < -810 ? 72 : 100) && !p.mesh) {
      const pending = data;
      data = [];
      p.build();
      p.mesh = batch();
      data = pending;
    }
    if (p.mesh)
      p.mesh.visible =
        !p.sprintHidden &&
        d < (player.y < -1486 && player.y > -2636 && fps ? 48 : low ? 62 : 86);
    if (d > 156 && p.mesh) {
      cityGroup.remove(p.mesh);
      p.mesh.dispose();
      p.mesh = null;
    }
  }
}
function lantern(x, z, h = 0) {
  box(x, h, z, 0.13, 4.6, 0.13, 0x29424e);
  box(x, h + 4.3, z, 0.54, 0.54, 0.54, lamp);
  box(x, h + 4.84, z, 0.78, 0.11, 0.78, ink);
  box(x, h + 3.8, z, 0.18, 0.14, 0.18, gold);
}
function shopFront(x, z, w, h, c) {
  box(x, 0, z, w, h, 9, 0x414461);
  box(x, h, z, w + 0.5, 0.32, 9.6, ink);
  for (let k = -w / 2 + 1; k < w / 2; k += 2)
    for (const s of [-1, 1]) {
      box(x + k, 0.35, z + 4.51 * s, 1.62, 2.2, 0.1, c);
      if (h > 5)
        box(x + k, 4, z + 4.51 * s, 1.35, 1, 0.1, k > 0 ? 0x526180 : lamp);
    }
  box(x, 2.8, z, w + 0.3, 0.35, 11, 0x953854);
}
glyph.Y = "10001/01010/00100/00100/00100";
for (const z of [-31, -91, -137])
  sector(
    -140,
    z,
    () => {
      for (let i = 0; i < (z === -137 ? 9 : 15); i++) {
        const u = z + (i - (z === -137 ? 4 : 7)) * 4;
        if (u < -145) continue;
        box(-140, 0.012, u, 0.14, 0.015, 2, cream);
        for (const s of [-1, 1]) {
          if (s === 1 && Math.abs(u + 104) < 10) continue;
          box(-140 + s * 7.5, 0, u, 0.18, 0.04, 4, white);
          if (i % 4 === 1 && !(s === 1 && u > -146 && u < -105))
            lantern(-140 + 8.5 * s, u);
          if (i % 3 === 1 && !(s === 1 && (u < -108 || u > -10)))
            shopFront(
              -140 + 14 * s,
              u,
              10,
              4 + (i % 6),
              s < 0 ? 0xffbb71 : 0x7fc6df,
            );
        }
      }
    },
    42,
  );
sector(-101, 0, () => {
  for (let i = -130; i < -72; i += 5) box(i, 0.02, 0, 2.5, 0.02, 0.14, cream);
  for (let i = -124; i < -96; i += 12)
    for (const s of [-1, 1]) shopFront(i, s * 14, 11, 6, gold);
});
sector(-117, -138, () => {
  // Blue glass spine, warm lecture halls and recessed entrance facing Ring Road.
  for (const s of [-1, 1]) {
    // Step back the west wing to leave space for the Magelang forecourt.
    const wing = s < 0 ? -123 : -107,
      width = s < 0 ? 5 : 13;
    box(wing, 0, -120, width, 13, 11, 0xaba99b);
    for (let j = 0; j < 4; j++) {
      box(wing, j * 3.2, -125.6, width, 0.4, 1.1, cream);
      for (let k = 0; k < (s < 0 ? 2 : 6); k++)
        box(
          -117 + s * (5 + k * 2),
          j * 3.2 + 0.72,
          -125.61,
          1.54,
          1.93,
          0.19,
          (j + k) % 3 ? 0x355674 : 0xffcf85,
        );
    }
    for (let k = 0; k < (s < 0 ? 2 : 3); k++)
      box(-117 + s * (4 + k * (s < 0 ? 4 : 5)), 0, -126, 0.42, 13, 0.62, white);
    box(-117 + s * 13, 0, -144, 6, 0.78, 0.66, blue);
    box(-117 + s * 13, 0.78, -144, 6, 0.1, 0.66, gold);
    lantern(-117 + s * 9, -144);
    for (let k = 0; k < 4; k++) {
      const x = -117 + s * (7 + k * 1.36);
      box(x, 0.19, -129, 0.59, 0.65, 1.6, ink);
      box(x, 0.74, -129, 0.54, 0.24, 1, k % 2 ? blue : 0xac3445);
      box(x, 0.49, -129.82, 0.33, 0.2, 0.08, pink);
    }
  }
  box(-117, 0, -123, 7, 16, 9, 0x193c69);
  for (let i = -2; i <= 2; i++)
    box(-117 + i * 1.26, 3, -127.6, 0.12, 12, 0.42, 0x6b94b8);
  box(-117, 0, -127.57, 5, 3, 0.27, lamp);
  for (const i of [-2, -1, 0, 1, 2]) box(-117 + i, 0, -127.8, 0.1, 3, 0.1, ink);
  box(-117, 3, -129, 11, 0.4, 5, cream);
  for (const s of [-1, 1]) box(-117 + s * 4.9, 0, -131, 0.42, 3, 0.42, cream);
  // Rotate the lettering to face incoming riders.
  const start = data.length;
  sign(-117, 12, -127.91, "UTY", 0xcb561a, 0.32);
  for (let i = start; i < data.length; i++) {
    data[i][0] = -234 - data[i][0];
    data[i][2] = -255.82 - data[i][2];
  }
  shopFront(-99, -137, 9, 4, 0xffbc6b);
});
for (let j = 0; j < 4; j++)
  sector(-119 + j * 50, -154, () => {
    for (let k = 0; k < 10; k++) {
      const x = -142 + j * 50 + k * 5;
      if (Math.abs(x) < 8 || Math.abs(x - 52) < 8 || x < -132) continue;
      box(x, 0.015, -154, 2.6, 0.02, 0.15, lamp);
      for (const s of [-1, 1]) {
        if (s === 1 && x < -103) continue;
        box(x, 0.01, -154 + s * 8, 5, 0.03, 0.14, white);
        if (k % 3 === 0 && !(s < 0 && Math.abs(x + 32) < 10))
          lantern(x, -154 + s * 9);
      }
    }
  });
for (const x of [0, 52])
  sector(x, -111, () => {
    for (let z = -143; z < -71; z += 5) {
      box(x, 0.01, z, 0.17, 0.02, 2, cream);
      if ((z + 143) % 15 === 0)
        for (const s of [-1, 1]) lantern(x + s * 6.6, z);
    }
  });
streetBoard("UNIVERSITAS TEKNOLOGI YOGYAKARTA", -117, -131.6, Math.PI);
streetBoard("BURJO", -104, -137, -Math.PI / 2);
streetBoard("JL. MAGELANG", -147, -45, 0.8);
streetBoard("UTY  /  JOMBOR", -133, -128, -0.6);
streetBoard("JL. KALIURANG", 46, -96, 0.54);
streetBoard("KENTUNGAN", 45, -143, 0.4);
streetBoard("JL. SUDIRMAN", 32, -6.4, -1.18);
streetBoard("TERBAN", 46, -18, 0.42);
streetBoard("MONJALI", 6, -106, -0.58);
streetBoard("RING ROAD UTARA", 5.8, -143, -0.5);
batch();

function bonusGround(x, z) {
  return (
    x >= -145 &&
    Math.abs(z - 104) < (x <= -107 ? 15.5 : 5.6) &&
    Math.max(Math.abs(x + 126), Math.abs(z - 104)) >= 5.2
  );
}
