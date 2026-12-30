import test from "node:test";
import assert from "node:assert/strict";
import { capture, assertContext, checkOrigin, bindOrigin, linkCommand, selectionRequest } from "../mods/file-actions/source.js";

function setup(route=null) {
  const prefix=route ? route+"/" : "";
  const source={machine:route,terminal:prefix+"t1",pane:prefix+"p",space:prefix+"s",tab:prefix+"a",cwd:"/project"};
  const record={address:source.terminal,created_ms:121,pid:19,state:"live",program:{key:"shell"}};
  const pane={...source};
  const machine={name:route,id:"machine1",session:null,state:"connected"};
  const space={id:source.space,machine:route,tabs:[{id:source.tab}]};
  const routes=[machine];
  const rows=[{cells:[..."plan.md"].map(text=>({text,wide:false})),wrapped:false}];
  const host={
    machines:()=>[{name:route,layout:"ready"}], hc:async args=>{
      assert.deepEqual(args,["machine","ls","--json"]);
      return {code:0,stdout:JSON.stringify({machines:routes})};
    },
    spaces:()=>[space],panes:()=>[pane],terminals:()=>[record],
    pointerAnchor:id=>id==="current", terminalRows:()=>({rows}),
    focused:()=>({...source,selection:{start:{row:0,col:0},end:{row:0,col:6}}})
  };
  return {source,host,machine,pane,record,space,routes,rows};
}

test("origin belongs to the captured pane even after focus moves, stale bindings fail closed",async ()=>{
  const {source,host,pane,record}=setup("demo");
  const captured=capture(host,source);
  const pending=bindOrigin(host,captured);
  host.focused=()=>null;
  source.cwd="/changed";
  const bound=await pending;
  assert.equal(bound.cwd,"/project");
  assertContext(host,bound);
  pane.cwd="/another";
  assert.throws(()=>assertContext(host,bound),/changed/);
  pane.cwd=bound.cwd;
  record.pid++;
  assert.throws(()=>assertContext(host,bound),/changed/);
  record.pid--;
  pane.terminal="t2";
  assert.throws(()=>assertContext(host,bound),/changed/);
});

test("never guess a local origin from absent or contradictory fields",()=>{
  const {host,source}=setup();
  assert.equal(capture(host,source).machine,null);
  for(const changed of [{machine:undefined},{machine:""},{terminal:"other/t1"},{space:null},{tab:"wrong"},{pane:"other"}])
    assert.throws(()=>capture(host,{...source,...changed}));
  assert.equal(capture(host,{...source,pane:null}).pane,null);
});

test("reject disconnected, duplicate, replaced or renamed routes and changed sessions",async ()=>{
  for(const change of [{state:"connecting"},{id:"another"},{session:"other"},{name:"renamed"}]) {
    const {host,source,machine}=setup("demo");
    const bound=await bindOrigin(host,capture(host,source));
    Object.assign(machine,change);
    await assert.rejects(checkOrigin(host,bound));
  }
  const {host,source,routes}=setup("demo");
  const bound=await bindOrigin(host,capture(host,source));
  routes.push({...routes[0],name:"alias"});
  await assert.rejects(checkOrigin(host,bound));
  routes.pop();
  host.machines=()=>[{name:"demo",layout:"unavailable"}];
  await assert.rejects(checkOrigin(host,bound));
});

test("only versioned anchors can be claimed and stale or missing checks stop the action",()=>{
  const {source,host}=setup();
  const p={version:1,anchor:"current",phase:"context"};
  for (const pointer of [{...p,version:2},{...p,phase:"move"},{...p,anchor:"stale"}])
    assert.throws(()=>capture(host,source,pointer));
  const bound=capture(host,source,p);
  assertContext(host,bound);
  delete host.pointerAnchor;
  assert.throws(()=>assertContext(host,bound));
  assert.doesNotThrow(()=>capture(host,source));
});

test("explicit selection checks its cells again without using the newly focused terminal",()=>{
  const {host,rows}=setup();
  const {link,source}=selectionRequest(host);
  assert.equal(link.raw,"plan.md");
  host.focused=()=>null;
  assertContext(host,source);
  rows[0].cells[0].text="P";
  assert.throws(()=>assertContext(host,source),/changed/);
});

