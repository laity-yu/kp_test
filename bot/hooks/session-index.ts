import { defineHook } from "@grok/agent-sdk/hooks";
import {
  sessionMetaKey,
  upsertIndexEntry,
  type ProductLine,
  type SessionMeta,
} from "../lib/session-index.js";

function titleFromSession(ctx: {
  session: { title?: string; id: string };
}): string {
  const t = ctx.session.title?.trim();
  if (t && t.length > 0) return t.slice(0, 120);
  return `会话 ${ctx.session.id.slice(-8)}`;
}

export default defineHook({
  events: {
    async "message.received"(event, ctx) {
      if (ctx.session.purpose === "eval") return;
      const meta =
        ((await ctx.host.kv.get(sessionMetaKey(ctx.session.id))) as SessionMeta | null) ?? {
          productLine: "other" as ProductLine,
        };
      await upsertIndexEntry(ctx.host.kv, {
        sessionId: ctx.session.id,
        title: titleFromSession(ctx),
        productLine: meta.productLine,
        updatedAt: new Date().toISOString(),
      });
      void event;
    },
    async "turn.completed"(_event, ctx) {
      if (ctx.session.purpose === "eval") return;
      const meta =
        ((await ctx.host.kv.get(sessionMetaKey(ctx.session.id))) as SessionMeta | null) ?? {
          productLine: "other" as ProductLine,
        };
      await upsertIndexEntry(ctx.host.kv, {
        sessionId: ctx.session.id,
        title: titleFromSession(ctx),
        productLine: meta.productLine,
        updatedAt: new Date().toISOString(),
      });
    },
  },
});