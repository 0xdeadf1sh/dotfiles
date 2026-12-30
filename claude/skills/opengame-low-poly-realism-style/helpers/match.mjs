// Compare the measurable look of a reference frame and a game frame.
// Reads binary PPM (P6, maxval 255) with no packages. Other formats convert
// through ffmpeg when it is on PATH. Engine-neutral: capture any engine to PNG
// or PPM at the same aspect, then run `node match.mjs compare ref.ppm game.ppm`.
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export function parsePPM(bytes) {
  if (!(bytes instanceof Uint8Array)) throw new Error("PPM needs bytes");
  let at = 0;
  const token = () => {
    for (;;) {
      while (at < bytes.length && /\s/.test(String.fromCharCode(bytes[at]))) at++;
      if (bytes[at] !== 35) break; // '#' comment
      while (at < bytes.length && bytes[at] !== 10) at++;
    }
    const start = at;
    while (at < bytes.length && !/\s/.test(String.fromCharCode(bytes[at]))) at++;
    return String.fromCharCode(...bytes.subarray(start, at));
  };
  if (token() !== "P6") throw new Error("Only binary PPM (P6) is supported");
  const [width, height, max] = [token(), token(), token()].map(Number);
  if (![width, height].every(n => Number.isSafeInteger(n) && n > 0) || max !== 255) {
    throw new Error("PPM needs positive width and height and maxval 255");
  }
  at++; // single whitespace after maxval
  const size = width * height * 3;
  if (bytes.length - at < size) throw new Error("PPM pixel data is truncated");
  return { width, height, rgb: bytes.subarray(at, at + size) };
}

export function encodePPM(width, height, rgb) {
  const head = new TextEncoder().encode("P6\n" + width + " " + height + "\n255\n");
  const out = new Uint8Array(head.length + rgb.length);
  out.set(head);
  out.set(rgb, head.length);
  return out;
}

const pct = (sorted, p) => sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];

// Region is [x0, y0, x1, y1] in fractions of the frame, so different sizes compare.
export function stats({ width, height, rgb }, region = [0, 0, 1, 1]) {
  const [fx0, fy0, fx1, fy1] = region;
  if (!(0 <= fx0 && fx0 < fx1 && fx1 <= 1 && 0 <= fy0 && fy0 < fy1 && fy1 <= 1)) {
    throw new Error("Region needs 0 <= x0 < x1 <= 1 and 0 <= y0 < y1 <= 1");
  }
  const x0 = Math.floor(fx0 * width), x1 = Math.max(x0 + 1, Math.round(fx1 * width));
  const y0 = Math.floor(fy0 * height), y1 = Math.max(y0 + 1, Math.round(fy1 * height));
  const w = x1 - x0, h = y1 - y0, n = w * h;
  const luma = new Float32Array(n);
  let sat = 0, satHigh = 0, warm = 0, edges = 0, k = 0;
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++, k++) {
      const i = (y * width + x) * 3;
      const r = rgb[i] / 255, g = rgb[i + 1] / 255, b = rgb[i + 2] / 255;
      const hi = Math.max(r, g, b), lo = Math.min(r, g, b);
      const s = hi > 0 ? (hi - lo) / hi : 0;
      sat += s;
      if (s > 0.6 && hi > 0.35) satHigh++;
      warm += r - b;
      luma[k] = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }
  }
  // Edge density: share of pixels whose luma step to the right or below exceeds 0.18.
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const v = luma[y * w + x];
      const dx = x + 1 < w ? Math.abs(luma[y * w + x + 1] - v) : 0;
      const dy = y + 1 < h ? Math.abs(luma[(y + 1) * w + x] - v) : 0;
      if (Math.max(dx, dy) > 0.18) edges++;
    }
  }
  const band = (from, to) => {
    let s = 0, s2 = 0, c = 0;
    for (let y = Math.floor(from * h); y < Math.max(Math.floor(from * h) + 1, Math.floor(to * h)); y++) {
      for (let x = 0; x < w; x++) { const v = luma[y * w + x]; s += v; s2 += v * v; c++; }
    }
    const m = s / c;
    return { mean: m, spread: Math.sqrt(Math.max(0, s2 / c - m * m)) };
  };
  const top = band(0, 1 / 3), bottom = band(2 / 3, 1);
  const sorted = Float32Array.from(luma).sort();
  let dark = 0, bright = 0;
  for (const v of luma) { if (v < 0.12) dark++; if (v > 0.85) bright++; }
  return {
    p05: pct(sorted, 0.05), p50: pct(sorted, 0.5), p95: pct(sorted, 0.95),
    darkShare: dark / n, brightShare: bright / n,
    saturation: sat / n, vividShare: satHigh / n, warmth: warm / n,
    edgeDensity: edges / n,
    // Below 1 means the upper (usually distant) third has less contrast: haze or fog.
    depthContrast: top.spread / Math.max(1e-6, bottom.spread),
    topMean: top.mean, bottomMean: bottom.mean
  };
}

