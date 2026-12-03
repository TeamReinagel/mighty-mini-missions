// Paints the Club Hour catalogue pictures with the Codex CLI's built-in image tool, one picture per
// Codex run, a few runs at a time. Each run's thread id names the folder under
// ~/.codex/generated_images where its picture lands; that picture becomes clubs/img/<id>.webp.
//
//   node clubs/tools/codex-art.mjs              # only missing pictures
//   node clubs/tools/codex-art.mjs --only piano --overwrite
//
// CODEX_BIN overrides the CLI path. Needs python3 with Pillow for the webp step.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
import { createRequire } from "node:module";
// clubs-data.js is a plain browser script; read it with require so it fills module.exports.
const { SHELVES } = createRequire(import.meta.url)("../clubs-data.js");
const out = path.resolve(here, "../img");
const images = path.join(os.homedir(), ".codex", "generated_images");
const BIN = process.env.CODEX_BIN || "/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex";
const PARALLEL = 4;
const STYLE = "A cute glossy 3D cartoon render, soft rounded toy-like shapes, bright friendly colors, children's picture-book style, centered with some space around it, on a plain soft cream background. No text, no letters, no numbers, no people.";

function paint(club) {
  const prompt = [
    "Use your built-in image generation tool to make exactly one image from the art prompt below.",
    "Do not write code, run commands, or edit any files. Generate the image once, then reply with the word done.",
    "Image shape: square.",
    "",
    `Art prompt: ${STYLE} The subject: ${club.art}.`
  ].join("\n");
  return new Promise((resolve) => {
    const run = spawn(BIN, ["exec", "--json", "--skip-git-repo-check", "--ephemeral", "-s", "read-only", "-c", 'model_reasoning_effort="low"', "-"]);
    let stdout = "";
    run.stdout.on("data", (chunk) => { stdout += chunk; });
    run.stderr.on("data", () => {});
    run.stdin.end(prompt);
    run.on("close", () => {
      const thread = stdout.match(/"thread_id":"([^"]+)"/)?.[1];
      const dir = thread && path.join(images, thread);
      const file = dir && fs.existsSync(dir) && fs.readdirSync(dir).find((name) => /\.(png|jpe?g|webp)$/i.test(name));
      resolve(file ? path.join(dir, file) : null);
    });
  });
}

function toWebp(src, dest) {
  const py = "import sys; from PIL import Image; im=Image.open(sys.argv[1]).convert('RGB').resize((480,480), Image.LANCZOS); im.save(sys.argv[2], 'WEBP', quality=82)";
  const run = spawnSync("python3", ["-c", py, src, dest], { encoding: "utf8" });
  if (run.status !== 0) throw new Error(run.stderr);
}

const args = process.argv.slice(2);
const overwrite = args.includes("--overwrite");
const only = args.includes("--only") ? args[args.indexOf("--only") + 1] : null;
fs.mkdirSync(out, { recursive: true });
const queue = SHELVES.flatMap((shelf) => shelf.clubs)
  .filter((club) => !only || club.id === only)
  .filter((club) => overwrite || !fs.existsSync(path.join(out, `${club.id}.webp`)));
const failed = [];

async function worker() {
  while (queue.length) {
    const club = queue.shift();
    let file = null;
    for (let tries = 0; !file && tries < 2; tries += 1) file = await paint(club);
    if (!file) { failed.push(club.id); console.log(`FAILED ${club.id}`); continue; }
    toWebp(file, path.join(out, `${club.id}.webp`));
    console.log(`painted ${club.id}`);
  }
}

await Promise.all(Array.from({ length: PARALLEL }, worker));
console.log(failed.length ? `Failed: ${failed.join(", ")}` : "All pictures painted.");
