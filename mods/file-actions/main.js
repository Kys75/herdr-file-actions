import { View, div } from "gpui-kit";
import { v_flex, h_flex, TextView, Editor, EditorState } from "gpui-base";
import {
  exec, home, readTextFile, theme, checking, props, run, closeOverlay,
  focused, panes, spaces, terminalRows, settings, notify
} from "herdr";
import { resolveReference, selectedText, canOpen, previewType } from "./paths.js";
import { INSPECT, FETCH, entries, modifiedLabel, unchanged } from "./files.js";

const NAME = "file-actions";
const MAX_COPY = 8 * 1024 * 1024;
const leaf = p => p.split("/").filter(Boolean).pop() || "/";
const message = e => String(e?.message || e).slice(0,300);

function selection() {
  const f = focused();
  if (!f?.selection || !f.terminal) throw new Error("Select a file path in a terminal first.");
  const space = spaces().find(s => s.id === f.space);
  if (!space) throw new Error("Return to the source space and try again.");
  const {start, end} = f.selection;
  const count = Math.abs(start.row-end.row)+1;
  if (count > 128) throw new Error("Select one file path.");
  const view = terminalRows(f.terminal, Math.min(start.row,end.row), count);
  if (!view) throw new Error("The terminal is no longer visible.");
  const machine = f.terminal.includes("/") ? f.terminal.split("/")[0] : space.machine;
  return {source:{machine, pane:f.pane, terminal:f.terminal, cwd:f.cwd},
          link:{raw:selectedText(view.rows, f.selection)}};
}

async function command(program, args, options) {
  const result = await exec(program, args, options);
  if (result.code !== 0) throw new Error("The operation failed. Check access and retry.");
  return result.stdout;
}

async function inspect(source, paths) {
  const cwd = source.cwd?.startsWith("/") ? source.cwd : "";
  return entries(await command("/bin/sh", ["-c",INSPECT,NAME,cwd,...paths], {on: source.machine}));
}

async function verify(file, source) {
  const [now] = await inspect(source, [file.path]);
  if (!unchanged(file,now))
    throw new Error("The file changed. Select it again.");
}

function actions(file, source) {
  const {kind,path,size} = file;
  const remote = !!source.machine;
  const regular = kind === "file" || kind === "executable";
  const copyable = regular && size <= MAX_COPY;
  const preview = regular && previewType(path) && size <= 1048576;
  const options = [];
  if (canOpen(path) && (kind === "file" || kind === "folder") && (!remote || copyable))
    options.push(["Open","open"]);
  if (!remote || copyable) options.push(["Reveal in Finder","reveal"]);
  if (preview) {
    options.push(["Preview in Herdr","preview"]);
    if (source.pane) options.push(["Split Right","right"],["Split Down","down"]);
  }
  options.push(["Copy Path","copy"]);
  if (remote && copyable) options.push(["Download","download"]);
  return options;
}

export default class FileActions extends View {
  init(_props, cx) {
    this.busy = "Finding file…";
    this.index = 0;
    if (checking()) return;
    const p = props() || {};
    this.overlay = p.overlay;
    if (p.preview) {
      this.file = p.preview;
      this.source = p.source;
      this.loadPreview(cx);
      return;
    }
    this.handle = cx.focus_handle();
    this.handle.focus();
    this.task(cx, "Finding file…", async () => {
      const {source,link} = p.link ? p : selection();
      this.source = source;
      if (!source.machine && source.terminal?.includes("/")) throw new Error("Unknown source machine.");
      const files = !source.machine && link.path ? await inspect(source,[link.path]) :
        await resolveReference(link,paths=>inspect(source,paths));
      if (!files.length) throw new Error("No matching file. Try an absolute path.");
      if (files.length === 1) this.file = files[0];
      else this.choices = files;
    });
  }

  task(cx, label, fn) {
    this.busy = label;
    this.error = null;
    cx.notify();
    cx.spawn(async cx => {
      try { await fn(); }
      catch (e) { this.error = message(e); }
      this.busy = null;
      cx.notify();
    });
  }

