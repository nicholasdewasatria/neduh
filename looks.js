const optionsLook = {
  hair: [
    "Pendek",
    "Comma",
    "Acak bertekstur",
    "Bob",
    "Panjang",
    "Ekor kuda",
    "Cepak",
  ],
  top: [
    "Hoodie",
    "Kaus longgar",
    "Jaket varsity",
    "Flanel",
    "Jas hujan",
    "Sweater",
    "Batik",
  ],
  bottom: ["Jeans", "Kargo", "Celana pendek", "Chino", "Rok panjang"],
  shoe: ["Sneakers", "Boots", "Sandal", "Sepatu sekolah"],
  extra: [
    "Selempang",
    "Ransel",
    "Headphone",
    "Kacamata",
    "Kupluk",
    "Tanpa aksesori",
  ],
};
const dyes = {
  hairColor: [
    0x251d2c, 0x85422d, 0xf5c26f, 0xeae6eb, 0xeaaebf, 0xb0a1ed, 0x81c9c2,
  ],
  skin: [0xf2aa78, 0xffd5b8, 0xe69460, 0xb66d46, 0x894834, 0x5c3228],
  upper: [
    0xffe2ad, 0x30304a, 0xf3f4fc, 0xc84a46, 0x588ddd, 0x76a994, 0xef989e,
    0x9377c4,
  ],
  lower: [
    0x29304a, 0x526c99, 0x171823, 0xcd9d76, 0x96a682, 0xede1cc, 0xaa604e,
    0x906b9c,
  ],
  rain: [
    0xffbf17, 0x393746, 0xf8f3e6, 0xf3484a, 0x4a93f9, 0x83c596, 0xff98be,
    0xa589ff,
  ],
};
dyes.rain.push(...stories.map((q) => q.color));
const choicesLook = { ...optionsLook, ...dyes };
function cleanLook(value) {
  const result = {};
  for (const [key, items] of Object.entries(choicesLook)) {
    const i = value?.[key];
    result[key] =
      Number.isInteger(i) &&
      i >= 0 &&
      i < items.length &&
      (key !== "rain" || dyeAvailable(i))
        ? i
        : 0;
  }
  return result;
}
const lookKey = "neduh.look.v1";
let savedLook = cleanLook();
try {
  savedLook = cleanLook(JSON.parse(localStorage.getItem(lookKey)));
} catch {}
function tone(hex, factor) {
  return new T.Color(hex).multiplyScalar(factor).getHex();
}
