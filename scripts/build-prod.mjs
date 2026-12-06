import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const ROOT = process.cwd();

function main() {
  execSync("npm.cmd run build", { stdio: "inherit" });

  const outDir = path.join(ROOT, "out");
  for (const target of ["preview", "preview.html", "preview.txt"]) {
    const p = path.join(outDir, target);
    if (fs.existsSync(p)) {
      fs.rmSync(p, { recursive: true, force: true });
    }
  }
  console.log("Production export complete (out/ contains zero experimental preview routes).");
}

main();
