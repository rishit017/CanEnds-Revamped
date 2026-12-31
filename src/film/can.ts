import * as T from 'three'
import type { Paint } from './studio'

type Point = [number, number]
export function part(parent: T.Group, geometry: T.BufferGeometry, material: T.Material) {
  const mesh = new T.Mesh(geometry, material)
  parent.add(mesh)
  return mesh
}
export function turn(parent: T.Group, profile: Point[], mat: T.Material, n = 144) {
  return part(
    parent,
    new T.LatheGeometry(
      profile.map(([r, y]) => new T.Vector2(r, y)),
      n,
    ),
    mat,
  )
}
export function wire(parent: T.Group, r: number, y: number, width: number, mat: T.Material) {
  const mesh = part(parent, new T.TorusGeometry(r, width, 12, 128), mat)
  mesh.rotation.x = -Math.PI / 2
  mesh.position.y = y
  return mesh
}
export function pullTab(m: Paint, small = false) {
  const tab = new T.Group()
  const shape = new T.Shape()
  shape.moveTo(-0.25, -0.035)
  shape.bezierCurveTo(-0.25, -0.346, 0.25, -0.346, 0.25, -0.035)
  shape.bezierCurveTo(0.25, 0.08, 0.182, 0.208, 0.16, 0.4)
  shape.bezierCurveTo(0.145, 0.55, -0.145, 0.55, -0.16, 0.4)
  shape.bezierCurveTo(-0.182, 0.208, -0.25, 0.08, -0.25, -0.035)
  const hole = new T.Path()
  hole.absellipse(0, -0.043, 0.182, 0.159, 0, Math.PI * 2, true)
  shape.holes.push(hole)
  const hook = new T.Path()
  hook.moveTo(-0.126, 0.34)
  hook.bezierCurveTo(-0.163, 0.095, 0.163, 0.095, 0.126, 0.34)
  hook.lineTo(0.099, 0.34)
  hook.bezierCurveTo(0.115, 0.138, -0.115, 0.138, -0.099, 0.34)
  hook.closePath()
  shape.holes.push(hook)
  const catchPlate = part(
    tab,
    new T.ExtrudeGeometry(shape, {
      depth: 0.023,
      bevelEnabled: true,
      bevelSize: 0.009,
      bevelThickness: 0.01,
      bevelSegments: 4,
      curveSegments: 24,
    }),
    m.bright,
  )
  catchPlate.rotation.x = -Math.PI / 2
  const shade = part(tab, new T.ShapeGeometry(shape, 24), m.shadow)
  shade.rotation.x = -Math.PI / 2
  shade.position.set(0.012, -0.014, 0.009)
  const roll = wire(tab, 0.18, 0.028, 0.016, m.bright)
  roll.position.z = 0.043
  roll.scale.y = 0.88
  const rivet = turn(
    tab,
    [
      [0.084, 0.018],
      [0.079, 0.038],
      [0.073, 0.046],
      [0.064, 0.048],
      [0.059, 0.058],
      [0.042, 0.061],
      [0, 0.061],
    ],
    m.satin,
    64,
  )
  rivet.position.z = -0.329
  if (small) tab.scale.set(0.88, 0.94, 0.9)
  return tab
}

export function end(m: Paint, kind = 'easy') {
  const g = new T.Group()
  const easy = kind === 'easy',
    gold = easy || kind === 'lever'
  const face = gold ? m.champagne : m.satin,
    lip = gold ? m.brass : m.bright
  // Rolled edge, countersink and expansion rings. The underside returns into the shell.
  turn(
    g,
    [
      [0.943, -0.056],
      [0.974, -0.049],
      [1.002, -0.044],
      [1.016, -0.033],
      [1.019, -0.016],
      [1.019, 0.014],
      [1.014, 0.026],
      [1.003, 0.033],
      [0.985, 0.034],
      [0.97, 0.029],
      [0.96, 0.017],
      [0.957, -0.007],
      [0.937, -0.047],
      [0.93, -0.063],
      [0.921, -0.069],
      [0.9, -0.067],
      [0.89, -0.054],
      [0.881, -0.031],
      [0.872, -0.024],
      [0.864, -0.023],
    ],
    lip,
  )
  wire(g, 0.925, -0.063, 0.007, m.dark)
  if (easy) wire(g, 0.851, -0.021, 0.005, m.dark)
  const panel: Point[] = [
    [0.867, -0.024],
    [0.805, -0.024],
  ]
  const rings =
    kind === 'base'
      ? [0.756, 0.54, 0.32]
      : easy
        ? [0.695, 0.514, 0.303]
        : kind === 'lever'
          ? [0.765, 0.644]
          : [0.747]
  for (const r of rings)
    panel.push(
      [r + 0.045, -0.024],
      [r + 0.029, -0.026],
      [r + 0.014, -0.038],
      [r, -0.042],
      [r - 0.018, -0.041],
      [r - 0.038, -0.026],
      [r - 0.052, -0.024],
    )
  panel.push([0, -0.024])
  turn(g, panel, face)
  if (easy || kind === 'beverage') {
    const tab = pullTab(m, !easy)
    tab.position.set(0, -0.003, easy ? -0.241 : 0.253)
    if (!easy) tab.position.z = 0.192
    g.add(tab)
  }
  return g
}

export const halfHeight = 1.075
export function body(m: Paint) {
  const g = new T.Group()
  const p: Point[] = [
    [1, -halfHeight],
    [0.99, -1.042],
    [0.986, -1.02],
    [0.986, -0.853],
  ]
  const count = 14,
    pitch = 1.66 / count
  for (let i = 0; i < count; i++)
    for (let j = 0; j < 12; j++) {
      const f = j / 12
      const radius = 0.986 - 0.013 * Math.pow(Math.sin(Math.PI * f), 4)
      p.push([radius, -0.83 + (i + f) * pitch])
    }
  p.push([0.986, 0.83], [0.986, 1.02], [0.99, 1.042], [1, halfHeight])
  turn(g, p, m.steel, 160)
  for (const sign of [-1, 1]) wire(g, 0.994, halfHeight * sign, 0.009, m.bright)
  return g
}

export function assembly(m: Paint) {
  const parts = [end(m), body(m), end(m, 'base')]
  parts[2].rotation.z = Math.PI
  return parts
}
