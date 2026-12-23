const gl = view.getContext("webgl2", {
  alpha: false,
  antialias: false,
  powerPreference: "low-power",
});
if (!gl) {
  info.hidden = true;
  note.hidden = false;
  note.textContent =
    "WebGL 2 tidak aktif. Gunakan browser dengan akselerasi grafis atau mainkan versi 2.5D.";
  throw Error("WebGL2");
}
const renderer = new T.WebGLRenderer({ canvas: view, context: gl }),
  scene = new T.Scene(),
  ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 240);
const eye = new T.PerspectiveCamera(64, 1, 0.055, 145);
let cam = ortho,
  // Both street views share the perspective lens, joystick and drag controls.
  fps = false,
  third = false,
  pitch = 0.17,
  lookDrag = null;
const switchView = document.createElement("button");
switchView.id = "lensBtn";
switchView.title = "Ganti kamera (C)";
switchView.setAttribute("aria-label", "Ganti kamera");
$("spin").prepend(switchView);
function perspective(
  enabled,
  spawn = false,
  keepMoving = false,
  follow = false,
) {
  if (!keepMoving) pauseWalk();
  fps = enabled;
  third = enabled && follow;
  game.classList.toggle("third", third);
  cam = fps ? eye : ortho;
  game.classList.toggle("fps", fps);
  const nextView = third ? "Isometric" : fps ? "Third Person" : "First Person";
  switchView.title = "Ke " + nextView + " (C) - tahan untuk reset";
  switchView.setAttribute("aria-label", switchView.title);
  if (keepMoving) {
    pitch = third ? -0.085 : fps ? tuguPitch() : 0;
    mirrorTick = -1;
    return;
  }
  if (spawn) {
    player.x = 0;
    player.y = 17;
    aim = 0;
  } else if (fps && Math.hypot(player.x, player.y) < 24)
    aim = Math.atan2(player.x, player.y);
  else
    aim =
      !fps && W < H && Math.hypot(player.x, player.y) < 23
        ? Math.atan2(player.x, player.y)
        : 0.69;
  angle = aim;
  pitch = fps ? tuguPitch() : 0;
  mirrorTick = -1;
}

