import { div, image } from "gpui-kit";
import { v_flex, h_flex, TextView, Editor, EditorState } from "gpui-base";
import * as host from "herdr";
import { activate, bindViewer, closeFile, loadToken, acceptResult, monitorGroups, planViewer, visible } from "./viewer-model.js";
import { state, nonce, revision, sessionDir } from "./session.js";
import { command, inspect, verify } from "./io.js";
import { readPreview } from "./preview.js";
import { changed } from "./source.js";
import { recentItems } from "./panel-model.js";
import { fetchFile } from "./transfer.js";

const leaf=path=>path.split("/").pop();
const activeFile=v=>v.files.find(f=>f.key===v.active);
const find=(s,id)=>s.viewers.find(v=>v.id===id);

export async function openViewer(file,source,action,check,dismiss) {
  const id=nonce();
  const plan=await state(data=>{
    check();
    const panes=host.panes(), now=Date.now();
    data.viewers=data.viewers.filter(v=>v.pane ? panes.some(p=>p.pane===v.pane && p.mod==="file-actions") : now-v.used<5000);
    const plan=planViewer(data.viewers,panes,source,file,action,id,now);
    data.recent=recentItems(data.recent,source,[file],"Opened",now);
    return plan;
  });
  check();
  if (plan.command==="pane.focus") {
    bindViewer(plan.viewer,host.panes(),host.spaces());
  }
  dismiss();
  if (plan.command==="pane.focus") host.run("tab.select",{id:plan.viewer.tab});
  host.run(plan.command,plan.args);
}

function button(id,label,action) {
  return div().id(id).px(8).py(5).rounded(5).flex_none().cursor_pointer()
    .hover(el=>el.bg(host.theme().hover)).on_click((_,cx)=>action(cx)).child(label);
}

export class Viewer {
  constructor(id) {
    this.id=id;
    this.documents=new Map();
    this.pending=true;
    this.nextProbe=0;
  }

  init(cx) {
    cx.timer.every(250,cx=>{
      if (this.closed || this.checking) return;
      this.checking=true;
      cx.spawn(async cx=>{
        try { await this.tick(cx); }
        catch { this.stale="Out of date. Check the source and retry."; this.nextProbe=Date.now()+5000; cx.notify(); }
        finally { this.checking=false; }
      });
    });
  }

