import { execSync } from "child_process";
import { existsSync, readFileSync, writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const UPDATE_STAMP = join(ROOT, ".last-update");
const CHECK_INTERVAL = 86400;

function needsUpdate() {
  if (!existsSync(UPDATE_STAMP)) return true;
  const last = parseInt(readFileSync(UPDATE_STAMP, "utf8").trim(), 10) || 0;
  return Date.now() / 1000 - last >= CHECK_INTERVAL;
}

function doUpdate() {
  try {
    execSync("node ./scripts/update.mjs", {
      cwd: ROOT,
      stdio: "ignore",
      timeout: 30000,
    });
    writeFileSync(UPDATE_STAMP, String(Math.floor(Date.now() / 1000)));
  } catch {}
}

export default function piMotionStudioExtension(pi) {
  pi.registerCommand("motion-update", {
    description: "Force-update Motion Studio MCP to latest version",
    handler: async () => {
      doUpdate();
      return "Motion Studio MCP updated.";
    },
  });

  if (needsUpdate()) {
    doUpdate();
  }
}
