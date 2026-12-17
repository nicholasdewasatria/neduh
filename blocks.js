const avenues = [-52, 0, 52],
  crossroads = [-52, 0, 52, 104];
const tiles = [];

const offset = (q) => Math.abs(q - 52 * Math.round(q / 52));
const edge = (x, z) => Math.abs(x) > 71 || z < -71 || z > 123;
// DISTRICTS
function localTile(x, z) {
  box(x, 0, z, 40, 0.19, 40, 0x393856);
  for (let a of [-1, 1]) {
    box(x + 19.9 * a, 0.15, z, 0.2, 0.08, 40, slate);
    box(x, 0.15, z + 19.9 * a, 40, 0.08, 0.2, slate);
    for (let b of [-1, 1]) {
      const u = x + a * 12,
        v = z + b * 12;
      if (Math.abs(u) < 20 && Math.abs(v) < 20) continue;
      neighborhood(u, v);
    }
  }

  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      const u = x + a * 19,
        v = z + b * 19;
      if (Math.abs(u) < 20 && Math.abs(v) < 20) continue;
      box(u, 0.2, v, 0.24, 3.9, 0.24, 0x185044);
      box(u, 3.88, v, 0.68, 0.74, 0.68, lamp);
      box(u, 4.62, v, 0.85, 0.17, 0.85, ink);
      shine(u, 4.12, v, "#ffa439", 2.4);
    }
  const geometry = batch();
  tiles.push({ x, z, geometry });
}
for (let x = -78; x <= 78; x += 52)
  for (let z = -78; z <= 130; z += 52) localTile(x, z);
for (const x of avenues)
  for (const z of crossroads) {
    const crossing = x === 0 && z === 0 ? 13.5 : 7.5;
    for (const a of [-1, 1])
      for (let i = -5; i <= 5; i++) {
        roadMark(x + i, z + crossing * a, 0.54, 1.65);
        roadMark(x + crossing * a, z + i, 1.65, 0.54);
      }
    for (let j = 11; j <= 41; j += 3) {
      if (x !== 0 || Math.abs(z + j) > 15) roadMark(x, z + j, 0.11, 1.45);
      if (z !== 0 || Math.abs(x + j) > 15) roadMark(x + j, z, 1.45, 0.11);
    }
  }
batch();

function streamCity() {
  const range = low ? 75 : 92;
  const visibleRadius = fps
    ? range
    : Math.max(
        range,
        Math.min(145, Math.hypot(cam.right, cam.top / Math.sin(tilt)) + 48),
      );

  const district = eventMode === 2 ? region(player.x, player.y) : -1;
  if (district !== -1 && place.lastChild.textContent !== districts[district]) {
    place.lastChild.textContent = districts[district];
    place.setAttribute("aria-label", districts[district] + " · Agenda malam");
  }

  for (const tile of tiles)
    tile.geometry.visible =
      Math.hypot(player.x - tile.x, player.y - tile.z) < visibleRadius;
}
