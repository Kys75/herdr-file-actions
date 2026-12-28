import test from "node:test";
import assert from "node:assert/strict";
import { candidates, selectedText, canOpen, previewType } from "../mods/file-actions/paths.js";

test("try the literal name first and keep internal punctuation", () => {
  assert.deepEqual(candidates("现有资料.rar，"), ["现有资料.rar，", "现有资料.rar"]);
  assert.deepEqual(candidates("现有资料.rar,"), ["现有资料.rar,", "现有资料.rar"]);
  assert.equal(candidates("报告：第一阶段.md、").at(-1), "报告：第一阶段.md");
  assert.equal(candidates("./报告/实验数据 (1).pdf").at(-1), "./报告/实验数据 (1).pdf");
  assert.equal(candidates("src/main.py:42:7").at(-1), "src/main.py");
  assert.equal(candidates("src/main.py#L3-L9").at(-1), "src/main.py");
  assert.equal(candidates("[Plan](./文档 (1).md)").at(-1), "./文档 (1).md");
});
test("decode local file links without treating web URLs as files", () => {
  assert.equal(candidates("file:///tmp/a%20b.md#L3").at(-1), "/tmp/a b.md");
  for (const bad of ["file://elsewhere/a", "file:///tmp/%00", "https://example.org", "//server/a", "a\nb", ""]) {
    assert.throws(() => candidates(bad), bad);
  }
});
test("reassemble a backwards selection across a soft wrap and wide cells", () => {
  const row=(s,wrapped)=>({wrapped,cells:[...s].map(text=>({text,wide:text.charCodeAt(0)>127}))});
  const rows=[row("中 ./报",true), row("告 (1).md x",false)];
  const s={start:{row:1,col:8},end:{row:0,col:3}};
  assert.equal(selectedText(rows,s), "./报告 (1).md");
  rows[0].wrapped=false;
  assert.throws(()=>selectedText(rows,s));
});
test("only enable known previews, guard runnable files", () => {
  assert.equal(previewType("/a/Doc.MD"), "markdown");
  assert.equal(previewType("/a/code.py"), "text");
  assert.equal(previewType("/a/example.rar"), null);
  assert.equal(canOpen("/tmp/presentation.pptx"),true);
  for (const p of ["/tmp/test.command", "/a/A.app", "/x.sh", "/tmp/a.workflow"]) assert.equal(canOpen(p),false);
});
