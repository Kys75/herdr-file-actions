import * as host from "herdr";
import { INSPECT, entries, unchanged } from "./files.js";
import { changed, checkOrigin, assertContext, sourceExec } from "./source.js";

const access="Cannot read this file. Check access and retry.";
export async function command(program,args,message,options) {
  const failure=new Error(message || access);
  try {
    const result=await host.exec(program,args,options);
    if (result.code===0) return result.stdout;
    if (program==="/usr/bin/open" && args.length===1)
      failure.blocked=/NSOSStatusErrorDomain Code=-10826\b/.test(result.stderr || "");
  } catch {}
  throw failure;
}

export async function inspect(source,paths,batch=false) {
  await checkOrigin(host,source);
  const cwd=batch?"monitor":source.cwd?.startsWith("/") ? source.cwd : "";
  const args=["-c",INSPECT,"file-actions",cwd,...paths];
  const needsHome=paths.some(p=>p.startsWith("~/") || !p.includes("/"));
  const data=source.machine || needsHome ? await sourceExec(host,source.machine,"/bin/sh",args) :
    await command("/bin/sh",args,access,{timeout:10000});
  await checkOrigin(host,source);
  return entries(data);
}

export async function verify(file,source,context=true) {
  if (context) assertContext(host,source);
  const [now]=await inspect(source,[file.path]);
  if (!unchanged(file,now)) throw new Error(changed);
  if (context) assertContext(host,source);
}
