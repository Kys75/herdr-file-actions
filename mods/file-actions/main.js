import { View, div } from "gpui-kit";
import { v_flex, h_flex, TextView, Editor, EditorState } from "gpui-base";
import * as host from "herdr";
import { checking, props, theme, closeOverlay, notify, home, appHome } from "herdr";
import { resolveReference, previewType } from "./paths.js";
import { modifiedLabel } from "./files.js";
import { capture, selectionRequest, bindOrigin, assertContext, changed } from "./source.js";
import { command, inspect, verify } from "./io.js";
import { actions, dispatch } from "./actions.js";
import { fetchFile, copyLease, sweep } from "./transfer.js";

const leaf=p=>p.split("/").filter(Boolean).pop() || "/";
const desktop=()=>({exec:command,cache:appHome()+"/data/file-actions/cache",downloads:home()+"/Downloads/Herdr"});
const viewerPath=id=>appHome()+"/data/file-actions/views/"+id+".json";

export default class FileActions extends View {
  init(_props,cx) {
    this.busy="Finding file…";
    this.index=0;
    if (checking()) return;
    const p=props() || {};
    this.overlay=p.overlay;
    if (p.viewerId) {
      this.task(cx,"Loading preview…",async ()=>{
        if (!/^[a-z0-9]+$/.test(p.viewerId)) throw new Error("Reopen from source.");
        const {file,source}=JSON.parse(await host.readTextFile(viewerPath(p.viewerId)) || "{}");
        if (!file) throw new Error("Reopen from source.");
        this.file=file;
        this.source=source;
        await verify(file,source,false);
        const value=await host.readTextFile(file.path,{on:source.machine});
        if (value==null || value.includes("\0")) throw new Error("Preview unavailable.");
        await verify(file,source,false);
        if (previewType(file.path)==="markdown") this.md=value;
        else this.editor=EditorState.new({value,readonly:true,font_family:host.settings().font_family});
        this.preview=true;
      });
      return;
    }
    this.handle=cx.focus_handle();
    this.handle.focus();
    let request;
    try {
      request=p.link ? {link:p.link,source:capture(host,p.source,p.pointer)} : selectionRequest(host);
      this.direct=p.pointer ? p.pointer.phase==="command" : p.intent==="open";
    } catch (e) { this.busy=null; this.error=e.message; return; }
    this.task(cx,"Finding file…",async cx=>{
      const source=this.source=await bindOrigin(host,request.source);
      const {link}=request;
      const files=!source.machine && link.path?.startsWith("/") ? await inspect(source,[link.path]) :
        await resolveReference(link,paths=>inspect(source,paths));
      this.check();
      if (!files.length) throw new Error("No matching file. Select the full path.");
      if (files.length>1) this.choices=files;
      else await this.select(files[0],cx);
    });
  }

  close() {
    this.closed=true;
    this.answer?.(false);
  }

  check() {
    if (this.closed) throw new Error(changed);
    assertContext(host,this.source);
  }

  task(cx,label,fn) {
    this.busy=label;
    this.error=null;
    cx.notify();
    cx.spawn(async cx=>{
      try { await fn(cx); }
      catch (e) { this.error=String(e?.message || "The operation failed. Retry.").slice(0,200); }
      this.busy=null;
      if (!this.closed) cx.notify();
    });
  }

  async select(file,cx) {
    this.file=file;
    this.index=0;
    this.choices=null;
    if (this.direct) {
      this.direct=false;
      await this.perform("open",cx);
    }
  }

  choose(action,cx) {
    if (this.busy || this.closed) return;
    if (this.choices) {
      if (!this.choices.includes(action)) return;
      this.task(cx,"Checking file…",async cx=>{
        await verify(action,this.source);
        await this.select(action,cx);
      });
      return;
    }
    this.task(cx,"Working…",cx=>this.perform(action,cx));
  }

