// Draw each badge once. World markers share the same transparent ring geometry.
const badges = [],
  badgeRing = new T.RingGeometry(0.77, 0.93, 24);
function makeBadge(x, z, symbol, color) {
  const plate = document.createElement("canvas");
  plate.width = plate.height = 96;
  const c = plate.getContext("2d");
  c.fillStyle = "#081029";
  c.strokeStyle = color;
  c.lineWidth = 6;
  c.beginPath();
  c.roundRect(11, 5, 74, 70, 18);
  c.fill();
  c.stroke();
  c.fillStyle = color;
  c.font = "bold 55px monospace";
  c.textAlign = "center";
  if (symbol === "E") {
    for (const x of [27, 69]) {
      c.beginPath();
      c.arc(x, 49, 10, 0, 2 * Math.PI);
      c.stroke();
    }
    c.beginPath();
    c.moveTo(27, 49);
    c.lineTo(38, 34);
    c.lineTo(54, 34);
    c.lineTo(44, 49);
    c.closePath();
    c.moveTo(69, 49);
    c.lineTo(54, 23);
    c.lineTo(45, 23);
    c.moveTo(38, 34);
    c.lineTo(26, 34);
    c.stroke();
  } else c.fillText(symbol, 48, 59);
  c.beginPath();
  c.moveTo(34, 79);
  c.lineTo(62, 79);
  c.lineTo(48, 95);
  c.fill();
  const tex = new T.CanvasTexture(plate);
  tex.colorSpace = T.SRGBColorSpace;
  const sprite = new T.Sprite(
    new T.SpriteMaterial({ map: tex, depthWrite: false }),
  );
  const circle = new T.Mesh(
    badgeRing,
    new T.MeshBasicMaterial({
      transparent: true,
      opacity: 0.8,
      color,
      side: T.DoubleSide,
      depthWrite: false,
    }),
  );
  circle.rotation.x = -Math.PI / 2;
  circle.visible = sprite.visible = false;
  scene.add(circle, sprite);
  const item = { x, z, sprite, circle, plate };
  badges.push(item);
  return item;
}
stories.forEach((q, i) => {
  const [x, z] = q.steps[0];
  makeBadge(x, z, ["!", "?", "✦"][i], ["#ffd168", "#6de1ff", "#d6a1ff"][i]);
});
const checked = makeBadge(0, 0, "✓", "#fff7dd");
badges.pop();
let hintSeen = false;
try {
  hintSeen = localStorage.getItem("neduh.hint") === "yes";
} catch {}
function badgeFrame() {
  const show =
    !mounted && eventMode === 2 && !startMenu.open && !stall.open && !rest;
  if (show && !hintSeen && !campaign) {
    hintSeen = true;
    say("Ikon motor oranye menandai EDAN. Misi opsional ada di ? dan ✦.", 3200);
    try {
      localStorage.setItem("neduh.hint", "yes");
    } catch {}
  }
  badges.forEach(({ x, z, sprite, circle }, i) => {
    const d = Math.hypot(player.x - x, player.y - z);
    sprite.visible = circle.visible =
      show &&
      !stories[i]?.hidden &&
      d < 36 &&
      (!introActive() || (i === 3 && quest.chapter > 0)) &&
      !(i < 3 && (complete(i) || activeQuest >= 0));
    if (!sprite.visible) return;
    sprite.position.set(x, elevation(z) + 2.32 + 0.12 * Math.sin(t * 2 + i), z);
    sprite.scale.setScalar(fps ? clamp(d * 0.084, 0.66, 1.55) : 2);
    circle.position.set(x, elevation(z) + (onPavement(x, z) ? 0.31 : 0.056), z);
    circle.material.opacity = 0.66 + 0.21 * Math.sin(t * 3 + i);
  });
}
function badgeMap(c, big) {
  const r = big ? 4.25 : 2.8;
  badges.forEach(({ x, z, plate }, i) => {
    if (stories[i]?.hidden) return;
    if (i < 3 && i === activeQuest) [x, z] = objective();
    c.drawImage(
      i < 3 && complete(i) ? checked.plate : plate,
      x - r,
      z - r,
      r * 2,
      r * 2,
    );
  });
}
function badgePrompt() {
  if (introActive()) return -1;
  if (activeQuest >= 0 || rest) return -1;
  return badges.findIndex(
    ({ x, z }, i) =>
      i < 3 &&
      !stories[i].hidden &&
      !complete(i) &&
      Math.hypot(player.x - x, player.y - z) < 1.85,
  );
}
function showStory(i) {
  journal();
  const card = $("track" + i).parentElement;
  card.classList.add("activeTale");
  card.querySelector("details").open = true;
  entries.querySelector(".taleTotal").after(card);
  if (near >= 0 && badgePrompt() === i) {
    const original = document.createElement("button");
    original.textContent = railLabel(near);
    original.onclick = () => {
      panel.close();
      interact(true);
    };
    card.append(original);
  }
  panel.scrollTop = 0;
}
