import test from "node:test";
import assert from "node:assert/strict";
import { recognize, references } from "../mods/file-actions/pointer.js";
import { candidates } from "../mods/file-actions/paths.js";

function row(value,wrapped=false) {
  return {wrapped,cells:[...value].map(t=>[t,/[\u3000-\u9fff\uff00-\uffef]|\p{Extended_Pictographic}/u.test(t)?2:1])};
}
const width=s=>row(s).cells.reduce((n,[,size])=>n+size,0);
const hit=(rows,y,x,extra={})=>recognize({version:1,rows,row:y,col:x,columns:100,...extra});
const at=(line,col)=>hit([row(line)],0,col);

test("H1: only the exact occupied cells and internal spaces claim the pointer",()=>{
  const text="one.md    two.txt";
  for(let i=-1;i<=text.length;i++)
    assert.equal(at(text,i)?.raw,i>=0 && i<6?"one.md":i>=10 && i<17?"two.txt":undefined,String(i));
  for(const s of ["not a path","1.2.3","https://host/a.md","ssh://host/x.txt","host/t1","//server/share/a.txt","name@example.org"])
    for(let i=0;i<s.length;i++) assert.equal(at(s,i),null,s);
  for(const version of [0,2,undefined]) assert.equal(hit([row("a.md")],0,1,{version}),null);
});

test("A–D, K and L: both halves of glyphs, space and parentheses share one range",()=>{
  const file="实验数据 (1).pdf", line="🙂 "+file+"，";
  for(let col=0;col<width(line);col++) {
    const h=at(line,col);
    if(col>=3 && col<3+width(file)) {
      assert.deepEqual(h.spans,[[0,3,3+width(file)]]);
      assert.equal(h.raw,file+"，");
    } else assert.equal(h,null);
  }
  for(const name of ["现有资料.rar，","现有资料.rar,","报告：第一阶段.md、","src/main.py:42:7","src/main.py#L42","./a folder/Doc (final).md","~/one/note.md","/tmp/folder","./empty/"]) {
    assert.equal(at(name,1).raw,name);
  }
  assert.equal(at("one.md two.md",7).raw,"two.md");
  assert.equal(at("read ./file.md now",7).raw,"./file.md");
  assert.equal(at("read ./file.md now",14),null);
  assert.equal(at("see `报告：第一阶段.md、`",6).raw,"报告：第一阶段.md、");
  assert.equal(at("`dir/notes.md",5),null);
  assert.equal(candidates("`file.md，`").at(-1),"file.md，");
  assert.equal(at("file:///tmp/a%20b.md",2).raw,"file:///tmp/a%20b.md");
});

test("F: soft wrap joins printed space and ignores omitted padding on both halves",()=>{
  const rows=[row("./报告/实验数据 ",true),row("(1).pdf    next.md")];
  rows[0].cells.push(["",1]);
  for(const [r,col] of [[0,0],[0,15],[1,2],[1,6]]) {
    const h=hit(rows,r,col);
    assert.equal(h.raw,"./报告/实验数据 (1).pdf");
    assert.deepEqual(h.spans,[[0,0,16],[1,0,7]]);
  }
  assert.equal(hit(rows,0,16),null);
  assert.equal(hit(rows,1,8),null);
  assert.equal(hit(rows,1,12).raw,"next.md");
});

test("G: hard breaks require adjacent evidence, never silently act on the remaining fragment",()=>{
  const rows=[row("./reports/long-"),row("  version.md")];
  for(const [y,x] of [[0,4],[1,7]]) {
    const h=hit(rows,y,x,{columns:15});
    assert.equal(h.raw,"./reports/long-version.md");
    assert.deepEqual(h.spans,[[0,0,15],[1,2,12]]);
    assert.ok(h.alternatives.includes("version.md"));
  }
  assert.equal(hit(rows,1,0,{columns:15}),null);
  assert.equal(hit([row("ordinary words"),row("next.md")],1,0,{columns:14}).raw,"next.md");
  assert.equal(hit([row("see ./one.md"),row("two.txt")],1,1,{columns:12}).raw,"two.txt");
  const multi=[row("./a/b/c/"),row("longpart"),row("end.md")];
  for(let i=0;i<3;i++) assert.equal(hit(multi,i,2,{columns:8}).raw,"./a/b/c/longpartend.md");
});

