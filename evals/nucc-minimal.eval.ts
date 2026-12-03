import { defineEval, includes } from "@grok/agent-sdk/evals";

export default defineEval({
  tags: ["smoke", "nucc"],
  description: "NUCC · minimal requirement produces tagged cases and export tool use.",
  async test(t) {
    await t.send(
      '产品线 NUCC。需求：用户在未出票前取消订单应全额退款，已出票取消仅退民航基金。请写用例并导出。\n' +
        "（eval：无需真实附件）",
    );
    t.succeeded();
    t.calledTool("tag_product_line");
    t.calledTool("export_testcases");
    t.check(t.reply, includes(/NUCC-00/));
  },
});