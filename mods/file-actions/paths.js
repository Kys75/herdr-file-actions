import { markdownAt } from "./pointer.js";

const punctuation = /[,.;!?，。！？；、]+$/u;
const invalid = /[\x00-\x1f\x7f]/;
const suffix = /(?::\d+(?::\d+|-\d+)?|#L\d+(?:-L?\d+)?)$/;

export function candidates(raw,explicit=false) {
  const literal=raw.trim();
  if (!literal || raw.length>4096 || invalid.test(raw)) throw new Error("Select one file path.");
  const md=markdownAt(literal);
  if (md && literal.slice(md.end).replace(punctuation,"")) throw new Error("Select one complete Markdown link.");
  let path=md?.dest ?? literal;
  const uri=/^file:/i.test(path);
  if (uri) {
    const match=path.match(/^file:(?:\/\/(?:localhost)?(?=\/))?(\/[^?#]*)/i);
    if (!match) throw new Error("Unsupported file URL.");
    path=match[1];
  }
  if (uri || md) {
    if (/%(?:2f|5c)/i.test(path)) throw new Error("Unsupported file URL.");
    try { path=decodeURIComponent(path); }
    catch { throw new Error("Invalid file URL. Select the full path."); }
  }
  const out=[];
  if (!md && !uri && !explicit) {
    const bare=path.replace(punctuation,"");
    if (bare.startsWith("`")) {
      const match=bare.match(/^(`+)([^`]+)\1$/);
      if (!match) throw new Error("Select the complete path.");
      path=match[2];
    } else {
      out.push(path);
      path=bare;
      // Agent drafts commonly prefix completed file references with @.
      if (path.startsWith("@") && !path.slice(1).includes("@")) path=path.slice(1);
      if (path.length>2 && ['""',"''","“”","「」","()","（）","<>"].includes(path[0]+path.at(-1)))
        path=path.slice(1,-1);
    }
  }
  if (!path || /^(?:\/\/|[a-z][a-z\d+.-]*:(?!\d)|~[^/])/i.test(path) || invalid.test(path))
    throw new Error("Select a file on this terminal's machine.");
  out.push(path);
  if (!explicit && !uri && !md) out.push(path.replace(suffix,""));
  return [...new Set(out.filter(s=>s && s!=="." && s!==".."))];
}

// Only plain, missing basenames may expand into a project search.
export async function resolveReference(ref,lookup) {
  const explicit=!!ref.explicit || !!markdownAt(ref.raw.trim()) || /^file:/i.test(ref.raw);
  const inspect=(raw,direct)=>{
    const paths=candidates(raw,explicit);
    if (!paths.length) throw new Error("Select the full path.");
    return lookup(direct ? paths.map(s=>s.includes("/")?s:"./"+s) : paths);
  };
  if (!ref.alternatives) return inspect(ref.raw,explicit);
  const results=new Map();
  for (const text of [ref.raw,...(ref.joins || [])]) {
    for (const f of await inspect(text,true)) results.set(f.path,f);
  }
  if (!results.size) throw new Error("Cannot verify the line break. Select the full path.");
  for (const text of ref.alternatives) {
    for (const f of await inspect(text,true)) results.set(f.path,f);
  }
  return [...results.values()].sort((a,b)=>b.modified-a.modified || (a.path<b.path?-1:1));
}
export function selectedText(rows, selection) {
  let {start:a,end:b} = selection;
  if (a.row > b.row || (a.row === b.row && a.col > b.col)) [a,b] = [b,a];
  if (rows.length !== b.row-a.row+1) throw new Error("Select the path again.");
  return rows.map(({cells,wrapped}, i) => {
    if (i < rows.length-1 && !wrapped) throw new Error("Select a single logical line.");
    let col = 0, result = "", padding = "";
    for (const {text,wide} of cells) {
      const last = col + (wide ? 1 : 0);
      if ((i > 0 || last >= a.col) && (i < rows.length-1 || col <= b.col)) {
        // An unwritten cell has text "". A printed space is a real filename character.
        if (text === "") padding += " ";
        else { result += padding + text; padding = ""; }
      }
      col = last + 1;
    }
    return result;
  }).join("");
}

export function canOpen(path) {
  return !/\.(?:app|command|workflow|action|sh|bash|zsh|fish|scpt|scptd|applescript|tool|pkg|mpkg|dmg|url|webloc|inetloc|terminal|itermcolors|exe|lnk|jar|desktop)\/?$/i.test(path);
}

export function previewType(path) {
  if (/\.(?:png|jpe?g|gif|webp|bmp|tiff?)$/i.test(path)) return "image";
  if (/\.(?:md|mdown|markdown)$/i.test(path)) return "markdown";
  if (/\.(?:txt|log|csv|tsv|jsonl?|ya?ml|toml|xml|ini|conf|tex|html?|css|py|rs|[cm]?js|jsx|ts|tsx|java|swift|go|rb|sh|zsh|c|cpp|h|hpp|sql|diff)$/i.test(path)) return "text";
  return null;
}
