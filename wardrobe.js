const wardrobe = document.createElement("dialog");
wardrobe.id = "wardrobe";
wardrobe.setAttribute("aria-labelledby", "lookTitle");
wardrobe.innerHTML = `
<div class="lookHead"><h2 id="lookTitle">Karakter</h2><button id="lookClose" aria-label="Batal">&#10005;</button></div>
<div id="studio">
<canvas id="modelView" width="460" height="460" aria-label="Geser untuk memutar karakter" tabindex="0"></canvas>
<div id="rotateBar"><button id="turnLeft" aria-label="Putar kiri">&#8630;</button><span>Geser 360&deg;</span><button id="turnRight" aria-label="Putar kanan">&#8631;</button></div>
</div>
<div id="lookControls"><div id="lookTabs"></div><div id="lookFields"></div></div>
<div id="lookActions"><button id="shuffleLook">Acak</button><button id="resetLook">Reset</button><button id="saveLook">Simpan</button></div>`;
game.append(wardrobe);
const editTabs = [
  ["Kepala", ["hair", "hairColor", "skin"]],
  ["Outfit", ["top", "upper", "bottom", "lower"]],
  ["Detail", ["shoe", "extra"]],
  ["Payung", ["rain"]],
];
const fieldNames = {
  hair: "Rambut",
  hairColor: "Warna rambut",
  skin: "Warna kulit",
  top: "Atasan",
  upper: "Warna atasan",
  bottom: "Bawahan",
  lower: "Warna bawahan",
  shoe: "Sepatu",
  extra: "Aksesori",
  rain: "Warna payung",
};
const namesDye = {
  rain: [
    "Kuning",
    "Hitam",
    "Putih",
    "Merah",
    "Biru",
    "Sage",
    "Merah muda",
    "Ungu",
    ...stories.map((q) => q.prize),
  ],
  hairColor: [
    "Hitam",
    "Cokelat",
    "Pirang",
    "Putih",
    "Merah muda",
    "Ungu",
    "Mint",
  ],
  upper: [
    "Krem",
    "Navy",
    "Putih",
    "Merah",
    "Biru",
    "Sage",
    "Merah muda",
    "Ungu",
  ],
  lower: [
    "Navy",
    "Denim",
    "Hitam",
    "Karamel",
    "Zaitun",
    "Krem",
    "Bata",
    "Ungu",
  ],
};
const modelView = $("modelView"),
  modelCtx = modelView.getContext("2d"),
  studioScene = new T.Scene(),
  lookCamera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 12);
studioScene.background = new T.Color(0x131e3b);
let draftLook,
  modelActor,
  lookAngle,
  lookTab = 0,
  dirtyLook = false,
  dragLook = null;