  loadPreview(cx) {
    this.task(cx,"Loading preview…",async () => {
      const f=this.file;
      await verify(f,this.source);
      const value = await readTextFile(f.path,{on:this.source.machine});
      if (value == null || value.includes("\0")) throw new Error("No text preview available.");
      if (previewType(f.path)==="markdown") this.md = value;
      else this.editor = EditorState.new({value,readonly:true,font_family:settings().font_family});
      this.preview = true;
    });
  }

  choose(action,cx) {
    if (this.busy) return;
    if (this.choices) {
      if (!this.choices.includes(action)) return;
      this.task(cx,"Checking file…",async ()=>{
        await verify(action,this.source);
        this.file = action;
        this.choices = null;
        this.index = 0;
      });
      return;
    }
    const {file,source} = this;
    if (["preview","right","down"].includes(action)) {
      const viewer = {mod:NAME, props:{preview:file,source}};
      if (action === "preview") run("tab.new",{...viewer,name:leaf(file.path)});
      else {
        if (!panes().some(p => p.pane===source.pane && p.terminal===source.terminal)) {
          this.error="The source pane changed. Select the link again.";
          cx.notify();
          return;
        }
        run("pane.split",{...viewer,pane:source.pane,direction:action});
      }
      closeOverlay(this.overlay);
      return;
    }
    this.task(cx,source.machine && action!=="copy" ? "Saving a local copy…" : "Working…",async () => {
      await verify(file,source);
      let target=file.path;
      if (action==="copy") {
        await command("/bin/sh",["-c",'printf %s "$1" | /usr/bin/pbcopy',NAME,target]);
      } else {
        if (source.machine) {
          if (!/^[a-z0-9][a-z0-9._-]{0,31}$/.test(source.machine)) throw new Error("Invalid machine name.");
          const root = home()+"/Downloads/Herdr";
          target=await command("/bin/sh",["-c",FETCH,NAME,root,source.machine,target,String(file.size)],{timeout:90000});
          if (!target.startsWith(root+"/")) throw new Error("Could not save a local copy.");
          notify({title:"Local copy saved",body:target,level:"success"});
        }
        if (action==="open") await command("/usr/bin/open",[target]);
        if (action==="reveal") await command("/usr/bin/open",["-R",target]);
      }
      closeOverlay(this.overlay);
    });
  }

  render(cx) {
    const t=theme();
    const frame=v_flex().size_full().bg(t.surface).text_color(t.foreground).text_size(13);
    const file=this.file;
    if (file) frame.child(h_flex().h(34).flex_none().px(12).gap(8).items_center()
      .child(div().flex_1().min_w(0).font_semibold().truncate().child(leaf(file.path)))
      .child(div().text_size(11).text_color(t.muted).child(this.source.machine || "This Mac")));
    if (this.busy || this.error) return frame.child(div().p(14).child(this.error || this.busy));
    if (this.preview) {
      if (this.editor) return frame.child(Editor.new(this.editor).flex_1().min_h(0));
      return frame.child(div().id("doc").flex_1().min_h(0).overflow_y_scrollbar().p(16)
        .child(TextView.markdown("document",this.md).raw_html(false).selectable(true)));
    }
    if (!file) frame.child(div().px(12).py(8).font_semibold().child("Choose a file · "+(this.source.machine || "This Mac")));
    else {
      frame.child(div().px(12).text_size(11).truncate().text_color(t.muted).child(file.path));
      if (this.source.machine) frame.child(div().px(12).py(4).text_size(11).text_color(t.muted)
        .child(file.kind==="folder" ? "Remote folder" : file.size>MAX_COPY ? "Over 8 MiB. Use Files to download." : "Open and Reveal save a local copy."));
    }
    const items = this.choices ? this.choices.map(f=>[f.path,f]) : actions(file,this.source);
    const menu=v_flex().id("items").p(6).flex_1().min_h(0).overflow_y_scrollbar()
      .track_focus(this.handle).on_key_down((e,cx)=>{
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