  async perform(action,cx) {
    const {file,source}=this;
    const ops={
      ...desktop(),
      verify:async ()=>{this.check(); await verify(file,source); this.check();},
      active:()=>!this.closed,
      sleep:ms=>cx.sleep(ms),
      confirm:details=>new Promise(resolve=>{
        this.confirm=details;
        this.answer=ok=>{ this.confirm=null; this.answer=null; resolve(ok); };
        cx.notify();
      }),
      progress:done=>{ this.busy="Transferring "+done+" of "+file.size+" bytes"; cx.notify(); },
      pin:(path,count)=>copyLease(ops,path,count),
      fetch:async (target,permanent)=>{
        const result=await fetchFile(target,source,permanent,ops);
        if (!result) return null;
        this.check();
        notify({title:permanent?"Download complete":"Local copy · "+source.machine,body:result,level:"success"});
        return result;
      },
      folder:async ()=>{throw new Error("Open Files needs the Files Transfer adapter. Use Copy Path.");},
      preview:async (f,direction)=>{
        const viewerId=Date.now().toString(36)+Math.random().toString(36).slice(2);
        const {anchor,selection,...origin}=source;
        await host.writeTextFile(viewerPath(viewerId),JSON.stringify({file:f,source:origin}),null);
        this.check();
        const viewer={mod:"file-actions",props:{viewerId}};
        if (direction==="preview") host.run("tab.new",{...viewer,space:source.space,name:"Preview"});
        else host.run("pane.split",{...viewer,pane:source.pane,direction});
      }
    };
    await dispatch(action,file,source,ops);
    if (source.machine && ["open","reveal","copyFile"].includes(action)) {
      const count=await command("/usr/bin/osascript",["-l","JavaScript","-e",'ObjC.import("AppKit"); String($.NSPasteboard.generalPasteboard.changeCount)']).catch(()=>null);
      if (count) await sweep(ops,Number(count)).catch(()=>{});
    }
    if (!this.closed) closeOverlay(this.overlay);
  }

  render(cx) {
    const t=theme(), file=this.file;
    const frame=v_flex().size_full().bg(t.surface).text_color(t.foreground).text_size(13);
    if (this.handle) frame.track_focus(this.handle);
    if (file) frame.child(h_flex().h(34).flex_none().px(12).gap(8).items_center()
      .child(div().flex_1().min_w(0).font_semibold().truncate().child(leaf(file.path)))
      .child(div().text_size(11).text_color(t.muted).child(this.source.machine || "This Mac")));
    if (this.confirm) {
      const {machine,path,size,destination,permanent}=this.confirm;
      return frame.child(v_flex().p(14).gap(12)
        .child(div().font_semibold().child("Transfer "+size+" bytes from "+machine+"?"))
        .child(div().whitespace_normal().child(path))
        .child(div().whitespace_normal().child((permanent?"Download to ":"Local copy in ")+destination))
        .child(h_flex().gap(10).children(["Cancel","Transfer"].map((label,i)=>div().id(label).px(12).py(8)
          .rounded(6).bg(i?t.accent:t.hover).text_color(i?t.accent_foreground:t.foreground).cursor_pointer()
          .on_click(()=>this.answer?.(!!i)).child(label)))));
    }
    if (this.busy) return frame.child(div().p(14).child(this.busy));
    if (this.error) {
      frame.child(div().px(12).py(8).whitespace_normal().text_color(t.blocked).child(this.error));
      if (!this.overlay || !file || this.error===changed) return frame;
    }
    if (this.preview) {
      if (this.editor) return frame.child(Editor.new(this.editor).flex_1().min_h(0));
      return frame.child(div().id("doc").flex_1().min_h(0).overflow_y_scrollbar().p(16)
        .child(TextView.markdown("document",this.md).raw_html(false).selectable(true)));
    }
    if (!file) frame.child(div().px(12).py(8).font_semibold().child("Choose a file · "+(this.source.machine || "This Mac")));
    else {
      frame.child(div().px(12).text_size(11).truncate().text_color(t.muted).child(file.path));
      if (this.source.machine) frame.child(div().px(12).py(4).text_size(11).text_color(t.muted)
        .child(file.kind==="folder"?"Browse in Files":"Open, Reveal and Copy File use a local copy."));
    }
    const items=this.choices ? this.choices.map(f=>[f.path,f]) : actions(file,this.source);
    const menu=v_flex().id("items").p(6).flex_1().min_h(0).overflow_y_scrollbar();
    frame.on_key_down((e,cx)=>{
        if (e.key==="escape") closeOverlay(this.overlay);
        else if (e.key==="enter") this.choose(items[this.index][1],cx);
        else if (e.key==="down" || e.key==="up") this.index=(this.index+(e.key==="up"?-1:1)+items.length)%items.length;
        else return;
        cx.stop_propagation();
        cx.notify();
      });
    return frame.child(menu.children(items.map(([label,key],i)=>h_flex().id("action-"+i).min_h(32).flex_none()
      .px(9).items_center().rounded(6).cursor_pointer()
      .when(this.index===i,el=>el.bg(t.hover)).hover(el=>el.bg(t.hover))
      .on_hover((active,cx)=>{ if (active && this.index!==i) {this.index=i;cx.notify();} })
      .on_click((_e,cx)=>this.choose(key,cx))
      .child(this.choices ? v_flex().flex_1().min_w(0).py(6)
        .child(div().whitespace_normal().child(label))
        .child(div().text_size(11).text_color(t.muted).child(modifiedLabel(key))) :
        div().truncate().child(label)))));
  }
}
