import { canOpen, previewType } from "./paths.js";

export const COPY_FILE=`ObjC.import("AppKit");
function run(argv) {
  const url=$.NSURL.fileURLWithPath($(argv[0]));
  const board=$.NSPasteboard.generalPasteboard;
  board.clearContents;
  if (!board.writeObjects($.NSArray.arrayWithObject(url))) throw Error("Could not copy the file.");
  const value=ObjC.unwrap(board.stringForType("public.file-url"));
  if (value!==ObjC.unwrap(url.absoluteString)) throw Error("Could not copy the file.");
  return String(board.changeCount);
}`;

// Query the display Mac only after the requested launch failed. A missing
// file URL can have no application even for an otherwise supported format.
const association=`ObjC.import("AppKit");
function run(argv) {
  const path=$(argv[0]);
  const fs=$.NSFileManager.defaultManager;
  if (!fs.fileExistsAtPath(path)) return "missing";
  if (!fs.isReadableFileAtPath(path)) return "denied";
  const app=$.NSWorkspace.sharedWorkspace.URLForApplicationToOpenURL($.NSURL.fileURLWithPath(path));
  return app.isNil() ? "none" : "available";
}`;
const failed="macOS could not open this file. Try Reveal in Finder.";
const blocked="Cannot open this file. Launch is blocked. Use a safe action instead.";

async function openFile(target,ops,remote) {
  try {
    await ops.exec("/usr/bin/open",[target],failed);
  } catch (error) {
    await ops.verify();
    if (remote) await ops.checkCopy(target);
    const state=await ops.exec("/usr/bin/osascript",["-l","JavaScript","-e",association,target],failed)
      .then(value=>value.trim(),()=>"unknown");
    await ops.verify();
    if (remote) await ops.checkCopy(target);
    if (state==="missing") throw new Error("The file is no longer available. Select it again.");
    if (state==="denied") throw new Error("Cannot read this file. Check access and retry.");
    if (error.blocked) throw new Error(blocked);
    if (state==="none") throw new Error("macOS could not find an application for this file.");
    throw new Error(failed);
  }
}

export function actions(file,source) {
  const {kind,path}=file;
  const regular=kind==="file" || kind==="executable";
  const remote=source.machine!==null;
  const options=[];
  if ((kind==="file" || kind==="folder") && canOpen(path)) options.push(["Open","open"]);
  if (!remote || regular) options.push(["Reveal in Finder","reveal"]);
  if (regular && previewType(path)) {
    options.push(["Preview in Herdr","preview"]);
    if (source.pane) options.push(["Split Right","right"],["Split Down","down"]);
  }
  options.push(["Copy Path","copy"]);
  if (regular) {
    options.push(["Copy File","copyFile"]);
    if (remote) options.push(["Download","download"]);
  }
  return options;
}

// Every surface uses the same availability check, original source and effect.
export async function dispatch(action,file,source,ops) {
  if (!actions(file,source).some(([,id])=>id===action))
    throw new Error(action==="open" ? blocked : "Action unavailable. Select the file again.");
  await ops.verify();
  if (action==="copy") return ops.exec("/bin/sh",["-c",'printf %s "$1" | /usr/bin/pbcopy',"file-actions",file.path],"Could not copy the path.");
  if (["preview","right","down"].includes(action)) return ops.preview(file,action);
  let target=file.path;
  if (source.machine!==null) {
    if (file.kind==="folder") return ops.folder(file);
    target=await ops.fetch(file,action==="download");
    if (action==="download" || !target) return;
    await ops.verify();
    // Finder and Launch Services provide no reliable end-of-use signal.
    if (action==="open" || action==="reveal") await ops.pin(target,null);
    await ops.checkCopy(target);
  }
  if (action==="copyFile") {
    const count=Number(await ops.exec("/usr/bin/osascript",["-l","JavaScript","-e",COPY_FILE,target],"Could not copy the file."));
    if (source.machine!==null) await ops.pin(target,count);
  } else if (action==="reveal") {
    await ops.exec("/usr/bin/open",["-R",target],"Cannot reveal this item. Check Finder and retry.");
  } else if (action==="open") {
    if (file.kind==="folder") return ops.exec("/usr/bin/open",[target],"Cannot open this folder. Check Finder and retry.");
    await openFile(target,ops,source.machine!==null);
  }
}
