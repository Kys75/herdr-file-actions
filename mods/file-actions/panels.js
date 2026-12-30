import * as host from "herdr";
import { div } from "gpui-kit";
import { h_flex, v_flex, Input, InputState } from "gpui-base";
import { capture, bindOrigin, assertContext, changed, scopeKey, sourceExec } from "./source.js";
import { nonce, revision, state } from "./session.js";
import { inspect } from "./io.js";
import { recentItems, fileFilter, filters, scanVisible, listKey, navigationKey } from "./panel-model.js";

function node(root,id) {
  if (!root || root.id===id) return root;
  for (const child of root.children || []) {
    const match=node(child,id);
    if (match) return match;
  }
}

export function hasFiles() {
  return node(host.layout(),"files")?.content?.mod==="fa-files";
}

export async function navigate(source,folder,check) {
  if (!hasFiles()) throw new Error("Open Files needs the Files Transfer adapter. Use Copy Path.");
  const {anchor,selection,...origin}=source;
  const id=nonce();
  await state(s=>{s.navigation={id,at:Date.now(),source:origin,folder};});
  check();
  host.setShared(navigationKey,id);
  host.run("layout.select",{stack:"panel-body",child:"files"});
  host.run("layout.show",{id:"panel"});
}

export async function remember(source,file,label) {
  if (!["file","executable"].includes(file.kind)) return;
  await state(s=>{s.recent=recentItems(s.recent,source,[file],label,Date.now());});
}

async function activeSource() {
  const f=host.focused();
  if (!f) return null;
  const space=host.spaces().find(s=>s.id===f.space && s.active);
  if (!space) return null;
  if (f.terminal) return capture(host,{...f,machine:space.machine});
  const record=(await state()).viewers.find(v=>v.pane===f.pane && v.tab===f.tab && v.source.space===f.space);
  if (!record) return null;
  assertContext(host,record.source);
  return record.source;
}

async function scan(source) {
  const pane=host.panes().find(p=>p.pane===source.pane && p.terminal===source.terminal);
  if (!pane || !host.spaces().some(s=>s.active && s.tabs.some(t=>t.id===pane.tab && t.active))) return [];
  const links=host.terminalVisibleLinks?.(source.terminal);
  const term=host.terminals().find(t=>t.address===source.terminal);
  const count=links?.count ?? Math.min(64,pane.scroll?.len || term?.rows || 24);
  const from=links?.from ?? pane.scroll?.offset ?? Math.max(0,(host.terminalRows(source.terminal,0,1)?.total || 0)-count);
  const rows=host.terminalRows(source.terminal,from,count)?.rows;
  if (!rows) return [];
  const home=rows.some(row=>row.cells.some(cell=>cell.text==="~")) ?
    (await sourceExec(host,source.machine,"/usr/bin/printenv",["HOME"])).trimEnd() : null;
  return scanVisible(source,rows,links?.links || [],paths=>inspect(source,paths,true),home,links?.columns ?? term?.cols);
}

function button(id,label,fn) {
  return div().id(id).rounded(5).px(6).py(4).flex_none().text_size(12).text_color(host.theme().accent)
    .cursor_pointer().hover(el=>el.bg(host.theme().hover)).on_click((_,cx)=>fn(cx)).child(label);
}

export class Conversation {
  init(cx) {
    this.owner=nonce();
    this.items=[];
    this.filter=0;
    this.input=InputState.new({placeholder:"Search filenames"});
    this.input.on("change",(_,cx)=>{this.invalidate();cx.notify();});
    this.refresh=true;
    cx.timer.every(350,cx=>this.refreshIfDue(cx));
  }

  invalidate() {
    this.token=nonce();
    host.setShared(listKey(this.owner),this.token);
  }

