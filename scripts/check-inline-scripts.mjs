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
    const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
      .filter(match => !/\bsrc\s*=/.test(match[1]));

    if (!scripts.length) {
      console.error(`FAIL ${file}: no inline script blocks found`);
      failed = true;
      continue;
    }

    scripts.forEach((match, index) => {
      const isModule = /\btype\s*=\s*["']module["']/i.test(match[1]);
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


const customerHtml = fs.readFileSync("index.html", "utf8");
const adminHtml = fs.readFileSync("admin/index.html", "utf8");
const structuralChecks = [
  ["customer service-area selector", customerHtml.includes('id="customerLocationPicker"')],
  ["area selection is optional for browsing", /if\(!selectedCustomerAreaId\)return true/.test(customerHtml) && !/customerCoverageEnabled&&!selectedCustomerAreaId\)return \[\]/.test(customerHtml)],
  ["customer service detail photos", /serviceImages:\s*Array\.isArray\(service\.serviceImages\)/.test(customerHtml)],
  ["customer covered / not-covered details", /covered:\s*Array\.isArray\(service\.covered\)/.test(customerHtml) && /notCovered:\s*Array\.isArray\(service\.notCovered\)/.test(customerHtml)],
  ["promotional posters after eighth service", /position\s*===\s*7/.test(customerHtml) || /index\s*===\s*7/.test(customerHtml)],
  ["admin service-area management", adminHtml.includes('id="saveLocationAreaButton"')],
  ["admin service detail photo upload", adminHtml.includes('id="serviceDetailImages"')],
  ["admin poster management", adminHtml.includes('id="savePromoPosterButton"')],
  ["admin notification management", adminHtml.includes('id="saveNotificationButton"')],
  ["unified Bookings & Orders navigation", /Bookings\s*&amp;\s*Orders|Bookings\s*&\s*Orders/.test(adminHtml)],
  ["Cart UI remains removed", !/Add to Cart|View Cart|Open Cart/i.test(customerHtml)],
  ["Customer Login / Skip / OTP flow remains removed", !/customerLoginScreen|customerLoginPhone|customerSkipLogin|customerOtpContinue|openCustomerLogin|OTP Login|OTP service setup/i.test(customerHtml)],
  ["Customer header has no Login button", !/id="accountLogin"|>Login<\/button>/i.test(customerHtml)]
];
for (const [name, passed] of structuralChecks) {
  console.log(`${passed ? "PASS" : "FAIL"} ${name}`);
  if (!passed) failed = true;
}

if (failed) process.exit(1);
console.log("All ShebaMate inline JavaScript syntax checks passed.");
