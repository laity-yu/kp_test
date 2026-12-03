import { defineTool } from "@grok/agent-sdk/tools";
import { z } from "zod";

const MAX_BYTES = 512_000;

export default defineTool({
  description:
    "Store an uploaded requirement or PRD snippet under uploads/ for this session. Do not store secrets, tokens, or production credentials.",
  effect: "write",
  inputSchema: z.object({
    filename: z.string().max(200).describe("Original filename, e.g. prd.md"),
    content: z.string().max(MAX_BYTES).describe("UTF-8 text content (redact secrets first)"),
    note: z.string().max(500).optional().describe("One-line note about the file"),
  }),
  async execute({ filename, content, note }, ctx) {
    const safeName = filename.replace(/[^\w.\-]+/g, "_").replace(/^\.+/, "");
    const path = `uploads/${ctx.session.id}/${Date.now()}-${safeName}`;
    await ctx.host.files.write(path, content, { scope: "deployment" });
    return {
      stored: true,
      path,
      bytes: new TextEncoder().encode(content).length,
      note: note ?? null,
    };
  },
});