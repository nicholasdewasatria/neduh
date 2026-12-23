// Bike parts use the same instanced body and wheels as the road model.
const tuningKits = [
  ["gold", "rim", "Velg gold", 1500, "#ffc558", "Sepasang velg emas"],
  ["silver", "rim", "Velg silver", 1500, "#d1e4f7", "Sepasang velg perak"],
  ["ice", "lamp", "Lampu putih", 2000, "#ddfaff", "Sorot putih di aspal"],
  ["amber", "lamp", "Lampu kuning", 2000, "#ffb73a", "Sorot kuning di aspal"],
  [
    "bar",
    "mirrors",
    "Spion ujung setang",
    2500,
    "#91b4cb",
    "Spion rendah di kedua sisi",
  ],
  [
    "bass",
    "pipe",
    "Knalpot sport",
    4000,
    "#bc8057",
    "Tabung tembaga · nada rendah",
  ],
  ["glow", "neon", "Neon bawah", 5000, "#1df7ff", "Pendar sian di jalan"],
  [
    "night",
    "paint",
    "Midnight Black",
    10000,
    "#303064",
    "Hitam dengan grafis ungu",
  ],
  [
    "legend",
    "paint",
    "Legendary EDAN",
    25000,
    "#174353",
    "Biru laut dengan grafis emas",
  ],
].map(([id, slot, name, price, color, desc]) => ({
  id,
  slot,
  name,
  price,
  color,
  desc,
}));
const underGlow = new T.Mesh(
  new T.PlaneGeometry(1.68, 2.15),
  new T.MeshBasicMaterial({
    map: tex,
    color: 0x19eaff,
    transparent: true,
    depthWrite: false,
    opacity: 0.82,
    blending: T.AdditiveBlending,
  }),
);
underGlow.rotation.x = -Math.PI / 2;
underGlow.position.y = 0.021;
bike.add(underGlow);
function tuneBike(gear) {
  const rim =
    gear.rim === "gold" ? 0xffb93a : gear.rim === "silver" ? 0xe5edff : 0;
  for (const wheel of byson.tireGroups) {
    const mesh = wheel.children[0];
    for (let i = 0; i < mesh.count - 1; i++) {
      const slot = i % 9;
      if (slot === 0 || slot === 3 || slot === 5 || slot === 7) continue;
      mesh.setColorAt(
        i,
        new T.Color(rim || (slot === 2 ? 0x626572 : 0x494c57)),
      );
    }
    mesh.instanceColor.needsUpdate = true;
  }
  const tint =
    gear.lamp === "ice" ? 0xdaf7ff : gear.lamp === "amber" ? 0xffb334 : 0;
  roadLight.children[0].material.color.setHex(tint || 0xffdc90);
  underGlow.visible = !!gear.neon;
  const stripe =
    gear.paint === "night" ? 0x9766ff : gear.paint === "legend" ? 0xffc74e : 0;
  const model = byson.body;
  byson.parts.forEach(([x, y, z, w, h, d, c, a], i) => {
    if (c === 0xffeabb || c === 0xffd997)
      model.setColorAt(i, new T.Color(tint || c));
    if (c === 0x9295a1 || c === 0x303440)
      model.setColorAt(i, new T.Color(stripe || c));
    if (c === 0x797b86)
      model.setColorAt(i, new T.Color(gear.pipe ? 0xe58245 : c));
    const mirror =
      w === 0.021 || (w === 0.134 && z === 0.4) || (w === 0.106 && z === 0.367);
    const pipe = x < -0.19 && z < -0.4;
    if (mirror || pipe) {
      if (mirror && gear.mirrors) {
        x *= 1.35;
        y = 1.004 + (y - 1.12) * 0.72;
        h *= 0.76;
      }
      if (pipe && gear.pipe) {
        y += 0.033;
        w *= 1.18;
        h *= 1.28;
      }
      model.setMatrixAt(
        i,
        m
          .makeRotationX(a)
          .scale(v(w, h, d))
          .setPosition(x, y, z),
      );
    }
  });
  model.instanceMatrix.needsUpdate = true;
  if (byson.trim) {
    byson.chassis.remove(byson.trim);
    byson.trim.dispose();
    byson.trim = null;
  }
  if (stripe || gear.neon) {
    for (const s of [-1, 1]) {
      if (gear.neon) box(s * 0.152, 0.199, 0, 0.02, 0.027, 0.49, 0x40ffff);
      if (stripe) {
        box(s * 0.201, 0.855, 0.194, 0.014, 0.04, 0.342, stripe);
        for (let j = 0; j < 3; j++)
          box(
            s * 0.219,
            0.73,
            0.286 + j * 0.036,
            0.012,
            0.068 - j * 0.01,
            0.017,
            stripe,
          );
        box(s * 0.137, 0.688, -0.591, 0.018, 0.034, 0.38, stripe);
      }
    }
    byson.trim = batch(byson.chassis);
  }
}
// The menu borrows the game's WebGL context. Draw only when the selection or angle changes.
let previewYaw = 1.15,
  spinStart = null,
  previewDirty = false;
const displayBay = new T.Scene(),
  bayCam = new T.OrthographicCamera(-1.55, 1.55, 0.84, -0.84, 0.1, 12);
displayBay.background = new T.Color(0x233653);
bayCam.position.set(0, 1.66, 5);
bayCam.lookAt(0, 0.585, 0);
for (let i = -6; i <= 6; i++) {
  box(i * 0.45, -0.21, 0, 0.012, 0.01, 6, 0x41587c);
  box(0, -0.21, i * 0.45, 6, 0.01, 0.012, 0x41587c);
}
for (let i = 0; i < 3; i++) {
  box(
    0,
    -0.14 + i * 0.054,
    0,
    2.64 - i * 0.055,
    0.057,
    1.34 - i * 0.055,
    [0x111932, 0x60d8cb, 0x15233b][i],
  );
}
const dais = batch(displayBay);
dais.position.y = -0.028;
function drawPreview() {
  if (!previewDirty || $("showroom").hidden) return;
  previewDirty = false;
  const dest = $("bikeView"),
    w = Math.min(view.width, Math.floor(view.height * 1.85), dest.width),
    h = Math.floor(w / 1.85);
  const cut = cutaway.value.z;
  cutaway.value.z = 0;
  displayBay.add(bike);
  bike.position.set(0, 0, 0);
  bike.rotation.set(0, previewYaw, 0);
  bike.visible = true;
  byson.helmet.visible = byson.spray.visible = redStop.visible = false;
  kickstand.visible = true;
  indicators.forEach((i) => (i.visible = false));
  renderer.setViewport(0, 0, w, h);
  renderer.render(displayBay, bayCam);
  dest
    .getContext("2d")
    .drawImage(view, 0, view.height - h, w, h, 0, 0, dest.width, dest.height);
  renderer.setViewport(0, 0, view.width, view.height);
  cutaway.value.z = cut;
  cityGroup.add(bike);
  bike.visible = false;
}
function setupPreview() {
  const canvas = $("bikeView");
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    spinStart = [e.clientX, previewYaw];
  };
  canvas.onpointermove = (e) => {
    if (!spinStart) return;
    previewYaw = spinStart[1] + (e.clientX - spinStart[0]) * 0.021;
    previewDirty = true;
  };
  canvas.onlostpointercapture = () => (spinStart = null);
  for (const dir of [-1, 1])
    $(dir === 1 ? "bikeRight" : "bikeLeft").onclick = () => {
      previewYaw += (dir * Math.PI) / 4;
      previewDirty = true;
    };
  shop.onclose = () => {
    spinStart = null;
    styleBike();
  };
}
