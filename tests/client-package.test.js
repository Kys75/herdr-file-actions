import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { assertPortableBundle } from "../scripts/check-client-paths.mjs";

test("the desktop scan rejects private checkout and generated paths after a home remap",t=>{
  const dir=mkdtempSync(join(tmpdir(),"fa-bundle-"));
  t.after(()=>rmSync(dir,{recursive:true}));
  const bin=join(dir,"Contents","MacOS","example");
  mkdirSync(join(dir,"Contents","MacOS"),{recursive:true});
  const home="/example/home";
  const host=home+"/Work/project/checkout";
  const target=home+"/Work/project/checkout/../output";
  const scan=()=>assertPortableBundle(dir,home,[host,target]);
  for (const path of [home+"/private",host,"/build/Work/project/checkout/src/main.rs",
    "/build/Work/project/output/release/build/dep/out/rules.rs",
    target.replace(home,"/build")+"/release/build/dep/out/rules.rs"]) {
    writeFileSync(bin,Buffer.concat([Buffer.from([0,255]),Buffer.from(path),Buffer.from([0])]));
    assert.throws(scan,/Build path retained in example/);
  }
  writeFileSync(bin,"/build/app/src/main.rs\0/build/target/release/build/dep/out/rules.rs");
  assert.doesNotThrow(scan);
});
