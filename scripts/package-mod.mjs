import { execFileSync } from "node:child_process";
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync,
  rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const root=dirname(dirname(fileURLToPath(import.meta.url)));
const version=JSON.parse(readFileSync(join(root,"package.json"))).version;
const sha=bytes=>createHash("sha256").update(bytes).digest("hex");
const mod="mods/file-actions";
const files=[
  "README.md","RECIPE.md","LICENSE","package.json",
  "adapters/files-bridge.js","adapters/LICENSE","adapters/NOTICE",
  "scripts/install.mjs","scripts/panels.mjs",mod+"/mod.json",
  ...readdirSync(join(root,mod)).filter(n=>n.endsWith(".js")).map(n=>mod+"/"+n)
].sort();

export function pack(directory) {
  const prefix="Herdr-File-Actions-"+version;
  const output=resolve(directory,prefix+".zip");
  if (existsSync(output)) throw new Error("Use a fresh output directory.");
  const stage=mkdtempSync(join(tmpdir(),"fa-package-"));
  try {
    mkdirSync(directory,{recursive:true});
    const list=[];
    for (const path of files) {
      const source=join(root,path), target=join(stage,prefix,path);
      const bytes=readFileSync(source);
      if (bytes.includes("/Users/") || bytes.includes("GOAL.local.md") || bytes.includes("/tmp/herdr-fa-"))
        throw new Error("Local information in "+path);
      mkdirSync(dirname(target),{recursive:true});
      copyFileSync(source,target);
      list.push(sha(bytes)+"  "+path);
    }
    writeFileSync(join(stage,prefix,"SHA256SUMS"),list.join("\n")+"\n");
    const entries=[...files,"SHA256SUMS"].sort().map(p=>prefix+"/"+p);
    for(const path of entries) {
      chmodSync(join(stage,path),0o644);
      utimesSync(join(stage,path),946684800,946684800);
    }
    execFileSync("/usr/bin/zip",["-qX",output,"-@"],{
      cwd:stage,input:entries.join("\n")+"\n",env:{...process.env,TZ:"UTC"}
    });
    const names=execFileSync("/usr/bin/unzip",["-Z1",output],{encoding:"utf8"}).trim().split("\n");
    if (JSON.stringify(names)!==JSON.stringify(entries)) throw new Error("Unexpected archive contents.");
    execFileSync("/usr/bin/unzip",["-qq",output,"-d",join(stage,"verify")]);
    for (const name of entries) {
      if (!readFileSync(join(stage,name)).equals(readFileSync(join(stage,"verify",name))))
        throw new Error("Unpacked content mismatch.");
    }
    return {output,digest:sha(readFileSync(output)),entries};
  } finally { rmSync(stage,{recursive:true,force:true}); }
}

if (resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  if (!process.argv[2]) throw new Error("Pass a fresh output directory.");
  const result=pack(process.argv[2]);
  console.log(result.digest+"  "+result.output);
}
