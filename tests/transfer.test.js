import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, readdirSync, existsSync, rmSync, utimesSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { fetchFile, checkCopy, copyLease, sweep, CHUNK, LARGE } from "../mods/file-actions/transfer.js";

const execAsync=promisify(execFile);
const sha=b=>createHash("sha256").update(b).digest("hex");
function setup(t,length=31) {
  const root=mkdtempSync(join(tmpdir(),"fa-transfer-"));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  const path=join(root,"A $(echo skip) 测试.part.bin");
  const content=Buffer.alloc(length);
  for(let i=0;i<length;i++) content[i]=(i*13+i%313)%256;
  writeFileSync(path,content);
  const file={path,size:length,kind:"file",stamp:"stamp"};
  const source={origin:'["device1",null]',machine:"device"};
  const results=[],calls=[],prompts=[],env={...process.env,PATH:root+":"+process.env.PATH};
  writeFileSync(join(root,"hc"),`#!/usr/bin/env node
const args=process.argv.slice(2);
const fs=require("node:fs");
const command=args.slice(args.indexOf("--")+1);
if (args[0]!=="exec" || args[args.indexOf("--on")+1]!=="device" || command[0]!=="/bin/dd") process.exit(9);
const dd=require("node:child_process").spawnSync(command[0],command.slice(1),{maxBuffer:8*1024*1024});
if(dd.status!==0)process.exit(7);
const data=dd.stdout;
if(process.env.FA_ERROR==="exit") process.exit(3);
if(process.env.FA_ERROR==="byte") data[0]^=1;
process.stdout.write(JSON.stringify({code:0,timed_out:false,truncated:process.env.FA_ERROR==="trunc",stdout:(process.env.FA_ERROR==="short"?data.subarray(1):data).toString("base64")}));
`,{mode:0o700});
  const ops={
    cache:join(root,"data/cache"),downloads:join(root,"Downloads/Herdr"),
    async exec(program,args,message,options) {
      calls.push([program,options?.on]);
      try { return (await execAsync(program,args,{encoding:"utf8",env,maxBuffer:1024*1024})).stdout; }
      catch(e){ throw Error(message+" "+e.stderr?.slice(0,120)); }
    },
    async verify(){}, async confirm(summary){prompts.push(summary);return true;},
    progress(n){results.push(n);}, sleep:ms=>new Promise(done=>setTimeout(done,ms)),
    active:()=>true
  };
  const get=(permanent=false,overrides={})=>fetchFile(file,source,permanent,{...ops,...overrides});
  return {file,source,get,ops,content,results,calls,prompts,env};
}

test("binary chunks at the boundary with progress, no permanent copy, SHA verification and freshness",async t=>{
  const {get,source,content,results,ops,file,prompts}=setup(t,CHUNK+5);
  const a=await get();
  assert.deepEqual(results,[0,CHUNK,content.length]);
  assert.equal(prompts.length,0);
  assert.equal(sha(readFileSync(a)),sha(content));
  assert.equal(existsSync(ops.downloads),false);
  assert.equal(await get(),a);
  writeFileSync(a,"local edit");
  const b=await get();
  assert.notEqual(a,b);
  assert.equal(readFileSync(a,"utf8"),"local edit");
  assert.equal(sha(readFileSync(file.path)),sha(content));
  const next=Buffer.alloc(content.length,255);
  writeFileSync(file.path,next);
  const c=await get();
  assert.notEqual(c,b);
  assert.equal(sha(readFileSync(c)),sha(next));
  source.origin="elsewhere";
  assert.notEqual(await get(),c);
});

test("a large transfer needs consent before creating its destination or reading bytes",async t=>{
  const {ops,file,get,results,calls,prompts}=setup(t,LARGE);
  const denied=await get(true,{confirm:async ({size,path,machine,destination})=>{
    assert.equal(size,LARGE);
    assert.equal(path,file.path);
    assert.equal(machine,"device");
    assert.ok(destination.startsWith(ops.downloads));
    return false;
  }});
  assert.equal(denied,null);
  assert.equal(calls.length,0);
  assert.equal(existsSync(ops.downloads),false);
  const dst=await get(true);
  assert.equal(prompts.length,1);
  assert.equal(results.at(-1),LARGE);
  assert.equal(sha(readFileSync(dst)),sha(readFileSync(file.path)));
});

