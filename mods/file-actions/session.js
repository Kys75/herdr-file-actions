import * as host from "herdr";
import { command } from "./io.js";

// Each popup and mod pane has its own JS lifetime. Keep only an opaque
// change notification in global shared state. Never store file contents.
const signal="file-actions.change.v2";
export const nonce=()=>Date.now().toString(36)+Math.random().toString(36).slice(2);
export const revision=()=>host.shared(signal);
let session;
export async function sessionDir() {
  if (!session) {
    const root=host.appHome()+"/data/file-actions/private";
    const pid=await command("/usr/bin/perl",["-f","-e",String.raw`
      use File::Path 'make_path'; umask 077;
      my $d=shift;
      make_path($d,{mode=>0700});
      die if -l $d || !-o $d || (stat $d)[2]&077;
      my $pid=getppid;
      mkdir "$d/$pid",0700 unless -d "$d/$pid";
      die if -l "$d/$pid" || !-o "$d/$pid";
      print $pid;`,"--",root],"Cannot open the private session folder.");
    if (!/^\d+$/.test(pid)) throw new Error("Session unavailable. Retry.");
    session=root+"/"+pid;
  }
  return session;
}

export async function state(change) {
  const path=await sessionDir()+"/state.json";
  for (let attempt=0;attempt<6;attempt++) {
    const raw=await host.readTextFile(path);
    const data=raw ? JSON.parse(raw) : {viewers:[],recent:[],panels:{}};
    if (!change) return data;
    const result=change(data);
    try {
      await host.writeTextFile(path,JSON.stringify(data),raw);
    } catch {
      if (attempt<5) continue;
      throw new Error("Cannot update the preview list. Retry.");
    }
    host.setShared(signal,nonce());
    return result;
  }
}
