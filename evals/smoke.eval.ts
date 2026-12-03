import { defineEval, includes } from "@grok/agent-sdk/evals";

export default defineEval({
  tags: ["smoke"],
  description: "Tags a prod-line session and mentions test structure.",
  async test(t) {
    await t.send("这是 prod 线：登录页需要支持短信验证码。先打产品线标签，再给两条用例大纲。");
    t.succeeded();
    t.calledTool("tag_product_line");
    t.check(t.reply, includes(/prod|用例|步骤/));
  },
});