scene.background = new T.Color(0x10152e);
const cityGroup = new T.Group();
scene.add(cityGroup);
const v = (x, y, z) => new T.Vector3(x, y, z);
let seed = 538;
const rand = () =>
  (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
const cube = new T.BoxGeometry(),
  colors = [];
for (let c of [0.72, 0.42, 1, 0.36, 0.91, 0.59])
  for (let j = 0; j < 4; j++) colors.push(c, c, c);
cube.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
const material = new T.MeshBasicMaterial({ vertexColors: true }),
  m = new T.Matrix4();

const heroScreen = new T.Vector3(),
  cutaway = { value: new T.Vector4() };
material.onBeforeCompile = (shader) => {
  shader.uniforms.cutaway = cutaway;
  // Cool skylight and soft falloff at the base of each voxel. Keep light sources bright.
  shader.vertexShader = shader.vertexShader.replace(
    "#include <color_vertex>",
    `
    #include <color_vertex>
    #ifdef USE_INSTANCING_COLOR
      float lit=smoothstep(.55,.94,max(instanceColor.r,max(instanceColor.g,instanceColor.b)));
      vec3 shade=mix(vec3(.56,.65,.94),vec3(.94,1.03,1.19),position.y+.5);
      vColor.rgb*=mix(shade,vec3(1.1,1.05,1.),lit);
    #endif
  `,
  );

  shader.fragmentShader =
    "uniform vec4 cutaway;\n" +
    shader.fragmentShader.replace(
      "#include <clipping_planes_fragment>",
      `
 #include <clipping_planes_fragment>
 float dist=distance(gl_FragCoord.xy,cutaway.xy);
 if(cutaway.z>0.0&&dist<cutaway.z&&gl_FragCoord.z<cutaway.w && mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y)*2.,5.)>0.) discard;
 `,
    );
};
let data = [],
  lights = [],
  blocks = [];
function box(x, y, z, w, h, d, col) {
  data.push([x, y + h / 2, z, w, h, d, col]);
}
function batch(parent = cityGroup) {
  let mesh = new T.InstancedMesh(cube, material, data.length);
  data.forEach(([x, y, z, w, h, d, c, yaw], i) => {
    if (yaw) m.makeRotationY(yaw).scale(v(w, h, d));
    else m.makeScale(w, h, d);
    m.setPosition(x, y, z);
    mesh.setMatrixAt(i, m);
    mesh.setColorAt(i, new T.Color(c));
  });
  data = [];
  parent.add(mesh);
  return mesh;
}
const dark = 0x15162e,
  ink = 0x101126,
  blue = 0x343958,
  slate = 0x404569,
  gold = 0xffbc46,
  lamp = 0xffedab,
  cream = 0xffdead,
  white = 0xfff5de,
  pink = 0xff255a,
  cyan = 0x36eaff;
function shine(x, y, z, col, r) {
  lights.push([x, y, z, col, r]);
}
function roadMark(x, z, w, d) {
  box(x, 0.009, z, w, 0.015, d, 0xbab1c2);
}
// Pal Putih: stepped base, recessed panels, fluted taper and gold finial
batch();
// Approximate metre units in the plaza. Keep the landscape and fence at street level.
const palHeight = 15,
  eyeHeight = 1.59;
function tuguPitch() {
  const r = Math.max(4.9, Math.hypot(player.x, player.y));
  return r > 24
    ? 0
    : 0.5 * (Math.atan2(palHeight - eyeHeight, r) - Math.atan2(eyeHeight, r)) -
        0.09;
}
const square = (y, w, h, c) => box(0, y, 0, w, h, w, c);
// Voxel strips form the concentric paving and grass without new draw calls.
const islandRadius = 4.55;
function islandLayer(radius, y, h, c) {
  const step = radius / 24;
  for (let i = -24; i < 24; i++) {
    const z = (i + 0.5) * step;
    box(0, y, z, 2 * Math.sqrt(radius * radius - z * z), h, step, c);
  }
}
islandLayer(islandRadius, 0, 0.19, 0x90828a);
islandLayer(4.42, 0.19, 0.06, 0x756d7b);
islandLayer(3.17, 0.25, 0.08, 0xc7ab8a);
islandLayer(3.05, 0.33, 0.06, 0x36522d);
const monumentStart = data.length;
for (let i = 0; i < 4; i++)
  square(0.39 + i * 0.17, 3.6 - i * 0.4, 0.17, i === 1 ? 0xffc085 : cream);
square(1.07, 1.91, 2.18, 0xffbf79);
for (let a of [-1, 1]) {
  for (let b of [-1, 1]) {
    box(a * 0.89, 1.1, b * 0.89, 0.22, 2.18, 0.22, white);
  }
  for (let [w, h, d, c] of [
    [1.34, 1.68, 0.04, white],
    [1.15, 1.5, 0.06, 0xaa561f],
    [0.89, 1.25, 0.09, 0xffbb4a],
    [0.61, 0.92, 0.12, 0x773516],
  ]) {
    box(0, 2.16 - h / 2, 0.96 * a, w, h, d, c);
    box(0.96 * a, 2.16 - h / 2, 0, d, h, w, c);
  }
}
square(3.25, 2.1, 0.23, gold);
square(3.48, 2.4, 0.17, white);
for (let i = 0; i < 22; i++)
  square(
    3.65 + i * 0.18,
    1.64 - i * 0.052,
    0.182,
    i % 8 === 0 ? 0xffcf99 : 0xffedd2,
  );
for (let i = 0; i < 5; i++) {
  square(7.61 + 0.14 * i, 1.52 - 0.23 * i, 0.14, i % 2 ? white : gold);
  square(8.31 + i * 0.22, 0.6 - 0.11 * i, 0.22, gold);
}
for (const a of [-1, 1]) {
  for (const b of [-1, 1]) {
    box(0.92 * a, 3.15, 0.92 * b, 0.22, 0.56, 0.22, gold);
    box(0.53 * a, 7.36, 0.53 * b, 0.15, 0.35, 0.15, 0xd98824);
  }
  for (let i = 0; i < 21; i++) {
    const w = 0.82 - 0.026 * i;
    box(0, 3.65 + i * 0.18, w * a, 0.053, 0.19, 0.045, 0xdc922c);
    box(w * a, 3.65 + i * 0.18, 0, 0.045, 0.19, 0.053, 0xdc922c);
  }
  box(0, 5.4, 0.59 * a, 0.19, 0.27, 0.16, 0xe98e19);
  box(0.59 * a, 5.4, 0, 0.16, 0.27, 0.19, 0xe98e19);
}
// Gilded inscription strokes on each of the four inset tablets.
for (const side of [-1, 1])
  for (let j = 0; j < 5; j++) {
    const len = [0.26, 0.46, 0.38, 0.44, 0.29][j];
    box(0, 2.41 - j * 0.13, 1.025 * side, len, 0.032, 0.018, gold);
    box(1.025 * side, 2.41 - j * 0.13, 0, 0.018, 0.032, len, gold);
  }
square(9.41, 0.07, 0.55, lamp);
const rise = (palHeight - 0.39) / (9.96 - 0.39);
shine(0, 14.25, 0, "#ffad33", 2.6);
shine(0, 3.18, 0, "#ffac51", 5);
for (let i = monumentStart; i < data.length; i++) {
  const part = data[i];
  part[1] = 0.39 + (part[1] - 0.39) * rise;
  part[4] *= rise;
  for (const axis of [0, 2, 3, 5]) part[axis] *= 1.15;
}
// Tangent rails share the monument's instanced geometry.
for (let i = 0; i < 64; i++) {
  const t = (i * Math.PI) / 32,
    sx = Math.sin(t),
    sz = Math.cos(t);
  function rail(r, y, w, h, d, c) {
    data.push([r * sx, y + h / 2, r * sz, w, h, d, c, t]);
  }
  rail(4.54, 0.055, 0.46, 0.14, 0.12, 0xffb431);
  rail(4.54, 0.19, 0.46, 0.065, 0.11, 0xfff397);
  rail(4.28, 0.25, 0.058, 0.74, 0.058, 0xbe653b);
  rail(4.28, 0.95, 0.43, 0.052, 0.065, 0xe59550);
  rail(4.28, 0.43, 0.43, 0.05, 0.055, 0xb55936);
  rail(3.14, 0.43, 0.32, 0.045, 0.05, 0xffdf78);
  if (i % 4 === 0) {
    rail(4.28, 0.25, 0.21, 0.27, 0.21, 0x9b7161);
    rail(4.28, 0.52, 0.21, 0.075, 0.21, lamp);
    shine(4.56 * sx, 0.2, 4.56 * sz, "#ff910d", 1.85);
  }
  if (i % 8 === 4) {
    rail(4.29, 0.51, 0.57, 0.36, 0.09, 0xc58232);
    rail(4.35, 0.6, 0.28, 0.15, 0.045, lamp);
  }
  if (i % 16 === 0) {
    rail(2.78, 0.4, 0.46, 0.19, 0.23, ink);
    rail(2.78, 0.59, 0.4, 0.06, 0.2, white);
  }
}
const monument = batch();
const lampBases = [];
function pole(x, z) {
  lampBases.push([x, z]);
  box(x, 0.2, z, 0.46, 0.38, 0.46, 0x244335);
  box(x, 0.51, z, 0.17, 3.68, 0.17, 0x185044);
  for (let y of [0.7, 3.7, 4.15]) box(x, y, z, 0.24, 0.11, 0.24, gold);
  for (let a of [-1, 1]) {
    for (let j = 0; j < 6; j++) {
      box(
        x + a * (0.1 + j * 0.13),
        4 + 0.25 * Math.sin((j * Math.PI) / 5),
        z,
        0.16,
        0.12,
        0.11,
        gold,
      );
    }
    box(x + a * 0.39, 4, z, 0.84, 0.08, 0.09, gold);
    box(x + 0.75 * a, 3.72, z, 0.09, 0.32, 0.09, gold);
    box(x + 0.75 * a, 3.12, z, 0.46, 0.63, 0.46, lamp);
    box(x + 0.75 * a, 3.75, z, 0.64, 0.14, 0.64, 0xa97126);
    box(x + 0.75 * a, 3.05, z, 0.51, 0.08, 0.51, gold);
    shine(x + 0.75 * a, 3.45, z, "#ffac39", 2.45);
  }
}
for (let a of [-1, 1])
  for (let b of [-1, 1]) {
    const px = b < 0 ? 5.55 : 7.05;
    const pz = a < 0 ? 8.55 : 9.55;
    pole(a * px, b * pz);
    pole(a * px, b * 18);
    pole(a * 18, b * pz);
  }
function tree(x, z) {
  box(x, 0.2, z, 0.35, 2.3, 0.35, 0x55343b);
  for (let i = 0; i < 9; i++)
    box(
      x + rand() * 1.5 - 0.75,
      1.65 + rand() * 1.7,
      z + rand() * 1.5 - 0.75,
      1.35,
      1.2,
      1.35,
      [0x184239, 0x215844, 0x304d3c, 0x327255][i % 4],
    );
}
for (let a of [-1, 1])
  for (let b of [-1, 1]) {
    tree(a * (b < 0 ? 7.5 : 9), b * 22);
    tree(a * 21, b * (a < 0 ? 10 : 11));
    tree(a * 7, b * 26);
  }
// Pixel lettering, local +Z is the front of each sign
const glyph = {
  B: "1110/1001/1110/1001/1110",
  L: "1000/1000/1000/1000/1111",
  N: "10001/11001/10101/10011/10001",
  E: "1111/1000/1110/1000/1111",
  D: "1110/1001/1001/1001/1110",
  U: "1001/1001/1001/1001/1111",
  H: "1001/1001/1111/1001/1001",
  M: "10001/11011/10101/10001/10001",
  A: "0110/1001/1111/1001/1001",
  R: "1110/1001/1110/1010/1001",
  T: "11111/00100/00100/00100/00100",
  K: "1001/1010/1100/1010/1001",
  O: "1111/1001/1001/1001/1111",
  P: "1111/1001/1111/1000/1000",
  I: "111/010/010/010/111",
  S: "1111/1000/1111/0001/1111",
};
function sign(x, y, z, word, col, size, side = false) {
  let q = 0,
    w =
      Array.from(word).reduce((a, l) => a + glyph[l].indexOf("/") + 1, 0) *
      size;
  function tile(u, v, d, b, h, c) {
    if (side) box(x + d, y + v, z - u, 0.12, h, b, c);
    else box(x + u, y + v, z + d, b, h, 0.12, c);
  }
  tile(0, 0, 0, w + 0.46, 7.8 * size, dark);
  tile(0, 0.05, 0.08, w + 0.21, 7 * size, col);
  for (let l of word) {
    let rows = glyph[l].split("/");
    rows.forEach((r, j) =>
      [...r].forEach((ch, i) => {
        if (ch === "1")
          tile(
            (q + i + 1) * size - w / 2,
            (5.5 - j) * size,
            0.16,
            size * 0.99,
            size,
            0xffffff,
          );
      }),
    );
    q += rows[0].length + 1;
  }
}
function building(x, z, w, d, h, kind = 0) {
  if (x > 0 && z > 0) h = Math.min(h, 5.4);
  const body = [0x222746, 0x1e2546, 0x322542, 0x212240, 0x352740][
    Math.floor(rand() * 5)
  ];
  box(x, 0.15, z, w, h, d, body);
  box(x, h + 0.15, z, w + 0.25, 0.25, d + 0.25, slate);
  box(x, h + 0.4, z, w - 0.34, 0.04, d - 0.34, blue);
  for (let i = 0; i < 3; i++) {
    let u = x + (rand() - 0.5) * w * 0.64,
      v = z + (rand() - 0.5) * d * 0.64;
    box(u, h + 0.45, v, 1.4, 0.86, 1.2, 0x505174);
    box(u, h + 1.31, v, 1, 0.04, 0.87, dark);
    for (let k = -2; k <= 2; k++)
      box(u, h + 1.35, v + k * 0.15, 0.93, 0.02, 0.05, blue);
  }
  for (let a of [-1, 1]) {
    let fx = x + (a * w) / 2,
      fz = z + (a * d) / 2;
    for (let j = kind ? 4 : 1; j < h - 1; j += 2.3) {
      for (let k = 1; k < w - 0.5; k += 1.55)
        box(
          x - w / 2 + k,
          j,
          fz,
          0.85,
          1,
          0.055,
          rand() < 0.35
            ? [lamp, 0xff8f46, 0x778dcd][Math.floor(rand() * 3)]
            : dark,
        );
      for (let k = 1; k < d - 0.5; k += 1.55)
        box(fx, j, z - d / 2 + k, 0.055, 1, 0.85, rand() < 0.35 ? gold : dark);
      box(x, j - 0.22, fz, w, 0.14, 0.24, ink);
      box(fx, j - 0.22, z, 0.24, 0.14, d, ink);
    }
    if (kind) {
      for (let i = 0; i < 5; i++) {
        box(
          x - 3.1 + i * 1.55,
          0.32,
          fz,
          1.41,
          2.48,
          0.14,
          kind === 2 ? 0xffb467 : 0x162748,
        );
        box(
          fx,
          0.32,
          z - 3.1 + i * 1.55,
          0.14,
          2.48,
          1.41,
          kind === 2 ? 0xffc77f : 0x152949,
        );
      }
      box(fx, 2.84, z, 0.85, 0.29, d + 0.63, kind === 2 ? pink : cyan);
      box(x, 2.84, fz, w + 0.7, 0.29, 0.85, kind === 2 ? pink : cyan);
    }
  }
  box(x + w * 0.32, h + 0.39, z, 0.06, 1.47, 0.06, ink);
  box(x + w * 0.32, h + 1.86, z, 0.17, 0.16, 0.17, pink);
}
// Move whole corner models once before instancing, keeping the rail line fixed.
const corners = {
  cafe: [0, -3],
  shop: [0, -4],
  stall: [-2.5, 3],
  garden: [1.5, 4],
};
function placeCorner(item) {
  const [dx, dz] =
    item[2] < 0
      ? item[0] < 0
        ? corners.cafe
        : corners.shop
      : item[0] < 0
        ? corners.stall
        : corners.garden;
  item[0] += dx;
  item[2] += dz;
}
let cornerStart = data.length;
const glowStart = lights.length;
building(-13, 13, 8, 8, 8.4, 1);
sign(-8.78, 6.35, 13, "NEDUH", 0xff600b, 0.185, true);
sign(-8.8, 3.46, 12, "KOPI", 0x007fbc, 0.155, true);
box(-8.79, 4, 9.36, 0.35, 4.65, 0.9, pink);
for (let i = 0; i < 6; i++)
  box(-8.56, 4.42 + i * 0.69, 9.35, 0.12, 0.22, 0.56, white);
building(13, -13, 8, 8, 6.8, 2);
sign(13, 3.15, -8.83, "MINIMART", 0xe8193c, 0.151);
box(7.86, 3.01, -12.8, 2.64, 0.19, 7.4, 0x254066);
box(6.55, 2.96, -12.8, 0.1, 0.12, 7.4, cyan);
box(6.55, 3.08, -12.8, 0.1, 0.095, 7.4, pink);
box(8.6, 0.22, -11.6, 0.56, 0.54, 2.84, 0x8c4e38);
// Corner coffee house, with two street-facing galleries and a stepped gable.
box(-14, 0.19, -14, 9, 3, 9, 0xc1b9b4);
box(-14, 6.1, -14, 9, 2.94, 9, 0xc1b9b4);
box(-14, 3.19, -9.55, 9, 2.91, 0.13, 0xbe8762);
box(-9.55, 3.19, -14, 0.13, 2.91, 9, 0xbe8762);
box(-14, 3.18, -8.6, 9.7, 0.19, 2.55, 0xdfbb87);
box(-10.62, 3.37, -7.86, 0.11, 0.75, 0.11, ink);
box(-10.62, 4.12, -7.86, 0.88, 0.12, 0.82, 0x925333);
for (const a of [-1, 1]) {
  box(-14 + a * 1.2, 0.23, -8.89, 0.17, 2.82, 0.18, 0x814831);
  box(-14 + a * 1.2, 2.14, -8.67, 0.27, 0.52, 0.28, lamp);
}
box(-14, 0.2, -8.98, 2.2, 2.8, 0.18, 0x593226);
box(-14, 1, -8.82, 1.75, 1.7, 0.18, 0xffcd72);
box(-14, 0.23, -8.7, 0.1, 2.54, 0.14, 0x713a2e);
for (let axis = 0; axis < 2; axis++) {
  const face = (u, y, p, w, h, d, c) =>
    axis ? box(p, y, u, d, h, w, c) : box(u, y, p, w, h, d, c);
  for (let floor = 0; floor < 3; floor++) {
    const y = 0.25 + floor * 2.93;
    face(-14, y, -9.23, 9.7, 0.19, 1.35, 0xe4d4b9);
    for (let j = 0; j < 4; j++) {
      const u = -10.75 - 2.15 * j;
      face(u, y + 0.38, -9.45, 1.44, 2.05, 0.18, 0x54414a);
      face(
        u,
        y + 0.52,
        -9.33,
        1.16,
        1.78,
        0.11,
        floor === 2 ? 0x36415d : floor ? 0xffca72 : lamp,
      );
      face(u, y + 0.49, -9.24, 0.075, 1.82, 0.09, 0x624844);
      face(u, y + 1.82, -9.24, 1.24, 0.085, 0.09, 0x624844);
      face(u + 0.96, y, -9.08, 0.23, 2.93, 0.38, 0xe6d7c0);
      if (!floor) shine(axis ? -9 : u, 1.7, axis ? u : -9, "#ffad42", 3);
    }
    if (floor) {
      const railPos = !axis && floor === 1 ? -7.39 : -8.65;
      face(-14, y + 0.94, railPos, 9.55, 0.13, 0.19, cream);
      for (let j = 0; j < 26; j++)
        face(-18.5 + j * 0.36, y + 0.17, railPos, 0.12, 0.8, 0.13, 0xe5d7c3);
    }
  }
  face(-14, 8.94, -9.35, 9.68, 0.26, 1.28, white);
  for (const end of [-1, 1])
    face(-14 + end * 2.95, 0.22, -8.14, 2.91, 0.64, 0.55, 0x244b39);
}
for (let i = 0; i < 12; i++) {
  const width = 9.98 - i * 0.8;
  box(-14, 9.2 + i * 0.3, -14, width, 0.31, 9.94, 0x23253b);
  box(-14, 9.2 + i * 0.3, -9.02, width, 0.31, 0.26, 0xebe1d2);
}
box(-14, 9.58, -8.85, 0.58, 1.43, 0.15, blue);
box(-14, 9.58, -8.73, 0.1, 1.43, 0.12, gold);
sign(-14, 3.52, -7.21, "KOPI", 0x805031, 0.14);
// Street-facing wooden shutters and spice jars by the food cart.
for (let i = 0; i < 9; i++) {
  const z = 10 + i * 0.75;
  box(-8.92, 0.22, z, 0.18, 2.68, 0.64, i % 2 ? 0x622f27 : 0x83442c);
  box(-8.8, 2.65, z, 0.12, 0.22, 0.58, 0xffae49);
}
for (let j = 0; j < 3; j++) {
  box(
    -8.19,
    1.43,
    12 + j * 0.28,
    0.22,
    0.34,
    0.21,
    [0x962c26, 0x9b622e, 0xf0d388][j],
  );
  box(-8.19, 1.77, 12 + j * 0.28, 0.23, 0.06, 0.23, cream);
}
sign(-8.55, 3.51, 16.65, "SATE", 0x953320, 0.105, true);
// Angkringan and Oyen
box(-7.9, 0.53, 13, 1.35, 0.75, 3.3, 0x8b4025);
box(-7.9, 1.28, 13, 1.65, 0.12, 3.5, 0xe28134);
for (let a of [-1, 1])
  for (let b of [-1, 1])
    box(-7.9 + 0.57 * a, 0.25, 13 + 1.43 * b, 0.11, 2.15, 0.11, 0x663624);
for (let i = 0; i < 6; i++)
  box(
    -8.86 + i * 0.39,
    2.64 - Math.abs(i - 2) * 0.1,
    13,
    0.42,
    0.19,
    3.8,
    i % 2 ? 0xeb6026 : 0xdd4a1a,
  );
// A striped awning shelters the counter. Keep the serving space clear.
for (let i = 0; i < 11; i++) {
  const z = 11.25 + i * 0.35;
  box(-6.8, 2.52, z, 1.85, 0.095, 0.35, i % 2 ? 0xdf602a : 0xffac53);
  box(-5.93, 2.38, z, 0.12, 0.14, 0.35, i % 2 ? 0xc54022 : 0xff8e3b);
}
for (const z of [11.69, 14.31]) {
  box(-7.38, 1.97, z, 0.235, 0.39, 0.235, lamp);
  box(-7.38, 2.36, z, 0.25, 0.14, 0.25, 0x8c4420);
  box(-7.38, 1.94, z, 0.25, 0.05, 0.25, 0x8c4420);
}
box(-7.9, 1.41, 13, 0.45, 0.48, 0.57, 0x317569);
box(-7.9, 1.89, 13, 0.47, 0.45, 0.45, 0xf2a467);
box(-7.9, 2.32, 13, 0.51, 0.12, 0.5, 0x4a2527);
for (const side of [-1, 1]) {
  box(-7.66, 2.12, 13 + side * 0.11, 0.025, 0.055, 0.046, ink);
  box(-7.75, 1.52, 13 + side * 0.34, 0.45, 0.14, 0.145, 0xffbe77);
}
box(-7.655, 2, 13, 0.025, 0.025, 0.1, 0x913e20);
box(-7.1, 0.73, 13, 0.3, 0.16, 3.34, 0xaf5326);
box(-7.75, 0.2, 13, 1.36, 0.34, 3.23, 0x673420);
for (const z of [11.69, 14.31]) shine(-7.36, 2.03, z, "#ff9327", 2.1);
for (let i = 0; i < 8; i++) {
  const z = 11.84 + i * 0.29 + (i >= 4 ? 0.32 : 0);
  box(-7.49, 1.41, z, 0.41, 0.12, 0.23, i % 2 ? 0xbd6327 : 0x487437);
  if (i % 2) {
    for (let j = 0; j < 3; j++)
      box(
        -7.64 + j * 0.15,
        1.53,
        z,
        0.124,
        0.085,
        0.16,
        j % 2 ? 0xffd463 : 0xd59542,
      );
    box(-7.43, 1.55, z, 0.55, 0.026, 0.029, cream);
  } else {
    box(-7.49, 1.53, z, 0.31, 0.066, 0.23, 0x629247);
    box(-7.49, 1.59, z, 0.28, 0.016, 0.042, cream);
  }
}
for (const z of [12.15, 13.85]) {
  box(-8.45, 1.48, z, 0.14, 0.68, 0.16, 0x8f4121);
  box(-8.45, 2.09, z, 0.15, 0.13, 0.17, 0xe9501b);
  box(-8.45, 1.68, z, 0.15, 0.24, 0.17, cream);
}
box(-7.669, 1.9, 13, 0.024, 0.3, 0.12, 0xf7cc76);
for (const a of [-1, 1])
  box(-7.66, 2.19, 13 + a * 0.11, 0.03, 0.021, 0.076, 0x532529);

const catStart = data.length;
box(-7, 0.44, 10, 0.73, 0.44, 0.44, 0xff8124);
box(-6.61, 0.7, 10, 0.55, 0.51, 0.53, 0xff9630);
box(-7.4, 0.58, 10, 0.11, 0.58, 0.1, gold);
for (let a of [-1, 1]) {
  box(-6.65, 1.19, 10 + 0.19 * a, 0.17, 0.17, 0.12, gold);
  box(-6.32, 0.91, 10 + 0.15 * a, 0.06, 0.09, 0.08, ink);
  for (let b of [-1, 1])
    box(-7 + a * 0.26, 0.2, 10 + b * 0.15, 0.14, 0.27, 0.14, 0xff9534);
}
for (let i = catStart; i < data.length; i++) {
  const part = data[i];
  part[0] = -7 + (part[0] + 7) * 0.46;
  part[1] = 0.2 + (part[1] - 0.2) * 0.46;
  part[2] = 10 + (part[2] - 10) * 0.46;
  for (let j = 3; j <= 5; j++) part[j] *= 0.46;
}
for (let i = 0; i < 2; i++) {
  let x = 11 + i * 2;
  for (let z of [-8.3, -6.8]) box(x, 0.2, z, 0.27, 0.58, 0.58, ink);
  box(x, 0.69, -7.7, 0.69, 0.49, 1.4, i ? cyan : pink);
  box(x, 1.18, -7.95, 0.59, 0.18, 0.88, ink);
  box(x, 0.88, -7, 0.52, 0.67, 0.32, i ? cyan : pink);
  box(x, 1.55, -7, 0.91, 0.1, 0.12, ink);
  box(x, 1.29, -6.81, 0.31, 0.19, 0.13, white);
}
for (let i = 0; i < 3; i++)
  box(-10 - i * 0.9, 0.2, 7.8, 0.87, 0.91, 0.94, 0x268da8);
for (let i = cornerStart; i < data.length; i++) placeCorner(data[i]);
// End of the viaduct at the north station, beyond the Tugu skyline.
const railZ = -52;
box(30, 5, railZ, 136, 0.82, 3.1, slate);
for (let j = -36; j <= 92; j += 8)
  if (Math.abs(j - 52) > 6) box(j, 0, railZ, 1.12, 5, 1.12, blue);
for (const a of [-1, 1]) {
  box(30, 5.82, railZ + a * 0.76, 136, 0.13, 0.11, slate);
  box(30, 6.2, railZ + a * 1.48, 136, 0.1, 0.11, blue);
  for (let j = -38; j <= 96; j += 2)
    box(j, 5.8, railZ + a * 1.48, 0.1, 0.43, 0.1, blue);
}
cornerStart = data.length;
// Storefront frames and bollards
for (let x of [9.3, 10.8, 12.35, 13.9, 15.45, 16.8]) {
  box(x, 0.2, -8.87, 0.09, 2.5, 0.2, dark);
}
for (let i = 0; i < 3; i++) {
  box(13, 1 + i * 0.54, -8.89, 7.8, 0.075, 0.16, 0x8d4540);
  for (let j = 0; j < 22; j++)
    box(
      9.3 + j * 0.34,
      1.08 + i * 0.54,
      -8.86,
      0.17,
      0.18 + rand() * 0.22,
      0.15,
      [0xc34626, cream, 0x6d5898, gold][j % 4],
    );
}
for (let i = 0; i < 6; i++)
  box(-8.9, 3.16 + i * 0.53, 15.4, 0.33, 0.39, 0.67, i % 2 ? pink : 0xff6337);
box(-8.9, 8.33, 12.55, 0.2, 0.22, 2.3, pink);
for (let i = 0; i < 5; i++)
  for (let a of [-1, 1])
    box(-8.9, 8.33 + a * 0.15 * i, 11.4 + i * 0.15, 0.2, 0.23, 0.22, pink);
for (let a of [-1, 1])
  for (let b of [-1, 1])
    for (let j = 0; j < 4; j++) {
      box(a * (10 + j * 2), 0.21, b * 5.3, 0.13, 0.63, 0.13, ink);
      box(a * (10 + j * 2), 0.77, b * 5.3, 0.14, 0.13, 0.14, cream);
    }

// Southeast pocket garden and the miniature Golong Gilig.
box(14, 0.19, 14, 11.8, 0.055, 11.8, 0x285344);
for (let i = 0; i < 12; i++) {
  box(14, 0.25, 8.5 + i, 3.4, 0.025, 0.98, 0x89786d);
  box(8.5 + i, 0.25, 14, 0.98, 0.03, 3.4, 0x87736d);
}
for (const x of [10, 18])
  for (const z of [10, 18]) {
    box(x, 0.25, z, 3.2, 0.3, 3.2, 0x475260);
    box(x, 0.55, z, 3, 0.24, 3, 0x316047);
    if (x === 18 || z === 18) tree(x, z);
    for (let i = 0; i < 5; i++)
      box(
        x - 1 + i * 0.52,
        0.79,
        z - 1,
        0.21,
        0.21,
        0.21,
        i % 2 ? cream : 0xe47174,
      );
    box(x + 1, 0.79, z + 1, 0.28, 0.65, 0.28, ink);
    box(x + 1, 1.44, z + 1, 0.32, 0.4, 0.32, lamp);
    shine(x + 1, 1.57, z + 1, "#ffbd55", 1.6);
  }
for (let i = 0; i < 3; i++)
  box(14, 0.28 + i * 0.18, 14, 2.7 - i * 0.44, 0.18, 2.7 - i * 0.44, cream);
for (let i = 0; i < 9; i++)
  box(14, 0.82 + 0.32 * i, 14, 0.86 - i * 0.046, 0.32, 0.86 - i * 0.046, white);
for (let i = -3; i <= 3; i++) {
  const width = Math.sqrt(14 - i * i) * 0.27;
  box(14, 4.15 + i * 0.13, 14, width, 0.13, width, 0xffdb83);
}
box(14, 0.44, 12.72, 1, 0.44, 0.1, 0x764724);
// Relief of the axis along the southern path, facing the east side of the garden.
box(12.06, 0.2, 14, 0.85, 0.93, 3.05, 0x493038);
box(12.06, 1.13, 14, 0.93, 0.09, 3.15, 0xada291);
box(12.06, 1.22, 14, 0.045, 0.03, 2.65, gold);
box(12.06, 1.22, 12.86, 0.17, 0.54, 0.17, white);
box(12.06, 1.76, 12.86, 0.09, 0.16, 0.09, gold);
for (let j = 0; j < 4; j++)
  box(
    12.06,
    1.22 + j * 0.11,
    14,
    0.67 - 0.14 * j,
    0.11,
    0.72 - 0.13 * j,
    j === 0 ? cream : 0x944625,
  );
box(12.06, 1.22, 15.13, 0.42, 0.34, 0.4, 0x80544a);
box(12.06, 1.56, 15.13, 0.48, 0.06, 0.46, cream);
for (const z of [11, 17]) {
  box(17.6, 0.22, z, 2.3, 0.52, 0.64, 0x98614a);
  box(17.6, 0.74, z + 0.26, 2.3, 0.55, 0.11, 0xb16f4d);
}
for (let i = cornerStart; i < data.length; i++) placeCorner(data[i]);
for (let i = glowStart; i < lights.length; i++) placeCorner(lights[i]);
batch();
// Backlit towers just beyond the rail line.
for (let side of [-1, 1])
  for (let j = 0; j < 5; j++) {
    const x = side * [11, 17, 35, 41, 65][j],
      z = 91 + (j % 2) * 3,
      h = 14 + ((j * 7 + (side + 1) * 3) % 13);
    box(x, 0, z, 5.8, h, 6, 0x191f47);
    box(x, h, z, 4, 0.68, 4, blue);
    box(x, h + 0.68, z, 0.12, 1.45, 0.12, ink);
    box(x, h + 2.13, z, 0.29, 0.32, 0.29, pink);
    for (let level = 9; level < h; level += 2) {
      box(x, level, z + 3, 5.9, 0.57, 0.12, 0x303960);
      for (let k = -2; k <= 2; k++)
        if ((level + k * 7 + j) % 4 === 1)
          box(x + k, level, z + 3.08, 0.74, 0.49, 0.08, k === 0 ? cyan : gold);
    }
  }
const skyline = batch();
sign(-12.3, 6.12, -11.4, "NDALEM", 0x245842, 0.143);
for (let side of [-1, 1]) {
  tree(side < 0 ? -16.5 : 15.5, side < 0 ? 10.9 : 11.9);
  for (let i = 0; i < 4; i++) {
    box(
      side * 7.05,
      4.19 + 0.11 * i,
      side < 0 ? 8.55 : 9.55,
      0.76 - i * 0.18,
      0.11,
      0.23,
      gold,
    );
  }
  shine(side * 7.05, 3.3, side < 0 ? 8.98 : 9.98, "#ff8f23", 2.5);
}
batch();
// BLOCKS
// LANDMARKS
let trainAt = -13.25,
  heart = -5,
  stick = [0, 0];
for (let i = 0; i < 4; i++) {
  let x = i * 7.3;
  box(x, 5.95, 0, 7, 2.2, 2.35, 0xc7c6db);
  box(x, 6.18, 0, 7.03, 0.38, 2.4, 0xde1840);
  for (let a of [-1, 1])
    for (let j = -2; j <= 2; j++)
      box(
        x + j * 1.28,
        6.91,
        a * 1.18,
        1.03,
        0.82,
        0.05,
        j === 0 ? 0xffb86c : lamp,
      );
  box(x, 8.15, 0, 3, 0.22, 1.58, slate);
}
const train = batch();
for (let [x, y] of [
  [-2, 1],
  [-1, 2],
  [0, 1],
  [1, 2],
  [2, 1],
  [-1, 0],
  [0, 0],
  [1, 0],
  [0, -1],
])
  box(x * 0.17, y * 0.16, 0, 0.18, 0.18, 0.16, 0xff266c);
const love = batch();
const ring = new T.Mesh(
  new T.RingGeometry(0.48, 0.58, 24),
  new T.MeshBasicMaterial({ color: 0xffce51, side: T.DoubleSide }),
);
ring.rotation.x = -Math.PI / 2;
scene.add(ring);

function walkerBody(col, top, coat) {
  box(0, 0.67, 0, 0.63, 0.86, 0.42, coat);
  box(0, 0.79, -0.29, 0.5, 0.56, 0.22, 0x9f5329);
  box(0, 1.5, 0, 0.7, 0.65, 0.68, 0xfca76e);
  box(0, 1.88, 0, 0.8, 0.36, 0.8, 0x291623);
  box(0.48, 0.98, 0.21, 0.054, 1.52, 0.054, 0x808093);
  for (let a of [-1, 1]) {
    box(a * 0.39, 0.84, 0, 0.18, 0.53, 0.26, 0x34375e);
    box(0.18 * a, 1.69, 0.35, 0.084, 0.14, 0.05, ink);
  }
  for (let i = 0; i < 5; i++)
    box(
      0.1,
      2.42 + i * 0.125,
      0,
      1.96 - 0.4 * i,
      0.14,
      1.96 - 0.4 * i,
      i % 2 ? top : col,
    );
}
// The unscaled figure stands 2.24 units tall without the umbrella.
const humanScale = 1.7 / 2.24;
// TRAVELER
let heading = Math.PI + 0.6,
  angle = 0.69,
  aim = angle,
  tilt = 0.49,
  focus = v(0, 2, 0);
// NAVIGATION
const mirror = new T.WebGLRenderTarget(512, 256);
const floorMat = new T.ShaderMaterial({
  uniforms: {
    tex: { value: mirror.texture },
    roadMap: { value: roadTexture() },
    haze: { value: 0 },
    fogRange: { value: 148 },
    wetness: { value: 0.78 },
    street: { value: false },
    tick: { value: 0 },
    sz: { value: new T.Vector2() },
  },
  vertexShader:
    "attribute vec2 lane; varying vec2 road; varying vec3 pos; void main(){road=lane;vec4 w=modelMatrix*vec4(position,1.);pos=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",
  fragmentShader: `
/*ROAD*/`,
});
const floor = new T.Mesh(roadSurface(), floorMat);
function roadSurface() {
  const length = Math.ceil((northEnd + 730) / 4) * 4;
  const geo = new T.PlaneGeometry(3000, length, 3, length / 4);
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0, 560 - length / 2);
  const p = geo.attributes.position,
    line = [];
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i);
    const col = i % 4;
    if (col === 1) p.setX(i, 399);
    if (col === 2) p.setX(i, 420);
    p.setY(
      i,
      elevation(z) - (col <= 1 ? 15 * clamp((-z - 2786) / 36, 0, 1) : 0),
    );
    line.push(ridge(z), roadWidth(z));
  }
  geo.setAttribute("lane", new T.Float32BufferAttribute(line, 2));
  return geo;
}
scene.add(floor);
const rainGeo = new T.BufferGeometry(),
  rainArray = new Float32Array(900 * 6);
