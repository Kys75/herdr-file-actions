import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { candidates } from "../mods/file-actions/paths.js";
import { INSPECT, entries } from "../mods/file-actions/files.js";

function sandbox(t) {
  const root = mkdtempSync(join(tmpdir(),"herdr-files-"));
  t.after(()=>rmSync(root,{recursive:true}));
  return root;
}
function shell(script, args, env=process.env) {
  const result=spawnSync("/bin/sh",["-c",script,"test",...args],{env,encoding:"utf8"});
  assert.equal(result.status,0,result.stderr);
  return result.stdout;
}

test("resolve real literal names, ambiguous basenames, links and spaces", t => {
  const dir=sandbox(t);
  assert.equal(spawnSync("git",["-C",dir,"init","-q"]).status,0);
  const find = text => entries(shell(INSPECT,[dir,...candidates(text)]));
  for (const sub of ["one","two"]) {
    mkdirSync(join(dir,sub));
    writeFileSync(join(dir,sub,"现有资料.rar"),"data");
  }
  assert.equal(find("现有资料.rar，").length,2);
  writeFileSync(join(dir,"现有资料.rar"),"test");
  assert.equal(find("现有资料.rar,")[0].size,4);
  writeFileSync(join(dir,"现有资料.rar,"),"literal");
  assert.equal(find("现有资料.rar,")[0].size,7);
  const name = "文档：实验 (1) 'x'.md";
  writeFileSync(join(dir,name),"# Title");
  assert.equal(find(name+":5:2")[0].path,join(dir,name));
  assert.equal(find("one")[0].kind,"folder");
  symlinkSync(name,join(dir,"shortcut"));
  assert.equal(find("shortcut")[0].kind,"link");
  assert.deepEqual(find("missing.txt"),[]);
});
