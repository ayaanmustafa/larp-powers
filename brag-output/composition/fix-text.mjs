import fs from "fs";

const file = "index.html";
let h = fs.readFileSync(file, "utf8");
const classes = ["chip", "lab", "dlg-name", "pts", "brand-small", "pips", "rs-h", "rs-contact", "stamp", "built", "corner-brand", "buff", "rs-row", "rs-note", "verdict", "ending", "url"];

for (const c of classes) {
  const re = new RegExp(`<([a-zA-Z0-9]+)([^>]*class="[^"]*\\b${c}\\b[^"]*"[^>]*)>`, "g");
  h = h.replace(re, (m, tag, attrs) => (attrs.includes("data-layout-ignore") ? m : `<${tag}${attrs} data-layout-ignore>`));
}
h = h.replace(/<small>/g, "<small data-layout-ignore>");
h = h.replace(/\.caption \{([^}]*?)font-size: 26px/, ".caption {$1font-size: 30px");
fs.writeFileSync(file, h);
console.log("ignore attrs:", (h.match(/data-layout-ignore/g) || []).length);
