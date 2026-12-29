#!/usr/bin/env node
// Run on the display Mac. Only the three mod copies and one personal layout
// are upgraded. The original layout, key bindings and Core stay in place.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync, readdirSync, mkdirSync, mkdtempSync,
  copyFileSync, cpSync, renameSync, lstatSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir, tmpdir } from "node:os";
import { parseArgs } from "node:util";
import { stagePanels, personalLayout, verifyPanels } from "./panels.mjs";

const root=dirname(dirname(fileURLToPath(import.meta.url)));
const version=JSON.parse(readFileSync(join(root,"package.json"))).version;
const read=p=>JSON.parse(readFileSync(p,"utf8"));
const save=(p,value)=>writeFileSync(p,JSON.stringify(value,null,2)+"\n",{mode:0o600});
const available=path=>lstatSync(path,{throwIfNoEntry:false});
const allowed=/^[A-Za-z0-9][A-Za-z0-9_.-]*$/;
const components=["mods/file-actions","mods/fa-files","mods/fa-tabs","mods/files-transfer"];
const generated=/^(gpui-kit\.d\.ts|jsconfig\.json|.*\.error|\.DS_Store)$/;

function fingerprint(path) {
  const hash=createHash("sha256");
  function visit(p,relative) {
    const info=lstatSync(p);
    if (info.isSymbolicLink()) throw new Error("Refusing to replace a linked installation.");
    if (info.isDirectory()) {
      for(const name of readdirSync(p).sort()) if (!generated.test(name)) visit(join(p,name),relative+"/"+name);
    } else {
      if (!info.isFile()) throw new Error("Unexpected item in the installation.");
      hash.update(JSON.stringify([relative,info.size])).update(readFileSync(p));
    }
  }
  visit(path,"");
  return hash.digest("hex");
}

function ensureDirectory(path) {
  if (!available(path)) mkdirSync(path,{recursive:true,mode:0o700});
  if (!lstatSync(path).isDirectory()) throw new Error("Select a real directory for the installation.");
}

function validate(name) {
  if (!allowed.test(name)) throw new Error("Invalid layout or backup name.");
}

function checkCopy(path,bin) {
  const scratch=mkdtempSync(join(tmpdir(),"fa-check-"));
  try {
    const name=path.split("/").pop();
    cpSync(path,join(scratch,name),{recursive:true});
    execFileSync(bin,["check",name],{cwd:scratch,stdio:"inherit",timeout:95000});
  } finally { rmSync(scratch,{recursive:true,force:true}); }
}

