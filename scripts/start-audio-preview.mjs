import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp } from "node:fs/promises";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { setTimeout as delay } from "node:timers/promises";
import { getNextDistDir } from "./next-cache.mjs";

const projectDirectory = fileURLToPath(new URL("../", import.meta.url));
const require = createRequire(import.meta.url);
const development = process.argv.includes("--dev");
let build;
let server;
let browser;
let stopping = false;

function stop() {
  if (stopping) return;
  stopping = true;
  // These are only processes created by this launcher, never existing Chrome.
  for (const child of [browser, server, build]) {
    if (child && child.exitCode === null && child.signalCode === null) {
      if (process.platform === "win32") {
        // Next dev owns a server worker; stop that process tree as well.
        spawn("taskkill.exe", ["/PID", String(child.pid), "/T", "/F"], {
          stdio: "ignore", windowsHide: true,
        }).once("error", () => child.kill());
      } else child.kill();
    }
  }
}

process.once("SIGINT", stop);
process.once("SIGTERM", stop);

function findChrome() {
  const candidates = [
    process.env.PROGRAMFILES && path.join(process.env.PROGRAMFILES, "Google/Chrome/Application/chrome.exe"),
    process.env["PROGRAMFILES(X86)"] && path.join(process.env["PROGRAMFILES(X86)"], "Google/Chrome/Application/chrome.exe"),
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, "Google/Chrome/Application/chrome.exe"),
  ];
  return candidates.find(candidate => candidate && existsSync(candidate));
}

function availablePort() {
  return new Promise((resolve, reject) => {
    const probe = createServer();
    probe.once("error", reject);
    probe.listen(0, "127.0.0.1", () => {
      const port = probe.address().port;
      probe.close(error => error ? reject(error) : resolve(port));
    });
  });
}

function completed(child) {
  return new Promise((resolve, reject) => {
    child.once("error", reject);
    child.once("exit", (code, signal) => resolve({ code, signal }));
  });
}

async function main() {
  if (process.platform !== "win32") throw new Error("This launcher is for Windows with Google Chrome installed.");
  const chrome = findChrome();
  if (!chrome) throw new Error("Google Chrome was not found. Install Chrome, then run this launcher again.");
  let nextCli;
  try { nextCli = require.resolve("next/dist/bin/next"); }
  catch { throw new Error("Project dependencies are missing. Run npm.cmd ci in this folder first."); }
  const distDir = getNextDistDir(projectDirectory);

  if (development) {
    console.log("Starting development mode with live updates and automatic audio playback...");
  } else if (!existsSync(path.join(projectDirectory, distDir, "BUILD_ID"))) {
    console.log("Creating the first production build...");
    build = spawn(process.execPath, [nextCli, "build"], { cwd: projectDirectory, stdio: "inherit", windowsHide: true });
    const result = await completed(build);
    if (stopping) return;
    if (result.code !== 0) throw new Error("The build failed. Check the build output above.");
  } else {
    console.log("Using the production build. After editing the app, run npm.cmd run build to refresh it.");
  }
  if (stopping) return;

  const port = await availablePort();
  if (stopping) return;
  const url = `http://127.0.0.1:${port}`;
  server = spawn(process.execPath, [nextCli, development ? "dev" : "start", "--hostname", "127.0.0.1", "--port", String(port)], {
    cwd: projectDirectory, stdio: "inherit", windowsHide: true,
  });
  let serverExited = false;
  let serverError;
  const serverDone = completed(server).then(result => {
    serverExited = true;
    return result;
  }, error => { serverExited = true; serverError = error; });

  const deadline = Date.now() + (development ? 180_000 : 90_000);
  let ready = false;
  while (!stopping && !serverExited && Date.now() < deadline) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(development ? 3000 : 1500), redirect: "error" });
      const html = await response.text();
      if (response.ok && html.includes('id="hero-heading"')) { ready = true; break; }
    } catch { /* The owned Next.js process is still starting. */ }
    await delay(250);
  }
  if (stopping) return;
  if (!ready) throw serverError ?? new Error("The local portfolio could not start. Check the server output above.");

  // A unique profile prevents an already-open Chrome session from discarding
  // the launch flags. It never reads or changes the visitor's normal profile.
  const profile = await mkdtemp(path.join(tmpdir(), "ujwal-portfolio-audio-"));
  if (stopping) return;
  browser = spawn(chrome, [
    `--user-data-dir=${profile}`,
    "--autoplay-policy=no-user-gesture-required",
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-background-mode",
    `--app=${url}`,
  ], { stdio: "ignore", windowsHide: false });
  const browserDone = completed(browser);
  console.log(`\nOpening the portfolio with audio: ${url}`);
  console.log("Close the portfolio window or press Ctrl+C here to stop this preview.");
  const result = await Promise.race([
    browserDone.then(exit => ({ kind: "browser", ...exit })),
    serverDone.then(() => ({ kind: "server" })),
  ]);
  if (!stopping && result.kind === "server") throw serverError ?? new Error("The preview server stopped unexpectedly.");
  if (!stopping && result.kind === "browser" && result.code !== 0) throw new Error("Chrome could not open the preview window.");
}

main().catch(error => {
  if (!stopping) {
    console.error(`\n${error.message}`);
    process.exitCode = 1;
  }
}).finally(stop);
