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
// Start receiving messages on stdin and sending messages on stdout
const transport = new StdioServerTransport();
await server.connect(transport);
