// main.ts — the entrypoint make.fun runs (Node 22, standard library only).
//
// It hands in the judge's sheet: it copies keyframes.jpg (the 8-still
// sheet made from video.mp4) to <OUT_DIR>/entry.png and prints that path.
// OUT_DIR is MAKEFUN_OUTPUT_DIR, defaulting to /output. If no output
// directory was requested and /output does not exist on this machine,
// fall back to ./out next to the working directory, so a local run
// never fails for want of a directory. After copying, the file is
// verified (it exists, is non-empty, and starts with JPEG magic bytes)
// before the path is printed.

import { chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));

function resolveOutDir() {
  if (process.env.MAKEFUN_OUTPUT_DIR) return process.env.MAKEFUN_OUTPUT_DIR;
  if (existsSync("/output")) return "/output";
  return join(process.cwd(), "out");
}

const OUT_DIR = resolveOutDir();

mkdirSync(OUT_DIR, { recursive: true });

const out = join(OUT_DIR, "entry.png");
copyFileSync(join(HERE, "keyframes.jpg"), out);
chmodSync(out, 0o644);

// Verify what was handed in: a real, non-empty JPEG sheet.
const info = statSync(out);
if (info.size === 0) throw new Error(`entry.png is empty: ${out}`);
const head = readFileSync(out).subarray(0, 3);
if (head[0] !== 0xff || head[1] !== 0xd8 || head[2] !== 0xff) {
  throw new Error(`entry.png is not a JPEG: ${out}`);
}

console.log(out);
console.log(`entry.png verified: ${info.size} bytes`);
