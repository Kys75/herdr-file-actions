import test from "node:test";
import assert from "node:assert/strict";
import { actions, dispatch } from "../mods/file-actions/actions.js";

const local={machine:null,pane:"p1",origin:"local"};
const remote={machine:"demo",pane:"demo/p1",origin:"remote"};
const file={path:"/project/测 ' $(ignore) 试.md",size:32,kind:"file"};
const labels=(f,s)=>actions(f,s).map(a=>a[0]);
const normal=["Open","Reveal in Finder","Preview in Herdr","Split Right","Split Down","Copy Path","Copy File"];
const effects=()=>{
  const log=[];
  const ops={
    verify:async ()=>log.push(["verify"]),
    exec:async (...args)=>{log.push(["exec",...args]);return "45";},
    fetch:async (f,permanent)=>{log.push(["fetch",permanent]);return "/copy/data.md";},
    checkCopy:async path=>log.push(["check",path]),
    pin:async (...args)=>log.push(["pin",...args]),
    preview:async (...args)=>log.push(["viewer",...args]),
    folder:async (...args)=>log.push(["folder",...args])
  };
  return {log,ops};
};

test("one English action order for menus, including binaries, launchers, unsupported files and folders",()=>{
  assert.deepEqual(labels(file,local),normal);
  assert.deepEqual(labels(file,remote),[...normal,"Download"]);
  assert.deepEqual(labels({...file,path:"/doc.pdf",size:80*1024*1024},remote),["Open","Reveal in Finder","Copy Path","Copy File","Download"]);
  assert.deepEqual(labels({...file,kind:"folder"},local),["Open","Reveal in Finder","Copy Path"]);
  assert.deepEqual(labels({...file,kind:"folder"},remote),["Open","Copy Path"]);
  assert.deepEqual(labels({...file,kind:"link"},remote),["Copy Path"]);
  assert.deepEqual(labels(file,{...local,pane:null}),normal.filter(s=>!s.startsWith("Split")));
  for (const path of ["/Demo.app","/fake.command","/bundle.pkg","/archive.dmg","/bad.scpt"])
    assert.ok(!labels({...file,path},local).includes("Open"));
  assert.ok(!labels({...file,kind:"executable"},remote).includes("Open"));
});

test("Open and Reveal are separate argv calls, archives never launch on Reveal",async ()=>{
  for(const [action,prefix] of [["open",[]],["reveal",["-R"]]]) {
    const {log,ops}=effects();
    const f={...file,path:file.path+".rar"};
    await dispatch(action,f,local,ops);
    assert.deepEqual(log,[["verify"],["exec","/usr/bin/open",[...prefix,f.path],action==="open"?"macOS could not open this file. Try Reveal in Finder.":"Cannot reveal this item. Check Finder and retry."]]);
  }
});

test("remote operations use a verified copy, keep source text on Copy Path, and open folders in Files only",async ()=>{
  for(const action of ["open","reveal","copy","copyFile","download","preview","right","down"]) {
    const {log,ops}=effects();
    await dispatch(action,file,remote,ops);
    const calls=log.filter(([name])=>name==="exec");
    assert.equal(log[0][0],"verify");
    if (["open","reveal","copyFile","download"].includes(action)) {
      assert.deepEqual(log[1],["fetch",action==="download"]);
      if (action==="download") assert.equal(calls.length,0);
      else {
        assert.equal(log[2][0],"verify");
        assert.equal(calls.length,1);
        assert.equal(calls[0][2].at(-1),"/copy/data.md");
      }
    } else if(action==="copy") {
      assert.equal(log.length,2);
      assert.equal(calls[0][2].at(-1),file.path);
      assert.match(calls[0][2][1],/printf %s "\$1"/);
    } else assert.deepEqual(log[1],["viewer",file,action]);
    if(action==="copyFile") {
      assert.equal(calls[0][1],"/usr/bin/osascript");
      assert.match(calls[0][2][3],/fileURLWithPath/);
      assert.deepEqual(log.at(-1),["pin","/copy/data.md",45]);
    }
  }
  const {log,ops}=effects(),folder={...file,kind:"folder"};
  await dispatch("open",folder,remote,ops);
  assert.deepEqual(log,[["verify"],["folder",folder]]);
});

test("stale results and blocked launches produce no side effects or second launch",async ()=>{
  const {log,ops}=effects();
  for(const action of ["copy","open","right","preview","download","copyFile"])
    await assert.rejects(dispatch(action,file,remote,{...ops,verify:async ()=>{throw Error("changed");}}),/changed/);
  await assert.rejects(dispatch("open",{...file,kind:"executable"},local,ops),/Cannot open/);
  assert.deepEqual(log,[]);
  let n=0;
  await assert.rejects(dispatch("open",file,remote,{...ops,verify:async()=>{if(n++)throw Error("changed");}}),/changed/);
  assert.deepEqual(log,[["fetch",false]]);
});

test("cache cleanup cannot evict a remote copy still held by an external app or Finder",async ()=>{
  for(const action of ["open","reveal"]) {
    const {log,ops}=effects();
    await dispatch(action,file,remote,ops);
    assert.ok(log.some(([name,path,owner])=>name==="pin" && path==="/copy/data.md" && owner===null));
  }
});

test("Open: diagnose only the actual display file after one failed launch",async ()=>{
  for(const source of [local,remote]) for(const result of ["none","available","unknown","missing","error"]) {
    const {ops,log}=effects();
    const f={...file,path:"/project/unsupported.3mf"};
    const actual=source===local?f.path:"/copy/unsupported.3mf";
    let launches=0,queries=0,fetches=0;
    ops.fetch=async()=>{fetches++;return actual;};
    ops.exec=async (program,args)=>{
      assert.equal(args.at(-1),actual);
      if (program==="/usr/bin/open") { launches++;throw Error("private diagnostic"); }
      assert.equal(program,"/usr/bin/osascript");
      assert.match(args[3],/URLForApplicationToOpenURL/);
      queries++;
      if (result==="error") throw Error("private query");
      return result+"\n";
    };
    const reason=result==="none"?/could not find an application/:result==="missing"?/changed|no longer available/:/macOS could not open/;
    await assert.rejects(dispatch("open",f,source,ops),reason);
    assert.equal(launches,1);
    assert.equal(queries,1);
    assert.equal(fetches,source===local?0:1);
    if(source===remote) assert.ok(log.some(([name,path,owner])=>name==="pin" && path===actual && owner===null));
    for(const id of ["reveal","copy","copyFile"]) assert.ok(actions(f,source).some(([,key])=>key===id));
    assert.ok(!actions(f,source).some(([,key])=>key==="preview"));
  }
});

test("Open: no association diagnosis for transfer, policy or stale failures",async ()=>{
  for(const failure of ["Source unavailable.","Cannot read this file.","Download incomplete."]) {
    const {ops,log}=effects();
    ops.fetch=async()=>{throw Error(failure);};
    await assert.rejects(dispatch("open",file,remote,ops),{message:failure});
    assert.deepEqual(log,[["verify"]]);
  }
  const {ops,log}=effects();
  await assert.rejects(dispatch("open",{...file,path:"/tmp/tool.command"},local,ops),/blocked/);
  assert.deepEqual(log,[]);
});