test("H: table continuations stay in the original cell and retain escaped pipes and code",()=>{
  const rows=[row("| ./notes/long- | one.md |"),row("| name.md       | two.md |")];
  for(const [r,x] of [[0,2],[1,5]]) {
    const h=hit(rows,r,x);
    assert.equal(h.raw,"./notes/long-name.md");
    assert.deepEqual(h.spans,[[0,2,15],[1,2,9]]);
  }
  assert.equal(hit(rows,1,16),null);
  assert.equal(hit(rows,1,19).raw,"two.md");
  assert.equal(at("| `./left|right.md` | x |",12).raw,"./left|right.md");
  assert.equal(at("| ./left\\|right.md | x |",12).raw,"./left|right.md");
  assert.equal(at("│ ./a.md │ ./b.md │",12).raw,"./b.md");
});

test("I–J: prefer the hidden destination, exclude external links and parse nested labels",()=>{
  const rows=[row("name.md other.md")], spans=[[0,0,7]];
  for(const raw of ["file:///tmp/one.md","file:///tmp/two.md","./report.md"])
    assert.deepEqual(hit(rows,0,4,{link:{raw,spans}}),{raw,spans,explicit:true});
  for(const raw of ["https://example.net/doc.md","mailto:hi@example.org"])
    assert.equal(hit(rows,0,3,{link:{raw,spans}}),null);
  const md="[see [my] file](./a%20b(1).md)，";
  for(const x of [1,7,21]) assert.equal(candidates(at(md,x).raw)[0],"./a b(1).md");
  assert.equal(candidates("[x\\]](./a\\(b\\).md)")[0],"./a(b).md");
  assert.equal(at("[a](https://example.com/a.md)",1),null);
  assert.equal(at("[a](one.md) [b](two.md)",13).raw,"[b](two.md)");
  for(const value of ["file:///tmp/a%2Fb","file:///tmp/%5c","[broken](./a%xy)","[bad](//share/a.md)","file://bad/path.md"])
    assert.throws(()=>candidates(value));
});

test("visible references use the same grammar and a bounded result list",()=>{
  const rows=[row("one.md    plain text    ./two.txt"),row("https://example.org/a.md"),row("a.md b.md")];
  assert.deepEqual(references(rows,3).map(x=>x.raw),["one.md","./two.txt","a.md"]);
});

test("file pickers bind a displayed name to its own directory or matching absolute path",()=>{
  const first="› two.txt  folder/                  File";
  const second="  two.txt  ./                       File";
  assert.equal(at(first,4).raw,"folder/two.txt");
  assert.deepEqual(at(first,4).spans,[[0,2,9]]);
  assert.equal(at(first,0),null);
  assert.equal(at(first,10),null);
  assert.equal(at(first,24),null);
  assert.equal(at(second,4).raw,"./two.txt");
  assert.equal(at("> two.txt  File        /path/a/two.txt",6).raw,"/path/a/two.txt");
  assert.equal(at("two.txt   folder/",4).raw,"two.txt");
  assert.equal(at("› two.txt",5).raw,"two.txt");
  assert.equal(at("❯ + two.txt",6).raw,"two.txt");
});

test("completed agent file mentions stay selectable and distinct from email addresses",()=>{
  const label="❯ @two.txt";
  for(const col of [3,5,8]) assert.equal(at(label,col)?.raw,"@two.txt");
  assert.deepEqual(candidates("@two.txt"),["@two.txt","two.txt"]);
  assert.deepEqual(candidates("@./src/main.py:12"),["@./src/main.py:12","./src/main.py:12","./src/main.py"]);
  for (const label of ["name@example.org","@person","@@double.md","https://example.net/@two.txt"])
    assert.equal(at(label,4),null);
});

test("a rooted filename with several words has no clickable partial sibling",()=>{
  const path="./Quarterly report final (1).pdf";
  for (let i=0;i<path.length;i++) assert.equal(at(path,i)?.raw,path);
  assert.equal(at("./folder  other.md",9),null);
  assert.equal(at("see ./a.txt and ./b.md",18).raw,"./b.md");
  assert.equal(at("see ./file.md, then ./other.txt",15),null);
});

test("hard break at a real space retains it when the no-space sibling also exists",()=>{
  const rows=[row("./报告/实验数据 "),row("  (1).pdf")];
  for(const [y,x] of [[0,6],[0,15],[1,3]]) {
    const h=hit(rows,y,x,{columns:16});
    assert.equal(h?.raw,"./报告/实验数据 (1).pdf");
  }
});

test("M/P: visible code and plain paths work without private links or title guesses",()=>{
  for (const file of ["part.3mf","data.7z","rack@2.txt","./runs/rev@2.txt","./图纸/样品 (2).md","./100%20.3mf","/a/name@foo.org","./dir@x/a.7z","@rack@2.txt"]) {
    for (const s of [file,"`"+file+"`"]) assert.equal(at(s,2)?.raw,file,s);
  }
  for (const text of ["Drawing ready","dev@example.org","v1.23.4","2.0.1-beta","main","feature/latest","branch: fix/123","https://example.org/file.3mf","demo/t42","./trunc…/item.txt","…/item.txt"]) {
    for (let col=0;col<width(text);col++) assert.equal(at(text,col),null,text);
  }
  assert.deepEqual(candidates("@rack@2.txt"),["@rack@2.txt","rack@2.txt"]);
});