test("download collisions use atomic numbered leaves and survive sweeps, including empty files",async t=>{
  const {ops,get,file}=setup(t,0);
  mkdirSync(ops.downloads,{recursive:true});
  const original=join(ops.downloads,file.path.split("/").pop());
  writeFileSync(original,"keep");
  const both=await Promise.all([get(true),get(true)]);
  assert.equal(new Set(both).size,2);
  assert.ok(both.every(f=>/part \([12]\)\.bin$/.test(f)));
  await sweep(ops,999);
  assert.equal(readFileSync(original,"utf8"),"keep");
  for(const f of both) assert.equal(readFileSync(f).length,0);
});

test("success with a short, truncated, corrupted or interrupted chunk never publishes, retry starts fresh",async t=>{
  const {ops,get,env,content}=setup(t,1024);
  for(const failure of ["short","trunc","byte","exit"]) {
    env.FA_ERROR=failure;
    await assert.rejects(get(true),/incomplete/);
    assert.deepEqual(readdirSync(ops.downloads),[]);
  }
  delete env.FA_ERROR;
  assert.deepEqual(readFileSync(await get(true)),content);
});

test("changed source, stale anchor and cancellation prevent publication between reads",async t=>{
  const {ops,file,get}=setup(t,CHUNK+1);
  let cancelled=false;
  await assert.rejects(get(true,{active:()=>!cancelled,progress:n=>{if(n) cancelled=true;}}),/cancel/i);
  await assert.rejects(get(true,{progress:n=>{if(n===CHUNK) writeFileSync(file.path,Buffer.alloc(file.size,5));}}),/incomplete/i);
  let attempts=0;
  await assert.rejects(get(true,{verify:async()=>{if(++attempts>1)throw Error("changed");}}),/changed/);
  assert.deepEqual(readdirSync(ops.downloads),[]);
});

test("same-version consumers share one cached result, leases and edits are protected",async t=>{
  const {ops,get}=setup(t,500);
  const [a,b]=await Promise.all([get(),get()]);
  assert.equal(a,b);
  await copyLease(ops,a,42);
  const old=new Date(2000,0,1);
  const age=f=>utimesSync(join(f,"../..",".ready"),old,old);
  age(a);
  await sweep(ops,42);
  assert.ok(existsSync(a));
  await sweep(ops,43);
  assert.ok(existsSync(a),"clipboard grace period");
  age(a);
  await sweep(ops,43);
  assert.equal(existsSync(a),false);
  const c=await get();
  writeFileSync(c,"edited");
  age(c);
  await sweep(ops,43);
  assert.equal(readFileSync(c,"utf8"),"edited");
});

test("the popup can independently cancel its private stage after the first chunk",async t=>{
  const {get,ops}=setup(t,CHUNK+5);
  let cancel,cleanup;
  await assert.rejects(get(true,{
    stage:handler=>{cancel=handler;},
    progress:n=>{if(n===CHUNK) cleanup=cancel();},
    verify:async()=>{if(cleanup) await cleanup;}
  }),/incomplete|cancel|stage/i);
  assert.ok(cleanup);
  await cleanup;
  assert.deepEqual(readdirSync(ops.downloads),[]);
});

test("a cancelled owner does not publish its late result",async t=>{
  const {get,ops}=setup(t,1024);
  let cancelled=false;
  await assert.rejects(get(true,{active:()=>!cancelled,progress:n=>{if(n===1024) cancelled=true;}}),/cancel/i);
  assert.deepEqual(readdirSync(ops.downloads),[]);
});

test("an uncertain external lease survives later clipboard changes",async t=>{
  const {get,ops}=setup(t,170);
  const a=await get();
  await copyLease(ops,a,null);
  await copyLease(ops,a,83);
  await sweep(ops,84);
  const old=new Date(2000,0,1);
  utimesSync(join(a,"../..",".ready"),old,old);
  await sweep(ops,85);
  assert.ok(existsSync(a));
});

test("failed launch recovery reuses verified bytes, detects replacement, keeps previous copy",async t=>{
  const {get,ops,results,content}=setup(t);
  const path=await get();
  await copyLease(ops,path,null);
  await checkCopy(ops,path);
  assert.equal(await get(),path);
  assert.deepEqual(results,[0,content.length]);
  writeFileSync(path,Buffer.alloc(content.length,1));
  await assert.rejects(checkCopy(ops,path),/local copy changed/);
  const next=await get();
  assert.notEqual(next,path);
  assert.deepEqual(readFileSync(next),content);
  assert.deepEqual(readFileSync(path),Buffer.alloc(content.length,1));
  rmSync(next);
  await assert.rejects(checkCopy(ops,next),/local copy changed/);
});