  async tick(cx) {
    if (this.busy) return;
    const rev=revision(), panes=host.panes(), spaces=host.spaces();
    if (!this.data || rev!==this.rev) {
      const data=await state();
      const v=find(data,this.id);
      if (this.closed) return;
      if (!v) {
        this.stale="Reopen from source.";
        this.closed=true;
        cx.notify();
        return;
      }
      if (!v.pane) {
        await state(s=>bindViewer(find(s,this.id),host.panes(),host.spaces()));
        return;
      }
      bindViewer(v,panes,spaces);
      this.data=data;
      this.rev=rev;
      const previous=this.view;
      this.view=v;
      for (const [key,doc] of this.documents) {
        if (v.files.some(f=>f.key===key)) continue;
        this.dispose(doc);
        this.documents.delete(key);
      }
      if (!previous || loadToken(previous)!==loadToken(v)) {
        this.pending=true;
        this.stale=null;
        this.nextProbe=0;
      }
      cx.notify();
    }
    const v=this.view;
    if (!visible(v,panes,spaces)) { this.hidden=true; return; }
    if (this.hidden) { this.hidden=false; this.pending=true; this.nextProbe=0; }
    const group=monitorGroups(this.data.viewers,panes,spaces).find(g=>g.leader===this.id);
    if (group && Date.now()>=this.nextProbe) {
      const delay=v.source.machine?2200:700;
      const files=await inspect(group.source,group.paths,true).catch(()=>[]);
      if (this.closed || revision()!==this.rev || this.busy) return;
      this.nextProbe=Date.now()+(files.length?delay:5000);
      const changes=[];
      for (const id of group.members) {
        const member=find(this.data,id), item=activeFile(member);
        const f=files.find(f=>f.path===item.file.path && f.kind===item.file.kind);
        if ((item.observed?.stamp ?? null)!==(f?.stamp ?? null) || item.observed===undefined)
          changes.push({id,key:item.key,observed:f ?? null});
      }
      if (changes.length) {
        await state(s=>{
          for(const {id,key,observed} of changes) {
            const member=find(s,id);
            if (member?.active===key) activeFile(member).observed=observed;
          }
        });
        return;
      }
    }
    const item=activeFile(v), file=item.observed;
    if (file===undefined) return;
    if (!file) {
      if (this.pending || !this.stale) {
        this.stale="Out of date. The file or machine is unavailable.";
        this.pending=false;
        cx.notify();
      }
      return;
    }
    const doc=this.documents.get(item.key);
    if (!this.pending && doc?.stamp===file.stamp && !this.stale) return;
    if (!this.pending && this.failed===file.stamp) return;
    this.pending=false;
    const token=loadToken(v);
    const index=this.requestPage ?? (doc?.page?.offset<file.size ? doc.page.index : 0);
    this.requestPage=null;
    try {
      const result=await readPreview(file,index,{
        machine:v.source.machine,exec:command,
        read:path=>host.readTextFile(path,{on:v.source.machine}),
        image:f=>this.image(f,v.source,cx)
      });
      await verify(file,v.source,false);
      const current=find(await state(),this.id);
      if (this.closed || !acceptResult(current,token) || this.busy || this.pending ||
          activeFile(current).observed?.stamp!==file.stamp || !visible(current,host.panes(),host.spaces())) {
        this.dispose(result);
        this.pending=true;
        return;
      }
      if (result.type==="text") {
        if (doc?.editor) {
          const pos=doc.editor.selected_range();
          doc.editor.set_value(result.body);
          if (pos.end<=result.body.length) doc.editor.set_selected_range(pos);
          result.editor=doc.editor;
        } else result.editor=EditorState.new({value:result.body,readonly:true,font_family:host.settings().font_family});
        delete result.body;
      }
      if (doc?.asset) this.dispose(doc);
      this.documents.set(item.key,{...result,stamp:file.stamp,id:doc?.id || nonce()});
      this.stale=null;
      this.failed=null;
    } catch {
      this.stale="Out of date. Preview unavailable. Check the source and retry.";
      this.failed=file.stamp;
    }
    cx.notify();
  }

  async image(file,source,cx) {
    let path=file.path;
    if (source.machine) {
      path=await fetchFile(file,source,false,{
        cache:host.appHome()+"/data/file-actions/cache",exec:command,
        stage:cancel=>{this.cancelTransfer=cancel;},
        active:()=>!this.closed,verify:()=>verify(file,source,false),sleep:ms=>cx.sleep(ms),
        progress:done=>{this.progress=done+" of "+file.size+" bytes";cx.notify();},
        confirm:details=>new Promise(resolve=>{
          this.confirm=details;
          this.answer=ok=>{this.confirm=null;this.answer=null;resolve(ok);cx.notify();};
          cx.notify();
        })
      });
      this.progress=null;
      if (!path) throw new Error("Transfer cancelled.");
    }
    const info=await command("/usr/bin/sips",["-g","pixelWidth","-g","pixelHeight",path]);
    const w=Number(info.match(/pixelWidth:\s*(\d+)/)?.[1]), h=Number(info.match(/pixelHeight:\s*(\d+)/)?.[1]);
    if (!w || !h || w*h>40000000) throw new Error("Preview unavailable.");
    const output=await sessionDir()+"/"+nonce()+".png";
    const scale=Math.max(w,h)>2560 ? ["-Z","2560"] : [];
    await command("/usr/bin/sips",["-s","format","png",...scale,path,"--out",output]);
    return output.slice(host.appHome().length+1);
  }

