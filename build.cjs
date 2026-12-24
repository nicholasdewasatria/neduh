const fs = require("fs"),
  read = (f) => fs.readFileSync(f, "utf8"),
  base = (f) => fs.readFileSync(f).toString("base64");
fs.mkdirSync("dist", { recursive: true });
fs.copyFileSync("peta-jakal.html", "dist/peta-jakal.html");
const assets = [
  "manifest.webmanifest",
  "icon-180.png",
  "icon-192.png",
  "icon-512.png",
];
for (const file of assets) fs.copyFileSync(file, "dist/" + file);
fs.writeFileSync(
  "dist/peer-155.js",
  "/*!\n" +
    read("node_modules/peerjs/LICENSE") +
    "\n*/\n" +
    read("node_modules/peerjs/dist/peerjs.min.js").replace(
      /\/\/# sourceMappingURL=.*/g,
      "",
    ),
);
for (const name of ["2.5D", "3D"]) {
  const is3 = name === "3D";
  const source = read(name + ".js")
    .replace("// WORLD", () =>
      is3
        ? (read("night-sky.js") + "\n" + read("world.js"))
            .replace(
              "// TRAVELER",
              () =>
                read("missions-data.js") +
                "\n" +
                read("looks.js") +
                "\n" +
                read("traveler.js"),
            )
            .replace("/*ROAD*/", () => read("rain-road.glsl"))
            .replace("// BLOCKS", () =>
              read("blocks.js").replace("// DISTRICTS", () =>
                read("districts.js"),
              ),
            )
            .replace(
              "// LANDMARKS",
              () =>
                read("jakal.js").replace("JAKAL_DATA", () =>
                  read("jakal.json"),
                ) +
                "\n" +
                read("corridor.js") +
                "\n" +
                read("landmarks.js") +
                "\n" +
                read("platform.js").replace("PA_CLIPS", () =>
                  JSON.stringify(
                    ["masuk", "tiba", "berangkat"].map((id) =>
                      base("peron-" + id + ".mp3"),
                    ),
                  ),
                ),
            )
            .replace(
              "// NAVIGATION",
              () =>
                read("north.js") +
                "\n" +
                read("links.js") +
                "\n" +
                read("highlands.js") +
                "\n" +
                read("warung.js") +
                "\n" +
                read("kampung.js") +
                "\n" +
                read("summit.js") +
                "\n" +
                read("coast.js") +
                "\n" +
                read("roadsides.js") +
                "\n" +
                read("jakal-places.js") +
                "\n" +
                read("student.js") +
                "\n" +
                read("spbu.js") +
                "\n" +
                read("nav.js"),
            )
        : "",
    )
    .replace("// EXTRAS", () =>
      is3
        ? read("magic.js") +
          "\n" +
          read("ambience.js") +
          "\n" +
          read("shop.js") +
          "\n" +
          read("cafe.js") +
          "\n" +
          read("stall.js") +
          "\n" +
          read("street.js") +
          "\n" +
          read("umbrella.js") +
          "\n" +
          read("stage.js") +
          "\n" +
          read("atlas.js")
        : 'const plates=["data:image/jpeg;base64,' +
          base("concert.jpg") +
          '","data:image/jpeg;base64,' +
          base("festival.jpg") +
          '",city.src];\n' +
          read("square.js"),
    )
    .replace("// EVENTS", () => read("events.js") + "\n" + read("round.js"));
  const code = require("esbuild").buildSync({
    stdin: {
      contents: is3
        ? source +
          "\n" +
          read("camera-menu.js") +
          "\n" +
          read("hud.js") +
          "\n" +
          read("wardrobe.js") +
          "\n" +
          read("missions.js") +
          "\n" +
          read("signs.js") +
          "\n" +
          read("edan.js") +
          "\n" +
          read("midnight.js") +
          "\n" +
          read("edan-rewards.js") +
          "\n" +
          read("journeys.js") +
          "\n" +
          read("convoy.js") +
          "\n" +
          read("handlebar.js") +
          "\n" +
          read("night-road.js") +
          "\n" +
          read("cruise.js") +
          "\n" +
          read("gps.js") +
          "\n" +
          read("wallet.js") +
          "\n" +
          read("campaign.js") +
          "\n" +
          read("jobs.js") +
          "\n" +
          read("guidance.js") +
          "\n" +
          read("moments.js") +
          "\n" +
          read("living.js") +
          "\n" +
          read("race-career.js") +
          "\n" +
          read("race-modes.js") +
          "\n" +
          read("race-road.js") +
          "\n" +
          read("sprint.js") +
          "\n" +
          read("motorcycles.js") +
          "\n" +
          read("workshop.js") +
          "\n" +
          read("garage.js") +
          "\n" +
          read("after-class.js") +
          "\n" +
          read("sports-court.js") +
          "\n" +
          read("sports-play.js") +
          "\n" +
          read("badminton.js") +
          "\n" +
          read("basketball.js") +
          "\n" +
          read("sports-shop.js") +
          "\n" +
          read("room.js") +
          "\n" +
          read("five-rules.js") +
          "\n" +
          read("five-court.js") +
          "\n" +
          read("five.js") +
          "\n" +
          read("team-online.js") +
          "\n" +
          read("duel-online.js")
        : source,
      resolveDir: process.cwd(),
    },
    bundle: true,
    minify: true,
    write: false,
  }).outputFiles[0].text;
  fs.writeFileSync(
    "dist/" + (is3 ? "3d" : "index") + ".html",
    read(name + ".html")
      .replace(
        '<link rel=icon href="data:,">',
        `<meta name="theme-color" content="#06081a">
<link rel="manifest" href="./manifest.webmanifest">
<link rel="icon" href="./icon-192.png">
<link rel="apple-touch-icon" href="./icon-180.png">`,
      )
      .replace(
        "/*MENU_STYLE*/",
        () => read("menu.css") + (is3 ? read("landing.css") : ""),
      )
      .replace("<!--MENU-->", () =>
        read("menu.html")
          .replace(
            "Jelajahi Tugu",
            is3 ? "Jelajahi kota · 10 distrik" : "Jelajahi Tugu",
          )
          .replace("EDITION", is3 ? "3D · v0.6" : name)
          .replace(
            "Coba versi OTHER →",
            is3 ? "Coba versi OTHER →" : "Kota luas · Jelajahi OTHER →",
          )
          .replace("OTHER", is3 ? "2.5D" : "3D")
          .replace("ALT", is3 ? "./index.html" : "./3d.html"),
      )
      .replace("/*HUD_STYLE*/", () =>
        is3
          ? read("hud.css") +
            read("wardrobe.css") +
            read("missions.css") +
            read("edan.css") +
            read("city.css") +
            read("sprint.css") +
            read("garage.css") +
            read("sports.css") +
            read("five.css")
          : "",
      )
      .replace("/*GAME*/", () => code)
      .replace(
        "</html>",
        () => "<script>" + read("pwa.js") + "</script></html>",
      )
      .replace("CITYDATA", base("city.jpg"))
      .replace("FONTDATA", base("pixel.woff2"))
      .replace(
        "FONTLICENSE",
        () => read("FONT-LICENSE.txt") + "\n" + read("THREE-LICENSE.txt"),
      ),
  );
}
const files = [...assets, "index.html", "3d.html"];
const hash = require("node:crypto").createHash("sha256").update(read("sw.js"));
for (const file of files) hash.update(fs.readFileSync("dist/" + file));
fs.writeFileSync(
  "dist/sw.js",
  read("sw.js")
    .replace("__REVISION__", hash.digest("hex").slice(0, 16))
    .replace("__FILES__", JSON.stringify(files)),
);

// Fail the build when a manifest entry points outside the offline package.
const manifest = JSON.parse(read("dist/manifest.webmanifest"));
const resources = [
  manifest.start_url,
  ...manifest.icons.map((icon) => icon.src),
  ...manifest.shortcuts.map((item) => item.url),
];
for (const url of resources) {
  if (!url.startsWith("./") || !files.includes(url.slice(2))) {
    throw new Error("Missing offline resource " + url);
  }
}
