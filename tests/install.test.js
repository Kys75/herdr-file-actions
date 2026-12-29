import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, rmSync, existsSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { install, rollback } from "../scripts/install.mjs";

function setup(t) {
  const home=mkdtempSync(join(tmpdir(),"fa-install-"));
  t.after(()=>rmSync(home,{recursive:true,force:true}));
  mkdirSync(join(home,"layouts"));
  mkdirSync(join(home,"mods/file-actions"),{recursive:true});
  const write=(path,text)=>writeFileSync(join(home,path),text);
  const read=path=>readFileSync(join(home,path),"utf8");
  write("layouts/main.json",'{"id":"root","link_handlers":["my-browser","file-actions"],"terminal_menu":"my-menu"}');
  write("mods/file-actions/mod.json",'{"title":"File Actions"}');
  write("mods/file-actions/main.js","original");
  write("keys.json","custom");
  return {home,read,write,opts:{home,panels:false,check:path=>assert.ok(existsSync(join(path,"main.js")))}};
}

test("upgrades preserve originals and roll back only owned files in order",t=>{
  const {read,write,opts,home}=setup(t);
  const before=read("layouts/main.json");
  const first=install(opts);
  const path="layouts/"+first.layout+".json";
  const copy=JSON.parse(read(path));
  assert.equal(copy.terminal_menu,"my-menu");
  assert.deepEqual(copy.link_handlers,["file-actions","my-browser"]);
  assert.equal(read("layouts/main.json"),before);
  assert.equal(read("keys.json"),"custom");
  assert.equal(JSON.parse(read("mods/file-actions/mod.json")).version,first.version);
  assert.ok(!existsSync(join(home,"mods/file-actions/gpui-kit.d.ts")));
  write("mods/file-actions/jsconfig.json","generated");
  const second=install(opts);
  assert.throws(()=>rollback(home,first.id),/newest/);
  rollback(home,second.id);
  assert.equal(read("mods/file-actions/jsconfig.json"),"generated");
  rollback(home,first.id);
  assert.equal(read("mods/file-actions/main.js"),"original");
  assert.equal(read("keys.json"),"custom");
  assert.ok(!existsSync(join(home,path)));
});

test("checker failure, occupied destinations, symlinks and foreign rollbacks leave originals untouched",t=>{
  const {read,write,opts,home}=setup(t);
  assert.throws(()=>install({...opts,check:()=>{throw Error("bad check");}}),/bad check/);
  assert.equal(read("mods/file-actions/main.js"),"original");
  assert.throws(()=>install({...opts,layout:"main"}));
  write("layouts/mine.json",'{"custom":true}');
  assert.throws(()=>install({...opts,layout:"mine"}),/already exists/);
  assert.throws(()=>rollback(home,"../other"));
  symlinkSync(join(home,"keys.json"),join(home,"mods/file-actions/secret"));
  assert.throws(()=>install(opts),/linked/);
  assert.equal(read("keys.json"),"custom");
});

test("a manual change is preserved instead of silently disappearing during rollback",t=>{
  const {read,write,opts,home}=setup(t);
  const {layout,id}=install(opts);
  write("layouts/"+layout+".json","manual edit");
  assert.throws(()=>rollback(home,id),/changed/);
  assert.equal(read("layouts/"+layout+".json"),"manual edit");
  assert.ok(read("mods/file-actions/main.js").includes("FileActions"));
});

import { pack } from "../scripts/package-mod.mjs";
test("release zip is reproducible and excludes development files, private state and fixture inputs",t=>{
  const {home}=setup(t);
  const a=pack(join(home,"a")),b=pack(join(home,"b"));
  assert.equal(a.digest,b.digest);
  assert.ok(a.entries.some(s=>s.endsWith("mods/file-actions/pointer.js")));
  assert.ok(a.entries.some(s=>s.endsWith("adapters/NOTICE")));
  assert.ok(a.entries.some(s=>s.endsWith("SHA256SUMS")));
  assert.ok(!a.entries.some(s=>/\.d\.ts$|jsconfig|private|\/tests\/|\/prototypes\/|GOAL/.test(s)));
  assert.throws(()=>pack(join(home,"a")),/fresh/);
});