  refreshIfDue(cx) {
    const layout=host.layout();
    if (node(layout,"panel")?.hidden || node(layout,"panel-body")?.active!=="conversation-files") {
      if (this.visible) this.invalidate();
      this.visible=false;
      return;
    }
    const f=host.focused();
    const term=host.terminals().find(t=>t.address===f?.terminal);
    const key=JSON.stringify([f?.space,f?.tab,f?.pane,f?.terminal,f?.cwd,term?.created_ms,term?.pid,term?.foreground?.pid,
      term?.report?.app,term?.labels?.["file-actions.conversation"],host.machines()]);
    if (key!==this.context || !this.visible) {
      this.context=key;
      this.visible=true;
      this.source=null;
      this.message=null;
      this.items=[];
      this.input.set_value("");
      this.filter=0;
      this.expanded=false;
      this.refresh=true;
      this.invalidate();
      cx.notify();
    }
    if (this.busy || (!this.refresh && this.rev===revision())) return;
    const collect=this.refresh;
    this.refresh=false;
    this.busy=true;
    this.rev=revision();
    const token=this.token;
    cx.spawn(async cx=>{
      try {
        const current=await activeSource();
        if (token!==this.token) return;
        if (!current) {
          this.message="Select a terminal to see its files.";
          return;
        }
        const source=await bindOrigin(host,current);
        if (collect) {
          const files=await scan(source);
          if (token!==this.token) return;
          assertContext(host,source);
          if (files.length) await state(s=>{
            s.recent=recentItems(s.recent,source,files,"Mentioned",Date.now());
          });
        }
        const data=await state();
        if (token!==this.token) return;
        assertContext(host,source);
        const items=data.recent.filter(r=>r.scope===scopeKey(source));
        if (JSON.stringify(this.items.map(x=>x.key))!==JSON.stringify(items.map(x=>x.key))) this.invalidate();
        this.source=source;
        this.items=items;
        this.message=null;
        this.rev=revision();
      } catch {
        if (token===this.token) {
          this.source=null;
          this.items=[];
          this.message="Source unavailable. Reconnect and refresh.";
        }
      } finally { this.busy=false; cx.notify(); }
    });
  }

  open(item) {
    if (!this.source || !this.items.includes(item)) return;
    const {machine,space,tab,terminal}=this.source;
    const row={owner:this.owner,token:this.token,machine,space,tab,terminal,path:item.file.path,dir:false,kind:"conversation"};
    host.openOverlay({mod:"file-actions",kind:"popup",width:420,height:370,at:"pointer",
      props:{source:this.source,row,link:{raw:row.path,explicit:true}}});
  }

  close() {
    this.invalidate();
    this.input?.release();
  }

  render(cx) {
    const t=host.theme(), query=this.input.value(), type=filters[this.filter];
    const entries=this.items.filter(item=>fileFilter(item.file,query,type));
    const frame=v_flex().size_full().min_h(0).bg(t.surface).rounded(9).overflow_hidden().text_color(t.foreground).text_size(13);
    frame.child(h_flex().h(40).flex_none().items_center().px(12)
      .child(div().flex_1().font_semibold().child("Conversation Files"))
      .child(button("refresh","Refresh",cx=>{this.refresh=true;this.refreshIfDue(cx);})));
    frame.child(div().px(12).text_size(11).text_color(t.muted)
      .child("Current terminal"+(this.source?" · "+(this.source.machine || "This Mac"):"")));
    frame.child(h_flex().px(10).py(8).gap(6).flex_none().items_center()
      .child(Input.new(this.input).flex_1().min_w(0).h(30).px(8).rounded(6).bg(t.input).text_size(12))
      .child(button("filter",type+" ▾",cx=>{this.expanded=!this.expanded;cx.notify();})));
    if (this.expanded) frame.child(h_flex().flex_none().flex_wrap().px(8).pb(6)
      .children(filters.map((name,i)=>button("type-"+i,name,cx=>{
        this.filter=i;
        this.expanded=false;
        this.invalidate();
        cx.notify();
      }))));
    const list=v_flex().id("recent").flex_1().min_h(0).overflow_y_scrollbar().px(6);
    if (!entries.length) list.child(div().p(10).text_color(t.muted).child(this.busy?"Checking visible references…":
      this.message || (this.items.length?"No matching files.":"No verified files yet. Open a file or refresh after new output.")));
    for (const item of entries) {
      const path=item.file.path;
      list.child(v_flex().id(item.key).flex_none().px(8).py(7).rounded(6).cursor_pointer()
        .tooltip(path).hover(el=>el.bg(t.hover)).on_click(()=>this.open(item))
        .on_mouse_down("right",(_,cx)=>{cx.stop_propagation();this.open(item);})
        .child(h_flex().gap(8).items_center().child(div().flex_1().min_w(0).truncate().child(path.split("/").pop()))
          .child(div().text_size(11).text_color(t.muted).child(item.label)))
        .child(div().text_color(t.muted).text_size(11).truncate().child(path)));
    }
    return frame.child(list);
  }
}
