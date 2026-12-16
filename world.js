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
  cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 240);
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
  data.forEach(([x, y, z, w, h, d, c], i) => {
    m.makeScale(w, h, d);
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
for (const a of [-1, 1]) {
  for (let i = -5; i <= 5; i++) {
    roadMark(i, 7.5 * a, 0.58, 1.8);
    roadMark(7.5 * a, i, 1.8, 0.58);
  }
  for (let j = 10; j < 55; j += 3) {
    roadMark(0.01, a * j, 0.09, 1.5);
    roadMark(j * a, 0, 1.5, 0.09);
  }
  for (let b of [-1, 1]) {
    box(25 * a, 0, 25 * b, 38, 0.2, 38, 0x393856);
    for (let j = 6; j < 36; j++) {
      box((j + 0.5) * a, 0.02, 6 * b, 0.99, 0.24, 0.22, j % 2 ? 0x9995ad : ink);
      box(6 * a, 0.02, (j + 0.5) * b, 0.22, 0.24, 0.99, j % 2 ? 0x9995ad : ink);
    }
    for (let j = 7; j < 30; j++) {
      box(j * a, 0.198, 7.4 * b, 0.028, 0.01, 2.6, blue);
      box(7.4 * a, 0.198, j * b, 2.6, 0.01, 0.028, blue);
    }
    box(17 * a, 0.2, 7.45 * b, 20, 0.014, 0.23, 0xb27b3d);
    box(7.45 * a, 0.2, 17 * b, 0.23, 0.014, 20, 0xb27b3d);
  }
}
// Pal Putih: stepped base, recessed panels, fluted taper and gold finial
batch();
const monumentStart = data.length;
const square = (y, w, h, c) => box(0, y, 0, w, h, w, c);
square(0, 4.65, 0.25, 0x86717c);
square(0.25, 4.3, 0.14, 0x493843);
for (let i = 0; i < 4; i++)
  square(0.39 + i * 0.17, 3.6 - i * 0.4, 0.17, i === 1 ? 0xffc085 : cream);
square(1.07, 1.91, 2.18, 0xffbf79);
for (let a of [-1, 1]) {
  for (let b of [-1, 1]) {
    box(a * 0.89, 1.1, b * 0.89, 0.22, 2.18, 0.22, white);
    box(2 * a, 0.37, 2 * b, 0.3, 0.57, 0.3, 0xa06127);
    box(2 * a, 0.94, 2 * b, 0.29, 0.32, 0.29, lamp);
    shine(2 * a, 1, 2 * b, "#ffa335", 1.8);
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
  for (let k = -1; k <= 1; k++) {
    box(k * 0.64, 0.39, 2 * a, 0.56, 0.35, 0.42, 0x487533);
    box(2 * a, 0.39, k * 0.64, 0.42, 0.35, 0.56, 0x487533);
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
square(9.41, 0.07, 0.55, lamp);
shine(0, 9, 0, "#ffad33", 2.6);
shine(0, 2.4, 0, "#ffac51", 5);
for (let i = monumentStart; i < data.length; i++) {
  data[i][1] *= 1.13;
  data[i][4] *= 1.13;
}
const monument = batch();
function pole(x, z) {
  box(x, 0.2, z, 0.46, 0.38, 0.46, 0x244335);
  box(x, 0.51, z, 0.17, 3.68, 0.17, 0x185044);
  for (let y of [0.7, 3.7, 4.15]) box(x, y, z, 0.24, 0.11, 0.24, gold);
  for (let a of [-1, 1]) {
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
    pole(a * 6.55, b * 6.55);
    pole(a * 6.5, b * 17);
    pole(a * 17, b * 6.5);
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
    tree(a * 8, b * 18.6);
    tree(a * 20, b * 8);
    tree(a * 7, b * 26);
  }
// Pixel lettering, local +Z is the front of each sign
const glyph = {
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
building(-13, 13, 8, 8, 9, 1);
sign(-8.78, 6.35, 13, "NEDUH", 0xff600b, 0.185, true);
sign(-8.8, 3.46, 12, "KOPI", 0x007fbc, 0.155, true);
box(-8.79, 4, 9.36, 0.35, 4.65, 0.9, pink);
for (let i = 0; i < 6; i++)
  box(-8.56, 4.42 + i * 0.69, 9.35, 0.12, 0.22, 0.56, white);
building(13, -13, 8, 8, 6, 2);
sign(13, 3.15, -8.83, "MINIMART", 0xe8193c, 0.151);
building(-13, -13, 8, 8, 8, 1);
sign(-13, 3.4, -8.8, "KOPI", 0x007aaa, 0.21);
for (let i = 0; i < 3; i++)
  box(-13, 5.5 + i * 0.55, -8.95, 7, 0.14, 0.16, cyan);
for (let a of [-1, 1])
  for (let b of [-1, 1]) {
    building(a * 22, b * 13, 8, 8, 5 + rand() * 6, 1);
    building(a * 13, b * 29, 8, 7, 6 + rand() * 7, 1);
    for (let j = 0; j < 6; j++)
      building(
        a * (10 + rand() * 30),
        b * (36 + rand() * 9),
        6,
        6,
        10 + rand() * 12,
      );
    for (let j = 0; j < 5; j++)
      building(a * (32 + rand() * 7), b * (6 + j * 7), 6, 6, 8 + rand() * 10);
  }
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
box(-7.87, 1.88, 13, 0.35, 0.52, 0.35, lamp);
shine(-7.3, 1.94, 13, "#ff9a28", 3);
for (let i = 0; i < 8; i++)
  box(-7.6, 1.41, 12 + i * 0.29, 0.41, 0.21, 0.22, i % 2 ? gold : cream);
box(-7, 0.44, 10, 0.73, 0.44, 0.44, 0xff8124);
box(-6.61, 0.7, 10, 0.55, 0.51, 0.53, 0xff9630);
box(-7.4, 0.58, 10, 0.11, 0.58, 0.1, gold);
for (let a of [-1, 1]) {
  box(-6.65, 1.19, 10 + 0.19 * a, 0.17, 0.17, 0.12, gold);
  box(-6.32, 0.91, 10 + 0.15 * a, 0.06, 0.09, 0.08, ink);
  for (let b of [-1, 1])
    box(-7 + a * 0.26, 0.2, 10 + b * 0.15, 0.14, 0.27, 0.14, 0xff9534);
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
box(0, 5, -24, 94, 0.82, 3.1, slate);
for (let j = -40; j <= 40; j += 8) box(j + 4, 0, -24, 1.12, 5, 1.12, blue);
for (let a of [-1, 1]) {
  box(0, 6.2, -24 + a * 1.48, 94, 0.1, 0.11, blue);
  for (let j = -44; j <= 44; j += 2)
    box(j, 5.8, -24 + a * 1.48, 0.1, 0.43, 0.1, blue);
}
// Monas and stepped temple skyline
box(8, 0, -33, 5, 1, 5, cream);
box(8, 1, -33, 1.2, 13, 1.2, cream);
box(8, 14, -33, 2.75, 0.6, 2.75, cream);
for (let j = 0; j < 5; j++)
  box(
    8 + 0.1 * j,
    14.6 + j * 0.35,
    -33,
    1 - j * 0.17,
    0.35,
    1 - j * 0.17,
    gold,
  );
for (let k = -1; k <= 1; k++)
  for (let i = 0; i < 15; i++) {
    let w = 5 - i * 0.31;
    box(
      -29 + k * 6,
      i * (k ? 0.69 : 0.9),
      -10,
      w,
      k ? 0.7 : 0.92,
      w,
      i % 2 ? 0x514565 : 0x796074,
    );
    for (let l = -1; l <= 1; l++)
      box(
        -29 + k * 6 + l * w * 0.32,
        i * (k ? 0.69 : 0.9),
        -10 + w / 2,
        0.27,
        0.66,
        0.3,
        i % 3 ? 0x483852 : 0xad6444,
      );
  }

// Vertical storefront accent lights, storefront frames, bollards
for (let i = 0; i < 4; i++) {
  box(-8.82, 4.15 + i * 0.88, -10, 0.23, 0.69, 0.55, i % 2 ? pink : cyan);
  box(-8.84, 4.15 + i * 0.88, -15, 0.23, 0.69, 0.55, cyan);
}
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
      box(a * (10 + j * 2), 0.21, b * 6.24, 0.13, 0.63, 0.13, ink);
      box(a * (10 + j * 2), 0.77, b * 6.24, 0.14, 0.13, 0.14, cream);
    }

for (let i = 0; i < 4; i++) {
  let x = 10 + i * 1.23,
    z = 10;
  box(x, 0.22, z, 1.08, 0.37, 1.2, 0x354966);
  for (let j = 0; j < 6; j++)
    box(
      x + rand() - 0.5,
      0.58,
      z + rand() - 0.5,
      0.51,
      0.45 + rand() * 0.64,
      0.56,
      0x245345,
    );
}
for (let i = 0; i < 4; i++) {
  let z = 11 + i * 1.36;
  box(8.8, 0.2, z, 1.35, 0.31, 1.1, 0x3a2942);
  box(8.8, 0.51, z, 1.1, 0.64, 1, 0x236450);
}
batch();
let trainAt = -4.85,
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

function walker(col, top) {
  const group = new T.Group();
  if (col === 0xffac01) group.scale.setScalar(1.16);
  cityGroup.add(group);
  box(0, 0.67, 0, 0.63, 0.86, 0.42, 0x48567a);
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
  batch(group);
  const legs = [-1, 1].map((a) => {
    box(a * 0.17, -0.72, 0, 0.25, 0.72, 0.28, dark);
    box(a * 0.17, -0.76, 0.07, 0.28, 0.14, 0.46, ink);
    let l = batch(group);
    l.position.y = 0.76;
    return l;
  });
  return (x, z, dir, p) => {
    group.position.set(x, Math.abs(x) > 6 && Math.abs(z) > 6 ? 0.22 : 0.03, z);
    group.rotation.y = dir;
    legs[0].rotation.x = 0.59 * Math.sin(p);
    legs[1].rotation.x = -legs[0].rotation.x;
  };
}
const hero = walker(0xffac01, 0xffd930),
  npc = walker(pink, 0xef6978),
  npc2 = walker(0x078da3, cyan);
let heading = Math.PI + 0.6,
  angle = 0.69,
  aim = angle,
  tilt = 0.49,
  focus = v(0, 2, 0);
const mirror = new T.WebGLRenderTarget(512, 256);
const floorMat = new T.ShaderMaterial({
  uniforms: {
    tex: { value: mirror.texture },
    tick: { value: 0 },
    sz: { value: new T.Vector2() },
  },
  vertexShader:
    "varying vec3 pos; void main(){vec4 w=modelMatrix*vec4(position,1.);pos=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",
  fragmentShader: `
uniform sampler2D tex;uniform vec2 sz;uniform float tick;varying vec3 pos;
float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
void main(){
 vec2 uv=gl_FragCoord.xy/sz;
 float n=hash(floor(pos.xz*13.));
 float h=hash(floor(uv*vec2(185.,460.)));
 h+=sin(5.*tick+46.*h)*.07;vec2 offset=vec2((n-.5)*.006,(h-.5)*.047);
 vec3 r=texture2D(tex,uv+offset).rgb;
 vec3 c=vec3(.036,.045,.097)+n*.042+sqrt(r)*(.26+.5*h);
 vec2 q=abs(pos.xz)-6.55;
 c+=vec3(.4,.19,.032)*exp(-.54*length(q));
 gl_FragColor=vec4(c,1.);
}`,
});
const floor = new T.Mesh(new T.PlaneGeometry(160, 160), floorMat);
floor.rotation.x = -Math.PI / 2;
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
  rand() * 52 - 26,
  rand() * 24,
  rand() * 52 - 26,
]);
function resize() {
  W = game.clientWidth;
  H = game.clientHeight;
  ratio = Math.min(
    devicePixelRatio,
    1.5,
    Math.sqrt((low ? 360000 : touch ? 720000 : 1460000) / (W * H)),
  );
  renderer.setSize(Math.floor(W * ratio), Math.floor(H * ratio), false);
  mirror.setSize(Math.floor(view.width * 0.43), Math.floor(view.height * 0.43));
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
  angle += (aim - angle) * (1 - Math.exp(-dt * 9));
  const h =
      ((eventMode !== 2
        ? clamp((35 * H) / W, 18, 28)
        : clamp((52 * H) / W, 25, 38)) *
        100) /
      zoom.value,
    w = (h * W) / H;
  cam.left = -w / 2;
  cam.right = w / 2;
  cam.top = h / 2;
  cam.bottom = -h / 2;
  const d = eventMode === 2 ? Math.min(9, h * 0.265) : 7.6;
  focus.set(
    player.x - Math.sin(angle) * d,
    eventMode === 2 ? 2.35 : 3.1,
    player.y - Math.cos(angle) * d,
  );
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
  heroScreen.set(player.x, 1.4, player.y).project(cam);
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
  pt.addScaledVector(dir, -pt.y / dir.y);
  return [pt.x, pt.z];
}
function free(x, z) {
  if (
    Math.abs(x) > 22 ||
    Math.abs(z) > 22 ||
    Math.max(Math.abs(x), Math.abs(z)) < 2.85
  )
    return false;
  if (Math.min(Math.abs(x), Math.abs(z)) > 8.28) return false;
  if (lights.some(([a, b, c]) => b === 3.45 && Math.hypot(x - a, z - c) < 0.76))
    return false;
  if (
    Math.hypot(Math.abs(x) - 8, Math.abs(z) - 18.6) < 0.8 ||
    Math.hypot(Math.abs(x) - 20, Math.abs(z) - 8) < 0.8
  )
    return false;
  return !(
    (x < -6.65 && z > 9.2 && z < 15.25) ||
    (x > 9.8 && x < 13.75 && z < -6.45)
  );
}
const side = 89,
  grid = Array.from({ length: side ** 2 }, (_, i) =>
    free(((i % side) - 44) / 2, (Math.floor(i / side) - 44) / 2),
  );
function route(x, z) {
  const a =
      Math.round(player.x * 2) + 44 + (Math.round(player.y * 2) + 44) * side,
    q = [a],
    prev = new Int32Array(grid.length).fill(-1);
  let best = Infinity,
    target = a;
  prev[a] = a;
  for (let i = 0; i < q.length; i++) {
    let k = q[i],
      u = k % side,
      b = Math.floor(k / side),
      distance = ((u - 44) / 2 - x) ** 2 + ((b - 44) / 2 - z) ** 2;
    if (distance < best) {
      best = distance;
      target = k;
    }
    for (let delta of [
      -1,
      1,
      side,
      -side,
      side + 1,
      side - 1,
      1 - side,
      -side - 1,
    ]) {
      let j = k + delta;
      if (grid[j] && prev[j] < 0 && Math.abs((j % side) - u) <= 1) {
        prev[j] = k;
        q.push(j);
      }
    }
  }
  path = [];
  while (target !== a) {
    path.push([
      ((target % side) - 44) / 2,
      (Math.floor(target / side) - 44) / 2,
    ]);
    target = prev[target];
  }
}
function move(dt) {
  let u =
    +!!(keys.d || keys.arrowright) - !!(keys.a || keys.arrowleft) + stick[0];
  let z = +!!(keys.s || keys.arrowdown) - !!(keys.w || keys.arrowup) + stick[1];
  let dx = u * Math.cos(angle) + z * Math.sin(angle),
    dy = z * Math.cos(angle) - u * Math.sin(angle);
  if (u || z) path = [];
  let len = (keys.shift ? 9 : 5.9) * dt,
    auto = path.length;
  if (auto) {
    let [x, y] = path.at(-1);
    dx = x - player.x;
    dy = y - player.y;
    if (Math.hypot(dx, dy) <= len) path.pop();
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
  } else if (auto || free(x, y)) {
    player.x = x;
    player.y = y;
  } else if (free(x, player.y)) player.x = x;
  else if (free(player.x, y)) player.y = y;
  player.phase += dt * 11;
}

function spotHit(mx, my) {
  const scale = H / (cam.top * 2);
  const targets = [
    [0, 0, 11],
    [-6.7, 10, 1.3],
    [-7.6, 13, 2.6],
    [13, -8.6, 4.7],
    [-10, 7.8, 1.2],
    [0, -24, 8],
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
let mirrorTick = -1;
function draw() {
  eventFrame();
  love.visible = t - heart < 2.8;
  love.position.set(-6.8, 2 + (t - heart) * 0.35, 10);
  love.rotation.y = angle;
  ring.visible = !!path.length;
  if (path.length) {
    let [x, z] = path[0];
    ring.position.set(x, 0.32, z);
  }
  hero(player.x, player.y, heading, player.phase);
  npc(
    -7.6,
    -11 + 4 * Math.sin(0.39 * t),
    Math.cos(0.39 * t) > 0 ? 0 : Math.PI,
    t * 7,
  );
  npc2(
    12 + Math.sin(0.4 * t) * 3,
    7.1,
    Math.cos(0.4 * t) > 0 ? Math.PI / 2 : -Math.PI / 2,
    t * 7,
  );
  train.position.set(-54 + ((t - trainAt) % 26) * 7, 0, -24);
  let count = low ? 300 : 900;
  rainGeo.setDrawRange(0, 2 * count);
  for (let i = 0; i < count; i++) {
    let [x, y, z] = drizzle[i];
    y = 24 - ((t * 16 + y) % 24);
    x += focus.x + y * 0.11;
    z += focus.z;
    let offset = 6 * i;
    rainArray[offset] = x;
    rainArray[offset + 1] = y;
    rainArray[offset + 2] = z;
    rainArray[offset + 3] = x + 0.056;
    rainArray[offset + 4] = y + 0.51;
    rainArray[offset + 5] = z;
  }
  rainGeo.attributes.position.needsUpdate = true;
  if (!low || mirrorTick !== Math.floor(t * 10)) {
    mirrorTick = Math.floor(t * 10);
    floor.visible = rain.visible = glow.visible = false;
    cityGroup.scale.y = -1;
    renderer.setRenderTarget(mirror);
    renderer.render(scene, cam);
    cityGroup.scale.y = 1;
    renderer.setRenderTarget(null);
    floor.visible = rain.visible = glow.visible = true;
  }
  floorMat.uniforms.tick.value = t;
  renderer.render(scene, cam);
}