export function install({home,source=home,base="main",layout="main-file-actions-v2",panels=true,bin="herdr-app",check=checkCopy}) {
  validate(base); validate(layout);
  if (["main","win98","terminals",base].includes(layout)) throw new Error("Choose a different personal layout name.");
  const srcMods=join(source,"mods"), input=read(join(source,"layouts",base+".json"));
  const tree=personalLayout(input,panels);
  if (panels) verifyPanels(srcMods);
  const layoutFile="layouts/"+layout+".json";
  const dest=join(home,layoutFile);
  const baseDir=join(home,"data/file-actions/installs");
  if (available(dest) && !existsSync(join(baseDir,layout+".json")))
    throw new Error("The destination layout already exists. Choose another name.");
  for(const path of [home,join(home,"mods"),join(home,"layouts"),join(home,"data"),join(home,"data/file-actions"),baseDir])
    ensureDirectory(path);
  const record=join(baseDir,layout+".json");
  const old=existsSync(record)?read(record):null;
  const snapshot=mkdtempSync(join(baseDir,"install-"));
  const stage=join(snapshot,"stage"), current=join(stage,"mods/file-actions");
  const targets=["mods/file-actions",layoutFile];
  mkdirSync(current,{recursive:true});
  mkdirSync(join(stage,"layouts"));
  const original=join(root,"mods/file-actions");
  for(const name of readdirSync(original).filter(n=>n.endsWith(".js") || n==="mod.json"))
    copyFileSync(join(original,name),join(current,name));
  if (read(join(current,"mod.json")).version!==version) throw new Error("Inconsistent mod version.");
  if (panels) {
    stagePanels(srcMods,join(stage,"mods"));
    targets.push("mods/fa-files","mods/fa-tabs");
    if (!available(join(home,"mods/files-transfer"))) {
      cpSync(join(srcMods,"files-transfer"),join(stage,"mods/files-transfer"),{recursive:true,
        filter:path=>!generated.test(path.split("/").pop())});
      targets.push("mods/files-transfer");
    } else verifyPanels(join(home,"mods"));
  }
  save(join(stage,layoutFile),tree);
  for(const name of targets.filter(t=>t.startsWith("mods/") && t!=="mods/files-transfer"))
    check(join(stage,name),bin);

  const entries=targets.map(name=>{
    const path=join(home,name), exists=!!available(path);
    const before=exists?fingerprint(path):null;
    if (exists && name!=="mods/file-actions" && before!==old?.hashes[name])
      throw new Error("Unrecognized or locally changed "+name+". Keep the existing files and choose a fresh home.");
    if (exists && name==="mods/file-actions" && read(join(path,"mod.json")).title!=="File Actions")
      throw new Error("Another mod already uses the file-actions name.");
    return {name,before,after:fingerprint(join(stage,name))};
  });
  const id=snapshot.split("/").pop();
  const manifest={version,layout,entries,previous:old};
  save(join(snapshot,"manifest.json"),manifest);
  const done=[];
  try {
    // The layout is prepared before the handler can be discovered.
    for (const entry of entries.sort((a,b)=>Number(a.name==="mods/file-actions")-Number(b.name==="mods/file-actions"))) {
      const {name,before}=entry, dst=join(home,name);
      if ((available(dst)?fingerprint(dst):null)!==before) throw new Error("Installation changed during staging.");
      if (before) {
        mkdirSync(dirname(join(snapshot,name)),{recursive:true});
        renameSync(dst,join(snapshot,name));
      }
      done.push(entry);
      renameSync(join(stage,name),dst);
      if (fingerprint(dst)!==entry.after) throw new Error("Installed content mismatch.");
    }
    save(record,{id,version,hashes:Object.fromEntries(entries.map(e=>[e.name,e.after]))});
  } catch (error) {
    for(const {name,before} of done.reverse()) {
      if (available(join(home,name))) renameSync(join(home,name),join(stage,name));
      if (before) renameSync(join(snapshot,name),join(home,name));
    }
    throw error;
  }
  return {layout,id,version};
}

export function rollback(home,id) {
  validate(id);
  if (!id.startsWith("install-")) throw new Error("Unknown backup.");
  const base=join(home,"data/file-actions/installs"), snapshot=join(base,id);
  const {entries,layout,previous}=read(join(snapshot,"manifest.json"));
  validate(layout);
  const record=join(base,layout+".json");
  if (read(record).id!==id) throw new Error("Roll back the newest installation first.");
  for(const {name,before,after} of entries) {
    if (![...components,"layouts/"+layout+".json"].includes(name) || fingerprint(join(home,name))!==after ||
        (before && fingerprint(join(snapshot,name))!==before))
      throw new Error("Files changed since installation. Your changes have been preserved.");
  }
  for(const {name,before} of entries) {
    const retired=join(snapshot,"retired",name);
    mkdirSync(dirname(retired),{recursive:true});
    renameSync(join(home,name),retired);
    if (before) renameSync(join(snapshot,name),join(home,name));
  }
  if (previous) save(record,previous);
  else renameSync(record,join(snapshot,"retired/record.json"));
}

if (resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const {values:v}=parseArgs({options:{
    enhanced:{type:"boolean"},base:{type:"string"},layout:{type:"string"},
    "mod-only":{type:"boolean"},rollback:{type:"string"}
  }});
  const stock=resolve(process.env.HERDR_APP_HOME || join(homedir(),".config/herdr-app"));
  const home=v.enhanced?join(homedir(),".config/herdr-file-actions"):stock;
  if (v.rollback) {
    rollback(home,v.rollback);
    console.log("The previous files have been restored.");
  } else {
    const result=install({home,source:stock,base:v.base,layout:v.layout,panels:!v["mod-only"],
      bin:process.env.HERDR_APP_BIN || "herdr-app"});
    console.log("Installed File Actions "+version+". Select "+result.layout+" with Command-Shift-L.");
    console.log("After switching back, roll back with node scripts/install.mjs "+(v.enhanced?"--enhanced ":"")+"--rollback "+result.id);
  }
}
