// Cue numbers denote holds. Every channel is sampled from the same continuous scalar.
export const clamp = (t: number) => Math.max(0, Math.min(1, t))
export function ease(a: number, b: number, t: number) {
  const u = clamp((t - a) / (b - a))
  return u * u * (3 - 2 * u)
}
export const mix = (a: number, b: number, x: number) => a + (b - a) * x
export const pulse = (t: number, c: number, on = 0.78, hold = 0.18) =>
  ease(c - on, c - hold, t) * (1 - ease(c + hold, c + on, t))
export const chapters = [
  ['Overview', 0],
  ['Construction', 2],
  ['Lids', 6],
  ['Cans', 12],
  ['Assembly', 17],
] as const
export const last = 18
export const stacked = (w: number, h: number) => w / h < 1.04 || (w < 700 && h > 500)
export function shot(t: number) {
  const spin = ease(0.02, 1.04, t),
    open = ease(1.09, 2.04, t)
  const reunited = ease(17.02, 17.94, t)
  const approach = ease(0.93, 1.5, t)
  const weights = [3, 4, 5].map((c) => pulse(t, c, 0.88, 0.13))
  const hero = 1 - ease(0, 0.82, t) + ease(17.18, 18, t)
  const offset = weights[0] - weights[1] + weights[2]
  const exit = ease(5.23, 5.99, t) * (1 - ease(16.08, 16.91, t))
  return {
    pitch: 0.6 + 0.108 * spin - 0.265 * open + 0.157 * reunited,
    yaw: 0.22 + 2.68 * spin - 1.73 * open + 0.22 * ease(2, 5.2, t) - 1.17 * reunited,
    roll: -0.38 + 0.69 * spin - 1.31 * open + 0.62 * reunited,
    spread: open - reunited,
    hero,
    distance: 14.11 - 1.17 * spin - 0.56 * approach + 2.66 * open - 0.93 * reunited,
    y: mix(-0.08, 0.038, spin) - 0.065 * open - 0.053 * reunited,
    offset,
    weights,
    exit,
  }
}
