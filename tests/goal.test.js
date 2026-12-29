import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, mkdirSync, copyFileSync, cpSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root=dirname(dirname(fileURLToPath(import.meta.url)));
function fixture(t) {
  const path=mkdtempSync(join(tmpdir(),"fa-audit-"));
  t.after(()=>rmSync(path,{recursive:true}));
  mkdirSync(join(path,"scripts"));
  mkdirSync(join(path,"docs"));
  for(const file of ["scripts/check-goal.mjs","docs/requirements.md"])
    copyFileSync(join(root,file),join(path,file));
  cpSync(join(root,"docs/evidence"),join(path,"docs/evidence"),{recursive:true});
  const original=readFileSync(join(root,"TASKS.md"),"utf8");
  function validate(text) {
    writeFileSync(join(path,"TASKS.md"),text);
    const result=spawnSync(process.execPath,["scripts/check-goal.mjs","--strict"],{cwd:path,encoding:"utf8"});
    return {code:result.status,messages:result.stdout+result.stderr};
  }
  return {validate,original};
}

test("the structural gate catches a missing requirement, repeated group and stale evidence",t=>{
  const {validate,original}=fixture(t);
  assert.match(validate(original.replace(/^\| \[FA-021 .*$/m,"")).messages,/Missing FA-021/);
  assert.match(validate(original+"\n"+original.match(/^\| AC-02 .*$/m)[0]).messages,/duplicate row/);
  const bad=validate(original.replace(/^(\| \[FA-014 .*? \| W3 \| [^|]+ \| [^|]+ \| [^|]+ \| )[^|]+/m,"$1[broken](docs/evidence/absent.md) "));
  assert.equal(bad.code,2);
  assert.match(bad.messages,/FA-014 needs a linked result/);
});

test("strict mode rejects partially verified work even with an evidence link",t=>{
  const {validate,original}=fixture(t);
  const pending=validate(original.replace(/^(\| AC-03 \| )\w+/m,"$1Partial"));
  assert.equal(pending.code,1);
  assert.match(pending.messages,/AC rows: 7\/7. Pending: .*AC-03/);
});

test("the declared version, installed UI and package agree",()=>{
  const read=p=>readFileSync(join(root,p),"utf8");
  const {version}=JSON.parse(read("package.json"));
  assert.equal(JSON.parse(read("mods/file-actions/mod.json")).version,version);
  assert.ok(read("mods/file-actions/main.js").includes('const VERSION="'+version+'";'));
  assert.ok(read("README.md").includes(version));
});
