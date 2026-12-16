const fs = require("fs"),
  read = (f) => fs.readFileSync(f, "utf8"),
  base = (f) => fs.readFileSync(f).toString("base64");
fs.mkdirSync("dist", { recursive: true });
for (const name of ["2.5D", "3D"]) {
  const is3 = name === "3D";
  const source = read(name + ".js")
    .replace("// WORLD", () =>
      is3
        ? read("world.js")
            .replace("// BLOCKS", () =>
              read("blocks.js").replace("// DISTRICTS", () =>
                read("districts.js"),
              ),
            )
            .replace("// NAVIGATION", () => read("nav.js"))
        : "",
    )
    .replace("// EXTRAS", () =>
      is3
        ? read("stage.js") + "\n" + read("atlas.js")
        : 'const plates=["data:image/jpeg;base64,' +
          base("concert.jpg") +
          '","data:image/jpeg;base64,' +
          base("festival.jpg") +
          '",city.src];\n' +
          read("square.js"),
    )
    .replace("// EVENTS", () => read("events.js") + "\n" + read("round.js"));
  const code = require("esbuild").buildSync({
    stdin: { contents: source, resolveDir: process.cwd() },
    bundle: true,
    minify: true,
    write: false,
  }).outputFiles[0].text;
  fs.writeFileSync(
    "dist/" + (is3 ? "3d" : "index") + ".html",
    read(name + ".html")
      .replace("/*MENU_STYLE*/", () => read("menu.css"))
      .replace("<!--MENU-->", () =>
        read("menu.html")
          .replace(
            "Jelajahi Tugu",
            is3 ? "Jelajahi kota · 8 distrik" : "Jelajahi Tugu",
          )
          .replace("EDITION", is3 ? "3D · v0.3" : name)
          .replace(
            "Coba versi OTHER →",
            is3 ? "Coba versi OTHER →" : "Kota luas · Jelajahi OTHER →",
          )
          .replace("OTHER", is3 ? "2.5D" : "3D")
          .replace("ALT", is3 ? "./index.html" : "./3d.html"),
      )
      .replace("/*GAME*/", () => code)
      .replace("CITYDATA", base("city.jpg"))
      .replace("FONTDATA", base("pixel.woff2"))
      .replace(
        "FONTLICENSE",
        () => read("FONT-LICENSE.txt") + "\n" + read("THREE-LICENSE.txt"),
      ),
  );
}
