import type { DirectionalLight, Group } from 'three'
import { ease, mix } from './track'

// Keep the first six and last two scroll units at their original speed.
// Quadratic shoulders join the 0.6x middle with matching slopes.
export const extra = 6
export function rangeTime(s: number) {
  if (s <= 6) return s
  if (s >= 22) return s - extra
  if (s < 7) return s - 0.2 * (s - 6) ** 2
  if (s > 21) return s - extra + 0.2 * (22 - s) ** 2
  return 6.8 + (s - 7) * 0.6
}
export function scrollUnit(t: number) {
  if (t <= 6) return t
  if (t >= 16) return t + extra
  if (t < 6.8) return 6 + (1 - Math.sqrt(1 - 0.8 * (t - 6))) / 0.4
  if (t > 15.2) return 22 - (1 - Math.sqrt(1 - 0.8 * (16 - t))) / 0.4
  return 7 + (t - 6.8) / 0.6
}

// Positive puts the object on the right. Some cuts keep the same visual axis.
export const homeSides = [-1, 1, 1, -1, -1, 1, -1, 1, 1, -1, -1]
export const familySides = [1, -1, -1, 1, -1, 1]
export const rangeBlend = (t: number) => ease(5.99, 6.36, t) * (1 - ease(15.64, 16.08, t))

// Pitch at arrival / reading pose / departure, in-plane turn, bank, detail magnification.
const views: Record<string, number[]> = {
  easy: [0.22, 1.16, 1.48, -0.46, -0.18, 1.44],
  rectangle: [0.28, 1.54, 0.69, 0.03, 0.08, 1],
  oval: [1.48, 1.14, 0.16, -0.18, -0.22, 1],
  pour: [0.5, 1.36, 1.49, 0.52, 0.16, 1.48],
  aluminium: [0.12, 1.06, 0.22, -0.6, 0.27, 1],
  spout: [1.49, 1.23, 0.64, 0.32, -0.24, 1.36],
  peel: [1.44, 0.9, 0.13, 0.56, -0.18, 1],
  beverage: [0.16, 1.38, 1.52, -0.28, 0.13, 1.5],
  ring: [0.45, 1.16, 1.48, 0.2, -0.17, 1.46],
  lever: [0.17, 0.83, 1.23, 0.24, -0.29, 1.35],
  sanitary: [1.42, 1.14, 0.12, 0, 0.22, 1],
  irregular: [0.59, 1.51, 0.78, 0.65, -0.14, 1],
  general: [0.79, 0.4, 0.17, 0.16, -0.12, 1],
  fish: [0.2, 1.26, 0.72, -0.18, 0.16, 1.18],
  dingey: [1.33, 0.54, 0.14, 0.28, -0.18, 1],
  round: [0.13, 0.81, 1.36, -0.3, 0.23, 1.32],
  drink: [1.1, 0.24, 0.49, 0.32, -0.21, 1],
}
export function viewId(id: string, i: number) {
  if (id === 'easy') return ['easy', 'rectangle', 'oval', 'pour', 'aluminium', 'spout'][i]
  return id === 'beverage' && !i ? 'ring' : id
}

export const travelLimit = 0.78
export function copyAlpha(d: number, first = false, last = false) {
  return (first ? 1 : ease(-0.32, -0.12, d)) * (last ? 1 : 1 - ease(0.09, 0.27, d))
}

// The lighting and lens reach the detail together, then recede into the handoff.
function detail(d: number) {
  return ease(0.085, 0.33, d) * (1 - ease(0.33, 0.64, d))
}

export function place(
  model: Group,
  id: string,
  d: number,
  side: number,
  ratio: number,
  mobile: boolean,
  distance: number,
  size: number,
  first = false,
  last = false,
  gap = 0,
  blend = 1,
) {
  const [start, hold, end, yaw, bank, zoom] = views[id]
  const incoming = first ? 0 : 1 - ease(-travelLimit, -0.22, d)
  const outgoing = last ? 0 : ease(0.31, travelLimit, d)
  const away = incoming + outgoing
  const turn = ease(first ? -0.5 : -0.62, -0.075, d)
  const leave = ease(0.09, last ? 0.5 : 0.56, d)
  const close = zoom > 1 && !last ? detail(d) : 0
  const arc = Math.sin(Math.PI * away)
  const offset = mobile ? 0 : side * (0.236 + 0.014 * Math.sin(d * 5))
  const pan = close * ease(0.16, 0.36, d)
  const x = offset * (1 - away) * (1 - 0.56 * pan) + side * arc * (mobile ? 0.035 : 0.042)
  const y =
    (mobile ? 0.17 + 0.021 * gap : 0) * (1 - away) * (1 - 0.58 * pan) +
    (outgoing - incoming) * 0.74 -
    pan * (id === 'easy' || id === 'pour' ? 0.035 : 0)
  const z = 2.3 + close * 1.45 - away * 3.6 + 0.45 * Math.sin(4 * d)
  const height = 2 * (distance - z) * Math.tan(Math.PI / 15)
  const scale = size * (1 - 0.6 * away) * (1 + 0.045 * Math.cos(6 * d))
  // Magnify relative to the fitted model, including on narrow screens.
  const target = scale * mix(1, Math.min(zoom, mobile ? 1.34 : 1.5), close)
  model.position.set(
    mix(model.position.x, x * height * ratio, blend),
    mix(model.position.y, y * height, blend),
    mix(model.position.z, z, blend),
  )
  model.scale.setScalar(mix(model.scale.x, height * target, blend))
  const r = model.rotation
  r.set(
    mix(r.x, mix(start, hold, turn) + (end - hold) * leave * (last ? 0.65 : 1) - 0.06 * gap, blend),
    mix(r.y, yaw + 0.29 * d + side * (outgoing - incoming) * 0.65, blend),
    mix(r.z, bank + 0.13 * Math.sin(d * 4) - 0.62 * gap + side * 0.34 * (outgoing - incoming), blend),
    'ZXY',
  )
  return { x, close, weight: (1 - away) ** 2 }
}

export function illumination(layer: HTMLElement, key: DirectionalLight, ids: string[], t: number, blend = 1) {
  let warm = 0,
    slate = 0,
    x = 0
  ids.forEach((id, i) => {
    const d = t - i
    const weight = ease(-0.75, -0.25, d) * (1 - ease(0.25, 0.75, d))
    if (['easy', 'rectangle', 'oval', 'pour', 'lever', 'irregular', 'fish', 'dingey', 'round'].includes(id))
      warm += weight
    slate += weight * (views[id][5] > 1 ? detail(d) : 0.32 * ease(0, 0.4, Math.abs(d)))
    x += weight * Math.sin(d * 4)
  })
  layer.style.opacity = String(blend)
  layer.parentElement!.style.setProperty('--range-veil', String(blend * ease(0.04, 0.8, slate)))
  layer.style.setProperty('--source', 50 + 25 * x + '%')
  layer.style.setProperty('--warm', String(warm * 0.68))
  layer.style.setProperty('--slate', String(slate * 0.84))
  key.position.set(-3 + blend * (2.6 * x + slate), 6 - blend * slate * 3, 4)
  key.intensity = 0.46 + blend * (0.16 * slate + 0.08 * warm)
  key.color.setHex(0xfffcf6)
  key.color.g *= 1 - 0.055 * warm * blend
  key.color.b *= 1 - 0.16 * warm * blend
}