rainGeo.setAttribute("position", new T.BufferAttribute(rainArray, 3));
const rain = new T.LineSegments(
  rainGeo,
  new T.LineBasicMaterial({
    color: 0x9fc9ff,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  }),
);
rain.frustumCulled = false;
scene.add(rain);
const halo = document.createElement("canvas");
halo.width = halo.height = 64;
const brush = halo.getContext("2d"),
  gradient = brush.createRadialGradient(32, 32, 0, 32, 32, 32);
gradient.addColorStop(0, "#ffffffff");
gradient.addColorStop(0.28, "#ffffff55");
gradient.addColorStop(1, "#ffffff00");
brush.fillStyle = gradient;
brush.fillRect(0, 0, 64, 64);
const tex = new T.CanvasTexture(halo);
const cloud = new T.BufferGeometry(),
  dots = [],
  tints = [];
for (let [x, y, z, c, r] of lights) {
  dots.push(x, y + 0.14, z);
  let color = new T.Color(c);
  tints.push(color.r, color.g, color.b);
}
cloud.setAttribute("position", new T.Float32BufferAttribute(dots, 3));
cloud.setAttribute("color", new T.Float32BufferAttribute(tints, 3));
const glow = new T.Points(
  cloud,
  new T.PointsMaterial({
    map: tex,
    transparent: true,
    vertexColors: true,
    blending: T.AdditiveBlending,
    opacity: 0.69,
    depthWrite: false,
    depthTest: true,
    sizeAttenuation: false,
  }),
);
scene.add(glow);
const drizzle = Array.from({ length: 900 }, () => [
  rand() * 39 - 19.5,
  rand() * 24,
  rand() * 39 - 19.5,
]);
let renderBudget = 720000,
  perfStart = 0,
  perfCount = 0;
