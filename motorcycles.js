// Keep the wheel rig, rider anchors and signals. Build only the selected silhouette.
const collection = [
  ["edan", "EDAN", 0, "#282835", "Byson FI · seimbang", 5.6, 1, 1, 0.28],
  [
    "beat",
    "Beat Street",
    10000,
    "#ef8237",
    "Skutik ringan · lincah",
    5.25,
    1.16,
    1.29,
    0.1,
  ],
  [
    "aerox",
    "Aerox",
    20000,
    "#5287ff",
    "Skutik sport · start cepat",
    6.1,
    1.07,
    1.14,
    0.19,
  ],
  [
    "xsr",
    "XSR 155",
    50000,
    "#87a779",
    "Retro · stabil di tikungan",
    6.42,
    0.94,
    0.84,
    0.23,
  ],
].map(([id, name, price, color, desc, accel, steer, voice, pose]) => ({
  id,
  slot: "motor",
  name,
  price,
  color,
  desc,
  accel,
  steer,
  voice,
  pose,
}));
let activeMotor = collection[0],
  replacementBody;
function selectMotor(id) {
  const next = collection.find((item) => item.id === id) || collection[0];
  if (next === activeMotor) return;
  activeMotor = next;
  if (replacementBody) {
    byson.chassis.remove(replacementBody);
    replacementBody.dispose();
    replacementBody = null;
  }
  const standard = next.id === "edan",
    retro = id === "xsr",
    sport = id === "aerox";
  byson.body.visible = standard;
  byson.decal.visible = standard;
  for (const [i, wheel] of byson.tireGroups.entries()) {
    const scale = standard || retro ? 1 : sport ? 0.91 : 0.87;
    wheel.scale.set(sport ? 1.1 : id === "beat" ? 0.87 : 1, scale, scale);
    wheel.position.y = scale * (i ? 0.296 : 0.307);
  }
  if (standard) return;
  const shade = retro ? 0x71936a : sport ? 0x2549d9 : 0x394054;
  const accent = retro ? 0xdda761 : sport ? 0x68e7ff : 0xff892b;
  const seat = retro ? 0x814432 : 0x252331;
  const b = (x, y, z, w, h, d, c = blackBike, a = 0) => {
    box(x, y, z, w, h, d, c);
    data.at(-1)[7] = a;
  };
  // Shared pillion, plate holder, cockpit and forks.
  b(0, 0.416, -0.803, 0.11, 0.294, 0.055, edgeBike, -0.22);
  b(0, 0.428, -0.894, 0.256, 0.134, 0.046);
  b(0, 0.657, -0.808, 0.231, 0.086, 0.069, 0xff4439);
  b(0, 0.957, 0.402, 0.64, 0.053, 0.045, edgeBike);
  b(0, 0.955, 0.475, 0.178, 0.086, 0.105);
  b(0, 0.976, 0.415, 0.15, 0.044, 0.022, 0x9ef4ec);
  b(0, 0.932, 0.704, 0.256, 0.117, 0.056);
  b(0, 0.627, -0.243, 0.327, 0.163, 0.65, seat);
  b(0, 0.679, -0.643, 0.31, sport ? 0.174 : 0.108, 0.273, seat);
  b(0, 0.25, -0.476, 0.254, 0.1, 0.423, edgeBike);
  b(0, retro ? 0.64 : 0.561, 0.66, 0.181, 0.052, 0.38, shade);
  for (const s of [-1, 1]) {
    b(0.103 * s, 0.254, 0.573, 0.05, 0.736, 0.055, metalBike, -0.28);
    b(0.104 * s, 0.247, 0.638, 0.062, 0.28, 0.073, edgeBike, -0.28);
    b(0.197 * s, 0.306, -0.158, 0.115, 0.046, 0.085, metalBike);
    b(0.296 * s, 0.971, 0.391, 0.141, 0.064, 0.067);
    b(0.286 * s, 1.02, 0.391, 0.024, 0.111, 0.021, edgeBike);
    b(0.314 * s, 1.11, 0.381, 0.126, 0.061, 0.048);
    b(0.314 * s, 1.114, 0.353, 0.095, 0.048, 0.013, 0x90aeca);
    b(0.154 * s, 0.533, -0.857, 0.067, 0.046, 0.055, 0xff9b22);
    b(0.156 * s, 0.819, 0.648, 0.063, 0.05, 0.082, 0xffa921);
  }
  if (retro) {
    // Flat ribbed bench, scalloped tank and round stepped headlight.
    b(0, 0.595, 0.208, 0.404, 0.273, 0.435, shade);
    b(0, 0.86, 0.202, 0.352, 0.063, 0.344, shade);
    b(0, 0.92, 0.172, 0.087, 0.016, 0.105, metalBike);
    b(0, 0.22, 0.064, 0.31, 0.351, 0.375, edgeBike);
    for (let i = 0; i < 6; i++)
      b(0, 0.285 + i * 0.051, 0.083, 0.367, 0.018, 0.246, metalBike);
    for (let i = 0; i < 9; i++)
      b(0, 0.784, -0.66 + i * 0.073, 0.315, 0.017, 0.025, 0xb16d41);
    for (const s of [-1, 1]) {
      b(0.206 * s, 0.732, 0.216, 0.015, 0.038, 0.384, accent);
      b(0.176 * s, 0.47, -0.252, 0.044, 0.15, 0.263, slate);
      b(0.135 * s, 0.304, -0.494, 0.052, 0.337, 0.042, metalBike, 0.31);
    }
    for (let i = -3; i <= 3; i++) {
      const w = [0.236, 0.219, 0.169, 0.092][Math.abs(i)];
      b(0, 0.786 + i * 0.032, 0.65, w + 0.035, 0.037, 0.169, edgeBike);
      b(0, 0.786 + i * 0.032, 0.742, w, 0.033, 0.042, 0xffe2a2);
    }
    b(-0.208, 0.2, -0.374, 0.141, 0.116, 0.728, metalBike, -0.1);
    b(-0.208, 0.247, -0.747, 0.103, 0.079, 0.048, ink);
  } else {
    // Stepped apron and rear transmission case. Aerox has a raised tunnel.
    b(0, 0.205, 0.066, 0.397, 0.088, 0.797);
    b(0, 0.298, -0.292, 0.36, 0.375, 0.478, shade, -0.2);
    b(0, 0.511, -0.555, 0.346, 0.176, 0.452, shade, -0.16);
    b(0, 0.323, 0.421, 0.31, 0.549, 0.164, shade, -0.29);
    b(0, 0.611, 0.547, 0.377, 0.253, 0.177, shade, -0.31);
    b(0, 0.652, 0.645, 0.241, 0.08, 0.086, 0xcafaff);
    b(0, 0.247, -0.455, 0.241, 0.203, 0.439, edgeBike);
    b(-0.207, 0.226, -0.483, 0.141, 0.152, 0.502, blackBike, -0.13);
    b(-0.268, 0.249, -0.495, 0.044, 0.086, 0.402, edgeBike, -0.13);
    b(0.19, 0.207, -0.482, 0.107, 0.145, 0.484, edgeBike);
    b(0, 0.792, 0.564, 0.238, sport ? 0.267 : 0.114, 0.074, 0x1d2941, -0.36);
    if (sport) b(0, 0.284, 0.085, 0.213, 0.175, 0.507, shade, 0.36);
    for (const s of [-1, 1]) {
      b(0.186 * s, 0.316, -0.354, 0.046, 0.299, 0.462, shade, -0.29);
      b(0.207 * s, 0.52, -0.46, 0.014, 0.038, 0.462, accent, -0.23);
      b(0.178 * s, 0.29, 0.194, 0.029, 0.068, 0.481, accent);
      b(0.185 * s, 0.44, 0.463, 0.069, 0.362, 0.226, shade, -0.28);
      b(0.112 * s, 0.711, 0.662, 0.143, 0.042, 0.046, 0xe4ffff);
      if (sport) {
        b(0.19 * s, 0.471, 0.297, 0.065, 0.245, 0.374, shade, 0.53);
        b(0.221 * s, 0.51, 0.301, 0.018, 0.052, 0.383, accent, 0.53);
      }
    }
  }
  const original = data;
  replacementBody = batch(byson.chassis);
  original.forEach(([x, y, z, w, h, d, c, angle], i) =>
    replacementBody.setMatrixAt(
      i,
      m
        .makeRotationX(angle)
        .scale(v(w, h, d))
        .setPosition(x, y, z),
    ),
  );
}
