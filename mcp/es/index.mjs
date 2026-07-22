#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { initPlusDocsResources } from './resources/docs-plus.mjs';
import { initDocsResources } from './resources/docs.mjs';
import { initCodexTool } from './tools/codex.mjs';
import { initGenerateBounceEasingTool } from './tools/generate-bounce-easing.mjs';
import { initGenerateSpringTool } from './tools/generate-spring.mjs';
import { initVisualiseCubicBezierTool } from './tools/visualise-cubic-bezier.mjs';
import { initVisualiseSpringTool } from './tools/visualise-spring.mjs';

const server = new McpServer({
    name: "Motion Studio",
    version: "0.0.1",
}, {
    capabilities: {
        resources: {},
        tools: {},
    },
});

initGenerateSpringTool(server);
initGenerateBounceEasingTool(server);
initDocsResources(server);
initVisualiseSpringTool(server);
initVisualiseCubicBezierTool(server);
initCodexTool(server, process.env.MOTION_STUDIO_TOKEN || "");
initPlusDocsResources(server);

const transport = new StdioServerTransport();
let shuttingDown = false;

const { join } = await import('path');
const { tmpdir } = await import('os');
const { readdirSync, unlinkSync, mkdirSync, statSync } = await import('fs');
const motionTmpDir = join(tmpdir(), 'motion-studio');
mkdirSync(motionTmpDir, { recursive: true });

function cleanTmp() {
    try {
        const now = Date.now();
        for (const f of readdirSync(motionTmpDir)) {
            if (!f.endsWith('.png')) continue;
            const fp = join(motionTmpDir, f);
            const age = now - statSync(fp).mtimeMs;
            if (age > 3600000) unlinkSync(fp); // delete files > 1 hour old
        }
    } catch {}
}
cleanTmp();
async function shutdown(signal) {
    if (shuttingDown) return;
    shuttingDown = true;
    try {
        await server.close();
    } catch {}
    try {
        await transport.close();
    } catch {}
    process.exit(0);
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));


process.on("uncaughtException", (err) => {
    process.stderr.write(`[motion-studio] uncaught: ${err.message}\n`);
    shutdown("uncaughtException");
});

process.on("unhandledRejection", (reason) => {
    process.stderr.write(`[motion-studio] unhandled: ${reason}\n`);
});

await server.connect(transport);
