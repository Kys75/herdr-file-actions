const punctuation = /[,.;!?，。！？；、]+$/u;

// Parse just one selected inline link. Never treat a display label as a fallback.
function markdownDestination(text) {
  const start = text.match(/^\[[^\]]*\]\(/);
  if (!start) return null;
  let depth = 1;
  for (let i=start[0].length; i<text.length; i++) {
    if (text[i] === "(") depth++;
    if (text[i] !== ")") continue;
    depth--;
    if (depth !== 0) continue;
    if (text.slice(i+1).replace(punctuation, "")) break;
    const dest = text.slice(start[0].length, i);
    if (!dest || dest.trim() !== dest) break;
    if (dest.startsWith("<") && dest.endsWith(">")) return dest.slice(1,-1);
    return dest;
  }
  throw new Error("Select one complete Markdown link.");
}

// Preserve literal names before trying punctuation and diagnostic suffixes.
export function candidates(raw) {
  const literal = raw.trim();
  if (!literal || literal.length > 4096 || /[\x00-\x1f\x7f]/.test(literal))
    throw new Error("Select one file path.");
  const dest = markdownDestination(literal);
  const out = [];
  let path = dest ?? literal;
  const uri = /^file:/i.test(path);
  if (uri) {
    const match = path.match(/^file:(?:\/\/(?:localhost)?(?=\/))?(\/[^?#]*)/i);
    if (!match) throw new Error("Unsupported file URL.");
    path = match[1];
  }
  if (uri || dest !== null) {
    if (/%(?:2f|5c)/i.test(path)) throw new Error("Unsupported file URL.");
    path = decodeURIComponent(path);
  }
  if (!path || /^(?:\/\/|[a-z][a-z\d+.-]*:(?!\d)|~[^/])/i.test(path) || /[\x00-\x1f\x7f]/.test(path))
    throw new Error("Select a file on this terminal's machine.");
  out.push(path);
  if (dest === null && !uri) {
    path = path.replace(punctuation, "");
    if (path.length > 2 && ['""', "''", "\x60\x60", "“”", "「」", "()", "（）", "<>"].includes(path[0] + path.at(-1)))
      path = path.slice(1,-1);
  }
  out.push(path, path.replace(/(?::\d+(?::\d+|-\d+)?|#L\d+(?:-L?\d+)?)$/, ""));
  return [...new Set(out.filter(s => s && s !== "." && s !== ".."))];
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
  if (/\.(?:md|mdown|markdown)$/i.test(path)) return "markdown";
  if (/\.(?:txt|log|csv|tsv|jsonl?|ya?ml|toml|xml|ini|conf|tex|html?|css|py|rs|[cm]?js|jsx|ts|tsx|java|swift|go|rb|sh|zsh|c|cpp|h|hpp|sql|diff)$/i.test(path)) return "text";
  return null;
}
