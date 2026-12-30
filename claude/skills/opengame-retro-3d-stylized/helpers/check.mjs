// Compare equal-sized, aligned, packed RGB24 crops. One pixel is three bytes.
// Example: node check.mjs 320 240 wall-a.rgb wall-b.rgb
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function compare(a, b, w, h) {
  if (![w,h].every(v => Number.isSafeInteger(v) && v > 0) || a.length !== 3*w*h || b.length !== a.length)
    throw new RangeError("Expected two RGB24 frames of the stated width and height");
  let diff = 0, flashes = 0, peak = 0, clipped = 0;
  for (let i = 0; i < a.length; i += 3) {
    const d = (Math.abs(a[i]-b[i]) + Math.abs(a[i+1]-b[i+1]) + Math.abs(a[i+2]-b[i+2])) / 3;
    diff += d;
    peak = Math.max(peak, d);
    if (d >= 32) flashes++;
    if (Math.min(b[i], b[i+1], b[i+2]) >= 250) clipped++;
  }
  const pixels = w*h;
  return { pixels, meanChange: diff/pixels, peak, largeChangeFraction: flashes/pixels, nearWhiteFraction: clipped/pixels };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [w,h,first,second] = process.argv.slice(2);
  if (!second) throw new Error("node check.mjs width height first.rgb second.rgb");
  console.log(JSON.stringify(compare(readFileSync(first),readFileSync(second),Number(w),Number(h))));
}
