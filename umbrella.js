// The foreground has its own projection to keep the grip in reach on narrow screens.
const rigScene = new T.Scene(),
  rigCam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 8);
rigCam.position.z = 4;
const canopy = new T.Group();
rigScene.add(canopy);
for (let i = 0; i < 8; i++) {
  const a = (i - 4) * 0.31,
    b = a + 0.31;
  const rim = (x) => 0.829 + x * x * 0.099;
  const panel = new T.BufferGeometry();
  const points = [
    a,
    rim(a),
    0,
    a + 0.155,
    rim(a + 0.155) + 0.021,
    0,
    b,
    rim(b),
    0,
    0,
    1.59,
    -0.8,
  ];
  panel.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  panel.setIndex([0, 1, 3, 1, 2, 3]);
  canopy.add(
    new T.Mesh(
      panel,
      new T.MeshBasicMaterial({
        color: [0xd07606, 0xffad08, 0xf89500, 0xe48100][i % 4],
        side: T.DoubleSide,
      }),
    ),
  );
  const rib = new T.Mesh(
    new T.BoxGeometry(0.009, 0.72, 0.008),
    new T.MeshBasicMaterial({ color: 0x633318 }),
  );
  rib.rotation.z = Math.atan2(a, 0.76) * 0.68;
  rib.position.set(
    a - Math.sin(rib.rotation.z) * 0.36,
    rim(a) + Math.cos(rib.rotation.z) * 0.36,
    0.02,
  );
  canopy.add(rib);
  box(a, rim(a) - 0.015, 0.025, 0.018, 0.022, 0.02, 0xffde80);
}
batch(canopy);
const grip = new T.Group();
rigScene.add(grip);
box(0, -0.98, 0, 0.044, 2.14, 0.05, 0x37212a);
box(-0.021, -0.98, 0.028, 0.008, 2.14, 0.01, 0xa06432);
box(0.067, -1.26, 0.025, 0.26, 0.61, 0.29, 0x26356b);
box(0.067, -0.84, 0.03, 0.27, 0.1, 0.3, 0x435690);
box(0.035, -0.74, 0.01, 0.19, 0.295, 0.18, 0xe28b55);
for (let i = 0; i < 4; i++)
  box(-0.023, -0.71 + 0.066 * i, 0.117, 0.153, 0.062, 0.092, 0xf6aa65);
box(0.06, -0.622, 0.18, 0.09, 0.18, 0.084, 0xffb66c);
const handModel = batch(grip);
function updateGear() {
  const { skin, rain, upper, top } = savedLook;
  for (let i = 0; i < 8; i++)
    canopy.children[i * 2].material.color.set(
      rain
        ? tone(dyes.rain[rain], [0.55, 0.95, 0.78, 0.65][i % 4])
        : [0xd07606, 0xffad08, 0xf89500, 0xe48100][i % 4],
    );
  const fabric =
    top === 2
      ? white
      : top === 1 || top === 6
        ? dyes.skin[skin]
        : dyes.upper[upper];
  for (let i = 2; i < handModel.count; i++)
    handModel.setColorAt(
      i,
      new T.Color(i < 4 ? fabric : dyes.skin[skin]).multiplyScalar(
        i === 2 || i === 4 ? 0.68 : 1,
      ),
    );
  handModel.instanceColor.needsUpdate = true;
}
updateGear();
function drawUmbrella() {
  const stride = Math.sin(player.phase);
  const size = Math.min(1, (W / H) * 1.32);
  rigCam.left = -W / H;
  rigCam.right = W / H;
  rigCam.updateProjectionMatrix();
  grip.scale.set(size, 1, size);
  grip.position.x =
    (W / H) *
      (W < H
        ? 0.7 +
          0.23 *
            clamp(
              1 - Math.hypot(player.x - campusX - 5, player.y - campusZ) / 5,
              0,
              1,
            )
        : 0.84) +
    0.012 * stride;
  grip.rotation.z = 0.076;
  canopy.scale.x = W / H;
  canopy.position.y = 0.006 * Math.sin(t * 1.6) + 0.011 * stride;
  renderer.autoClear = false;
  renderer.clearDepth();
  renderer.render(rigScene, rigCam);
  renderer.autoClear = true;
}