function rebuildLook() {
  modelActor?.dispose();
  modelActor = createTraveler(draftLook, studioScene);
  dirtyLook = true;
}
function openLook() {
  draftLook = { ...savedLook };
  lookAngle = -0.32;
  lookTab = 0;
  rebuildLook();
  listFields();
  wardrobe.showModal();
}
function renderLook() {
  if (!dirtyLook) return;
  dirtyLook = false;
  const withRain = lookTab === 3,
    size = withRain ? 1.36 : 1.04,
    center = withRain ? 1.1 : 0.86;
  lookCamera.left = lookCamera.bottom = -size;
  lookCamera.right = lookCamera.top = size;
  lookCamera.position.set(0, center + 1.05, 5);
  lookCamera.lookAt(0, center, 0);
  lookCamera.updateProjectionMatrix();
  modelActor(0, 0, lookAngle, withRain);
  // Borrow a square viewport only on changes. The editor never runs a second WebGL context.
  const side = Math.min(view.width, view.height, modelView.width);
  const cut = cutaway.value.z;
  cutaway.value.z = 0;
  renderer.setViewport(0, 0, side, side);
  renderer.render(studioScene, lookCamera);
  modelCtx.drawImage(
    view,
    0,
    view.height - side,
    side,
    side,
    0,
    0,
    modelView.width,
    modelView.height,
  );
  renderer.setViewport(0, 0, view.width, view.height);
  cutaway.value.z = cut;
}
wardrobe.onclose = () => {
  modelActor?.dispose();
  modelActor = null;
  dragLook = null;
  mirrorTick = -1;
  frames = 0;
  sampleStart = performance.now();
  wakeHUD();
};
$("lookClose").onclick = () => wardrobe.close();
$("saveLook").onclick = () => {
  let stored = true;
  try {
    localStorage.setItem(lookKey, JSON.stringify(draftLook));
  } catch {
    stored = false;
  }
  savedLook = { ...draftLook };
  animateTraveler.dispose();
  animateTraveler = createTraveler(savedLook);
  updateGear();
  wardrobe.close();
  say(
    stored
      ? "Karakter tersimpan"
      : "Penyimpanan diblokir. Berlaku selama sesi ini.",
    1900,
  );
};
$("shuffleLook").onclick = () => {
  for (const [key, values] of Object.entries(choicesLook)) {
    const ids = values.map((_, i) => i).filter((i) => wearable(key, i));
    draftLook[key] = ids[Math.floor(Math.random() * ids.length)];
  }
  rebuildLook();
  listFields();
};
$("resetLook").onclick = () => {
  lookAngle = -0.32;
  draftLook = cleanLook();
  rebuildLook();
  listFields();
};
function rotateLook(delta) {
  lookAngle += delta;
  dirtyLook = true;
}
$("turnLeft").onclick = () => rotateLook(-Math.PI / 4);
$("turnRight").onclick = () => rotateLook(Math.PI / 4);
modelView.onkeydown = (e) => {
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault();
    rotateLook(((e.key === "ArrowLeft" ? -1 : 1) * Math.PI) / 8);
  }
};
modelView.onpointerdown = (e) => {
  if (!e.isPrimary) return;
  modelView.setPointerCapture(e.pointerId);
  dragLook = { x: e.clientX, id: e.pointerId, width: modelView.clientWidth };
};
modelView.onpointermove = (e) => {
  if (e.pointerId !== dragLook?.id) return;
  rotateLook(((e.clientX - dragLook.x) * Math.PI * 2) / dragLook.width);
  dragLook.x = e.clientX;
};
modelView.onlostpointercapture = () => (dragLook = null);
editTabs.forEach(([name], index) => {
  const button = document.createElement("button");
  button.textContent = name;
  button.onclick = () => {
    lookTab = index;
    dirtyLook = true;
    listFields();
  };
  $("lookTabs").append(button);
});
function listFields() {
  const fields = $("lookFields");
  fields.replaceChildren();
  Array.from($("lookTabs").children).forEach((button, i) =>
    button.setAttribute("aria-pressed", i === lookTab),
  );
  for (const key of editTabs[lookTab][1]) {
    const line = document.createElement("div");
    const label = document.createElement("label");
    label.textContent = fieldNames[key];
    line.append(label);
    if (optionsLook[key]) {
      line.className = "pickStyle";
      const select = document.createElement("select");
      select.id = "style-" + key;
      label.htmlFor = select.id;
      optionsLook[key].forEach((name, i) => {
        if (wearable(key, i)) select.add(new Option(name, i));
      });
      select.value = draftLook[key];
      select.onchange = () => {
        draftLook[key] = +select.value;
        rebuildLook();
      };
      line.append(select);
    } else {
      const colors = document.createElement("div");
      colors.className = "lookColors";
      colors.setAttribute("role", "group");
      colors.setAttribute("aria-label", fieldNames[key]);
      dyes[key].forEach((col, i) => {
        if (key === "rain" && !dyeAvailable(i)) return;
        const chip = document.createElement("button");
        chip.title = namesDye[key]?.[i] || "Kulit " + (i + 1);
        chip.setAttribute("aria-label", chip.title);
        chip.setAttribute("aria-pressed", draftLook[key] === i);
        chip.style.setProperty(
          "--tone",
          "#" + col.toString(16).padStart(6, "0"),
        );
        chip.onclick = () => {
          draftLook[key] = i;
          rebuildLook();
          for (const item of colors.children)
            item.setAttribute("aria-pressed", item === chip);
        };
        colors.append(chip);
      });
      line.append(colors);
    }
    fields.append(line);
  }
  if (lookTab === 3) {
    const hint = document.createElement("p");
    hint.textContent = umbrellaEnabled
      ? "Payung otomatis ditutup saat berteduh."
      : "Payung sedang nonaktif. Buka lewat Menu > Payung.";
    fields.append(hint);
  }
  fields.scrollTop = 0;
}
