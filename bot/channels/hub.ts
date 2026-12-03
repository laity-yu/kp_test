import { defineChannel, GET, POST } from "@grok/agent-sdk/channels";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import {
  filterByProductLine,
  readIndex,
  type ProductLine,
} from "../lib/session-index.js";

const hubDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../public/hub");
const indexHtml = readFileSync(path.join(hubDir, "index.html"), "utf8");

const productLineQuery = z.enum(["all", "NUCC", "prod", "SFC", "other"]);

export default defineChannel({
  routes: [
    GET("/", {
      description: "Product testing hub UI (sidebar + chat MVP)",
      querySchema: z.object({}),
      handler: async () =>
        new Response(indexHtml, {
          headers: {
            "content-type": "text/html; charset=utf-8",
            "cache-control": "no-store",
          },
        }),
    }),
    GET("/session-index", {
      description: "Session index with product-line tags (hub sidebar)",
      querySchema: z.object({
        productLine: productLineQuery.optional(),
      }),
      handler: async (_req, { query, host }) => {
        const entries = await readIndex(host.kv);
        const line = (query.productLine ?? "all") as ProductLine | "all";
        return Response.json({
          ok: true,
          sessions: filterByProductLine(entries, line),
        });
      },
    }),
    POST("/ingest", {
      description: "Start or continue a hub chat with optional pasted uploads",
      bodySchema: z.object({
        message: z.string().min(1),
        productLine: z.enum(["NUCC", "prod", "SFC", "other"]).optional(),
        title: z.string().max(120).optional(),
        continuationToken: z.string().optional(),
        files: z
          .array(
            z.object({
              name: z.string().max(200),
              content: z.string().max(400_000),
            }),
          )
          .max(5)
          .optional(),
      }),
      handler: async (_request, route) => {
        const { message, productLine, title, continuationToken, files } = route.body;
        let body = message;
        if (files && files.length > 0) {
          const blocks = files.map(
            (f) => `\n\n--- 附件: ${f.name} ---\n${f.content.slice(0, 100_000)}`,
          );
          body = `${message}${blocks.join("")}`;
        }
        const prefix =
          productLine !== undefined ? `[产品线: ${productLine}] ` : "";
        route.waitUntil(
          (async () => {
            await route.send(`${prefix}${body}`, {
              continuationToken,
              title: title ?? (productLine ? `${productLine} 用例` : undefined),
            });
            if (productLine) {
              await route.callTool("tag_product_line", {
                productLine,
                title: title ?? `${productLine} 用例`,
              });
            }
          })(),
        );
        return new Response(null, { status: 202 });
      },
    }),
  ],
});