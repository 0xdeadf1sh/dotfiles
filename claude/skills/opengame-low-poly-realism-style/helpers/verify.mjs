// Compare small, hand-picked foreground and background samples on two captures.
// Input is packed 8-bit sRGB, RGB order, top row first, no header or row padding.
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

const linear = Float64Array.from({ length: 256 }, (_, i) => {
  const c = i / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
});

function mean(frame, width, height, rect, label) {
  if (!Array.isArray(rect) || rect.length !== 4 || !Array.from(rect).every(Number.isSafeInteger)) {
    throw new Error(label + " needs whole pixels [x, y, width, height]");
  }
  const [x, y, w, h] = rect;
  if (x < 0 || y < 0 || w < 1 || h < 1 || x + w > width || y + h > height) {
    throw new Error(label + " is empty or outside the capture");
  }
  let sum = 0;
  for (let row = y; row < y + h; row++) {
    let i = (row * width + x) * 3;
    for (let col = x; col < x + w; col++, i += 3) {
      sum += 0.2126 * linear[frame[i]] + 0.7152 * linear[frame[i + 1]] + 0.0722 * linear[frame[i + 2]];
    }
  }
  return sum / (w * h);
}

function contrast(a, b) {
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

const keys = new Set(["name", "ink", "back", "tubeInk", "tubeBack", "minRatio", "retain"]);

export function verify(width, height, clean, tube, checks) {
  const size = width * height * 3;
  if (![width, height, size].every(Number.isSafeInteger) || width < 1 || height < 1) {
    throw new Error("Need a positive whole width and height");
  }
  for (const [name, data] of [["clean", clean], ["tube", tube]]) {
    if (!(data instanceof Uint8Array) || data.length !== size) {
      throw new Error(name + " needs exactly " + size + " RGB bytes");
    }
  }
  if (!Array.isArray(checks) || !checks.length) throw new Error("Need a nonempty array of checks");
  const names = new Set();
  const results = [];
  for (const check of checks) {
    if (typeof check?.name !== "string" || !check.name.trim() || names.has(check.name)) {
      throw new Error("Give each check a unique, nonempty name");
    }
    const { name, ink, back, tubeInk = ink, tubeBack = back, minRatio = 4.5, retain = 0.75 } = check;
    names.add(name);
    for (const key of Object.keys(check)) {
      if (!keys.has(key)) throw new Error(name + " has an unknown field " + key);
    }
    if (!Number.isFinite(minRatio) || minRatio <= 1 || minRatio > 21 ||
        !Number.isFinite(retain) || retain < 0 || retain > 1) {
      throw new Error(name + " needs 1 < minRatio <= 21 and 0 <= retain <= 1");
    }
    const a = mean(clean, width, height, ink, name + " ink");
    const b = mean(clean, width, height, back, name + " back");
    const c = mean(tube, width, height, tubeInk, name + " tubeInk");
    const d = mean(tube, width, height, tubeBack, name + " tubeBack");
    const cleanRatio = contrast(a, b);
    const tubeRatio = contrast(c, d);
    const retained = tubeRatio / cleanRatio;
    const failures = [];
    if (!(cleanRatio >= minRatio)) failures.push("clean contrast");
    if (!(tubeRatio >= minRatio)) failures.push("tube contrast");
    if (!(retained >= retain)) failures.push("contrast retention");
    if ((a > b && c < d) || (a < b && c > d)) failures.push("reversed contrast");
    results.push({ name, cleanRatio, tubeRatio, retained, minRatio, retain, failures });
  }
  return { ok: results.every(row => row.failures.length === 0), results };
}

// Installers may symlink the skill directory. Older Node versions lack import.meta.main.
const entry = process.argv[1];
if (import.meta.main ?? (entry && existsSync(entry) && realpathSync(entry) === fileURLToPath(import.meta.url))) {
  try {
    if (process.argv.length !== 7) throw new Error(
      "usage: node verify.mjs WIDTH HEIGHT clean.rgb tube.rgb checks.json"
    );
    const [w, h, clean, tube, checks] = process.argv.slice(2);
    const result = verify(Number(w), Number(h), readFileSync(clean), readFileSync(tube),
      JSON.parse(readFileSync(checks, "utf8")));
    console.log(JSON.stringify(result, null, 2));
    process.exitCode = result.ok ? 0 : 1;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
