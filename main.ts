// A news-image-daily entry (Node 22, standard library only): the image is the
// entry.png beside this file, and this program copies it to /output/entry.png.
// The image is a hand-drawn front page summing up Friday 4 December 2026 in
// 34 stories; it was rendered once, by hand, from render.html in this repo and
// is copied here byte for byte, so both grader runs write identical bytes.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, 'entry.png');
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const target = join(outDir, 'entry.png');

mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);

// Self-check against the gate's limits (a whole PNG of at most 1 MiB and
// 1024 by 1024 pixels). Faults are printed on stderr and fail the run, so a
// bad image is caught locally instead of at the gate.
const check = pictureCheck(target);
for (const fault of check.faults) console.error(`main.ts: ${fault}`);
if (check.faults.length > 0) process.exit(1);
console.error(`main.ts: wrote entry.png (${check.bytes.toLocaleString('en-US')} bytes, ${check.width}x${check.height})`);

/**
 * The gate limits the picture at `file` is past, one line each, plus the
 * picture's size: its byte size (`picture cap:`), its pixel size read from
 * the PNG's IHDR, or not a PNG at all (`picture:`); no faults when it is
 * within them. The gate also checks the whole file (every PNG chunk), so
 * passing here is no promise — it only catches the size limits before
 * submission.
 */
function pictureCheck(file: string): { faults: string[]; bytes: number; width: number; height: number } {
  const bytes = statSync(file).size;
  const head = readFileSync(file).subarray(0, 33);
  const faults: string[] = [];
  if (bytes > 1048576) faults.push(`picture cap: entry.png is ${bytes.toLocaleString('en-US')} bytes (max 1,048,576)`);
  const pngSig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  const isPng = head.length >= 24 && pngSig.every((v, i) => head[i] === v) && head.toString('ascii', 12, 16) === 'IHDR';
  if (!isPng) {
    faults.push('picture: entry.png is not a PNG (checked by its first bytes)');
    return { faults, bytes, width: 0, height: 0 };
  }
  const width = head.readUInt32BE(16);
  const height = head.readUInt32BE(20);
  if (width > 1024 || height > 1024) faults.push(`picture cap: entry.png is ${width}x${height} pixels (max 1024x1024)`);
  if (width < 1 || height < 1) faults.push(`picture cap: entry.png is ${width}x${height} pixels (min 1x1)`);
  return { faults, bytes, width, height };
}