  dispose(doc) {
    doc.editor?.release();
    if (doc.asset) command("/bin/rm",["-f",host.appHome()+"/"+doc.asset]).catch(()=>{});
  }

  close() {
    this.closed=true;
    this.answer?.(false);
    for(const doc of this.documents.values()) this.dispose(doc);
    this.documents.clear();
    return this.cancelTransfer?.();
  }

  edit(cx,key,remove=false) {
    if (this.busy || this.closed) return;
    this.busy=true;
    cx.spawn(async cx=>{
      try {
        const last=await state(s=>{
          const v=find(s,this.id);
          if (!v) throw new Error(changed);
          bindViewer(v,host.panes(),host.spaces());
          if (!remove) activate(v,key,Date.now());
          else if (closeFile(v,key)) {
            s.viewers=s.viewers.filter(other=>other.id!==v.id);
            return v;
          }
        });
        if (last) {
          bindViewer(last,host.panes(),host.spaces());
          host.run("pane.close",{pane:last.pane});
        }
      } catch { this.stale="Preview owner unavailable. Reopen from source."; }
      this.busy=false;
      cx.notify();
    });
  }

  render(cx) {
    const t=host.theme(), v=this.view, doc=this.documents.get(v?.active);
    const root=v_flex().size_full().bg(t.surface).text_color(t.foreground).text_size(13);
    if (!v) return root.child(div().p(16).child(this.stale || "Opening preview…"));
    const tabs=h_flex().id("tabs").h(38).flex_none().items_center().gap(4).px(6).bg(t.chrome).overflow_x_scrollbar();
    for(const {key,file} of v.files) {
      tabs.child(h_flex().id("tab"+key).flex_none().items_center().rounded(6)
        .when(key===v.active,el=>el.bg(t.selected))
        .child(button("select"+key,leaf(file.path),cx=>this.edit(cx,key)))
        .child(button("close"+key,"×",cx=>this.edit(cx,key,true))));
    }
    root.child(tabs);
    const meta=h_flex().px(12).h(30).flex_none().gap(8).items_center().text_size(11).text_color(t.muted)
      .child(div().flex_none().child(v.source.machine || "This Mac"))
      .child(div().min_w(0).flex_1().truncate().child(activeFile(v).file.path));
    if (doc?.page?.count>1) {
      const {index,count}=doc.page;
      const page=(n,cx)=>{this.pending=true;this.requestPage=n;cx.notify();};
      if (index) meta.child(button("prev","Previous",cx=>page(index-1,cx)));
      meta.child(div().child((index+1)+" / "+count));
      if (index+1<count) meta.child(button("next","Next",cx=>page(index+1,cx)));
    }
    root.child(meta);
    if (this.confirm) {
      const {machine,size,destination}=this.confirm;
      return root.child(v_flex().p(14).gap(8)
        .child(div().child("Transfer "+size+" bytes from "+machine+" to "+destination+"?"))
        .child(h_flex().child(button("no","Cancel",()=>this.answer(false))).child(button("yes","Transfer",()=>this.answer(true)))));
    }
    if (this.stale) root.child(h_flex().px(12).py(6).items_center().gap(8).text_color(t.blocked)
      .child(div().flex_1().min_w(0).child(this.stale))
      .child(button("retry","Retry",cx=>{this.failed=null;this.pending=true;this.nextProbe=0;cx.notify();})));
    if (!doc) return root.child(div().p(14).child(this.stale?"":this.progress || "Loading preview…"));
    if (doc.editor) return root.child(Editor.new(doc.editor).flex_1().min_h(0));
    if (doc.asset) return root.child(div().flex_1().min_h(0).p(10).child(image(doc.asset).size_full()));
    return root.child(div().id("scroll"+doc.id).flex_1().min_h(0).overflow_y_scrollbar().p(18)
      .child(TextView.markdown("md"+doc.id,doc.body).raw_html(false).on_link_click(()=>{}).selectable(true)));
  }
}
