import { View, div } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import * as host from "herdr";
import { checking, props, theme, closeOverlay, notify, home, appHome } from "herdr";
import { resolveReference } from "./paths.js";
import { modifiedLabel } from "./files.js";
import { capture, selectionRequest, bindOrigin, assertContext, changed } from "./source.js";
import { command, inspect, verify } from "./io.js";
import { Conversation, remember, navigate } from "./panels.js";
import { listKey, checkPanel, delegateKey } from "./panel-model.js";
import { nonce } from "./session.js";
import { Viewer, openViewer } from "./viewer.js";
import { actions, dispatch } from "./actions.js";
import { fetchFile, copyLease, checkCopy, sweep } from "./transfer.js";

const VERSION="0.3.0";
const leaf=p=>p.split("/").filter(Boolean).pop() || "/";
const desktop=()=>({exec:command,cache:appHome()+"/data/file-actions/cache",downloads:home()+"/Downloads/Herdr"});

export default class FileActions extends View {
  init(_props,cx) {
    this.busy="Finding file…";
    this.index=0;
    if (checking()) return;
    const mode=typeof host.pointerAnchor==="function"?"enhanced":"stock";
    const loaded=VERSION+"/"+mode;
    if (host.shared("file-actions.loaded")!==loaded) host.setShared("file-actions.loaded",loaded);
    const p=props() || {};
    this.overlay=p.overlay;
    if (p.conversation && !p.overlay) {
      this.conversation=new Conversation();
      this.conversation.init(cx);
      return;
    }
    this.row=p.row;
    if (p.viewerId && !p.overlay) {
      this.viewer=new Viewer(p.viewerId);
      this.viewer.init(cx);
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
      if (this.row && (!this.row.path?.startsWith("/") || p.source.instance!==source.instance ||
          (p.source.origin && p.source.origin!==source.origin))) throw new Error(changed);
      const files=this.row ? await inspect(source,[this.row.path]) :
        !source.machine && !link.raw.startsWith("~/") && link.path?.startsWith("/") ? await inspect(source,[link.path]) :
        await resolveReference(link,paths=>inspect(source,paths));
      this.check();
      if (!files.length) throw new Error("File not found on the source machine. Check the full path.");
      if (this.row && (files[0].kind==="folder")!==this.row.dir) throw new Error(changed);
      if (files.length>1) this.choices=files;
      else await this.select(files[0],cx);
    });
  }

  close() {
    this.closed=true;
    const release=this.viewer?.close();
    this.conversation?.close();
    this.answer?.(false);
    return release || this.cancelTransfer?.();
  }

  check() {
    if (this.closed) throw new Error(changed);
    assertContext(host,this.source);
    if (this.row) checkPanel(this.row,this.source,host.shared(listKey(this.row.owner)));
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
    if (!this.row) await remember(this.source,file,"Mentioned").catch(()=>{});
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
    this.lastAction=action;
    this.cancelled=false;
    if (String(action).startsWith("files:")) {
      if (!this.row?.actions?.some(([,key])=>key===action)) throw new Error(changed);
      await verify(file,source);
      this.check();
      host.setShared(delegateKey,{owner:this.row.owner,token:this.row.token,action:action.slice(6),id:nonce()});
      closeOverlay(this.overlay);
      return;
    }
    const ops={
      ...desktop(),
      verify:async ()=>{this.check(); await verify(file,source); this.check();},
      active:()=>!this.closed,
      stage:cancel=>{this.cancelTransfer=cancel;},
      sleep:ms=>cx.sleep(ms),
      confirm:details=>new Promise(resolve=>{
        this.confirm=details;
        this.answer=ok=>{ this.confirm=null; this.answer=null; resolve(ok); };
        cx.notify();
      }),
      progress:done=>{ this.busy="Transferring "+done+" of "+file.size+" bytes"; cx.notify(); },
      checkCopy:async path=>{await checkCopy(ops,path); this.check();},
      pin:async (path,count)=>{
        await copyLease(ops,path,count);
        if (count===null) this.check();
      },
      fetch:async (target,permanent)=>{
        const result=await fetchFile(target,source,permanent,ops);
        if (!result) { this.cancelled=true; return null; }
        this.check();
        notify({title:permanent?"Download complete":"Local copy · "+source.machine,body:result,level:"success"});
        return result;
      },
      folder:f=>navigate(source,f,()=>this.check()),
      preview:(f,direction)=>openViewer(f,source,direction,()=>this.check(),()=>closeOverlay(this.overlay))
    };
    await dispatch(action,file,source,ops);
    if (action==="open" && file.kind!=="folder" && !this.cancelled) await remember(source,file,"Opened").catch(()=>{});
    if (source.machine && ["open","reveal","copyFile"].includes(action)) {
      const count=await command("/usr/bin/osascript",["-l","JavaScript","-e",'ObjC.import("AppKit"); String($.NSPasteboard.generalPasteboard.changeCount)']).catch(()=>null);
      if (count) await sweep(ops,Number(count)).catch(()=>{});
    }
    if (!this.closed && !["preview","right","down"].includes(action)) closeOverlay(this.overlay);
  }

  render(cx) {
    if (this.viewer) return this.viewer.render(cx);
    if (this.conversation) return this.conversation.render(cx);
    const t=theme(), file=this.file;
    const frame=v_flex().size_full().bg(t.surface).text_color(t.foreground).text_size(13);
    if (this.handle) frame.track_focus(this.handle);
    if (file) frame.child(h_flex().id("source").tooltip("File Actions "+VERSION).h(34).flex_none().px(12).gap(8).items_center()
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
    if (this.busy) {
      frame.child(div().p(14).child(this.busy));
      if (this.cancelTransfer) frame.child(div().id("cancel").mx(12).p(8).rounded(6).cursor_pointer()
        .hover(el=>el.bg(t.hover)).on_click(()=>closeOverlay(this.overlay)).child("Cancel transfer"));
      return frame;
    }
    if (this.error) {
      frame.child(div().px(12).py(8).whitespace_normal().text_color(t.blocked).child(this.error));
      if (!this.overlay || !file || this.error===changed) return frame;
      if (this.lastAction && /retry/i.test(this.error))
        frame.child(div().id("retry").px(12).py(6).cursor_pointer().text_color(t.accent)
          .on_click((_,cx)=>this.choose(this.lastAction,cx)).child("Retry"));
    }
    if (!file) frame.child(div().px(12).py(8).font_semibold().child("Choose a file · "+(this.source.machine || "This Mac")));
    else {
      frame.child(div().px(12).text_size(11).truncate().text_color(t.muted).child(file.path));
      if (this.source.machine) frame.child(div().px(12).py(4).text_size(11).text_color(t.muted)
        .child(file.kind==="folder"?"Browse in Files":"Open, Reveal and Copy File use a local copy."));
    }
    const items=this.choices ? this.choices.map(f=>[f.path,f]) : [...actions(file,this.source),...(this.row?.actions || [])];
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
        .child(div().font_semibold().whitespace_normal().child(leaf(label)))
        .child(div().text_size(12).whitespace_normal().child(label))
        .child(div().text_size(11).text_color(t.muted).child(modifiedLabel(key))) :
        div().truncate().child(label)))));
  }
}