// Defaults are deliberately loose; tighten them per project once a pair matches by eye.
export const tolerances = {
  p05: 0.06, p50: 0.08, p95: 0.10, darkShare: 0.12, brightShare: 0.06,
  saturation: 0.08, vividShare: 0.04, warmth: 0.06, edgeDensity: 0.05,
  depthContrast: 0.25, topMean: 0.10, bottomMean: 0.10
};

const hints = {
  p05: ["shadows too lifted: deepen occlusion, contact and crevice darks", "blacks crushed: lift shadow floor"],
  p50: ["midtones too bright: lower exposure or albedo", "midtones too dark: raise exposure or albedo"],
  p95: ["highlights too hot: compress speculars, sky and emissive", "highlights too dull: add a key or sky band"],
  darkShare: ["too much black: lift ambient or the shadow floor", "too little shadow mass: bake AO, darken interiors and undersides"],
  brightShare: ["too many clipped areas: reduce sky, signage or UI white", "no bright accents: allow a few lamps or sky gaps"],
  saturation: ["palette too saturated: desaturate albedo and lights toward grey-brown", "palette too grey: restore local colour"],
  vividShare: ["too many vivid patches: restrict pure hues to small cues", "no accent colour: keep one cue family"],
  warmth: ["too warm: cool the shadows or the ambient", "too cool: warm the key or the albedo"],
  edgeDensity: ["too much fine edge: blur texture mips, thin HUD type, remove outlines, add AA", "too soft: sharpen key silhouettes or texture"],
  depthContrast: ["upper third too crisp: check sky, signage and fog on wide shots", "upper third too flat: compare lighting and distant contrast"],
  topMean: ["upper frame too bright: darken sky or fog colour", "upper frame too dark: lift sky or fog colour"],
  bottomMean: ["ground too bright: darken ground albedo, add grime", "ground too dark: lift ground or contact light"]
};

export function compare(ref, game, options = {}) {
  const tol = { ...tolerances, ...(options.tolerances ?? {}) };
  for (const key of Object.keys(tol)) {
    if (!Object.hasOwn(tolerances,key)) throw new Error("Unknown tolerance " + key);
    if (!Number.isFinite(tol[key]) || tol[key] <= 0) throw new Error(key + " tolerance must be positive");
  }
  const a = Math.abs(ref.width / ref.height - game.width / game.height);
  if (a > 0.02 && !options.allowAspect) throw new Error("Aspect ratios differ; crop to the same active picture");
  const regions = options.regions ?? { frame: [0, 0, 1, 1] };
  if (!regions || typeof regions !== 'object' || Array.isArray(regions) || !Object.keys(regions).length) throw new Error('Provide at least one named region');
  const rows = [];
  for (const [name, region] of Object.entries(regions)) {
    if (!Array.isArray(region) || region.length !== 4 || !region.every(Number.isFinite)) throw new Error('Invalid region ' + name);
    const r = stats(ref, region), g = stats(game, region);
    for (const key of Object.keys(tolerances)) {
      const delta = g[key] - r[key];
      const fail = Math.abs(delta) > tol[key];
      rows.push({ region: name, metric: key, reference: r[key], game: g[key], delta,
        tolerance: tol[key], ok: !fail, hint: fail ? hints[key][delta > 0 ? 0 : 1] : "" });
    }
  }
  return { ok: rows.every(r => r.ok), rows };
}

export function load(path) {
  if (/\.ppm$/i.test(path)) return parsePPM(readFileSync(path));
  const run = spawnSync("ffmpeg", ["-v", "error", "-protocol_whitelist", "file,pipe", "-i", path, "-frames:v", "1",
    "-f", "image2pipe", "-vcodec", "ppm", "-pix_fmt", "rgb24", "-"], { maxBuffer: 1 << 28 });
  if (run.error || run.status !== 0) throw new Error("Convert " + path + " to P6 PPM, or install ffmpeg");
  return parsePPM(new Uint8Array(run.stdout));
}

const entry = process.argv[1];
if (import.meta.main ?? (entry && existsSync(entry) && realpathSync(entry) === fileURLToPath(import.meta.url))) {
  try {
    const [cmd, ...args] = process.argv.slice(2);
    if (cmd === "stats" && args.length === 1) {
      console.log(JSON.stringify(stats(load(args[0])), null, 2));
    } else if (cmd === "compare" && (args.length === 2 || args.length === 3)) {
      const options = args[2] ? JSON.parse(readFileSync(args[2], "utf8")) : {};
      const result = compare(load(args[0]), load(args[1]), options);
      for (const r of result.rows) {
        if (!r.ok) console.log(r.region + " " + r.metric + " ref " + r.reference.toFixed(3) +
          " game " + r.game.toFixed(3) + ": " + r.hint);
      }
      console.log(result.ok ? "match within tolerances" : "mismatch");
      process.exitCode = result.ok ? 0 : 1;
    } else {
      throw new Error("usage: node match.mjs stats frame.ppm | compare ref game [options.json]");
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
