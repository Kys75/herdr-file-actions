// Loaded in a pure, I/O-free context on the enhanced client. Offsets in strings
// are UTF-16. Spans are [row, first display column, exclusive end].
const trailing = /[,.;!?，。！？；、]+$/u;
const rooted = /^(?:file:\/|\.{0,2}\/|~\/|[\p{L}\p{N}_.-]+\/)/iu;
const extension = /[\p{L}\p{N}_%)\]-]\.[\p{L}][\p{L}\p{N}_+-]{0,19}(?::\d+(?::\d+|-\d+)?|#L\d+(?:-L?\d+)?)?$/u;
const foreign = /^(?:\/\/|[a-z][a-z\d+.-]*:(?!\d))/i;
const external = s => !/^file:\//i.test(s) && foreign.test(s);
const plausible = s => !!s && !external(s) && !s.includes("@") && !/^[\w.-]+\/t[a-z\d]+$/i.test(s)
  && (rooted.test(s) || extension.test(s) || /^\.(?:env|gitignore|editorconfig|npmrc|bashrc|zshrc)$/.test(s));

function closing(text, start, left, right) {
  let depth=1;
  for (let i=start+1;i<text.length;i++) {
    if (text[i]==="\\") { i++; continue; }
    if (text[i]===left) depth++;
    if (text[i]===right && --depth===0) return i;
  }
  return -1;
}

export function markdownAt(text, start=0) {
  if (text[start]!=="[") return null;
  const label=closing(text,start,"[","]");
  if (label<0 || text[label+1]!=="(") return null;
  const end=closing(text,label+1,"(",")");
  if (end<0) throw new Error("Select one complete Markdown link.");
  let dest=text.slice(label+2,end);
  if (dest[0]==="<" && dest.endsWith(">")) dest=dest.slice(1,-1);
  if (!dest || dest.trim()!==dest) throw new Error("Select one complete Markdown link.");
  return {dest:dest.replace(/\\([\\()[\]|<>])/g,"$1"),end:end+1};
}

function linesOf(rows,columns) {
  const lines=[];
  let line;
  for (let row=0;row<rows.length;row++) {
    if (!line) {
      line={text:"",map:[]};
      lines.push(line);
    }
    let col=0;
    const cells=rows[row].cells;
    let n=cells.length;
    while (n && (cells[n-1].text ?? cells[n-1][0])==="") n--;
    for (let i=0;i<n;i++) {
      const cell=cells[i], value=(cell.text ?? cell[0]) || " ";
      const end=col+(cell[1] ?? (cell.wide?2:1));
      for (let k=0;k<value.length;k++) line.map.push([row,col,end]);
      line.text+=value;
      col=end;
    }
    line.full=col>=columns-1;
    if (!rows[row].wrapped) line=null;
  }
  return lines;
}

// A pipe inside code or escaped by a backslash is data. Retain empty cells so
// corresponding cells can be compared across physically broken table rows.
function cellsOf(line) {
  const {text}=line, cells=[];
  let start=0, ticks=0;
  for (let i=0;i<=text.length;i++) {
    if (text[i]==="\\") { i++; continue; }
    if (text[i]==="`") {
      let n=1;
      while (text[i+n]==="`") n++;
      if (!ticks || ticks===n) ticks=ticks?0:n;
      i+=n-1;
      continue;
    }
    if (i!==text.length && (ticks || !/[|│┃]/.test(text[i]))) continue;
    const part=text.slice(start,i), offset=start+part.length-part.trimStart().length;
    const value=part.trim();
    cells.push({text:value,map:line.map.slice(offset,offset+value.length),offset,edge:i});
    start=i+1;
  }
  return cells;
}

function spansOf(map) {
  const spans=[];
  for (const [row,start,end] of map) {
    const prev=spans.at(-1);
    if (prev && prev[0]===row && start<=prev[2]) prev[2]=end;
    else spans.push([row,start,end]);
  }
  return spans;
}

// Completion lists can carry a separate directory column. Require a complete
// typed file row so two ordinary terminal words cannot redirect each other.
function pickerRow(text,map) {
  const columns=text.match(/^(?:[›❯>] +)?([^/]+?) {2,}(\S.*?) {2,}File$/u);
  const absolute=text.match(/^(?:[›❯>] +)?([^/]+?) {2,}File {2,}(\/.*)$/u);
  const row=columns || absolute;
  if (!row || !plausible(row[1]) || row[2].includes("…")) return null;
  const [,name,location]=row;
  if (columns ? !location.endsWith("/") : !location.endsWith("/"+name)) return null;
  const start=text.indexOf(name), end=start+name.length;
  const raw=columns?location+name:location;
  const out=[{raw,spans:spansOf(map.slice(start,end)),explicit:true}];
  if (absolute) out.push({raw,spans:spansOf(map.slice(-location.length)),explicit:true});
  return out;
}

function tokens({text,map}) {
  const row=pickerRow(text,map);
  if (row) return row;
  const out=[];
  function add(start,end,raw,explicit=false) {
    if (end<=start || raw.length>4096) return;
    const spans=spansOf(map.slice(start,end));
    const token={raw,spans};
    if (explicit) token.explicit=true;
    out.push(token);
  }
  for (let i=0;i<text.length;) {
    if (/[\s，、；。！？]/.test(text[i])) { i++; continue; }
    if (text[i]==="[") {
      let md;
      try { md=markdownAt(text,i); } catch { break; }
      if (md) {
        if (!external(md.dest)) add(i,md.end,text.slice(i,md.end),true);
        i=md.end;
        continue;
      }
    }
    const quote={"`":"`","'":"'","\"":"\"","“":"”","「":"」","<":">"}[text[i]];
    if (quote) {
      let n=1;
      if (quote==="`") while (text[i+n]==="`") n++;
      const end=text.indexOf(quote.repeat(n),i+n);
      if (end<0) break;
      const name=text.slice(i+n,end);
      if (plausible(name.replace(trailing,""))) add(i+n,end,name);
      i=end+n;
      continue;
    }
    const start=i;
    let parens=0;
    for (;i<text.length;i++) {
      if (text[i]==="(") parens++;
      if (text[i]===")") parens--;
      if (!parens && /[\s，、；。！？]/.test(text[i])) break;
    }
    const base=text.slice(start,i);
    const word=base.replace(/^@/,"");
    if (external(word) || word.includes("@")) continue;
    // Look ahead through single spaces to a complete filename. Do not
    // consume any prefix unless a full extension is reached in this cell.
    if (!extension.test(base.replace(trailing,"")) && !trailing.test(base)) {
      let cursor=i;
      const rootedName=rooted.test(word);
      while (text[cursor]===" " && cursor-start<4096) {
        const next=text.slice(cursor).match(/^ (?:\([^()\n]*\)(?:\.[\p{L}\d_]+)?|[^\s，。；、！？]+)/u)?.[0];
        if (!next || /^(?:\.{0,2}|~)\//.test(next.slice(1)) || external(next.slice(1)) || next.includes("@")) break;
        if (!rootedName && next[1]!=="(" && !/[\p{Script=Han}\p{Script=Katakana}\p{Script=Hiragana}]/u.test(base)) break;
        cursor+=next.length;
        if (extension.test(text.slice(start,cursor).replace(trailing,""))) { i=cursor; break; }
        if (!rootedName || trailing.test(next)) break;
      }
    }
    while (i<text.length && /[，。；、！？]/.test(text[i])) i++;
    let raw=text.slice(start,i).replace(/\\\|/g,"|"), end=i;
    let first=start;
    end-=raw.length-raw.replace(trailing,"").length;
    if (raw.startsWith("(") && text[end-1]===")") {
      first++; end--; raw=text.slice(first,end);
    }
    if (plausible(raw.replace(/^@/,"").replace(trailing,""))) add(first,end,raw);
  }
  return out;
}

function collect(rows,columns,limit,focus) {
  const lines=linesOf(rows,columns), table=lines.map(cellsOf), result=[];
  for (let l=0;l<table.length;l++) {
    for (let c=0;c<table[l].length;c++) {
      const cell=table[l][c];
      if (!cell.text || cell.joined) continue;
      const parts=[cell];
      let left=cell, name=left.text;
      for(let j=l+1;j<table.length && parts.length<=4;j++) {
        const right=table[j][c];
        if (!right?.text || table[j].length!==table[l].length) break;
        const isTable=table[l].length>1;
        const tight=isTable ? left.edge-left.offset-left.text.length<=1 : lines[j-1].full;
        if ((!tight && !name.endsWith("/")) || !rooted.test(name) || extension.test(name.replace(trailing,"")) ||
            external(name) || rooted.test(right.text) || /\s/.test(right.text) || /[`"'<>]/.test(name)) break;
        if (!isTable && tight) {
          const line=lines[j-1];
          name+=line.text.slice(left.offset+left.text.length);
          parts[parts.length-1]={...left,map:line.map.slice(left.offset)};
        }
        name+=right.text;
        parts.push(right);
        left=right;
      }
      if (parts.length>1 && extension.test(name.replace(trailing,""))) {
        for (const part of parts.slice(1)) part.joined=true;
        const alternatives=parts.map(p=>p.text).filter(plausible);
        const joins=table[l].length>1 ? [parts.map(p=>p.text).join(" ")] : [];
        result.push({raw:name,spans:spansOf(parts.flatMap(p=>p.map)),alternatives,joins});
      } else if (!focus || cell.map.some(([r,a,b])=>r===focus.row && a<=focus.col && focus.col<b)) {
        result.push(...tokens(cell));
      }
      if (result.length>=limit) return result.slice(0,limit);
    }
  }
  return result;
}

export function recognize(sample) {
  if (sample?.version!==1 || !Array.isArray(sample.rows) || sample.rows.length>65) return null;
  const {row,col,link,columns}=sample;
  if (!sample.rows[row] || col<0 || col>=columns) return null;
  const covers=([r,a,b])=>r===row && a<=col && col<b;
  if (link) {
    if (typeof link.raw!=="string" || !link.raw || external(link.raw) || !link.spans?.some(covers)) return null;
    return {raw:link.raw,spans:link.spans,explicit:true};
  }
  return collect(sample.rows,columns,256,sample).find(h=>h.spans.some(covers)) || null;
}

export function references(rows,limit=24) {
  return collect(rows.slice(-64),Infinity,limit);
}
