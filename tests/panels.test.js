import test from "node:test";
import assert from "node:assert/strict";
import { recentItems, scanVisible, fileFilter, listKey, managementItems, checkPanel, navigateTarget } from "../mods/file-actions/panel-model.js";
import { fileKey, scopeKey } from "../mods/file-actions/source.js";

const src={terminal:"t1",instance:"a",space:"s",origin:"local",machine:null,cwd:"/work"};
const file=path=>({path,kind:"file",stamp:"s",size:9});
const row=text=>({wrapped:false,cells:[...text].map(text=>({text,wide:false}))});

test("visible references prefer OSC 8 and Markdown destinations, never follow web captions or start a project scan",async ()=>{
  const rows=[row("a.md   b.md   [Report](./c%20d.md)"),row("web.md   e.txt"),row("missing.md")];
  const links=[["file:///tmp/real.md",0,0,4],["https://example.org/file.md",1,0,6]];
  const requests=[];
  const resolved=await scanVisible(src,rows,links,async paths=>{
    requests.push(paths);
    return paths.filter(p=>p!=="/work/missing.md").map(file);
  });
  assert.equal(requests.length,1);
  assert.ok(requests[0].every(p=>p.startsWith("/")));
  assert.deepEqual(resolved.map(x=>x.path),["/tmp/real.md","/work/b.md","/work/c d.md","/work/e.txt"]);
});

test("Conversation Files separates machines and session changes, deduplicates and preserves confirmed events",()=>{
  const a=file("/one/report.md"), b=file("/two/report.md");
  const other={...src,origin:"other",terminal:"remote/t1",machine:"remote"};
  let records=recentItems([],src,[a,b],"Mentioned",1);
  records=recentItems(records,src,[a],"Opened",2);
  records=recentItems(records,other,[a],"Mentioned",3);
  records=recentItems(records,src,[b],"Output",4);
  records=recentItems(records,src,[b],"Mentioned",5);
  assert.equal(records.length,3);
  assert.equal(records[0].label,"Output");
  const mine=records.filter(x=>x.scope===scopeKey(src));
  assert.deepEqual(mine.map(x=>x.file.path),[b.path,a.path]);
  assert.equal(mine[1].label,"Opened");
  assert.notEqual(fileKey(src,a.path),fileKey(other,a.path));
  assert.equal(records.filter(x=>x.scope===scopeKey({...src,instance:"b"})).length,0);
  assert.equal(fileFilter(a,"REPORT","Documents"),true);
  assert.equal(fileFilter(a,"one","Documents"),false);
  assert.equal(fileFilter(file("/test/photo.png"),"","Images"),true);
  assert.equal(fileFilter(file("/test/app.js"),"","Code"),true);
});

test("a listing belongs to one panel and context, stale listings never delegate or redirect",()=>{
  const row={owner:"sample",token:"nonce",root:"/root",path:"/root/c.txt",machine:null,space:"s",tab:"a",terminal:"t1"};
  const current={...src,tab:"a"};
  assert.equal(typeof listKey(row.owner),"string");
  assert.doesNotThrow(()=>checkPanel(row,current,"nonce"));
  for (const key of ["machine","space","tab","terminal"])
    assert.throws(()=>checkPanel(row,{...current,[key]:"other"},"nonce"));
  assert.throws(()=>checkPanel(row,current,"other"));
  const items=[["download","Download to Downloads"],["paste","Paste here"],null,["copy","Copy Path"],["reveal","Reveal in Finder"],["rename","Rename…"]];
  assert.deepEqual(managementItems(items,false),[["Paste here","files:paste"],["Rename…","files:rename"]]);
  assert.equal(managementItems(items,true)[0][1],"files:download");
  const nav={source:current,folder:{path:"/remote/dir",kind:"folder"},at:100};
  assert.equal(navigateTarget(nav,current,120),"/remote/dir");
  assert.equal(navigateTarget(nav,{...current,instance:"new"},120),null);
  assert.equal(navigateTarget(nav,current,15000),null);
});

import { personalLayout, verifyPanels } from "../scripts/panels.mjs";
import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

test("construct a separate layout, preserve key handlers and reject unknown transfers",t=>{
  const original={id:"root",terminal_menu:"custom",link_handlers:["browser","file-actions","other"],children:[
    {id:"tabs",content:{mod:"sheet-tabs"}},{id:"panel-body",type:"stack",active:"files",children:[
      {id:"files",content:{mod:"files-transfer",props:{bare:true}}},{id:"changes",content:{mod:"changes"}}
    ]}
  ]};
  const old=JSON.stringify(original);
  const next=personalLayout(original);
  assert.equal(JSON.stringify(original),old);
  assert.equal(next.terminal_menu,"custom");
  assert.deepEqual(next.link_handlers,["file-actions","browser","other"]);
  assert.deepEqual(next.children[1].children.map(n=>n.content.mod),["fa-files","changes","file-actions"]);
  assert.equal(next.children[1].children[0].content.props.bare,true);
  assert.throws(()=>personalLayout(next));
  const dir=mkdtempSync(join(tmpdir(),"versions-"));
  t.after(()=>rmSync(dir,{recursive:true}));
  mkdirSync(join(dir,"sheet-tabs"));
  writeFileSync(join(dir,"sheet-tabs/main.js"),"unrecognized");
  assert.throws(()=>verifyPanels(dir),/Unsupported/);
});

test("N: visible collection must not index just a competing suffix after a hard break",async()=>{
  const left="./runs/calibration-2026/long-sec",right="tion/cache/result.txt";
  const rows=[row(left),row("     "+right),row("next.md")];
  const got=await scanVisible(src,rows,[],async paths=>paths.map(file),null,32);
  assert.deepEqual(got.map(x=>x.path),["/work/next.md"]);
});