function adaptPhone(now) {
  if (
    !touch ||
    rest ||
    panel.open ||
    drawer.open ||
    startMenu.open ||
    document.hidden ||
    low ||
    !fps
  ) {
    perfStart = now;
    perfCount = 0;
    return;
  }
  perfCount++;
  if (now - perfStart < 3800) return;
  const measured = (perfCount * 1000) / (now - perfStart);
  perfStart = now;
  perfCount = 0;
  const next = clamp(
    renderBudget + (measured < 24 ? -90000 : measured > 28 ? 45000 : 0),
    450000,
    720000,
  );
  if (renderBudget !== next) {
    renderBudget = next;
    resize();
    mirrorTick = -1;
  }
}
function resize() {
  W = game.clientWidth;
  H = game.clientHeight;
  ratio = Math.min(
    devicePixelRatio,
    1.5,
    Math.sqrt((low ? 360000 : touch ? renderBudget : 1460000) / (W * H)),
  );
  renderer.setSize(Math.floor(W * ratio), Math.floor(H * ratio), false);
  const fraction = low ? 0.32 : touch ? 0.44 : 0.54;
  mirror.setSize(
    Math.floor(view.width * fraction),
    Math.floor(view.height * fraction),
  );
  floorMat.uniforms.sz.value.set(view.width, view.height);
}
addEventListener("resize", resize);
resize();
function turn(a) {
  aim += (a * Math.PI) / 4;
  info.hidden = true;
}
leftCam.onclick = () => turn(-1);
rightCam.onclick = () => turn(1);
function camera(dt) {
  easeRideCamera(dt);
  angle += (aim - angle) * (1 - Math.exp(-dt * 9));
  if (fps) {
    // Widen vertical framing smoothly near the landmark views on portrait screens.
    const portrait = W < H && !stall.open;
    const framing = portrait
      ? Math.max(
          0,
          1 -
            Math.min(
              Math.hypot(player.x - 5, player.y - 35),
              Math.hypot(player.x - 9, player.y - 47),
            ) /
              6,
        )
      : 0;
    const campusView =
      portrait && !mounted && !third
        ? clamp(
            1 - Math.hypot(player.x - campusX - 5, player.y - campusZ) / 6,
            0,
            1,
          ) * clamp((Math.sin(angle) - 0.57) / 0.4, 0, 1)
        : 0;
    const junctionView = portrait
      ? clamp(1 - Math.abs(player.y + 154) / 16, 0, 1) *
        clamp(Math.cos(angle) * 2 - 1, 0, 1) *
        clamp(1 - Math.abs(player.x) / 9, 0, 1)
      : 0;
    const portraitExtra = Math.max(
      clamp((2 * Math.atan((0.8 * H) / W) * 180) / Math.PI - 77, 0, 43) *
        framing,
      clamp((2 * Math.atan((1.11 * H) / W) * 180) / Math.PI - 77, 0, 61) *
        campusView,
      clamp((2 * Math.atan((0.59 * H) / W) * 180) / Math.PI - 77, 0, 29) *
        junctionView,
    );
    const fov = tableMode
      ? clamp((2 * Math.atan((0.56 * H) / W) * 180) / Math.PI, 74, 106)
      : clamp(
          ((portrait ? 77 + portraitExtra : 72) * 100) / zoom.value,
          48,
          86 + portraitExtra,
        );
    if (eye.aspect !== W / H || eye.fov !== fov + rideFov) mirrorTick = -1;
    if (shopping) {
      if (porch) focus.set(5.55, 2.12, -14);
      else focus.set(13, 2.05, -14.36);
    } else if (cafeVisit) {
      if (balcony) focus.set(-11.2, 5.08, -11.5);
      else focus.set(-12.38, 5.02, -17);
    } else if (stall.open)
      focus.set(aim === Math.PI / 2 ? -8.15 : -8.36, 1.94, 16);
    else if (rest && railMemory.get(near) === platformSpots[2])
      focus.set(-32, 1.39, 39);
    else if (rest && near === 35) focus.set(7.01, 1.16, 49.8);
    else if (seatView) focus.set(seatView.x, 1.39, seatView.z);
    else focus.set(player.x, eyeHeight, player.y);
    eye.aspect = W / H;
    eye.fov = fov + rideFov;
    if (finaleAt !== null) focus.set(430, finaleHeight, -2847);
    eye.position.copy(focus);
    if (mounted && !third) eye.position.y = 1.54;
    eye.rotation.set(pitch, angle, 0, "YXZ");
    if (third && !fixedSeat()) followPlayer(dt);
    eye.position.y += elevation(seatView?.z ?? player.y);
    eye.rotation.x += grade(player.y) * Math.cos(angle) * 0.8;
    if (mounted) {
      eye.rotation.z = camBank * (1 - 0.65 * cinemaBlend);
      eye.position.y += Math.sin(rollBike * 0.93) * 0.003 * (1 - cinemaBlend);
      if (rearView || keys.b) {
        eye.position.set(player.x, elevation(player.y) + 1.72, player.y);
        eye.rotation.set(-0.1, bikeYaw, 0, "YXZ");
      }
    }
    eye.updateProjectionMatrix();
    eye.updateMatrixWorld();
    cutaway.value.z = 0;
    glow.position.set(Math.sin(angle) * 0.42, 0, Math.cos(angle) * 0.42);
    glow.material.size = view.height * 0.095;
    return;
  }
  const plazaView = clamp((28 - Math.hypot(player.x, player.y)) / 21, 0, 1);
  const h =
      ((eventMode !== 2
        ? clamp((35 * H) / W, 18, 28)
        : clamp((52 * H) / W, 25, 38) + plazaView * 4) *
        100) /
      zoom.value,
    w = (h * W) / H;
  cam.left = -w / 2;
  cam.right = w / 2;
  cam.top = h / 2;
  cam.bottom = -h / 2;

  const d =
    eventMode === 2
      ? Math.min(7.5, h * 0.21) +
        Math.min(6.7, Math.max(0, h * 0.24 - 1.25)) * plazaView
      : 7.6;
  const target = v(
    player.x - Math.sin(angle) * d,
    eventMode === 2 ? elevation(player.y) + 2.35 + 1.2 * plazaView : 3.1,
    player.y - Math.cos(angle) * d,
  );
  focus.lerp(target, focus.distanceTo(target) > 4 ? 1 : 1 - Math.exp(-dt * 12));
  cam.position
    .copy(focus)
    .add(
      v(
        Math.sin(angle) * Math.cos(tilt),
        Math.sin(tilt),
        Math.cos(angle) * Math.cos(tilt),
      ).multiplyScalar(104),
    );
  cam.lookAt(focus);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  glow.position.copy(cam.position).sub(focus).normalize().multiplyScalar(0.74);
  glow.material.size = (view.height * 3.2) / h;
  heroScreen.set(player.x, elevation(player.y) + 1.1, player.y).project(cam);
  cutaway.value.set(
    (heroScreen.x + 1) * view.width * 0.5,
    (heroScreen.y + 1) * view.height * 0.5,
    (view.height * 2.15) / h,
    (heroScreen.z + 1) * 0.5 - 0.0105,
  );
}
function groundPoint(x, y) {
  let pt = v((x / W) * 2 - 1, 1 - (y / H) * 2, 0).unproject(cam),
    dir = cam.getWorldDirection(v());
  for (let i = 0; i < 3; i++)
    pt.addScaledVector(dir, (elevation(pt.z) - pt.y) / dir.y);
  return [pt.x, pt.z];
}
function move(dt) {
  if (mounted) return drive(dt);
  let u =
    +!!(keys.d || keys.arrowright) - !!(keys.a || keys.arrowleft) + stick[0];
  let z = +!!(keys.s || keys.arrowdown) - !!(keys.w || keys.arrowup) + stick[1];
  let dx = u * Math.cos(angle) + z * Math.sin(angle),
    dy = z * Math.cos(angle) - u * Math.sin(angle);
  if (u || z) path = [];
  const auto = path.length;
  const sprint = keys.shift || (running && eventMode === 2);
  const speed =
    eventMode === 2 && !auto
      ? sprint
        ? 5.6
        : fps
          ? 2.65
          : 3.4
      : sprint
        ? 10.5
        : fps
          ? 4.1
          : 5.9;
  const len = speed * dt;
  if (auto) {
    let [x, y] = path.at(-1);
    if (fps && edge(player.x, player.y) && !lookDrag && path.length > 6) {
      const [u, w] = path.at(-7);
      const diff = Math.atan2(player.x - u, player.y - w) - aim;
      aim +=
        Math.atan2(Math.sin(diff), Math.cos(diff)) * (1 - Math.exp(-dt * 3));
    }
    dx = x - player.x;
    dy = y - player.y;
    if (living?.def.id === "rail" && livingBlocks(x, y)) return;
    if (Math.hypot(dx, dy) <= len) {
      path.pop();
      if (!path.length) path.arrive?.();
    }
  }
  let n = Math.hypot(dx, dy);
  if (n < 1e-5) {
    player.phase = 0;
    return;
  }
  heading = Math.atan2(dx, dy);
  let f = auto ? Math.min(1, len / n) : len / n;
  let x = player.x + f * dx,
    y = player.y + f * dy;
  if (eventMode !== 2) {
    player.x = clamp(x, -6, 6);
    player.y = clamp(y, -11, -3.3);
  } else if (!auto && livingBlocks(x, y)) {
    if (free(x, player.y) && !livingBlocks(x, player.y)) player.x = x;
  } else if (auto || free(x, y)) {
    player.x = x;
    player.y = y;
  } else if (free(x, player.y)) player.x = x;
  else if (free(player.x, y)) player.y = y;
  player.phase += dt * (eventMode === 2 ? Math.min(13, speed * 3.6) : 11);
}

