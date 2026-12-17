// Each vehicle is a single instanced mesh shared by the city and mirror passes.
function streetVehicle(direction, start, paint, bike = false) {
  if (bike) {
    for (const end of [-1, 1]) {
      box(0.73 * end, 0.01, 0, 0.6, 0.62, 0.25, ink);
      box(0.73 * end, 0.18, 0, 0.27, 0.27, 0.27, slate);
    }
    box(0, 0.47, 0, 1.64, 0.42, 0.61, paint);
    box(-0.29, 0.89, 0, 1, 0.14, 0.52, ink);
    box(0.69, 0.84, 0, 0.29, 0.64, 0.6, paint);
    box(0.86, 1.2, 0, 0.09, 0.23, 0.38, lamp);
    box(-0.86, 0.74, 0, 0.1, 0.14, 0.43, pink);
    box(0.58, 1.42, 0, 0.13, 0.08, 0.93, ink);
    box(-0.12, 1, 0, 0.54, 0.78, 0.66, 0x237e72);
    box(0.22, 1.38, 0, 0.56, 0.17, 0.76, 0x259683);
    box(-0.05, 1.75, 0, 0.66, 0.61, 0.7, 0x1f384e);
    box(0.21, 1.83, 0, 0.22, 0.28, 0.72, 0x64869f);
  } else {
    box(0, 0.25, 0, 4, 0.8, 1.82, paint);
    box(-0.24, 1, 0, 2.61, 0.69, 1.63, 0x192d4d);
    box(-0.24, 1.68, 0, 2.62, 0.13, 1.68, paint);
    box(-0.34, 1, 0, 0.13, 0.71, 1.66, paint);
    for (const end of [-1, 1]) {
      box(end * 1.99, 0.29, 0, 0.09, 0.17, 1.75, ink);
      box(end * 2, 0.58, 0, 0.08, 0.14, 0.55, cream);
      for (const side of [-1, 1]) {
        box(end * 1.28, 0.01, side * 0.87, 0.72, 0.72, 0.23, ink);
        box(end * 1.28, 0.18, side * 0.87, 0.36, 0.36, 0.26, 0x9894ac);
        box(
          end * 2,
          0.72,
          0.63 * side,
          0.08,
          0.22,
          0.47,
          end > 0 ? white : 0xff183b,
        );
        box(-0.24 + end * 1.26, 1, side * 0.8, 0.11, 0.7, 0.12, paint);
      }
    }
  }
  return { mesh: batch(), direction, s: start, speed: 0 };
}
const traffic = [
  streetVehicle(1, -18, 0x32afbe),
  streetVehicle(-1, -9, 0xf45646, true),
  streetVehicle(1, 66, 0xeeb84b),
  streetVehicle(-1, 75, 0xaca6d9),
];
let trafficTime = 0;
function streetFrame() {
  const dt = Math.min(0.09, t - trafficTime);
  trafficTime = t;
  for (const car of traffic) {
    const { direction: d, mesh, s } = car;
    const bend = 4.15 * Math.exp((-s * s) / 39);
    const x = d * s,
      z = -d * (2.58 + bend);
    const ahead = d * (player.x - x);
    const yieldToPlayer =
      ahead > 0 && ahead < 6 && Math.abs(player.y - z) < 1.8;
    const next = yieldToPlayer ? 0 : 9 - bend * 0.88;
    car.speed += clamp(next - car.speed, -18 * dt, 5 * dt);
    car.s += dt * car.speed;
    if (car.s > 88) car.s -= 176;
    mesh.visible =
      eventMode === 2 &&
      Math.hypot(player.x - x, player.y - z) < (low ? 34 : 50);
    if (!mesh.visible) continue;
    mesh.position.set(x, 0.025, z);
    mesh.rotation.y = Math.atan2((-d * 2 * s * bend) / 39, d);
  }
}
