// Loaded in a pure, I/O-free context on the enhanced client. Offsets in strings
// are UTF-16. Spans are [row, first display column, exclusive end].
const trailing = /[,.;!?，。！？；、]+$/u;
const rooted = /^(?:file:\/|\.{0,2}\/|~\/|[\p{L}\p{N}_.@-]+\/)/iu;
const extension = /[\p{L}\p{N}_%)\]-]\.(?=\d*\p{L})[\p{L}\p{N}_+-]+(?::\d+(?::\d+|-\d+)?|#L\d+(?:-L?\d+)?)?$/u;
const foreign = /^(?:\/\/|[a-z][a-z\d+.-]*:(?!\d))/i;
const external = s => !/^file:\//i.test(s) && foreign.test(s);
export function excluded(s) {
  const name=s.replace(/^@/,"");
  return external(name) || /…|(?:^|\/)\.{3}(?:\/|$)/.test(name) || name.startsWith("@") ||
    /^[\w.-]+\/t[a-z\d]+$/i.test(name) || /^v?\d+(?:\.\d+)+(?:[-+][\w.-]+)?$/i.test(name) ||
    /^(?:feature|fix|bugfix|hotfix|release|chore)\/[^/.]+$/i.test(name) ||
    (!name.includes("/") && /@/.test(name) && !/^[^@]+@\d+\./.test(name));
}
const plausible = s => !!s && !excluded(s)
  && (rooted.test(s.replace(/^@/,"")) || extension.test(s) || /^\.(?:env|gitignore|editorconfig|npmrc|bashrc|zshrc)$/.test(s));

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
    line.wrapped=rows[row].wrapped;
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
    if (excluded(base.replace(trailing,"")) || word.startsWith("@")) continue;
    // Look ahead through single spaces to a complete filename. Do not
    // consume any prefix unless a full extension is reached in this cell.
    if (!extension.test(base.replace(trailing,"")) && !trailing.test(base)) {
      let cursor=i;
      const rootedName=rooted.test(word);
      while (text[cursor]===" " && cursor-start<4096) {
        const next=text.slice(cursor).match(/^ (?:\([^()\n]*\)(?:\.[\p{L}\d_]+)?|[^\s，。；、！？]+)/u)?.[0];
        if (!next || /^(?:\.{0,2}|~)\//.test(next.slice(1)) || external(next.slice(1))) break;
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

// A hard break needs a complete spelling before any fragment can compete.
// On a deliberate selection the endpoints rule out independent fragments.
function multiplePaths(text) {
  return /\S\s+(?:\.{1,2}\/|~\/|\/)|[|│┃]/.test(text) ||
    text.split(/\s+/).slice(0,-1).some(word=>extension.test(word.replace(trailing,"")));
}

function joined(lines,table,l,c,selected=false) {
  const isTable=table[l].length>1;
  let left=table[l][c];
  const prefix=left.text.match(/^(?:[•●*-]\s+)?`?/u)[0];
  const quoted=prefix.endsWith("`");
  let name=left.text.slice(prefix.length);
  if (!rooted.test(name) || excluded(name) || multiplePaths(name) || /[`"'<>]/.test(name)) return null;
  const map=left.map.slice(prefix.length), alternatives=[], joins=[];
  const parts=[name];
  for (let j=l+1;j<table.length && j<=l+4;j++) {
    const right=table[j][c];
    if (!right?.text || table[j].length!==table[l].length || extension.test(name.replace(trailing,""))) break;
    const line=lines[j-1];
    const tight=isTable ? left.edge-left.offset-left.text.length<=1 : line.full;
    const indent=right.offset>0 && (right.offset>left.offset || right.offset===left.offset && parts.length>1);
    const continuation=indent && (right.text.includes("/") || name.endsWith("-") || quoted);
    if (!tight && !name.endsWith("/") && !continuation && !(selected && (right.offset>0 || !/\s/.test(right.text)))) break;
    if (/^(?:~\/|\.{1,2}\/|\/\/|file:|[•●*]|- )/.test(right.text) || external(right.text)) break;
    if (!isTable) {
      const end=left.offset+left.text.length;
      name+=line.text.slice(end);
      map.push(...line.map.slice(end));
    }
    const rest=right.text;
    const close=quoted?rest.indexOf("`"):-1;
    const stop=close>=0 ? close : rest.search(/\s{2,}| (?=(?:\.{1,2}|~)\/)/);
    let part=stop<0 ? rest : rest.slice(0,stop);
    if (!quoted) {
      // End a completed leaf before trailing words, even with single spacing.
      for (let i=part.indexOf(" ");i>=0;i=part.indexOf(" ",i+1)) {
        if (extension.test((name+part.slice(0,i)).replace(trailing,""))) { part=part.slice(0,i); break; }
      }
    }
    if (!part || /[`<>|]/.test(part) || excluded(name+part)) break;
    const previous=name;
    name+=part;
    if (name.length>4096) break;
    parts.push(part);
    map.push(...right.map.slice(0,part.length));
    if (extension.test(name.replace(trailing,"")) && (!quoted || close>=0)) {
      const used=part.length+(quoted?1:0);
      if (selected && used!==rest.length) return null;
      if (!selected && !quoted) alternatives.push(...parts.filter(p=>plausible(p) && extension.test(p.replace(trailing,""))));
      if (isTable || (!quoted && !/[ /]$/.test(previous) && !part.startsWith("/"))) joins.push(previous+" "+part);
      if (!selected) {
        for (let k=l+1;k<j;k++) table[k][c].text="";
        right.text=rest.slice(used);
        right.map=right.map.slice(used);
        right.offset+=used;
      }
      return {raw:name,spans:spansOf(map),alternatives,joins};
    }
    if (part!==rest || /\s/.test(part)) break;
    left=right;
  }
  return null;
}

function collect(rows,columns,limit,focus) {
  const lines=linesOf(rows,columns), table=lines.map(cellsOf), result=[];
  for (let l=0;l<table.length;l++) {
    for (let c=0;c<table[l].length;c++) {
      const cell=table[l][c];
      if (!cell.text) continue;
      const whole=l+1<table.length && joined(lines,table,l,c);
      if (whole) result.push(whole);
      else if (!focus || cell.map.some(([r,a,b])=>r===focus.row && a<=focus.col && focus.col<b))
        result.push(...tokens(cell));
      if (result.length>=limit) return result.slice(0,limit);
    }
  }
  return result;
}

function ordered({start:a,end:b}) {
  return a.row>b.row || (a.row===b.row && a.col>b.col) ? [b,a] : [a,b];
}

// The palette supplies only the selected rows, with absolute endpoint rows.
// The pointer uses the same function with sample-relative endpoints.
export function selectedReference(rows,selection,columns=Infinity,destination=null) {
  const [a,b]=ordered(selection);
  const fail=()=>{throw new Error("Select one complete file path.");};
  if (selection.conflict || rows.length!==b.row-a.row+1 || rows.length>65) fail();
  const lines=linesOf(rows,columns);
  for (const line of lines) {
    const start=line.map.findIndex(([r,,end])=>r>0 || end>a.col);
    let end=line.map.length;
    while (end && line.map[end-1][0]===rows.length-1 && line.map[end-1][1]>b.col) end--;
    if (start<0 || start>=end) fail();
    if (!destination && ((start && !/[\s`"'(「<|]/.test(line.text[start-1])) ||
        (end<line.text.length && !/[\s`"')」>|,，。；、！？]/.test(line.text[end])))) fail();
    line.text=line.text.slice(start,end);
    line.map=line.map.slice(start,end);
  }
  if (destination) return {raw:destination,explicit:true,label:lines.map(l=>l.text)};
  let ref;
  if (lines.length>1) {
    const table=lines.map(cellsOf);
    if (table.some(row=>row.length!==1)) fail();
    ref=joined(lines,table,0,0,true);
    if (!ref || ref.spans.length!==rows.length) fail();
  } else {
    const {text,map}=lines[0], raw=text.trim(), md=markdownAt(raw);
    const plain=raw.replace(trailing,"").replace(/^(`+)(.*)\1$/,"$2");
    if (!raw || raw.length>4096 || (md ? external(md.dest) || raw.slice(md.end).replace(trailing,"") :
      !plausible(plain) || multiplePaths(plain))) fail();
    const start=text.indexOf(raw);
    ref={raw,spans:spansOf(map.slice(start,start+raw.length))};
  }
  for (const span of ref.spans) span[0]+=a.row;
  return {...ref,selected:true};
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
  const range=sample.phase==="context" && sample.selection;
  if (range) {
    const [a,b]=ordered(range);
    if ((row>a.row || (row===a.row && col>=a.col)) && (row<b.row || (row===b.row && col<=b.col))) {
      // Markdown destinations, including web links, own their labels.
      const line=linesOf(sample.rows,columns).find(l=>l.map.some(covers));
      if (line?.text.includes("](")) {
        for (let i=line.text.indexOf("[");i>=0;i=line.text.indexOf("[",i+1)) {
          let md;
          try { md=markdownAt(line.text,i); } catch { return null; }
          if (md && line.map.slice(i,md.end).some(covers)) return tokens(line).find(h=>h.explicit && h.spans.some(covers)) || null;
        }
      }
      try {
        const ref=selectedReference(sample.rows.slice(a.row,b.row+1),range,columns);
        return ref.spans.some(covers)?ref:null;
      } catch { return null; }
    }
  }
  return collect(sample.rows,columns,256,sample).find(h=>h.spans.some(covers)) || null;
}

export function references(rows,limit=24,columns=Infinity) {
  return collect(rows.slice(-64),columns,limit);
}
