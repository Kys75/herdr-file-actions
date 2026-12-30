import { selectedReference } from "./pointer.js";

export const changed = "The target changed. Select it again.";
const offline = "The source machine is unavailable. Reconnect and try again.";
const invalid = () => { throw new Error(changed); };

export function linkCommand(open,{link,source}) {
  if (link.kind!=="file") return "pass";
  open({mod:"file-actions",kind:"popup",width:420,height:368,at:"pointer",props:{link,source,intent:"open"}});
  return "handled";
}

function instance(host,source) {
  const t=host.terminals().find(t=>t.address===source.terminal);
  if (!t || t.state!=="live" || !Number.isFinite(t.created_ms)) invalid();
  return JSON.stringify([t.created_ms,t.pid,(t.program?.agent || t.report?.app)?t.foreground?.pid:null,t.report?.app || t.program?.key,t.labels?.["file-actions.conversation"] ?? null]);
}

function selectionEvidence(host,terminal,range) {
  const {start,end}=range;
  const count=Math.abs(start.row-end.row)+1;
  if (count>65) throw new Error("Select one complete file path.");
  const view=host.terminalRows(terminal,Math.min(start.row,end.row),count);
  if (!view || view.rows.length!==count) invalid();
  const destination=selectedDestination(host,terminal,range);
  const columns=view.rows[0].cells.reduce((n,c)=>n+(c.wide?2:1),0);
  const link=selectedReference(view.rows,range,columns,destination);
  return {link,evidence:JSON.stringify([link,view.rows.map(r=>r.wrapped)])};
}

function selectedDestination(host,terminal,range) {
  const view=host.terminalVisibleLinks?.(terminal);
  if (!view?.links?.length) return null;
  let {start:a,end:b}=range;
  if (a.row>b.row || (a.row===b.row && a.col>b.col)) [a,b]=[b,a];
  const hits=view.links.filter(([,row,x,end])=>{
    const y=view.from+row;
    return y>=a.row && y<=b.row && (y!==a.row || end>a.col) && (y!==b.row || x<=b.col);
  });
  if (!hits.length) return null;
  const uri=hits[0][0];
  if (hits.some(([raw])=>raw!==uri) || hits.length!==b.row-a.row+1 ||
      hits[0][2]>a.col || hits.at(-1)[3]<=b.col)
    throw new Error("Select one complete file link.");
  if (/^[a-z][a-z\d+.-]*:/i.test(uri) && !/^file:/i.test(uri))
    throw new Error("Select a file link on this machine.");
  return uri;
}

export function selectionRequest(host) {
  const f=host.focused();
  if (!f?.selection || !f.terminal) throw new Error("Select a file path in a terminal first.");
  const machine=host.spaces().find(s=>s.id===f.space)?.machine;
  const range={start:{...f.selection.start},end:{...f.selection.end}};
  const {link,evidence}=selectionEvidence(host,f.terminal,range);
  const source=capture(host,{...f,machine});
  return {link,source:{...source,selection:{range,evidence}}};
}

export function capture(host,input,pointer) {
  const {machine,terminal,space,tab,pane,cwd}=input;
  if (machine!==null && (typeof machine!=="string" || !/^[a-z0-9][a-z0-9._-]{0,31}$/.test(machine)))
    throw new Error("Unknown source machine.");
  if (!terminal || (terminal.includes("/") ? terminal.split("/")[0] : null)!==machine) invalid();
  if (pointer!=null && (pointer.version!==1 || !pointer.anchor || !["command","context"].includes(pointer.phase)))
    throw new Error("Unsupported pointer event. Select the file again.");
  const source={machine,terminal,space,tab,pane,cwd:cwd ?? null,instance:instance(host,input),anchor:pointer?.anchor};
  assertContext(host,source);
  return Object.freeze(source);
}

export function assertContext(host,source) {
  const {terminal,machine,pane,tab,cwd,anchor,selection}=source;
  const space=host.spaces().find(s=>s.id===source.space);
  if (!space || space.machine!==machine || !space.tabs.some(t=>t.id===tab) || instance(host,source)!==source.instance) invalid();
  if (pane!=null) {
    const p=host.panes().find(p=>p.pane===pane);
    if (!p || p.tab!==tab || p.terminal!==terminal || (p.cwd ?? null)!==cwd) invalid();
  }
  if (anchor && (typeof host.pointerAnchor!=="function" || !host.pointerAnchor(anchor))) invalid();
  if (selection) {
    const current=host.terminals().find(t=>t.address===terminal)?.selection;
    const {range,evidence}=selection;
    if (current!==undefined && ["start","end"].some(k=>current?.[k]?.row!==range[k].row ||
        current?.[k]?.col!==range[k].col)) invalid();
    try {
      if (selectionEvidence(host,terminal,range).evidence!==evidence) invalid();
    } catch { invalid(); }
  }
}

async function identity(host,route) {
  if (route===null) return "local";
  try {
    const machine=host.machines().find(m=>m.name===route);
    if (machine?.layout!=="ready") throw new Error();
    const result=await host.hc(["machine","ls","--json"]);
    if (result.code!==0) throw new Error();
    const {machines}=JSON.parse(result.stdout);
    const matches=machines.filter(m=>m.name===route);
    const m=matches[0];
    if (matches.length!==1 || !m.id || m.state!=="connected" ||
        machines.filter(other=>other.id===m.id && other.session===m.session).length!==1) throw new Error();
    return JSON.stringify([m.id,m.session ?? null]);
  } catch { throw new Error(offline); }
}

export async function bindOrigin(host,source) {
  const origin=await identity(host,source.machine);
  assertContext(host,source);
  return Object.freeze({...source,origin});
}

export async function checkOrigin(host,source) {
  if (await identity(host,source.machine)!==source.origin) invalid();
}

export function fileKey(source,path) {
  return JSON.stringify([source.origin,path]);
}

export function scopeKey(source) {
  return JSON.stringify([source.origin,source.terminal,source.instance]);
}

// A parallel app home may differ from the local Core's login environment.
export async function sourceExec(host,machine,program,args) {
  try {
    const result=machine===null ?
      await host.hc(["exec","--timeout","10","--",program,...args]) :
      await host.exec(program,args,{on:machine,timeout:10000});
    if (result.code===0) return result.stdout;
  } catch {}
  throw new Error("Cannot read this file. Check access and retry.");
}
