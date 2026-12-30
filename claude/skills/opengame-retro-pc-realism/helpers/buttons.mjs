// Feed mouse events only. Keep pen and touch on their own pointer paths.
// Each press survives until the next tick, including a down/up between frames.
export function mouseButtons() {
  let held = 0, pending = 0
  const bit = button => button === 0 ? 1 : button === 2 ? 2 : 0
  return {
    down(button) {
      const mask = bit(button)
      pending |= mask & ~held
      held |= mask
    },
    up(button) { held &= ~bit(button) },
    reset() { held = pending = 0 },
    read() {
      const pressed = pending
      pending = 0
      return {
        primary: !!(held & 1), secondary: !!(held & 2),
        primaryPressed: !!(pressed & 1), secondaryPressed: !!(pressed & 2)
      }
    }
  }
}
