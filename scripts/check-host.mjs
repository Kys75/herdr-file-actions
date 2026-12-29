// Run only in a disposable patched checkout. Leave production sources unchanged.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync, unlinkSync, mkdtempSync, rmSync } from "node:fs";
import { resolve, join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const root=dirname(dirname(fileURLToPath(import.meta.url)));
const host=resolve(process.argv[2] || ".");
const read=file=>readFileSync(file,"utf8");
const git=(...args)=>execFileSync("git",args,{cwd:host,encoding:"utf8"}).trim();
assert.equal(git("rev-parse","HEAD"),"4e6c8b3b3a146925aeae9069d4c06d328c2c44a1");
const windowFile=join(host,"src/window.rs"), terminalFile=join(host,"src/terminal.rs");
const pointer=join(host,"tests/subject-pointer.js");
const windowSource=read(windowFile), terminalSource=read(terminalFile);
const marker="    #[test]\n    fn terminal_menu_preserves_clicked_target_and_uses_mod_dimensions()";
assert.ok(windowSource.includes(marker) && windowSource.includes("TerminalEvent::Pointer"));
assert.ok(!existsSync(pointer) && !windowSource.includes("fn file_actions_window()"));
const instrumented=windowSource.replace(marker,()=>read(join(root,"tests/host-pointer.rs.in"))+"\n"+marker);
const helper=terminalSource+String.raw`
#[cfg(test)]
impl TerminalView {
    pub(crate) fn test_position(&self, x:i32, y:i32) -> Point<Pixels> {
        let g = self.grid.borrow();
        g.origin + point(g.cell.width * (x as f32 + 0.5), g.cell.height * (y as f32 + 0.5))
    }
    pub(crate) fn test_underlined(&self) -> bool {
        !self.grid.borrow().link_spans.is_empty()
    }
}
`;
const js=read(join(root,"mods/file-actions/pointer.js"));
const scratch=mkdtempSync(join(tmpdir(),"herdr-pointer-"));
writeFileSync(pointer,js,{flag:"wx"});
try {
  writeFileSync(windowFile,instrumented);
  writeFileSync(terminalFile,helper);
  const run=spawnSync("cargo",["test","--locked","--bin","herdr-app","--",
    "file_actions_window","terminal_menu_","terminal_link_scans_keep","links_follow_wrapped_lines",
    "links_join_lines_a_program_broke","marked_links_open_their_uri","terminal_rows_reads_the_current_view",
    "link_cache_never_applies","vt::tests::terminal_rows_","vt::tests::links_wrapped_out_of_view",
    "links::tests::","pointer::tests::","--test-threads=1"],
  {cwd:host,stdio:"inherit",env:{...process.env,HERDR_APP_HOME:scratch,HERDR_TEST_TMPDIR:scratch,HC_SESSION:"test-fa-"+process.pid}});
  process.exitCode=run.status ?? 1;
} finally {
  if (read(windowFile)===instrumented) writeFileSync(windowFile,windowSource);
  if (read(terminalFile)===helper) writeFileSync(terminalFile,terminalSource);
  if (read(pointer)===js) unlinkSync(pointer);
  rmSync(scratch,{recursive:true,force:true});
}
