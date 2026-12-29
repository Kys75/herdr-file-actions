import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { INSPECT, entries } from "../mods/file-actions/files.js";
import { recognize } from "../mods/file-actions/pointer.js";
import { resolveReference, selectedText, candidates } from "../mods/file-actions/paths.js";

function fixture(t, files) {
  const root = mkdtempSync(join(tmpdir(), "file-actions-path-"));
  t.after(() => rmSync(root, {recursive: true}));
  mkdirSync(join(root, "报告"));
  for (const [file, body] of Object.entries(files)) writeFileSync(join(root, file), body);
  return raw => {
    const run = spawnSync("/bin/sh", ["-c", INSPECT, "probe", root, ...candidates(raw)], {encoding:"utf8"});
    assert.equal(run.status, 0, run.stderr);
    const hits = entries(run.stdout);
    assert.equal(hits.length, 1);
    return readFileSync(hits[0].path, "utf8");
  };
}

function wrapped(left, right, reverse=false, pad=false) {
  const row = (s,wrapped) => ({wrapped,cells:[...s].map(text=>({text,wide:text.charCodeAt(0)>127}))});
  const rows = [row(left,true),row(right,false)];
  if (pad) rows[0].cells.push({wide:false,text:""});
  const start = {row:0,col:0}, end = {row:1,col:rows[1].cells.reduce((n,c)=>n+(c.wide?2:1),0)-1};
  return selectedText(rows, reverse ? {start:end,end:start}:{start,end});
}

test("F: soft wrap keeps the real space and selects the right sibling", t => {
  const read = fixture(t, {"报告/实验数据 (1).pdf":"with space","报告/实验数据(1).pdf":"wrong sibling"});
  for (const reverse of [false,true])
    assert.equal(read(wrapped("./报告/实验数据 ", "(1).pdf",reverse)), "with space");
});

test("F: keep actual spaces, ignore empty cell padding before a wide glyph", () => {
  assert.equal(wrapped("报告/测", "试.md",false,true),"报告/测试.md");
  assert.equal(wrapped("报告/测  ", "试.md",false,true),"报告/测  试.md");
  assert.equal(wrapped("报告/测", " 试.md"),"报告/测 试.md");
});

test("I: a sentence comma after a Markdown destination does not hide it", t => {
  const read=fixture(t, {"设计 草稿.md":"correct","设计草稿.md":"wrong"});
  for (const suffix of ["，",",","。","、"])
    assert.equal(read("[资料](./设计 草稿.md)"+suffix),"correct");
});

test("J: decode URI destinations once, preserve actual percent filenames", t => {
  const read=fixture(t, {"设计 草稿.md":"space","设计%20草稿.md":"percent"});
  assert.equal(read("[资料](./设计%20草稿.md)"),"space");
  assert.equal(read("[资料](./设计%2520草稿.md)，"),"percent");
  assert.equal(read("./设计%20草稿.md"),"percent");
});

test("I+J: full Markdown selection retains balanced parentheses and decoded CJK", () => {
  assert.equal(candidates("[报告](./%E6%8A%A5%E5%91%8A/实验数据%20(1).pdf)，").at(-1),"./报告/实验数据 (1).pdf");
  assert.equal(candidates("[文档](<./报告/空 格.md>)。").at(-1),"./报告/空 格.md");
  assert.equal(candidates("[文档](file:///tmp/a%20b.md#L42),").at(-1),"/tmp/a b.md");
});

test("I: two links, malformed links and unsupported destinations never compete for a click", () => {
  for(const raw of ["[a](one.md) [b](two.md)", "[x](./missing(.md)", "[a](https://example.org/a.md)，", "[x](./bad%ZZ.md)", "[x](./bad%00.md)"])
    assert.throws(()=>candidates(raw),raw);
});

test("D+K: preserve filename punctuation before trying a diagnostic suffix",t=>{
  const read=fixture(t,{"资料.rar，":"literal","资料.rar":"trimmed","报告：第一阶段.md":"base"});
  assert.equal(read("资料.rar，"),"literal");
  assert.equal(read("报告：第一阶段.md:42:7，"),"base");
});

function project(t) {
  const cwd=mkdtempSync(join(tmpdir(),"fa-project-"));
  t.after(()=>rmSync(cwd,{recursive:true}));
  const save=(name,body)=>{
    const path=join(cwd,name);
    mkdirSync(join(path,".."),{recursive:true});
    writeFileSync(path,body);
  };
  const resolve=ref=>resolveReference(ref,paths=>{
    const run=spawnSync("/bin/sh",["-c",INSPECT,"test",cwd,...paths],{encoding:"utf8"});
    assert.equal(run.status,0,run.stderr);
    return entries(run.stdout);
  });
  return {save,resolve,cwd};
}

test("G–H: require a complete verified join, show competing exact files, never substitute a fragment",async t=>{
  const {save,resolve}=project(t);
  const row=text=>({cells:[...text].map(t=>[t,1]),wrapped:false});
  const rows=[row("| ./notes/long- | one.md |"),row("| name.md       | two.md |")];
  save("name.md","fragment");
  const hit=y=>recognize({version:1,rows,row:y,col:4,columns:32});
  await assert.rejects(resolve(hit(1)),/line break/);
  save("notes/long-name.md","joined");
  save("notes/long- name.md","spaced");
  for(const y of [0,1]) {
    const choices=await resolve(hit(y));
    assert.deepEqual(choices.map(f=>readFileSync(f.path,"utf8")).sort(),["fragment","joined","spaced"]);
  }
});

test("I, K and L: broken links stay broken, literal line suffixes and punctuation win",async t=>{
  const {save,resolve}=project(t);
  save("caption.md","wrong");
  save("src/main.py","base");
  save("src/main.py:42:7","colon");
  save("src/main.py#L42","hash");
  save("report.md，","literal");
  assert.deepEqual(await resolve({raw:"[caption.md](missing.md)"}),[]);
  for(const [raw,body] of [["src/main.py:42:7","colon"],["src/main.py#L42","hash"],["`report.md，`","literal"]]) {
    const [f]=await resolve({raw});
    assert.equal(readFileSync(f.path,"utf8"),body);
  }
});
