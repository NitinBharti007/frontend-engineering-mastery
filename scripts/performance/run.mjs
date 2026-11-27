import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const config = fileURLToPath(new URL("./config.cjs", import.meta.url));
const cli = process.env.FEM_LHCI_BIN;
if (!cli) throw Error("Set FEM_LHCI_BIN to the installed Lighthouse CI CLI entrypoint.");
const destination = resolve(process.env.FEM_PERF_ROOT || "performance-reports/current");
const baseline = process.argv.includes("--baseline");
const mode = process.env.FEM_PERF_MODE || "full";
if (!["quick", "full"].includes(mode)) throw Error("Invalid performance mode");
if (baseline && mode !== "full") throw Error("Baseline requires full mode");
let failed = false;
for (const profile of mode === "quick" ? ["mobile"] : ["mobile", "desktop"]) {
  const output = resolve(destination, profile);
  mkdirSync(output, { recursive: true });
  rmSync(".lighthouseci", { recursive: true, force: true });
  const env = {
    ...process.env,
    // Public performance lab, no live account credentials.
    NEXT_PUBLIC_SUPABASE_URL: "",
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "",
    AUTH_SITE_URL: "",
    FEM_PERF_PROFILE: profile,
    FEM_PERF_OUTPUT: output,
  };
  for (const command of ["collect", "assert", "upload"]) {
    if (baseline && command === "assert") continue;
    const result = spawnSync(process.execPath, [cli, command, "--config=" + config], {
      env,
      stdio: "inherit",
    });
    if (result.status !== 0) {
      failed = true;
      if (command === "collect") break;
    }
  }
}
if (failed) process.exitCode = 1;
