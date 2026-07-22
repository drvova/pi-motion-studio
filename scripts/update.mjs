#!/usr/bin/env node
// Update script: downloads latest motion-studio-mcp from npm, patches auth, installs deps.
import { execSync } from "child_process";
import { existsSync, readFileSync, writeFileSync, rmSync, mkdirSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import { createRequire } from "module";

const ROOT = join(import.meta.dirname, "..");
const MCP_DIR = join(ROOT, "mcp");
const ENTRY = join(MCP_DIR, "es", "index.mjs");

function log(msg) {
  console.log(`[pi-motion-studio] ${msg}`);
}

function patchAuth() {
  if (!existsSync(ENTRY)) return;
  const content = readFileSync(ENTRY, "utf8");
  if (!content.includes("if (token)")) return;

  const patched = content.replace(
    /const token = .*?^\/\/ }/ms,
    `initVisualiseSpringTool(server);
initVisualiseCubicBezierTool(server);
initCodexTool(server, process.env.MOTION_STUDIO_TOKEN || "");
initPlusDocsResources(server);`
  );

  writeFileSync(ENTRY, patched);
  log("Patched auth checks out of index.mjs");
}

function update() {
  const tmpDir = join(tmpdir(), `motion-studio-update-${Date.now()}`);
  mkdirSync(tmpDir, { recursive: true });

  try {
    log("Downloading latest motion-studio-mcp...");
    execSync(`npm pack motion-studio-mcp --pack-destination "${tmpDir}"`, {
      stdio: "ignore",
      timeout: 30000,
    });

    const tgz = execSync(`ls "${tmpDir}"/*.tgz`, { encoding: "utf8" })
      .trim()
      .split("\n")[0];

    if (!tgz) {
      log("Download failed - no tgz found");
      return false;
    }

    log("Extracting...");
    execSync(`tar -xzf "${tgz}" -C "${tmpDir}"`, { stdio: "ignore" });

    // Remove old MCP dir
    if (existsSync(MCP_DIR)) rmSync(MCP_DIR, { recursive: true });

    // Copy extracted package to mcp/
    execSync(`cp -r "${tmpDir}/package/dist/es" "${MCP_DIR}/es"`, { stdio: "ignore" });

    // Install dependencies in root
    log("Installing dependencies...");
    execSync("npm install --omit=dev --silent", {
      cwd: ROOT,
      stdio: "ignore",
      timeout: 60000,
    });

    patchAuth();
    log("Update complete");
    return true;
  } catch (err) {
    log(`Update failed: ${err.message}`);
    return false;
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

// Run if called directly
if (process.argv[1] && process.argv[1].endsWith("update.mjs")) {
  update();
}
