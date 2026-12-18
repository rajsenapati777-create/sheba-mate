import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const files = ["index.html", "admin/index.html"];
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "shebamate-syntax-"));
let failed = false;

try {
  for (const file of files) {
    const html = fs.readFileSync(file, "utf8");
    const scripts = [...html.matchAll(/<script\\b([^>]*)>([\\s\\S]*?)<\\/script>/gi)]
      .filter(match => !/\\bsrc\\s*=/.test(match[1]));

    if (!scripts.length) {
      console.error(`FAIL ${file}: no inline script blocks found`);
      failed = true;
      continue;
    }

    scripts.forEach((match, index) => {
      const isModule = /\\btype\\s*=\\s*["']module["']/i.test(match[1]);
      const extension = isModule ? "mjs" : "js";
      const tempFile = path.join(tempDir, `${path.basename(file)}-${index + 1}.${extension}`);
      fs.writeFileSync(tempFile, match[2]);
      const result = spawnSync(process.execPath, ["--check", tempFile], { encoding: "utf8" });
      if (result.status !== 0) {
        console.error(`FAIL ${file} inline script #${index + 1}`);
        process.stderr.write(result.stderr || result.stdout || "Syntax check failed.\\n");
        failed = true;
      } else {
        console.log(`PASS ${file} inline script #${index + 1}`);
      }
    });
  }
} finally {
  fs.rmSync(tempDir, { recursive: true, force: true });
}

if (failed) process.exit(1);
console.log("All ShebaMate inline JavaScript syntax checks passed.");
