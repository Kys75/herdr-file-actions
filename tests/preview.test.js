import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { textBody, readPreview } from "../mods/file-actions/preview.js";

const regular={kind:"file",size:32,path:"/tmp/demo.md"};
test("allow empty and Unicode, do not render binary or fetch embedded Markdown resources",async ()=>{
  for(const value of ["","Hello 文档\n","Καλημέρα"]) assert.equal(textBody(value),value);
  for(const value of [null,"A\0B","\u0003"]) assert.throws(()=>textBody(value),/unavailable/);
  const {body,type}=await readPreview(regular,0,{read:()=>"# Title\n![external](https://example.invalid/pixel.png)"});
  assert.equal(body,"# Title\n\\![external](https://example.invalid/pixel.png)");
  assert.equal(type,"markdown");
  for(const f of [{...regular,kind:"link"},{...regular,path:"/tmp/a.pdf"}])
    await assert.rejects(readPreview(f,0,{}),/unavailable/);
});

test("paged UTF-8 text reassembles with no dropped characters across four-byte boundaries",async t=>{
  const dir=mkdtempSync(join(tmpdir(),"page-"));
  t.after(()=>rmSync(dir,{recursive:true}));
  const path=join(dir,"文档.txt");
  const content="a".repeat(262143)+"🙂".repeat(257000)+"尾";
  const file={kind:"file",path,size:Buffer.byteLength(content)};
  writeFileSync(path,content);
  const ops={exec:(program,args)=>execFileSync(program,args,{encoding:"utf8"})};
  const pages=[];
  for(let i=0;i<5;i++) pages.push(await readPreview(file,i,ops));
  assert.equal(pages[0].page.count,5);
  assert.equal(pages[0].body.at(-1),content[262144]);
  assert.ok(pages.map(p=>p.body).join("")===content);
});

test("native image staging stays explicit and unsupported files are never opened",async ()=>{
  let staged=0;
  const asset=await readPreview({...regular,path:"/tmp/img.jpg"},0,{image:async()=>{staged++;return "data/item.png";}});
  assert.deepEqual(asset,{type:"image",asset:"data/item.png"});
  assert.equal(staged,1);
});
