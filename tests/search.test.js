import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, utimesSync, renameSync, symlinkSync, rmSync, chmodSync, realpathSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { entries, INSPECT, unchanged, modifiedLabel } from "../mods/file-actions/files.js";
import { candidates } from "../mods/file-actions/paths.js";

function setup(t) {
  const home=realpathSync(mkdtempSync(join(tmpdir(),"fa-search-")));
  t.after(()=>rmSync(home,{recursive:true,force:true}));
  const root=join(home,"repo"), cwd=join(root,"src/app");
  mkdirSync(cwd,{recursive:true});
  const git=(at,...args)=>execFileSync("git",["-C",at,...args],{env:{...process.env,HOME:home}});
  const save=(path,content="row",time=10)=>{
    mkdirSync(dirname(path),{recursive:true});
    writeFileSync(path,content);
    utimesSync(path,time,time);
    return path;
  };
  const lookup=(text,at=cwd)=>entries(execFileSync("/bin/sh",["-c",INSPECT,"test",at,...candidates(text)],
    {encoding:"utf8",env:{...process.env,HOME:home}}));
  return {home,root,cwd,git,save,lookup};
}

test("E: use captured cwd and home, refuse unknown project, root or home scans", t=>{
  const {root,home,cwd,save,git,lookup}=setup(t);
  const file=save(join(root,"other/data/report.txt"));
  assert.equal(lookup(file,"")[0].path,file);
  assert.equal(lookup("~/repo/other/data/report.txt")[0].path,file);
  assert.equal(lookup("./../../other/data/report.txt")[0].path,file);
  assert.throws(()=>lookup("report.txt"),/full path/);
  assert.throws(()=>lookup("report.txt",""),/full path/);
  git(home,"init","-q");
  for(const at of [home,cwd,"/"]) assert.throws(()=>lookup("report.txt",at),/full path/);
  assert.deepEqual(lookup("./report.txt"),[]);
});

test("search stays in the closest worktree, skips symlinks and respects literal and cwd precedence",t=>{
  const {root,home,cwd,save,git,lookup}=setup(t);
  git(root,"init","-q");
  const name="结果 $(ignored).txt";
  save(join(home,"outside",name));
  symlinkSync(join(home,"outside"),join(root,"link"));
  const file=save(join(root,"deep/sub",name));
  assert.deepEqual(lookup(name).map(f=>f.path),[file]);
  const nearer=save(join(cwd,name));
  assert.equal(lookup(name+",")[0].path,nearer);
  save(nearer,"new");
  save(nearer+",","literal");
  assert.equal(lookup(name+",")[0].path,nearer+",");
  git(cwd,"init","-q");
  save(join(root,"outside.md"));
  assert.deepEqual(lookup("outside.md"),[]);
  const nested=save(join(cwd,"docs/sub/in.md"));
  assert.equal(lookup("in.md")[0].path,nested);
  assert.deepEqual(lookup("./in.md"),[]);
});

test("linked checkout with an unavailable git command still has a verifiable boundary",t=>{
  const {root,home,git,save,lookup}=setup(t);
  git(root,"init","-q");
  git(root,"-c","user.name=Tester","-c","user.email=test@example.invalid","commit","-q","--allow-empty","-m","fixture");
  const work=join(home,"work");
  git(root,"worktree","add","-q","--detach",work);
  const file=save(join(work,"nested/doc.md"));
  assert.equal(lookup("doc.md",work)[0].path,file);
});

test("sort newest first with stable full-path ties, detect replacement and malformed metadata",t=>{
  const {root,save,git,lookup}=setup(t);
  git(root,"init","-q");
  const paths=["a","z","b"].map((s,i)=>save(join(root,s,"plan.md"),"one",i?9:21));
  const files=lookup("plan.md");
  assert.deepEqual(files.map(f=>f.path),[paths[0],paths[2],paths[1]]);
  assert.match(modifiedLabel(files[0]),/1970/);
  assert.equal(modifiedLabel({}),"Unknown time");
  assert.equal(unchanged(files[0],lookup(paths[0])[0]),true);
  renameSync(save(join(root,"tmp"),"two",21),paths[0]);
  assert.equal(unchanged(files[0],lookup(paths[0])[0]),false);
  assert.equal(unchanged(files[0],undefined),false);
  for (const bad of ["","file\u00001:2:3:4\u0000/x\u0000","bad\u00001:2:3:4\u0000/x\u0000end\u0000"]) assert.throws(()=>entries(bad));
});

test("result budget and inaccessible subdirectories never authorize a partial match",t=>{
  const {root,save,git,lookup}=setup(t);
  git(root,"init","-q");
  for(let i=0;i<70;i++) save(join(root,String(i),"doc.txt"));
  assert.throws(()=>lookup("doc.txt"),/incomplete/);
  save(join(root,"known/found.md"));
  const blocked=join(root,"0");
  if(process.getuid()!==0) {
    chmodSync(blocked,0);
    try { assert.throws(()=>lookup("found.md"),/incomplete/); }
    finally { chmodSync(blocked,0o700); }
  }
});
