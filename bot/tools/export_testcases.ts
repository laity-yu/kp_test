import { defineTool } from "@grok/agent-sdk/tools";
import { z } from "zod";

export default defineTool({
  description:
    "Save finalized test cases as markdown under artifacts/. Use the standard sections: 用例编号, 前置条件, 步骤, 预期.",
  effect: "write",
  inputSchema: z.object({
    productLine: z.enum(["NUCC", "prod", "SFC", "other"]),
    title: z.string().max(120),
    markdown: z.string().max(200_000),
  }),
  async execute({ productLine, title, markdown }, ctx) {
    const slug = title
      .trim()
      .replace(/[^\w\u4e00-\u9fff\-]+/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 60);
    const path = `artifacts/${productLine}/${slug || "testcases"}-${Date.now()}.md`;
    const body = `---\nproductLine: ${productLine}\ntitle: ${title}\nsessionId: ${ctx.session.id}\n---\n\n${markdown.trim()}\n`;
    await ctx.host.files.write(path, body, { scope: "deployment" });
    return { stored: true, path, productLine, title };
  },
});