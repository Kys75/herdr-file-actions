// Check the handoff ledger. This cannot verify the substance of a test report.
import { readFileSync, realpathSync } from "node:fs";
import { dirname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = path => readFileSync(resolve(root, path), "utf8");
const prd = read("docs/requirements.md");
const lines = read("TASKS.md").split("\n");
const problems = [], open = [];
const testStates = ["Open", "Partial", "Pass", "Fail", "Blocked"];
const buildStates = ["Open", "Partial", "Ready", "Blocked"];

function evidence(id, cell) {
  const path = cell.match(/^\[[^\]]+\]\((docs\/evidence\/[\w.-]+\.md)\)$/)?.[1];
  if (!path || path === "docs/evidence/README.md") return false;
  try {
    const file = realpathSync(resolve(root, path));
    return file.startsWith(resolve(root, "docs/evidence") + sep) &&
      new RegExp("\\b" + id + "\\b").test(read(file));
  } catch {
    return false;
  }
}

function audit(prefix, count, pattern) {
  const expected = Array.from({length:count}, (_,i) =>
    prefix + "-" + String(i+1).padStart(prefix === "FA" ? 3 : 2, "0"));
  const scope = [...prd.matchAll(pattern)].map(m => m[1]);
  if (scope.length !== count || expected.some(id => !scope.includes(id)))
    problems.push(prefix + " scope differs from PRD revision 2. Review the mapping.");
  const seen = new Set();
  for (const line of lines) {
    if (!line.startsWith("| " + (prefix === "FA" ? "[FA-" : "AC-"))) continue;
    const cells = line.split("|").slice(1,-1).map(s => s.trim());
    const id = cells[0]?.match(/^\[?((?:FA|AC)-\d+)\b/)?.[1];
    if (!expected.includes(id) || seen.has(id)) {
      problems.push("Unexpected or duplicate row: " + cells[0]);
      continue;
    }
    seen.add(id);
    const fa = prefix === "FA";
    const [build, auto, live, proof] = fa ? cells.slice(2,6) : ["Ready","Pass",cells[1],cells[2]];
    if (cells.length !== (fa ? 7 : 4) || !buildStates.includes(build) ||
        !testStates.includes(auto) || !testStates.includes(live) ||
        (fa && !/^W[1-7]$/.test(cells[1]))) {
      problems.push(id + " has an invalid row or state.");
      continue;
    }
    const done = build === "Ready" && auto === "Pass" && live === "Pass";
    if ((done || proof !== "—") && !evidence(id, proof))
      problems.push(id + " needs a linked result file containing its ID.");
    if (!done) open.push(id);
  }
  for (const id of expected) if (!seen.has(id)) problems.push("Missing " + id);
  const pending = open.filter(id => id.startsWith(prefix));
  console.log(prefix + " rows: " + seen.size + "/" + count + ". Pending: " + (pending.join(", ") || "none"));
}

audit("FA", 30, /^(?:\| |\*\*)(FA-\d{3})(?: · | \| )/gm);
audit("AC", 7, /^\| (AC-\d{2}) \|/gm);
if (problems.length) {
  console.error(problems.join("\n"));
  process.exitCode = 2;
} else if (open.length && process.argv.includes("--strict")) {
  console.error("Acceptance is incomplete. See TASKS.md.");
  process.exitCode = 1;
} else {
  console.log("Structure OK. Review evidence and delivery separately.");
}
