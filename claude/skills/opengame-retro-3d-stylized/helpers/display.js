// All UVs are normalized to the fitted picture. Input uses a top-left origin.
// The radial map is symmetric, so a bottom-left graphics API gets the same bend.
export function fit(width, height, aspect = 4 / 3) {
  if (![width, height, aspect].every(n => Number.isFinite(n) && n > 0)) throw new RangeError("Invalid viewport");
  const w = Math.min(width, height * aspect), h = w / aspect;
  return { x: (width - w) / 2, y: (height - h) / 2, w, h };
}

export function pointer(x, y, rect, strength = 1) {
  const a = 2 * (x - rect.x) / rect.w - 1, b = 2 * (y - rect.y) / rect.h - 1;
  const k = 1 + 0.032 * strength * (a * a + b * b);
  const u = (1 + a * k) / 2, v = (1 + b * k) / 2;
  return u >= 0 && u < 1 && v >= 0 && v < 1 ? { u, v } : null;
}

// GLSL ES fragment function. Pass display-encoded RGB with clamp-to-edge sampling.
// Feed outputSize in framebuffer pixels, not CSS units. Return directly to a
// display-encoded target, or decode once before a hardware sRGB write.
export const tubeGLSL = `
vec3 tube(sampler2D image, vec2 uv, vec2 outputSize, float seconds, float strength) {
  vec2 p = 2.0 * uv - 1.0;
  float r = dot(p,p);
  vec2 q = 0.5 + 0.5 * p * (1.0 + 0.032 * strength * r);
  vec2 dx = vec2(1.1 / outputSize.x, 0.0);
  vec3 c = texture2D(image,q).rgb;
  vec3 l = texture2D(image,q-dx).rgb;
  vec3 h = texture2D(image,q+dx).rgb;
  vec3 glow = 0.5 * (l+h);
  vec3 ink = mix(c, glow, 0.19) + 0.046 * max(glow-c,0.0);
  ink.rb = mix(ink.rb, vec2(l.r,h.b), min(0.17,r * 0.09));
  float rows = min(360.0, floor(outputSize.y / 3.0));
  float scan = cos(6.2831853 * rows * q.y);
  float hum = exp(-45.0 * abs(fract(q.y + seconds * 0.09)-0.5));
  vec2 n = floor(uv * outputSize) + mod(floor(seconds * 24.0), 119.0);
  float grain = fract(52.982 * fract(dot(n,vec2(0.06711056,0.00583715))));
  ink *= 1.0 + 0.044 * scan + 0.019 * hum - 0.057 * r * r;
  ink += 0.012 * (grain-0.5);
  float edge = max(abs(q.x-0.5),abs(q.y-0.5));
  if (strength == 0.0) return c;
  return mix(c,ink,strength) * smoothstep(0.0,max(0.0001,0.002*strength),0.5-edge);
}`;