test("N: two continuations, breaks beside slashes, long leaves, indents and neighboring prose",()=>{
  for(const columns of [32,49,92]) for (const split of ["part","/",""]) {
    const a="./"+ "a".repeat(columns-2-split.length)+split;
    const b=(split===""?"/":"")+"dir/中/"+ "z".repeat(columns-5-(split===""?1:0)-7);
    const rows=[row(a),row("     "+b),row("     tail.3mf  next.txt"),row("A separate sentence.")];
    for (const [r,x] of [[0,3],[1,7],[2,9]]) assert.equal(hit(rows,r,x,{columns})?.raw,a+b+"tail.3mf");
    assert.equal(hit(rows,1,3,{columns}),null);
    assert.equal(hit(rows,2,16,{columns})?.raw,"next.txt");
    assert.equal(hit(rows,3,3,{columns}),null);
  }
  const rows=[row("• `./projects/long-"),row("     unit/logs/run.7z`")];
  for (const [r,x] of [[0,5],[1,8]]) assert.equal(hit(rows,r,x,{columns:19})?.raw,"./projects/long-unit/logs/run.7z");
  assert.equal(hit(rows,0,0,{columns:19}),null);
  assert.equal(hit([row("./other.md"),row("    unit/a.txt")],1,6,{columns:10}).raw,"unit/a.txt");
});

test("O: selected non-token, internal spaces, outside, command and conflicting link controls",()=>{
  const line="odd sample.3mf    other.7z";
  const selection={start:{row:0,col:0},end:{row:0,col:13}};
  const get=(col,options={})=>hit([row(line)],0,col,{selection,phase:"context",...options});
  for(const col of [1,3,6,13]) assert.equal(get(col)?.raw,"odd sample.3mf");
  assert.equal(get(16),null);
  assert.equal(get(19).raw,"other.7z");
  assert.equal(get(6,{phase:"command"}).raw,"sample.3mf");
  assert.equal(get(6,{selection:{...selection,conflict:true}}),null);
  assert.equal(get(6,{link:{raw:"https://example.org",spans:[[0,4,14]]}}),null);
  assert.equal(get(6,{link:{raw:"file:///tmp/a",spans:[[0,4,14]]}}).raw,"file:///tmp/a");
  for(const s of ["[title](./actual.md)","[title](https://example.org)"]) {
    const ref=hit([row(s)],0,2,{phase:"context",selection});
    assert.equal(ref?.raw,s.includes("https")?undefined:s);
  }
  for (const [text,end] of [["./long-file.3mf",8],["one.md two.md",12],["not a path",9],["./…/item.txt",11]]) {
    const ref=hit([row(text)],0,1,{phase:"context",selection:{start:selection.start,end:{row:0,col:end}}});
    assert.equal(ref,null,text);
  }
});

test("N: indented directory continuations without a full-width line and deliberate line breaks",()=>{
  const left="./runs/calibration-2026/long-sec",right="tion/cache/result.txt";
  const rows=[row("  "+left),row("     "+right)];
  for (let r=0;r<2;r++) assert.equal(hit(rows,r,10,{columns:92}).raw,left+right);
  for (const text of ["./reports/long-", "folder-a/verylong"]) {
    const selected=[row(text),row("filename.md")];
    const h=hit(selected,1,2,{phase:"context",selection:{start:{row:0,col:0},end:{row:1,col:10}}});
    assert.equal(h?.raw,text+"filename.md");
  }
  assert.equal(at("document.verylongextensionthatstartswithletters",2)?.raw,"document.verylongextensionthatstartswithletters");
});

test("O: multiple paths separated by a gap or a hard break cannot claim one path",()=>{
  for(const left of ["./older/a.md","a.md","./one.txt ./two.txt","one.md and two.md"]) {
    const multiple=left.includes(" ")?[row(left)]:[row(left),row("     b.md")];
    const end={row:multiple.length-1,col:multiple.at(-1).cells.length-1};
    assert.equal(hit(multiple,0,2,{selection:{start:{row:0,col:0},end},phase:"context"}),null);
  }
  for(const [left,right] of [["./one.txt   ./part","   ition/other.md"],["./one.md","  ./extra.txt"]]) {
    const rows=[row(left),row(right)];
    assert.equal(hit(rows,0,2,{phase:"context",selection:{start:{row:0,col:0},end:{row:1,col:right.length-1}}}),null);
  }
});
