// Joint transforms drive a single instanced mesh, shared by both world passes.
let umbrellaEnabled = true;
try {
  umbrellaEnabled = localStorage.getItem("neduh.umbrella") !== "off";
} catch {}
function carryingUmbrella() {
  return (
    !mounted &&
    !seatView &&
    umbrellaEnabled &&
    !stall.open &&
    (eventMode !== 2 || !sheltered(player.x, player.y))
  );
}
function createTraveler(look, studio = null, athlete = null) {
  const kit =
    athlete?.kit ||
    (!studio && historyBike.sports?.street ? historyBike.sports.kit : null);
  if (kit?.jersey) look = { ...look, extra: 5, top: 1 };
  const root = new T.Object3D(),
    parts = [];
  function joint(parent, x, y, z) {
    const j = new T.Object3D();
    j.position.set(x, y, z);
    parent.add(j);
    return j;
  }
  function piece(j, ...args) {
    box(...args);
    parts.push(j);
  }
  const body = joint(root, 0, 0.69, 0),
    head = joint(body, 0, 0.56, 0);
  const { top, bottom, shoe, extra, hair: style } = look;
  const cloth = kit?.jersey || dyes.upper[look.upper],
    trim = tone(cloth, 0.52),
    skin = dyes.skin[look.skin],
    hair = dyes.hairColor[look.hairColor],
    pants = dyes.lower[look.lower];
  const accent = look.upper === 0 || look.upper === 2 ? 0x503347 : 0xffecc5;
  const short = top === 1 || top === 6;
  piece(
    body,
    0,
    top === 4 ? -0.18 : 0,
    0,
    top === 1 ? 0.54 : 0.46,
    top === 4 ? 0.75 : 0.57,
    0.32,
    cloth,
  );
  piece(
    body,
    0,
    top === 4 ? -0.2 : -0.03,
    0,
    top === 1 ? 0.55 : 0.47,
    0.065,
    0.33,
    trim,
  );
  if (top === 0 || top === 4) {
    piece(body, 0, 0.39, -0.12, 0.51, 0.18, 0.24, trim);
    piece(body, 0, 0.455, -0.14, 0.53, 0.14, 0.24, tone(cloth, 1.15));
    piece(body, 0, 0.36, -0.165, 0.35, 0.08, 0.14, cloth);
    piece(body, 0, 0.09, 0.16, 0.3, 0.13, 0.035, trim);
    for (const s of [-1, 1])
      piece(body, 0.08 * s, 0.31, 0.17, 0.017, 0.19, 0.02, white);
  } else piece(body, 0, 0.51, 0, 0.32, 0.077, 0.35, trim);
  if (top === 1) piece(body, -0.13, 0.3, 0.17, 0.11, 0.105, 0.024, accent);
  if (top === 2 || top === 4 || top === 3) {
    piece(body, 0, 0.01, 0.167, 0.022, 0.53, 0.024, accent);
    for (let i = 0; i < 4; i++)
      piece(body, 0, 0.08 + i * 0.115, 0.186, 0.032, 0.032, 0.02, gold);
    if (top === 2) piece(body, -0.131, 0.29, 0.17, 0.09, 0.135, 0.02, white);
  }
  if (top === 3)
    for (const s of [-1, 1]) {
      piece(body, s * 0.123, 0.02, 0, 0.039, 0.52, 0.335, trim);
      piece(body, 0, 0.24 + s * 0.12, 0, 0.464, 0.045, 0.339, trim);
    }
  if (top === 7) {
    piece(body, 0, 0.055, 0, 0.475, 0.235, 0.344, 0x282839);
    piece(body, 0, 0.39, 0, 0.473, 0.034, 0.35, 0xffb635);
    piece(body, 0, 0, 0.176, 0.02, 0.54, 0.02, 0xd4dae7);
    for (const side of [-1, 1])
      piece(body, 0.245 * side, 0.404, 0, 0.159, 0.132, 0.36, ink);
  }
  if (top === 5)
    for (const h of [0.265, 0.33])
      piece(body, 0, h, 0, 0.467, 0.035, 0.335, accent);
  if (top === 6)
    for (const side of [-1, 1])
      for (let i = 0; i < 3; i++)
        for (let k = 0; k < 3; k++) {
          const x = (k - 1) * 0.143,
            y = 0.065 + i * 0.157,
            z = 0.168 * side;
          piece(body, x, y, z, 0.104, 0.052, 0.019, accent);
          piece(body, x, y - 0.025, z, 0.046, 0.108, 0.021, accent);
          piece(body, x, y + 0.004, z, 0.04, 0.04, 0.027, 0xf4ab4a);
        }
  if (extra === 0) {
    for (let i = 0; i < 8; i++)
      for (const s of [-1, 1])
        piece(
          body,
          0.19 - i * 0.047,
          0.49 - i * 0.057,
          s * 0.182,
          0.074,
          0.08,
          0.04,
          0x503247,
        );
    piece(body, -0.105, 0.03, -0.223, 0.32, 0.21, 0.15, 0x773f31);
    piece(body, -0.105, 0.125, -0.242, 0.34, 0.105, 0.145, 0xb76036);
    piece(body, -0.105, 0.102, -0.32, 0.05, 0.076, 0.02, gold);
  }
  if (extra === 1) {
    for (const s of [-1, 1])
      piece(body, s * 0.15, 0.11, 0.177, 0.052, 0.45, 0.042, 0x364461);
    piece(body, 0, 0.03, -0.32, 0.406, 0.444, 0.22, 0x354b67);
    piece(body, 0, 0.06, -0.452, 0.326, 0.193, 0.077, 0x5777a0);
    piece(body, 0, 0.32, -0.433, 0.086, 0.08, 0.023, gold);
  }
  const helmetStart = parts.length;
  piece(head, 0, 0, 0, 0.435, 0.405, 0.41, skin);
  piece(head, 0, 0.28, -0.015, 0.49, style === 6 ? 0.132 : 0.185, 0.49, hair);
  piece(head, 0, 0.08, -0.143, 0.475, 0.25, 0.22, hair);
  if (style === 0) piece(head, -0.105, 0.44, -0.06, 0.21, 0.055, 0.23, hair);
  if (style === 1) {
    piece(head, -0.094, 0.31, 0.18, 0.295, 0.184, 0.138, hair);
    piece(head, -0.042, 0.224, 0.232, 0.1, 0.124, 0.069, hair);
    piece(head, 0.156, 0.277, 0.2, 0.169, 0.141, 0.096, hair);
  }
  if (style === 2)
    for (let i = 0; i < 6; i++) {
      piece(
        head,
        i * 0.086 - 0.21,
        0.4,
        i % 2 ? 0.088 : -0.07,
        0.119,
        0.09 + 0.037 * (i % 3),
        0.32,
        hair,
      );
      piece(
        head,
        i * 0.086 - 0.21,
        0.217 + (i % 3) * 0.033,
        0.21,
        0.094,
        0.13,
        0.077,
        hair,
      );
    }
  if (style === 3 || style === 4)
    piece(
      head,
      0,
      style === 3 ? -0.071 : -0.382,
      -0.235,
      0.535,
      style === 3 ? 0.41 : 0.723,
      0.151,
      hair,
    );
  if (style === 5) {
    piece(head, 0, 0.26, -0.288, 0.16, 0.13, 0.11, gold);
    piece(head, 0, -0.124, -0.384, 0.184, 0.533, 0.17, hair);
  }
  for (const s of [-1, 1]) {
    if (style !== 6)
      piece(head, 0.216 * s, 0.165, 0.012, 0.06, 0.17, 0.28, hair);
    if (style === 3 || style === 4)
      piece(
        head,
        0.24 * s,
        style === 3 ? -0.05 : -0.2,
        0.01,
        0.083,
        style === 3 ? 0.4 : 0.55,
        0.37,
        hair,
      );
    piece(head, 0.114 * s, 0.134, 0.207, 0.042, 0.064, 0.014, ink);
    piece(head, s * 0.146, 0.087, 0.208, 0.065, 0.024, 0.012, tone(skin, 0.69));
    if (style === 0 || style === 5)
      piece(head, s * 0.105, 0.235, 0.205, 0.102, 0.075, 0.06, hair);
    if (extra === 2) {
      piece(head, s * 0.288, 0.15, 0, 0.062, 0.38, 0.07, ink);
      piece(head, s * 0.302, 0.082, 0, 0.111, 0.183, 0.178, 0x344065);
      piece(head, s * 0.361, 0.119, 0, 0.015, 0.09, 0.098, gold);
    }
    if (extra === 3) {
      for (const j of [-1, 1]) {
        piece(
          head,
          s * 0.112,
          0.155 + j * 0.056,
          0.223,
          0.183,
          0.022,
          0.029,
          ink,
        );
        piece(
          head,
          s * 0.112 + j * 0.081,
          0.106,
          0.223,
          0.022,
          0.11,
          0.029,
          ink,
        );
      }
    }
  }
  if (extra === 2) piece(head, 0, 0.512, 0, 0.61, 0.035, 0.079, ink);
  if (extra === 3) piece(head, 0, 0.17, 0.218, 0.064, 0.023, 0.033, ink);
  if (extra === 4) {
    piece(head, 0, 0.35, 0, 0.551, 0.235, 0.54, 0xa03933);
    piece(head, 0, 0.31, 0, 0.573, 0.09, 0.569, 0xe06e4d);
    piece(head, 0, 0.58, 0, 0.132, 0.093, 0.129, white);
  }
  const helmetEnd = parts.length;
  if (bottom === 4) {
    piece(root, 0, 0.355, 0, 0.477, 0.324, 0.365, pants);
    piece(root, 0, 0.143, 0, 0.563, 0.243, 0.43, pants);
    piece(root, 0, 0.119, 0, 0.567, 0.045, 0.438, tone(pants, 0.62));
  }
  const limbs = [-1, 1].map((s) => {
    const hip = joint(root, s * 0.116, 0.69, 0),
      knee = joint(hip, 0, -0.31, 0);
    const bare = bottom === 2 || bottom === 4;
    piece(hip, 0, -0.34, 0, bottom === 1 ? 0.21 : 0.187, 0.37, 0.228, pants);
    if (bottom === 1)
      piece(hip, s * 0.104, -0.272, 0, 0.064, 0.158, 0.211, tone(pants, 1.44));
    if (bottom === 3)
      piece(hip, 0, -0.33, 0, 0.19, 0.051, 0.24, tone(pants, 0.54));
    piece(
      knee,
      0,
      -0.32,
      0,
      0.169,
      0.34,
      0.198,
      bare ? skin : tone(pants, bottom === 3 ? 0.97 : 0.74),
    );
    const leather = kit?.shoe || [white, 0x7f4933, skin, 0x191b2e][shoe];
    piece(knee, 0, -0.368, 0.046, 0.2, 0.115, 0.31, leather);
    piece(
      knee,
      0,
      -0.382,
      0.046,
      0.205,
      0.038,
      0.32,
      shoe === 0 ? 0xb7bbcf : ink,
    );
    if (shoe === 0)
      piece(knee, 0, -0.327, -0.109, 0.153, 0.038, 0.02, 0xe08346);
    if (shoe === 1) piece(knee, 0, -0.29, 0, 0.202, 0.134, 0.23, 0x663721);
    if (shoe === 2) piece(knee, 0, -0.345, 0.116, 0.211, 0.11, 0.065, 0x434867);
    if (shoe === 3) piece(knee, 0, -0.27, 0, 0.18, 0.11, 0.21, white);
    const arm = joint(body, s * 0.298, 0.47, 0),
      elbow = joint(arm, 0, -0.27, 0);
    const sleeve = top === 2 ? white : cloth;
    piece(arm, 0, -0.295, 0, 0.155, 0.345, 0.232, sleeve);
    piece(elbow, 0, -0.216, 0, 0.15, 0.23, 0.177, short ? skin : sleeve);
    piece(elbow, 0, -0.232, 0, 0.152, 0.06, 0.182, short ? skin : trim);
    piece(elbow, 0, -0.316, 0, 0.12, 0.108, 0.128, skin);
    return { hip, knee, arm, elbow };
  });
  // Small wet footfalls reuse the same instanced boxes as the character.
  const droplets = Array.from({ length: 6 }, (_, i) => {
    const drop = joint(root, 0, 0, 0);
    piece(drop, 0, 0, 0, 0.027, 0.043, 0.027, i % 2 ? 0x89b9dc : 0xc2e6fa);
    return drop;
  });
  if (kit?.wrist)
    piece(limbs[0].elbow, 0, -0.235, 0, 0.17, 0.082, 0.192, kit.wrist);
  if (kit?.headband) piece(head, 0, 0.24, 0, 0.574, 0.077, 0.567, kit.headband);
  if (kit && (kit.jersey || athlete)) {
    const digits = [
      "111101101101111",
      "010110010010111",
      "111001111100111",
      "111001111001111",
      "101101111001001",
      "111100111001111",
      "111100111101111",
      "111001010010010",
      "111101111101111",
      "111101111001111",
    ];
    const number = athlete?.cpu ? "11" : kit.number || "07";
    for (let n = 0; n < 2; n++)
      for (let j = 0; j < 15; j++) {
        if (digits[+number[n]]?.[j] === "1")
          piece(
            body,
            (3 - (j % 3) - 4 * n) * 0.044,
            0.4 - 0.048 * Math.floor(j / 3),
            -0.175,
            0.045,
            0.049,
            0.024,
            white,
          );
      }
  }
  if (athlete?.racket) {
    const grip = limbs[0].elbow;
    piece(grip, 0, -0.76, 0, 0.035, 0.54, 0.035, white);
    for (let j = 0; j < 20; j++) {
      const u = (j * Math.PI) / 10;
      piece(
        grip,
        0.185 * Math.sin(u),
        -0.95 + 0.23 * Math.cos(u),
        0,
        0.062,
        0.075,
        0.042,
        athlete.kit.racket || gold,
      );
    }
    for (let j = -2; j < 3; j++)
      piece(grip, j * 0.063, -1.094, 0, 0.013, 0.32, 0.018, white);
  }
  const closedCount = parts.length;
  const umbrella = joint(body, -0.312, 0.26, 0.338);
  piece(umbrella, 0, -0.092, 0, 0.027, 1.04, 0.027, 0xb9aeb0);
  piece(umbrella, 0, -0.134, 0, 0.049, 0.198, 0.05, 0x663430);
  piece(umbrella, 0.042, -0.15, 0, 0.13, 0.04, 0.045, 0x9a5329);
  piece(umbrella, 0.094, -0.13, 0, 0.036, 0.068, 0.05, 0x9a5329);
  const canopy = joint(umbrella, 0, 0.934, 0);
  // Tiered octagonal panels and a warm scalloped rim.
  for (let i = 0; i < 5; i++) {
    const r = 0.823 - i * 0.148;
    const c = look.rain
      ? tone(dyes.rain[look.rain], 0.78 + i * 0.12)
      : [0xffa207, 0xffbf17, 0xffce32, 0xffd545, 0xffe075][i];
    for (let k = -2; k <= 2; k++)
      piece(
        canopy,
        0,
        i * 0.069,
        k * r * 0.4,
        2 * r * (k === 0 ? 1 : Math.abs(k) === 1 ? 0.91 : 0.62),
        0.075,
        r * 0.401,
        c,
      );
  }
  piece(canopy, 0, 0.334, 0, 0.075, 0.088, 0.075, 0x552e35);
  const rimColor = look.rain ? tone(dyes.rain[look.rain], 0.56) : 0xe67b08;
  for (const s of [-1, 1]) {
    piece(canopy, 0, -0.046, s * 0.804, 1.02, 0.065, 0.061, rimColor);
    piece(canopy, s * 0.81, -0.046, 0, 0.052, 0.065, 0.33, rimColor);
  }
  const mesh = batch(studio || cityGroup),
    base = parts.map((_, i) => {
      const matrix = new T.Matrix4();
      mesh.getMatrixAt(i, matrix);
      return matrix;
    });
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const shade = new T.Mesh(
    new T.CircleGeometry(0.35, 12),
    new T.MeshBasicMaterial({
      color: 0x090919,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    }),
  );
  shade.rotation.x = -Math.PI / 2;
  (studio || scene).add(shade);
  let stride = 0,
    gait = 0,
    run = 0,
    hand = 1,
    turn = Math.PI,
    ground = 0.03;
  function animate(dt, distance, yaw = 0, show = false, pose = null) {
    const visible =
      studio || !fps || (third && followDistance > 1.18 && !fixedSeat());
    mesh.visible = shade.visible = !!visible;
    if (!visible) {
      turn = heading;
      gait = 0;
      return;
    }
    const open = studio ? show : carryingUmbrella(),
      moving = !mounted && distance > 0.0001 && distance < 1;
    const ease = studio ? 1 : 1 - Math.exp(-dt * 13);
    const speed = moving ? distance / dt : 0;
    gait += ((moving ? 1 : 0) - gait) * ease;
    run += (clamp((speed - 3.4) / 2, 0, 1) - run) * ease;
    hand += ((open ? 1 : 0) - hand) * ease;
    if (moving) stride += distance * (3.65 - run * 1.1);
    turn +=
      Math.atan2(Math.sin(heading - turn), Math.cos(heading - turn)) * ease;
    const level =
      Math.abs(player.y - 78) < 6.1
        ? 0.36
        : onPavement(player.x, player.y)
          ? 0.22
          : 0.03;
    ground += (level - ground) * ease;
    const sway = Math.sin(stride) * gait;
    const wet =
      third && moving && level === 0.03 && !sheltered(player.x, player.y);
    const step = stride / Math.PI + 0.5,
      age = step % 1;
    const side = Math.floor(step) % 2 ? 1 : -1;
    for (let i = 0; i < droplets.length; i++) {
      const drop = droplets[i],
        u = age * 1.8 + i * 0.025;
      if (!wet || u >= 1) {
        drop.position.y = -5;
        drop.scale.setScalar(0.001);
        continue;
      }
      const a = i * 2.4;
      drop.position.set(
        side * 0.116 + Math.cos(a) * (0.11 + u * 0.22),
        u * (1 - u) * (0.38 + i * 0.058),
        0.28 - age * 0.93 + Math.sin(a) * u * 0.26,
      );
      drop.scale.setScalar(0.98 - u * 0.8);
    }
    root.rotation.y = studio ? yaw : turn;
    body.position.y = 0.69 + 0.027 * sway * sway + 0.007 * Math.sin(t * 2.4);
    body.rotation.x = 0.035 * gait + 0.12 * run;
    body.rotation.y = -0.055 * sway;
    head.rotation.y =
      0.17 *
      Math.sin(t * 0.92) *
      Math.pow(Math.max(0, Math.sin(t * 0.57)), 4) *
      (1 - gait);
    head.rotation.x = -body.rotation.x * 0.7;
    let lowest = 0;
    for (let i = 0; i < 2; i++) {
      const { hip, knee, arm, elbow } = limbs[i],
        s = i ? 1 : -1;
      const bend =
        Math.max(0, s * Math.cos(stride)) * gait * (0.52 + 0.48 * run);
      hip.rotation.x = s * sway * (0.55 + 0.22 * run) - bend * 0.42;
      if (bottom === 4) hip.rotation.x *= 0.35;
      knee.rotation.x = bottom === 4 ? bend * 0.35 : bend;
      const ankle = hip.rotation.x + knee.rotation.x;
      const sole =
        0.31 * Math.cos(hip.rotation.x) +
        0.382 * Math.cos(ankle) +
        Math.sin(ankle) * (ankle > 0 ? 0.206 : -0.114);
      lowest = Math.max(lowest, sole);
      const hold = i === 0 ? hand : 0;
      arm.rotation.x =
        -s * sway * (0.42 + 0.19 * run) * (1 - hold) - 0.4 * hold;
      elbow.rotation.x = -(0.1 + 0.45 * run) * (1 - hold) - 1.35 * hold;
    }
    // Keep the supporting shoe planted when the knees swing forward.
    root.position.y = (lowest - 0.692) * gait;
    umbrella.rotation.z = -0.065 + 0.038 * sway;
    umbrella.rotation.x = -0.065 - body.rotation.x + 0.018 * Math.sin(t * 2);
    mesh.count = open ? parts.length : closedCount;
    if (studio) mesh.position.set(0, 0, 0);
    else mesh.position.set(player.x, elevation(player.y) + ground, player.y);
    mesh.scale.setScalar(studio || eventMode === 2 ? 1 : 1.5);
    if (studio) shade.position.set(0, 0, 0);
    else
      shade.position.set(
        player.x,
        elevation(player.y) + level + 0.012,
        player.y,
      );
    if (!studio && mounted) {
      // Pose in saddle coordinates. Both meshes share grade, yaw, bank and suspension.
      mesh.position.copy(bike.position);
      mesh.quaternion.copy(bike.quaternion);
      root.rotation.y = 0;
      root.position.set(0, 0.125 + byson.chassis.position.y, -0.175);
      body.position.y = 0.69;
      shade.visible = false;
      body.rotation.set(activeMotor.pose, 0, 0);
      head.rotation.set(0.02 - activeMotor.pose, 0, 0);
      for (const { hip, knee, arm, elbow } of limbs) {
        hip.position.x = Math.sign(hip.position.x) * 0.206;
        hip.rotation.x = -1.14;
        knee.rotation.x = activeMotor.pose < 0.2 ? 1.47 : 1.91;
        arm.rotation.x = -1.12;
        elbow.rotation.x = -0.68;
      }
    } else {
      mesh.quaternion.identity();
      for (const { hip } of limbs)
        hip.position.x = Math.sign(hip.position.x) * 0.116;
      root.position.x = root.position.z = 0;
    }
    if (pose) {
      const { x, z, jump = 0, shot = 0, reach = 0, both = false } = pose;
      mesh.position.set(x, 0.035 + jump, z);
      shade.position.set(x, 0.027, z);
      body.rotation.x += 0.1 - 0.18 * shot;
      for (const [index, limb] of limbs.entries()) {
        if (index === 0 || both) {
          limb.arm.rotation.x = -0.44 - 1.83 * shot;
          limb.elbow.rotation.x = -0.74 + 0.5 * shot;
          limb.arm.rotation.z =
            (index === 0 ? -1 : 1) *
            (both ? -0.22 * shot : 0.68 + 0.35 * reach - 0.42 * shot);
        }
      }
    }
    root.updateMatrixWorld();
    for (let i = 0; i < mesh.count; i++)
      mesh.setMatrixAt(
        i,
        !studio && mounted && i >= helmetStart && i < helmetEnd
          ? m.makeScale(0, 0, 0)
          : m.multiplyMatrices(parts[i].matrixWorld, base[i]),
      );
    mesh.instanceMatrix.needsUpdate = true;
  }
  animate.dispose = () => {
    mesh.removeFromParent();
    mesh.dispose();
    shade.removeFromParent();
    shade.geometry.dispose();
    shade.material.dispose();
  };
  return animate;
}
let animateTraveler = createTraveler(savedLook);

