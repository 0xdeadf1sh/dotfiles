// Horizontal capsule. Inflate the radius by the moving body's clearance.
// On an exact centreline, use the previous point to choose the side of exit.
export function pushOut(next, previous, a, b, radius) {
  const dx = b.x - a.x, dz = b.z - a.z
  const length2 = dx * dx + dz * dz
  const t = length2 ? Math.min(1, Math.max(0,
    ((next.x - a.x) * dx + (next.z - a.z) * dz) / length2)) : 0
  const x = a.x + t * dx, z = a.z + t * dz
  let nx = next.x - x, nz = next.z - z, size = Math.hypot(nx, nz)
  if (size >= radius) return false
  if (size <= 1e-9 * Math.max(1, Math.sqrt(length2), radius)) {
    if (length2) {
      const side = dx * (previous.z - z) - dz * (previous.x - x) < 0 ? -1 : 1
      nx = -dz * side
      nz = dx * side
    } else {
      nx = previous.x - x
      nz = previous.z - z
      if (!nx && !nz) nz = 1
    }
    size = Math.hypot(nx, nz)
  }
  next.x = x + radius * nx / size
  next.z = z + radius * nz / size
  return true
}

// A forward-moving stroke sweeps an interval even at a low frame rate.
// Gate by lateral spread and visibility before calling this function.
export function crossed(previous, current, along, radius = 0) {
  return current >= previous && along + radius >= previous && along - radius <= current
}
