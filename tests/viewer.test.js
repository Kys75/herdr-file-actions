import test from "node:test";
import assert from "node:assert/strict";
import { planViewer, bindViewer, closeFile, activate, visible, monitorGroups, loadToken, acceptResult, previewPage } from "../mods/file-actions/viewer-model.js";
import { previewType } from "../mods/file-actions/paths.js";

function world() {
  const source={space:"space",tab:"a",pane:"p",terminal:"t1",machine:null,instance:"new",origin:"local",anchor:"private",selection:{raw:"private"}};
  const file={path:"/tmp/doc.md",stamp:"one",kind:"file",size:20};
  const panes=[{tab:"a",pane:"p",terminal:"t1",focused:false}];
  const spaces=[{id:"space",machine:null,active:true,tabs:[{id:"a",active:true}]}];
  const viewers=[];
  let tick=0;
  const open=(name,action="preview",from=source)=>planViewer(viewers,panes,from,{...file,path:"/tmp/"+name},action,"id"+(++tick),tick);
  const attach=(v,tab="b")=>{
    if(!spaces[0].tabs.some(i=>i.id===tab)) spaces[0].tabs.push({id:tab,active:false});
    panes.push({pane:"pv"+tick,tab,terminal:null,mod:"file-actions"});
    bindViewer(v,panes,spaces);
  };
  return {source,file,panes,spaces,viewers,open,attach};
}

test("first tab records one owner in the captured space, groups documents and focuses matches",()=>{
  const {open,attach,viewers}=world();
  const {viewer:v,command,args}=open("a.md");
  assert.equal(command,"tab.new");
  assert.deepEqual(args,{space:"space",name:"Preview",mod:"file-actions",props:{viewerId:"id1"}});
  assert.ok(!JSON.stringify(v).includes("private"));
  attach(v);
  const b=open("b.md");
  assert.equal(b.viewer.id,v.id);
  assert.equal(b.command,"pane.focus");
  assert.equal(v.files.length,2);
  const again=open("a.md");
  assert.equal(again.viewer.active,v.files[0].key);
  assert.equal(v.files.length,2);
  assert.equal(viewers.length,1);
  assert.ok(!closeFile(v,v.active));
  assert.equal(v.files[0].file.path,"/tmp/b.md");
  assert.ok(closeFile(v,v.active));
});

test("explicit splits are always new, preserve the source and use distinct directions",()=>{
  const {open,attach,viewers,source}=world();
  const a=open("a.md");
  attach(a.viewer);
  for (const direction of ["right","down"]) {
    const v=open("a.md",direction);
    assert.equal(v.command,"pane.split");
    assert.equal(v.args.pane,source.pane);
    assert.equal(v.args.direction,direction);
    assert.equal(v.args.mod,"file-actions");
    attach(v.viewer,"a");
  }
  assert.equal(viewers.length,3);
  assert.equal(new Set(viewers.map(v=>v.id)).size,3);
  activate(viewers[1],viewers[1].active,10);
  assert.equal(open("a.md").viewer.id,viewers[1].id);
  assert.notEqual(open("other.md","preview",{...source,instance:"another"}).viewer.id,a.viewer.id);
});

test("wrong owner, removed pane, hidden space, zoom and stale completions",()=>{
  const {open,attach,panes,spaces,viewers,source}=world();
  const v=open("a.md").viewer;
  assert.throws(()=>bindViewer(v,panes,spaces),/owner/);
  attach(v);
  assert.equal(visible(v,panes,spaces),false);
  spaces[0].tabs[1].active=true;
  assert.equal(visible(v,panes,spaces),true);
  spaces[0].active=false;
  assert.equal(visible(v,panes,spaces),false);
  spaces[0].active=true;
  const token=loadToken(v);
  open("b.md");
  assert.equal(acceptResult(v,token),false);
  const b=loadToken(v);
  assert.equal(acceptResult(v,b),true);
  closeFile(v,v.active);
  assert.equal(acceptResult(v,b),false);
  const split=open("a.md","right");
  attach(split.viewer,"a");
  assert.equal(monitorGroups(viewers,panes,spaces)[0].paths.length,1);
  panes[0].zoomed=true;
  assert.equal(visible(split.viewer,panes,spaces),false);
  panes[0].terminal="t2";
  assert.throws(()=>open("x.md","down",source),/changed/);
});

test("text larger than the host read limit uses bounded pages, unsupported formats stay external",()=>{
  const size=1048581;
  assert.equal(previewPage(size,0).count,5);
  assert.equal(previewPage(size,4).length,5);
  assert.equal(previewPage(12,0).count,1);
  assert.equal(previewPage(0,0).length,0);
  assert.throws(()=>previewPage(size,10));
  for (const ext of ["png","jpeg","jpg","gif","webp"]) assert.equal(previewType("file."+ext),"image");
  assert.equal(previewType("slides.pdf"),null);
});
