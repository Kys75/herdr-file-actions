import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// The compiler can print generated source paths with just the home prefix
// anonymized. Inspect binary data as well as the bundled source and notices.
export function assertPortableBundle(root,home,paths) {
  const privatePaths=new Set([home]);
  for (const path of paths) {
    for (const value of [path,resolve(path)]) {
      privatePaths.add(value);
      if (value.startsWith(home+"/")) privatePaths.add("/build"+value.slice(home.length));
    }
  }
  for (const entry of readdirSync(root,{withFileTypes:true,recursive:true})) {
    if (!entry.isFile()) continue;
    const bytes=readFileSync(join(entry.parentPath,entry.name));
    if ([...privatePaths].some(path=>bytes.includes(path)))
      throw new Error("Build path retained in "+entry.name);
  }
}

if (resolve(process.argv[1])===fileURLToPath(import.meta.url))
  assertPortableBundle(process.argv[2],process.env.HOME,process.argv.slice(3));
