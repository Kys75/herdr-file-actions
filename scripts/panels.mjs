// Generate adapters from the user's pinned upstream copies. Never edit their sources.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root=dirname(dirname(fileURLToPath(import.meta.url)));
const hashes={
  "sheet-tabs/main.js":"469b9d03ef5e12211584fb9eacb7523f7e9f61b316c38816d2acf897656ee091",
  "sheet-tabs/sidebar.js":"a5d7ad9dd3fc0dcbcd0b4179c35e24bdb6853379d74ee7f4f69ca58f60a96833",
  "files-transfer/main.js":"c0ad30e1f263b7362f56433e6c3c5389f16d42de6685c43b28d021ede3fa64ef",
  "files-transfer/icons.js":"e811151102921599dbcb0d4f719c047454865142984e79ca18b3abe2642a0c51",
  "files-transfer/mod.json":"e8e0a91d23a0addf19f9f4dab48f597f252a1d44e5063e4d6ae884a88cbf735d"
};
const notice="// Modified by Herdr File Actions contributors. Apache-2.0. See NOTICE.\n";

export function verifyPanels(mods) {
  for(const [path,expected] of Object.entries(hashes)) {
    const bytes=readFileSync(join(mods,path));
    if (createHash("sha256").update(bytes).digest("hex")!==expected)
      throw new Error("Unsupported panel version at "+path+". Original files left intact.");
  }
}

export function adaptTabs(source) {
  return notice+source.replace('const enabled = shared("workspace.panels") ?? ["files", "changes"];',
    'const enabled = [...new Set([...(shared("workspace.panels") ?? ["files", "changes"]), "conversation-files"])];')
    .replace('const panelWidths = ','const panelWidths = 160 + ')
    .replace('const iconWidths = ','const iconWidths = 32 + ')
    .replace('        .when(w?.buttons, el => el.child(h_flex().ml(compact',
      '        .when(panelIcons, el => el.child(panelButton("conversation-files", "Conversation Files", "mods/files/folder.svg")))\n        .when(w?.buttons, el => el.child(h_flex().ml(compact');
}

export function adaptFiles(source) {
  const i=source.indexOf("export default class Files");
  const base=source.slice(0,i)
    .replace('const key = () => JSON.stringify(location());','')
    .replace('if (!m?.target)', 'if (!m?.target || m.via || m.state!=="connected")');
  return notice+'import { FilesBridge } from "./files-bridge.js";\nimport { checking } from "herdr";\n'+base+
    source.slice(i)
      .replace('    if (props()?.ask) return this.initAsk(cx);','    if (checking()) return;\n    if (props()?.ask) return this.initAsk(cx);')
      .replace('    this.jobs = [];','    this.jobs = [];\n    this.bridge = new FilesBridge(this,location,cx);')
      .replaceAll('key()', 'this.bridge.key()')
      .replace('const { cwd, on } = location()', 'const { cwd, on } = this.bridge.location()')
      .replace('    if (entries.length > PER_FOLDER', '    this.bridge.listed(path,this.entries.get(path));\n    if (entries.length > PER_FOLDER')
      .replace('      this.context = context;', '      this.bridge.invalidate();\n      this.context = context;')
      .replace('  openMenu(path, dir) {','  openMenu(path, dir, cx) {')
      .replace('    openOverlay({ mod: "files-transfer", kind: "popup"', '    if (path) return this.bridge.open(target,MENU(target),cx);\n    openOverlay({ mod: "files-transfer", kind: "popup"')
      .replace('  take(cx) {\n    const req = shared(REQUEST);','  take(cx, delegated) {\n    const req = delegated || shared(REQUEST);')
      .replace('    setShared(REQUEST, null);','    if (!delegated) setShared(REQUEST, null);')
      .replace('this.openMenu(path, entry.dir);','this.openMenu(path, entry.dir, cx);')
      .replace('  render(cx) {','  close() { this.bridge?.invalidate(); }\n\n  render(cx) {\n    if (checking()) return div().child("Files");')
      .replace('        .child(div().font_semibold().child("Files"))',
        '        .child(div().font_semibold().child("Files"))\n        .when(!!this.bridge.navigation, el=>el.child(div().id("terminal-root").cursor_pointer().text_color(t.accent).tooltip("Return to the terminal folder").on_click((_,cx)=>this.bridge.back(cx)).child("Terminal folder")))');
}

export function personalLayout(base,panels=true) {
  const result=structuredClone(base);
  result.link_handlers=["file-actions",...(base.link_handlers||[]).filter(id=>id!=="file-actions")];
  if (!panels) return result;
  const nodes=[];
  function visit(item) { nodes.push(item); item.children?.forEach(visit); }
  visit(result);
  const body=nodes.find(n=>n.id==="panel-body" && n.type==="stack");
  const files=body?.children?.find(n=>n.id==="files");
  const tabs=nodes.find(n=>n.content?.mod==="sheet-tabs");
  if (!tabs || !["files","files-transfer"].includes(files?.content?.mod) ||
      !body.children.some(n=>n.id==="changes") || nodes.some(n=>n.id==="conversation-files"))
    throw new Error("Choose an unmodified Sheet tabs layout with Files and Changes.");
  tabs.content.mod="fa-tabs";
  files.content.mod="fa-files";
  body.children.push({id:"conversation-files",type:"block",content:{mod:"file-actions",props:{conversation:true}}});
  return result;
}

export function stagePanels(mods,dest) {
  verifyPanels(mods);
  const files=join(dest,"fa-files"), tabs=join(dest,"fa-tabs");
  mkdirSync(files,{recursive:true});
  mkdirSync(tabs,{recursive:true});
  for(const [dir,source,transform] of [[files,"files-transfer",adaptFiles],[tabs,"sheet-tabs",adaptTabs]]) {
    writeFileSync(join(dir,"main.js"),transform(readFileSync(join(mods,source,"main.js"),"utf8")));
    writeFileSync(join(dir,"mod.json"),JSON.stringify({place:"none",title:dir===files?"Files":"File Actions tabs"})+"\n");
    copyFileSync(join(root,"adapters/NOTICE"),join(dir,"NOTICE"));
    copyFileSync(join(root,"adapters/LICENSE"),join(dir,"LICENSE"));
  }
  copyFileSync(join(mods,"sheet-tabs/sidebar.js"),join(tabs,"sidebar.js"));
  copyFileSync(join(mods,"files-transfer/icons.js"),join(files,"icons.js"));
  copyFileSync(join(root,"adapters/files-bridge.js"),join(files,"files-bridge.js"));
  for (const name of ["session","source","paths","pointer","files","io","panel-model"])
    copyFileSync(join(root,"mods/file-actions",name+".js"),join(files,name+".js"));
}
