import * as T from 'three'
import { body, end, halfHeight, part, pullTab, turn, wire } from './can'
import type { Paint } from './studio'

function boxShape(w: number, h: number, r: number) {
  const path = new T.Shape()
  path.moveTo(-w + r, -h)
  path.lineTo(w - r, -h)
  path.absarc(w - r, -h + r, r, -Math.PI / 2, 0, false)
  path.lineTo(w, h - r)
  path.absarc(w - r, h - r, r, 0, Math.PI / 2, false)
  path.lineTo(-w + r, h)
  path.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI, false)
  path.lineTo(-w, -h + r)
  path.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5, false)
  return path
}
function press(group: T.Group, shape: T.Shape, mat: T.Material, y: number, depth: number, bevel = 0.012) {
  const g = new T.ExtrudeGeometry(shape, {
    depth,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 20,
  })
  const obj = part(group, g, mat)
  obj.rotation.x = -Math.PI / 2
  obj.position.y = y
  return obj
}
function outline(group: T.Group, shape: T.Shape, mat: T.Material, y: number, r = 0.016) {
  const points = shape
    .getSpacedPoints(130)
    .slice(0, -1)
    .map((p) => new T.Vector3(p.x, y, -p.y))
  part(group, new T.TubeGeometry(new T.CatmullRomCurve3(points, true), 180, r, 8, true), mat)
}
function oblong(m: Paint, id: string) {
  const g = new T.Group(),
    l = id === 'irregular',
    fish = id === 'fish'
  const w = l ? 0.58 : 0.8,
    h = l ? 1.02 : 1.55,
    r = l ? 0.5 : fish ? 0.78 : 0.32
  const lip = boxShape(w, h, r)
  const z = l ? 0 : 0.39
  if (!l) {
    // Thin open shell surrounding a recessed floor.
    const wall = boxShape(w, h, r)
    wall.holes.push(boxShape(w - 0.031, h - 0.031, r - 0.031))
    press(g, wall, m.champagne, -z, z * 2)
    press(g, lip, m.brass, -z - 0.038, 0.052, 0.028)
    press(g, boxShape(w - 0.025, h - 0.025, r - 0.025), m.champagne, -z - 0.01, 0.05)
    if (!fish) {
      for (const side of [-1, 1])
        for (let i = -6; i <= 6; i++) {
          const bead = part(g, new T.CapsuleGeometry(0.042, 0.455, 5, 8), m.champagne)
          bead.position.set(side * w, 0, i * 0.164)
          bead.scale.x = 0.43
        }
    }
  }
  outline(g, lip, m.bright, z, 0.024)
  if (l || fish) {
    press(g, lip, m.champagne, z - 0.043, 0.026)
    outline(g, boxShape(w - 0.036, h - 0.036, r - 0.035), m.brass, z)
    outline(g, boxShape(w - 0.085, h - 0.085, r - 0.085), m.dark, z - 0.004, 0.005)
    const k = l ? 1 : 1.44
    for (let i = 0; i < 4; i++) {
      press(g, boxShape(0.32 * k, 0.02 * k, 0.017 * k), m.champagne, z - 0.009, 0.009, 0.009).position.z =
        (i * 0.17 + 0.077) * k
    }
    const tab = pullTab(m)
    tab.position.set(0, z + 0.021, -0.33 * k)
    tab.scale.setScalar(0.93 * k)
    g.add(tab)
  }
  if (!l) {
    const root = new T.Group()
    g.rotation.y = 1.35
    root.add(g)
    return root
  }
  return g
}
function round(m: Paint) {
  const g = new T.Group()
  turn(
    g,
    [
      [0, -0.78],
      [0.91, -0.78],
      [1.07, -0.76],
      [1.16, -0.72],
      [1.2, -0.64],
      [1.2, 0.62],
      [1.215, 0.71],
      [1.24, 0.743],
      [1.235, 0.765],
      [1.21, 0.76],
      [1.18, 0.69],
      [1.18, -0.605],
      [1.12, -0.68],
      [1.06, -0.708],
      [0, -0.708],
    ],
    m.champagne,
  )
  wire(g, 1.233, 0.755, 0.014, m.bright)
  wire(g, 1.058, -0.712, 0.022, m.brass)
  return g
}
function beverageCan(m: Paint) {
  const g = new T.Group()
  // 330ML body. Height / width = 115.20 / 66.150. Neck and flange taper visually.
  const h = 115.2 / 66.15
  turn(
    g,
    [
      [0, -h + 0.27],
      [0.57, -h + 0.074],
      [0.69, -h],
      [0.74, -h],
      [0.76, -h + 0.021],
      [0.78, -h + 0.09],
      [0.95, -h + 0.2],
      [0.994, -h + 0.28],
      [1, -h + 0.4],
      [1, h - 0.49],
      [0.99, h - 0.4],
      [0.965, h - 0.33],
      [0.85, h - 0.17],
      [0.83, h - 0.115],
      [0.83, h - 0.044],
      [0.85, h],
    ],
    m.steel,
  )
  const top = drinkEnd(m)
  top.scale.setScalar(0.856)
  top.position.y = h
  g.add(top)
  g.scale.setScalar(0.91)
  return g
}
function drinkEnd(m: Paint) {
  const g = end(m, 'beverage')
  const slot = boxShape(0.367, 0.254, 0.225)
  const opening = new T.Group()
  outline(opening, slot, m.dark, -0.024, 0.007)
  outline(opening, boxShape(0.334, 0.226, 0.211), m.bright, -0.021, 0.012)
  opening.position.z = -0.4
  g.add(opening)
  return g
}
function peel(m: Paint) {
  const g = end(m, 'peel')
  const disc = new T.CircleGeometry(0.836, 144)
  part(g, disc, m.foil).rotation.x = -Math.PI / 2
  const pattern = new T.InstancedMesh(new T.OctahedronGeometry(0.046), m.satin, 1024)
  const transform = new T.Matrix4()
  let count = 0
  for (let x = -0.79; x < 0.8; x += 0.067)
    for (let y = -0.79; y < 0.8; y += 0.067) {
      if (x * x + y * y < 0.605) {
        transform
          .makeRotationY(Math.PI / 4)
          .scale(new T.Vector3(1, 0.31, 1))
          .setPosition(x, 0, y)
        pattern.setMatrixAt(count++, transform)
      }
    }
  pattern.count = count
  g.add(pattern)
  const flap = press(g, boxShape(0.212, 0.226, 0.125), m.foil, 0.025, 0.009, 0.006)
  flap.position.z = -0.625
  flap.rotation.x += 0.135
  wire(g, 0.814, 0.003, 0.021, m.satin)
  return g
}
export function displayModel(m: Paint, id: string) {
  switch (id) {
    case 'easy':
      return end(m)
    case 'peel':
      return peel(m)
    case 'beverage':
      return drinkEnd(m)
    case 'lever': {
      const g = end(m, 'lever')
      wire(g, 0.798, -0.014, 0.013, m.dark)
      wire(g, 0.772, -0.003, 0.022, m.champagne)
      return g
    }
    case 'sanitary':
      return end(m, 'base')
    case 'dingey':
    case 'fish':
    case 'irregular':
      return oblong(m, id)
    case 'round':
      return round(m)
    case 'drink':
      return beverageCan(m)
    default: {
      const g = new T.Group(),
        shell = body(m),
        base = end(m, 'base')
      base.rotation.x = Math.PI
      base.position.y = -halfHeight
      shell.add(base)
      shell.scale.setScalar(0.78)
      shell.position.set(-0.65, 0.09, -0.37)
      const two = round(m)
      two.position.set(0.58, -0.42, 0.56)
      two.scale.setScalar(0.66)
      g.add(shell, two)
      return g
    }
  }
}
