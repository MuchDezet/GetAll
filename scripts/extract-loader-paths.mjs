import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const xmlPath = path.join(__dirname, "../app/components/Paths/path");
const outPath = path.join(__dirname, "../app/components/Paths/index.ts");

const xml = fs.readFileSync(xmlPath, "utf8");
const paths = [];
const re = /<path\s+([^>]+)>/gi;
let m;
while ((m = re.exec(xml)) !== null) {
  const attrs = m[1];
  const dM = attrs.match(/d\s*=\s*"([^"]*)"/i);
  const fillM = attrs.match(/fill\s*=\s*"([^"]*)"/i);
  const transformM = attrs.match(/transform\s*=\s*"([^"]*)"/i);
  if (dM) {
    paths.push({
      d: dM[1],
      fill: fillM ? fillM[1] : "#1a1a1a",
      transform: transformM ? transformM[1] : "",
    });
  }
}

if (!paths.length) {
  console.error("No paths found");
  process.exit(1);
}

const lines = [
  "// Sumber: app/components/Paths/path — regenerate: node scripts/extract-loader-paths.mjs",
  "export type LoaderPathItem = { d: string; transform: string; fill: string };",
  "",
  "export const logoPaths: LoaderPathItem[] = [",
];

for (const p of paths) {
  lines.push("  {");
  lines.push(`    d: ${JSON.stringify(p.d)},`);
  lines.push(`    transform: ${JSON.stringify(p.transform)},`);
  lines.push(`    fill: ${JSON.stringify(p.fill)},`);
  lines.push("  },");
}

lines.push("];");
lines.push("");

fs.writeFileSync(outPath, lines.join("\n"), "utf8");
console.log("Wrote", paths.length, "paths to", outPath);
