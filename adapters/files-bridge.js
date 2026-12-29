// Imported only by the version-checked personal copy of Files Transfer.
import * as host from "herdr";
import { state, nonce } from "./session.js";
import { capture, bindOrigin, assertContext, changed } from "./source.js";
import { verify } from "./io.js";
import { listKey, delegateKey, navigationKey, managementItems, navigateTarget } from "./panel-model.js";

const warn=()=>host.notify({title:"Files",body:changed,level:"warning"});

export class FilesBridge {
  constructor(panel,location,cx) {
    this.panel=panel;
    this.base=location;
    this.lists=new Map();
    cx.timer.every(250,cx=>this.receive(cx));
  }

  location() {
    const base=this.base(), f=host.focused();
    const context=JSON.stringify([base,f?.terminal,f?.pane,f?.space,f?.tab]);
    if (this.navigation?.context!==context) this.navigation=null;
    return {...base,context,cwd:this.navigation?.path || base.cwd};
  }

  key() { return JSON.stringify(this.location()); }

  listed(path,entries) {
    const signature=JSON.stringify(entries.map(e=>[e.name,e.dir]));
    if (this.lists.get(path)!==signature) {
      this.lists.set(path,signature);
      this.invalidate();
    }
  }

  invalidate() {
    if (this.pending) host.setShared(listKey(this.panel.me),null);
    this.pending=null;
  }

  back(cx) {
    this.navigation=null;
    this.invalidate();
    this.panel.refresh(cx);
    cx.notify();
  }

  async source() {
    const f=host.focused();
    if (this.navigation && this.navigation.context===this.location().context) {
      assertContext(host,this.navigation.source);
      return this.navigation.source;
    }
    const machine=host.spaces().find(s=>s.active && s.id===f?.space)?.machine;
    if (f?.terminal) return capture(host,{...f,machine});
    const view=(await state()).viewers.find(v=>v.pane===f?.pane && v.tab===f.tab);
    if (!view || view.source.machine!==machine) throw new Error(changed);
    assertContext(host,view.source);
    return view.source;
  }

  open(target,items,cx) {
    const p=this.panel, context=p.context, token=nonce();
    this.invalidate();
    this.pending={target,token,context,actions:managementItems(items,target.dir)};
    host.setShared(listKey(p.me),token);
    cx.spawn(async ()=>{
      try {
        const source=await this.source();
        if (source.machine!==target.on || this.pending?.token!==token || this.key()!==context) throw new Error(changed);
        const {machine,space,tab,terminal}=source;
        const row={kind:"files",token,owner:p.me,machine,space,tab,terminal,
          path:target.path,dir:target.dir,actions:this.pending.actions};
        host.openOverlay({mod:"file-actions",kind:"popup",width:430,height:560,at:"pointer",
          props:{source,row,link:{raw:row.path,explicit:true}}});
      } catch { warn(); }
    });
  }

  receive(cx) {
    const row=host.shared(delegateKey), p=this.panel;
    if (row?.owner===p.me && row.id!==this.last) {
      this.last=row.id;
      host.setShared(delegateKey,null);
      const claim=this.pending;
      this.invalidate();
      if (claim && row.token===claim.token && this.key()===claim.context &&
          claim.actions.some(([,key])=>key==="files:"+row.action)) {
        p.take(cx,{...claim.target,id:row.id,action:row.action});
      } else warn();
    }
    const request=host.shared(navigationKey);
    if (!request || request===this.seen) return;
    this.seen=request;
    cx.spawn(async cx=>{
      try {
        const nav=(await state()).navigation;
        if (!nav || nav.id!==request || Date.now()-nav.at>=10000) return;
        // The user may have clicked an unfocused pane in the active tab.
        const current=await this.source();
        if (current.space!==nav.source.space || current.tab!==nav.source.tab || current.machine!==nav.source.machine)
          throw new Error(changed);
        const source=await bindOrigin(host,nav.source);
        const path=navigateTarget(nav,source,Date.now());
        if (!path) throw new Error(changed);
        await verify(nav.folder,source);
        if (host.shared(navigationKey)!==request) return;
        await state(s=>{ if (s.navigation?.id===request) delete s.navigation; });
        if (host.shared(navigationKey)!==request) return;
        host.setShared(navigationKey,null);
        this.navigation={context:this.location().context,path,source};
        this.invalidate();
        p.refresh(cx);
        cx.notify();
      } catch { warn(); }
    });
  }
}