function spotHit(mx, my) {
  const scale = H / (cam.top * 2);
  const targets = [
    [0, 0, palHeight],
    [-9.4, 13, 0.74],
    [-10.1, 16, 2.6],
    [13, -12.6, 4.7],
    [-12.5, 10.8, 1.2],
    [0, railZ, 8],
  ];
  for (let i = 0; i < targets.length; i++) {
    let [x, z, h] = targets[i],
      bot = v(x, 0, z).project(cam),
      top = v(x, h, z).project(cam);
    if (
      Math.abs(((bot.x + 1) * W) / 2 - mx) <
        Math.max(14, scale * [1.25, 0.75, 1.6, 3, 1.2, 4][i]) &&
      my >= ((1 - top.y) * H) / 2 - 7 &&
      my <= ((1 - bot.y) * H) / 2 + 7
    )
      return i;
  }
  return -1;
}
const horizon = new T.Mesh(
  new T.SphereGeometry(118, 24, 12),
  new T.ShaderMaterial({
    uniforms: {
      lightning: { value: 0 },
      haze: { value: 0 },
      panorama: { value: nightPanorama() },
      urban: { value: 1 },
    },
    side: T.BackSide,
    depthWrite: false,
    vertexShader:
      "varying float up;varying vec2 coord;void main(){coord=uv;up=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `uniform float haze,lightning,urban;
      varying float up; varying vec2 coord;uniform sampler2D panorama;
      void main(){
        vec3 city=texture2D(panorama,vec2(coord.x,.5+abs(coord.y-.5)*1.42)).rgb;
        vec3 night=mix(vec3(.135,.19,.39),vec3(.027,.037,.13),smoothstep(0.,.58,abs(up)));
        vec3 sky=mix(night,city,urban*(1.-smoothstep(.65,1.,abs(up))));
        sky=mix(sky,vec3(.376,.498,.588),haze*(1.-smoothstep(.035,.56,abs(up))));
        gl_FragColor=vec4(sky+lightning*(1.-abs(up)),1.);
      }`,
  }),
);
scene.add(horizon);
let mirrorTick = -1;
function draw() {
  summitWeather();
  horizon.material.uniforms.urban.value =
    clamp((player.y + 780) / 230, 0, 1) * clamp((358 - player.y) / 158, 0, 1);
  eventFrame();
  streetFrame();
  sparkleFrame();
  skyline.visible = horizon.visible = fps;
  horizon.position.copy(cam.position);
  streamCity();
  updateDial();
  stationRoof.visible = fps;
  for (const { x, z, group } of landmarks)
    group.visible =
      eventMode === 2 &&
      Math.hypot(x - player.x, z - player.y) < (low ? 47 : 68);
  love.visible = t - heart < 2.8;
  love.position.set(-9.3, 1.1 + (t - heart) * 0.35, 13);
  love.rotation.y = angle;
  ring.visible = !!path.length;
  if (path.length) {
    let [x, z] = path[0];
    ring.position.set(x, elevation(z) + 0.32, z);
  }

  pedestrianFrame();
  train.position.set(
    -34 + (1 - Math.cos(((t - trainAt) * Math.PI) / 22)) * 52.5,
    0,
    railZ,
  );
  let count = Math.round(
    (low ? 270 : touch ? 540 : 780) * Math.min(1.15, roadRain),
  );
  rain.material.opacity =
    0.27 + 0.105 * roadRain + (runBike?.storm || 0) * 0.29;
  rainGeo.setDrawRange(0, 2 * count);
  for (let i = 0; i < count; i++) {
    let [x, y, z] = drizzle[i];
    y = 24 - ((t * 16 + y) % 24);
    x += focus.x + y * 0.11;
    z += focus.z;
    if (
      y < 5.12 &&
      (sheltered(x, z) ||
        (seatView &&
          Math.abs(x - seatView.x) < 2.3 &&
          Math.abs(z - seatView.z) < 2.3))
    )
      y = -1;
    let offset = 6 * i;
    y += elevation(player.y);
    rainArray[offset] = x;
    rainArray[offset + 1] = y;
    rainArray[offset + 2] = z;
    rainArray[offset + 3] = x + 0.039;
    rainArray[offset + 4] = y + 0.355;
    rainArray[offset + 5] = z;
  }
  rainGeo.attributes.position.needsUpdate = true;
  if (
    (!low && !(fps && touch)) ||
    mirrorTick !== Math.floor(t * 10) ||
    path.length ||
    player.phase ||
    Math.abs(aim - angle) > 0.01
  ) {
    mirrorTick = Math.floor(t * 10);
    pavementLight.visible = false;
    floor.visible = rain.visible = glow.visible = false;
    const showMist = vergeMist.visible;
    vergeMist.visible = false;
    const showWisps = wisps.visible;
    const starVisible = starCharm.visible;
    starCharm.visible = false;
    wisps.visible = false;
    cityGroup.position.y = 2 * elevation(player.y);
    cityGroup.scale.y = -1;
    renderer.setRenderTarget(mirror);
    renderer.render(scene, cam);
    wisps.visible = showWisps;
    vergeMist.visible = showMist;
    starCharm.visible = starVisible;
    cityGroup.position.y = 0;
    cityGroup.scale.y = 1;
    renderer.setRenderTarget(null);
    floor.visible = rain.visible = glow.visible = true;
  }
  lightTraffic();
  floorMat.uniforms.street.value = fps;
  floorMat.uniforms.tick.value = t;
  renderer.render(scene, cam);
  if (
    fps &&
    !third &&
    finaleAt === null &&
    !framingPhoto &&
    shotKey === null &&
    !tableMode &&
    carryingUmbrella()
  )
    drawUmbrella();
}
