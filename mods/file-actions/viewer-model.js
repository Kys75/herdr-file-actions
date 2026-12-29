import { changed, fileKey, scopeKey } from "./source.js";

function owner(v,panes) {
  return panes.find(p=>p.pane===v.pane && p.tab===v.tab && p.mod==="file-actions" && !p.terminal);
}

export function activate(v,key,now) {
  if (!v.files.some(f=>f.key===key)) throw new Error(changed);
  v.active=key;
  v.used=now;
  v.generation++;
}

export function planViewer(viewers,panes,source,file,direction,id,now) {
  const {anchor,selection,...origin}=source;
  const key=fileKey(source,file.path), scope=scopeKey(source);
  const split=direction!=="preview";
  if (split && (!["right","down"].includes(direction) || !source.pane ||
      !panes.some(p=>p.pane===source.pane && p.tab===source.tab && p.terminal===source.terminal)))
    throw new Error(changed);
  const available=viewers.filter(v=>v.scope===scope && v.source.space===source.space && owner(v,panes))
    .sort((a,b)=>b.used-a.used);
  const existing=!split && (available.find(v=>v.files.some(f=>f.key===key)) || available[0]);
  if (existing) {
    const item=existing.files.find(f=>f.key===key);
    if (item) item.file=file;
    else existing.files.push({key,file});
    activate(existing,key,now);
    return {viewer:existing,command:"pane.focus",args:{pane:existing.pane}};
  }
  if (viewers.some(v=>!v.pane && now-v.used<5000)) throw new Error("A preview is opening. Retry in a moment.");
  const viewer={id,scope,source:origin,files:[{file,key}],active:key,used:now,generation:1,split,
    before:panes.map(p=>p.pane)};
  viewers.push(viewer);
  const args={mod:"file-actions",props:{viewerId:id}};
  return split ? {viewer,command:"pane.split",args:{...args,pane:source.pane,direction}} :
    {viewer,command:"tab.new",args:{...args,space:source.space,name:"Preview"}};
}

export function bindViewer(v,panes,spaces) {
  const space=spaces.find(s=>s.id===v.source.space && s.machine===v.source.machine);
  const fits=p=>space?.tabs.some(t=>t.id===p.tab) && (v.split ? p.tab===v.source.tab : p.tab!==v.source.tab);
  if (v.pane) {
    const p=owner(v,panes);
    if (p && fits(p)) return;
  } else {
    const matches=panes.filter(p=>p.mod==="file-actions" && !p.terminal && !v.before.includes(p.pane) && fits(p));
    if (matches.length===1) {
      v.pane=matches[0].pane;
      v.tab=matches[0].tab;
      delete v.before;
      return;
    }
  }
  throw new Error("Preview owner unavailable. Reopen from source.");
}

export function closeFile(v,key) {
  const i=v.files.findIndex(f=>f.key===key);
  if (i<0) throw new Error(changed);
  v.files.splice(i,1);
  if (key===v.active) v.active=v.files[Math.min(i,v.files.length-1)]?.key ?? null;
  v.generation++;
  return !v.files.length;
}

export function visible(v,panes,spaces) {
  const space=spaces.find(s=>s.id===v.source.space);
  if (!space?.active || !space.tabs.some(t=>t.active && t.id===v.tab) || !owner(v,panes)) return false;
  return !panes.some(p=>p.tab===v.tab && p.pane!==v.pane && p.zoomed);
}

export function monitorGroups(viewers,panes,spaces) {
  const groups=new Map();
  for(const v of viewers) {
    if (!visible(v,panes,spaces)) continue;
    const {origin,machine}=v.source;
    const id=JSON.stringify([origin,machine]);
    if (!groups.has(id)) groups.set(id,{leader:v.id,source:v.source,paths:[],members:[]});
    const group=groups.get(id);
    const path=v.files.find(f=>f.key===v.active).file.path;
    if (!group.paths.includes(path)) group.paths.push(path);
    group.members.push(v.id);
  }
  return [...groups.values()];
}

export const loadToken=v=>JSON.stringify([v.id,v.generation,v.active]);
export const acceptResult=(v,token)=>!!v && token===loadToken(v);

export function previewPage(size,index) {
  const step=262144;
  const count=size<=1048576?1:Math.ceil(size/step);
  if (!Number.isInteger(index) || index<0 || index>=count) throw new Error("Page unavailable.");
  const offset=step*index;
  return {count,index,offset,length:count===1?size:Math.min(step,size-offset)};
}
