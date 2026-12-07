import { createHash } from "node:crypto";
import { lstatSync, mkdirSync, realpathSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const inOneDrive = directory => directory.split(/[\\/]/).some(part => /^OneDrive(?: - .+)?$/i.test(part));

function ensureJunction(link, target) {
  let existing;
  try { existing = lstatSync(link); }
  catch (error) { if (error.code !== "ENOENT") throw error; }
  if (!existing) {
    symlinkSync(target, link, "junction");
    return;
  }
  let destination;
  if (existing.isSymbolicLink()) {
    try { destination = realpathSync(link); } catch { /* Reject a broken junction below. */ }
  }
  if (destination?.toLowerCase() !== realpathSync(target).toLowerCase()) {
    throw new Error(`Local cache path ${link} already exists with a different target. Check it before starting the portfolio; no existing files were replaced.`);
  }
}

export function getNextDistDir(projectDirectory = process.cwd()) {
  if (process.platform !== "win32" || process.env.VERCEL || !inOneDrive(projectDirectory)) return ".next";

  const temporaryDirectory = realpathSync(tmpdir());
  if (inOneDrive(temporaryDirectory)) {
    throw new Error("Windows TEMP points inside OneDrive. Set TEMP to a local directory outside OneDrive before starting the portfolio.");
  }
  const projectKey = createHash("sha256").update(path.resolve(projectDirectory).toLowerCase()).digest("hex").slice(0, 16);
  const cache = path.join(temporaryDirectory, "ujwal-portfolio-next-cache", projectKey, "build");
  const link = path.join(projectDirectory, ".next-local");
  mkdirSync(cache, { recursive: true });

  // Generated server modules resolve their real location outside the project.
  // Give them access to the same dependencies without copying or modifying them.
  ensureJunction(path.join(path.dirname(cache), "node_modules"), path.join(projectDirectory, "node_modules"));
  // Junctions need no developer-mode symlink permission. The in-project output
  // path stays stable while all generated files live outside OneDrive.
  ensureJunction(link, cache);
  return ".next-local";
}