test("stock file links hand off once with direct open intent and web links pass",()=>{
  const shown=[];
  const open=p=>shown.push(p);
  const {source}=setup();
  assert.equal(linkCommand(open,{source,link:{kind:"url",raw:"https://example.org"}}),"pass");
  assert.equal(shown.length,0);
  assert.equal(linkCommand(open,{source,link:{kind:"file",path:null,raw:"file:///doc.md"}}),"handled");
  assert.equal(shown.length,1);
  assert.equal(shown[0].props.intent,"open");
  assert.throws(()=>linkCommand(()=>{throw Error("cannot launch");},{source,link:{kind:"file",raw:"plan.md"}}));
});

test("a new foreground agent or explicit discussion label cuts off the old terminal scope",()=>{
  const {host,source,record}=setup();
  record.program={key:"codex",agent:true};
  record.foreground={pid:301};
  const a=capture(host,source);
  record.foreground.pid=302;
  assert.throws(()=>assertContext(host,a),/changed/);
  const b=capture(host,source);
  record.labels={"file-actions.conversation":"next"};
  assert.throws(()=>assertContext(host,b),/changed/);
});

test("home expansion and bare search use the source Core when the app has a different home",async ()=>{
  const {host}=setup();
  const {sourceExec}=await import("../mods/file-actions/source.js");
  const calls=[];
  host.hc=async args=>{calls.push(args);return {code:0,stdout:"/source/home\n"};};
  host.exec=async (...args)=>{calls.push(args);return {code:0,stdout:"/peer/home\n"};};
  assert.equal(await sourceExec(host,null,"/usr/bin/printenv",["HOME"]),"/source/home\n");
  assert.deepEqual(calls[0],["exec","--timeout","10","--","/usr/bin/printenv","HOME"]);
  assert.equal(await sourceExec(host,"demo","/usr/bin/printenv",["HOME"]),"/peer/home\n");
  assert.equal(calls[1][2].on,"demo");
  host.hc=async()=>{throw Error("private diagnostic");};
  await assert.rejects(sourceExec(host,null,"/bin/sh",[]),/Check access/);
});

test("selection honors visible OSC 8 and stops when its destination changes under the same label",()=>{
  const {host}=setup();
  let links=[["file:///project/other.md",0,0,7]];
  host.terminalVisibleLinks=()=>({from:0,links});
  const req=selectionRequest(host);
  assert.equal(req.link.raw,"file:///project/other.md");
  assert.equal(req.link.explicit,true);
  assertContext(host,req.source);
  links=[["file:///project/moved.md",0,0,7]];
  assert.throws(()=>assertContext(host,req.source),/changed/);
  links=[["file:///a",0,0,3],["file:///b",0,3,7]];
  assert.throws(()=>selectionRequest(host),/one/);
  links=[["file:///a",0,2,7]];
  assert.throws(()=>selectionRequest(host),/one/);
  links=[["https://example.org",0,0,7]];
  assert.throws(()=>selectionRequest(host),/file link/);
});

test("O: the selection command rechecks a moved endpoint and hard break even with identical text",()=>{
  const {host,rows,record}=setup();
  const text=["./runs/calibration-2026/long-sec","     tion/cache/result.txt"];
  rows.splice(0,1,...text.map(s=>({cells:[...s].map(text=>({text,wide:false})),wrapped:false})));
  record.selection={start:{row:1,col:25},end:{row:0,col:0}};
  host.focused=()=>({...setup().source,selection:record.selection});
  const {link,source}=selectionRequest(host);
  assert.equal(link.raw,"./runs/calibration-2026/long-section/cache/result.txt");
  assert.deepEqual(link.alternatives,[]);
  assertContext(host,source);
  record.selection.start.col--;
  assert.throws(()=>assertContext(host,source),/changed/);
  record.selection.start.col++;
  rows[0].wrapped=true;
  assert.throws(()=>assertContext(host,source),/changed/);
  rows[0].wrapped=false;
  record.selection=null;
  assert.throws(()=>assertContext(host,source),/changed/);
});

test("O: a selected OSC 8 title need not resemble a filename",()=>{
  const {host,rows}=setup();
  rows[0].cells=[..."Drawing"].map(text=>({text,wide:false}));
  host.terminalVisibleLinks=()=>({from:0,links:[["file:///tmp/part.3mf",0,0,7]]});
  assert.equal(selectionRequest(host).link.raw,"file:///tmp/part.3mf");
});