// Reuse the perspective camera and movement collision map. Cache stationary probes.
let followDistance = 3.8,
  clearance = 3.8,
  lastX = NaN,
  lastZ = NaN,
  lastYaw = NaN;
function fixedSeat() {
  return (
    rest &&
    (player.y < -900 ||
      near === 35 ||
      railMemory.get(near) === platformSpots[2])
  );
}
function followPlayer(dt) {
  const x = player.x,
    z = player.y,
    sx = Math.sin(angle),
    sz = Math.cos(angle);
  if (
    x !== lastX ||
    z !== lastZ ||
    Math.abs(angle - lastYaw) > 0.001 ||
    (cinemaBlend > 0 && cinemaBlend < 1) ||
    !Number.isFinite(lastYaw)
  ) {
    lastX = x;
    lastZ = z;
    lastYaw = angle;
    clearance = 3.8 + 0.7 * cinemaBlend;
    const probe = clearance + 0.2;
    for (let i = 1; i <= 12; i++) {
      const d = i * (probe / 12);
      if (!free(x + sx * d, z + sz * d)) {
        clearance = Math.max(0, d - 0.4);
        break;
      }
    }
  }
  const before = followDistance;
  // Ease both directions on the motorcycle so a lamp post does not snap the view.
  const reach = mounted ? Math.max(1.75, clearance) : clearance;
  const next =
    followDistance +
    (reach - followDistance) *
      (1 - Math.exp(-dt * (reach < followDistance ? 10 : 6)));
  followDistance = mounted ? next : Math.min(clearance, next);
  if (Math.abs(before - followDistance) > 0.001) mirrorTick = -1;
  const viewPitch = clamp(pitch, -1.15, 0.37);
  const orbit = clamp(0.236 - viewPitch, 0.04, 1.35);
  let back = followDistance * Math.cos(orbit);
  // Don't place the chase camera behind the lowered gate or in a moving car.
  if (
    crossingClosed() &&
    betweenPortals(x, z, 10) &&
    (z - railCrossing.z) * sz < 0
  ) {
    back = Math.min(
      back,
      Math.max(0, Math.abs(z - railCrossing.z) - railCrossing.gate - 0.25) /
        Math.abs(sz),
    );
  }
  const rise = Math.sin(orbit) * followDistance;
  const ceiling =
    sheltered(x, z) || sheltered(x + sx * back, z + sz * back) ? 2.73 : 6;
  const height = Math.min(ceiling, 1.38 + rise);
  eye.position.set(x + sx * back, height, z + sz * back);
  // Ease toward a shoulder view in tight alleys.
  const close = clamp((2.8 - followDistance) / 1.65, 0, 1);
  const zoomBias = clamp((74 - eye.fov) * 0.008, 0, 0.22);
  eye.rotation.x =
    viewPitch -
    zoomBias +
    Math.atan2(1.38 + rise - height, Math.max(1, back)) +
    0.12 * -close;
}
