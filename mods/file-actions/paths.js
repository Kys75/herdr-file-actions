// Preserve literal names before trying punctuation and diagnostic suffixes.
export function candidates(raw) {
  const literal = raw.trim();
  if (!literal || literal.length > 4096 || /[\x00-\x1f\x7f]/.test(literal))
    throw new Error("Select one file path.");
  const link = literal.match(/^\[[^\]]*\]\((.+)\)$/);
  const out = link ? [literal] : [];
  let path = link ? link[1] : literal;
  if (/^file:/i.test(path)) {
    const match = path.match(/^file:(?:\/\/(?:localhost)?(?=\/))?(\/[^?#]*)/i);
    if (!match || /%(?:2f|5c)/i.test(match[1])) throw new Error("Unsupported file URL.");
    path = decodeURIComponent(match[1]);
  }
  if (/^(?:\/\/|[a-z][a-z\d+.-]*:(?!\d)|~[^/])/i.test(path) || /[\x00-\x1f\x7f]/.test(path))
    throw new Error("Select a file on this terminal's machine.");
  out.push(path);
  path = path.replace(/[,.;!?，。！？；、]+$/u, "");
  out.push(path);
  if (path.length > 2 && ['""', "''", "\x60\x60", "“”", "「」", "()", "（）", "<>"].includes(path[0] + path.at(-1)))
    path = path.slice(1,-1);
  out.push(path, path.replace(/(?::\d+(?::\d+|-\d+)?|#L\d+(?:-L?\d+)?)$/, ""));
  return [...new Set(out.filter(s => s && s !== "." && s !== ".."))];
}

export function selectedText(rows, selection) {
  let {start:a,end:b} = selection;
  if (a.row > b.row || (a.row === b.row && a.col > b.col)) [a,b] = [b,a];
  if (rows.length !== b.row-a.row+1) throw new Error("Select the path again.");
  return rows.map(({cells,wrapped}, i) => {
    if (i < rows.length-1 && !wrapped) throw new Error("Select a single logical line.");
    let col = 0, result = "";
    for (const {text,wide} of cells) {
      const last = col + (wide ? 1 : 0);
      if ((i > 0 || last >= a.col) && (i < rows.length-1 || col <= b.col)) result += text || " ";
      col = last + 1;
    }
    return result.trimEnd();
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
