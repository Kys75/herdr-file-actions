import { changed, fileKey, scopeKey } from "./source.js";
import { candidates, previewType } from "./paths.js";
import { references } from "./pointer.js";

export const listKey=owner=>"file-actions.list."+owner;
export const delegateKey="file-actions.row-action";
export const navigationKey="file-actions.navigation";

export function managementItems(items,folder) {
  return items.filter(it=>it && (["paste","new-file","new-folder","rename","trash","delete"].includes(it[0]) ||
    (folder && it[0]==="download"))).map(([key,title])=>[title,"files:"+key]);
}

export function checkPanel(row,source,live) {
  if (!row?.token || live!==row.token || ["machine","space","tab","terminal"].some(k=>row[k]!==source[k]))
    throw new Error(changed);
}

export function navigateTarget(nav,source,now) {
  return nav && now>=nav.at && now-nav.at<10000 && nav.folder?.kind==="folder" &&
    nav.source.space===source.space && nav.source.tab===source.tab && nav.source.cwd===source.cwd &&
    nav.source.machine===source.machine && scopeKey(nav.source)===scopeKey(source) ? nav.folder.path : null;
}

export function recentItems(previous,source,files,label,now) {
  const scope=scopeKey(source), result=previous.slice();
  const rank={Mentioned:0,Opened:1,Output:2};
  for (const file of files) {
    if (!["file","executable"].includes(file.kind)) continue;
    const key=fileKey(source,file.path);
    const i=result.findIndex(x=>x.scope===scope && x.key===key);
    const item=i>=0?result.splice(i,1)[0]:null;
    result.unshift({key,scope,file,seen:now,label:item && rank[item.label]>rank[label] ? item.label : label});
  }
  return result.slice(0,250);
}

export const filters=["All","Documents","Code","Images","Archives","Other"];
export function fileFilter(file,query,type) {
  const name=file.path.split("/").pop();
  if (!name.toLowerCase().includes(query.trim().toLowerCase())) return false;
  const category=previewType(name);
  const kind=category==="image"?"Images":category==="markdown" || /\.(?:txt|csv|pdf|docx?|xlsx?|pptx?|rtf|odt)$/i.test(name)?"Documents":
    category==="text"?"Code":/\.(?:zip|tar|gz|rar|7z|xz|bz2)$/i.test(name)?"Archives":"Other";
  return type==="All" || type===kind;
}

export async function scanVisible(source,rows,links,lookup,home=null,columns) {
  const marked=links.map(([raw,y,a,b])=>({raw,explicit:true,spans:[[y,a,b]]}));
  const plain=references(rows,48,columns).filter(ref=>!ref.alternatives &&
    !ref.spans.some(([r,x,z])=>links.some(([,y,a,b])=>r===y && x<b && z>a)));
  const all=[...plain,...marked].sort((a,b)=>a.spans[0][0]-b.spans[0][0] || a.spans[0][1]-b.spans[0][1]);
  const paths=new Set(), groups=[];
  for (const ref of all.slice(-32)) {
    let choices;
    try { choices=candidates(ref.raw,ref.explicit); } catch { continue; }
    const group=[];
    for (let path of choices) {
      if (path.startsWith("~/")) {
        if (!home) continue;
        path=home+"/"+path.slice(2);
      }
      if (!path.startsWith("/")) {
        if (!source.cwd?.startsWith("/")) continue;
        path=source.cwd+"/"+path;
      }
      path=path.replace(/\/(?:\.\/|\/)+/g,"/");
      if (path.includes("/../") || path.length>4096 || paths.size>=64) continue;
      paths.add(path);
      group.push(path);
    }
    if (group.length) groups.push(group);
  }
  if (!paths.size) return [];
  const hits=new Map((await lookup([...paths])).map(f=>[f.path,f]));
  return groups.map(group=>group.map(p=>hits.get(p)).find(Boolean)).filter(Boolean);
}
