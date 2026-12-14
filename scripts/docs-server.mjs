// Minimal stdio MCP server exposing the project docs (README and ISSUES).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { record, root } from "./run-log.mjs";

// stdout carries the protocol, so log to stderr.
console.error(`[project-docs] listening on stdio, instance ${record("L5", "mcp-start")}`);

const docs = { readme: "README.md", issues: "ISSUES.md" };

const handlers = {
  initialize: (params) => ({
    protocolVersion: params?.protocolVersion ?? "2025-06-18",
    capabilities: { tools: {} },
    serverInfo: { name: "project-docs", version: "0.1.0" },
  }),
  ping: () => ({}),
  "tools/list": () => ({
    tools: [
      {
        name: "read_doc",
        description: "Read a project document",
        inputSchema: {
          type: "object",
          properties: { name: { type: "string", enum: Object.keys(docs) } },
          required: ["name"],
        },
      },
    ],
  }),
  "tools/call": (params) => {
    const name = params?.arguments?.name;
    const known = params?.name === "read_doc" && Object.hasOwn(docs, name);
    const text = known ? readFileSync(join(root, docs[name]), "utf8") : "Unknown document";
    return { content: [{ type: "text", text }], isError: !known };
  },
};

createInterface({ input: process.stdin }).on("line", (line) => {
  let message;
  try {
    message = JSON.parse(line);
  } catch {
    return;
  }
  if (message.id === undefined) return;
  const handler = Object.hasOwn(handlers, message.method) ? handlers[message.method] : null;
  const reply = handler
    ? { result: handler(message.params) }
    : { error: { code: -32601, message: "Method not found" } };
  console.log(JSON.stringify({ jsonrpc: "2.0", id: message.id, ...reply }));
});
