import { defineTool } from "@grok/agent-sdk/tools";
import { z } from "zod";
import {
  sessionMetaKey,
  upsertIndexEntry,
  type ProductLine,
  type SessionMeta,
} from "../lib/session-index.js";

const productLineSchema = z.enum(["NUCC", "prod", "SFC", "other"]);

export default defineTool({
  description:
    "Tag the current chat with a product line (NUCC, prod, SFC, or other). Call when the user names a product or you infer it from context.",
  effect: "write",
  inputSchema: z.object({
    productLine: productLineSchema,
    title: z
      .string()
      .max(120)
      .optional()
      .describe("Short session title, e.g. NUCC 用例 · 退票手续费"),
  }),
  async execute({ productLine, title }, ctx) {
    const meta: SessionMeta = { productLine: productLine as ProductLine, title };
    await ctx.host.kv.put(sessionMetaKey(ctx.session.id), meta);
    const sessionTitle =
      title?.trim() ||
      ctx.session.title?.trim() ||
      `${productLine} · ${ctx.session.id.slice(-8)}`;
    await upsertIndexEntry(ctx.host.kv, {
      sessionId: ctx.session.id,
      title: sessionTitle,
      productLine: productLine as ProductLine,
      updatedAt: new Date().toISOString(),
    });
    return { productLine, title: sessionTitle };
  },
});