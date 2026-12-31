import * as T from 'three'
import { lightStudio, surfaces } from './studio'
import { assembly, halfHeight } from './can'
import { ease, mix, shot, stacked } from './track'
import { families } from '../products'
import { displayModel } from './range'
import { homeSides, illumination, place, rangeBlend, travelLimit } from './showcase'

const axis = new T.Vector3(0, 1, 0)
const upside = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), Math.PI)
const rotation = (x: number, y: number, z: number) =>
  new T.Quaternion().setFromEuler(new T.Euler(x, y, z, 'ZXY'))
function disposeGroup(g: T.Group) {
  g.traverse((child) => {
    if (child instanceof T.Mesh) child.geometry.dispose()
  })
  g.removeFromParent()
}

export function createStage(canvas: HTMLCanvasElement, behind: HTMLCanvasElement, light: HTMLElement) {
  const gl = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  })
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(24, 1, 0.3, 100)
  const m = surfaces()
  const pieces = assembly(m)
  const cache = new Map<number, T.Group>()
  const key = lightStudio(gl, scene)
  const ids = families.map((f) => f.id)
  const shadow = { x: 0, strength: 0 }
  scene.add(...pieces)
  const context = behind.getContext('2d', { alpha: true })!
  let ratio = 1,
    portrait = false,
    w = 0,
    h = 0
  function size() {
    w = canvas.clientWidth
    h = canvas.clientHeight
    if (!w || !h) return
    ratio = w / h
    portrait = stacked(w, h)
    camera.aspect = ratio
    camera.updateProjectionMatrix()
    // Extra coverage for metal edges. Bound the backing store on ultra-wide screens.
    gl.setPixelRatio(Math.min(Math.max(1.45, devicePixelRatio), 2, Math.sqrt(3100000 / (w * h))))
    gl.setSize(w, h, false)
    behind.width = Math.round(w * 0.52)
    behind.height = Math.round(h * 0.52)
  }
  function paint(t: number) {
    if (!w || !h) return
    const { pitch, yaw, roll, spread, distance, y, offset, weights, exit, hero } = shot(t)
    const max = Math.max(...weights)
    const plane = 2 * Math.tan(Math.PI / 15)
    const height = distance * plane
    const width = height * ratio
    const endFocus = weights[0] + weights[2]
    const tilt = portrait ? -0.45 * weights[1] + 0.53 * endFocus : 0.55 * max + 0.31 * weights[1]
    const turn = rotation(pitch, yaw, roll * (portrait ? 0.69 : 1) + tilt)
    const alpha = 1 - exit
    const heroScale = portrait
      ? Math.min(0.875, ratio * 1.84) * (1 + hero * (0.11 - 0.065 * ease(0.47, 0.64, ratio)))
      : 1.088 * (1 + 0.105 * hero)
    const openScale = portrait ? Math.min(0.815, ratio * 1.18) : Math.min(1.04, ratio * 0.84)
    const baseScale = mix(heroScale, openScale, spread) * (1 - (portrait ? 0.16 : 0.09) * max)
    const start = ease(0.05, 0.99, t)
    camera.position.z = distance
    const drift = portrait ? -0.225 * endFocus : 0.069 * offset - 0.043 * weights[1]
    const originX = width * (drift + exit * (portrait ? 1.44 : 1.15))
    const originY =
      height *
      (portrait
        ? mix(-0.073, 0.049, start) -
          0.066 * spread -
          0.122 * ease(17, 18, t) +
          0.18 * max +
          0.055 * (weights[0] - weights[2])
        : y - 0.022 * hero + 0.145 * weights[0] - 0.09 * weights[2])
    const focusX = (portrait ? 0.085 * endFocus : 0.234) * width
    const focusY = portrait ? 0.158 * height : -0.018 * height
    const originZ = -max * 2.65 - exit * 5
    const selected = weights.indexOf(max)
    pieces.forEach((piece, i) => {
      piece.visible = alpha > 0
      if (!piece.visible) return
      const a = weights[i],
        side = i === 1 ? -1 : 1
      const pos = axis
        .clone()
        .applyQuaternion(turn)
        .multiplyScalar((1 - i) * (halfHeight + 1.37 * spread) * baseScale)
      pos.add(new T.Vector3(originX, originY, originZ))
      const baseRot = turn.clone()
      if (i === 2) baseRot.multiply(upside)
      const depth = i === 1 ? 2.85 : 3.8
      const perspective = 1 - depth / distance
      const arc = Math.sin(Math.PI * a)
      piece.position.set(
        mix(pos.x, side * focusX * perspective, a) + arc * side * (portrait ? 0.13 : 0.44),
        mix(pos.y, focusY * perspective, a) + arc * (i === 2 ? -0.23 : 0.18),
        mix(pos.z, depth, a) + 0.83 * arc,
      )
      const show = rotation(i === 1 ? 0.36 : 1.04, i === 0 ? -0.65 : 0.34, i === 1 ? 0.26 : -0.24)
      piece.quaternion.copy(baseRot).slerp(show, a)
      const target = (i === 1 ? 0.205 : 0.296) * height * perspective
      const fit = portrait ? Math.min(0.565, ratio * 1.18) : Math.min(1, ratio * 0.69)
      piece.scale.setScalar(mix(baseScale, target * fit, a))
    })
    for (const [i, model] of cache) {
      model.visible = false
      if (Math.abs(t - i) > 1.95) {
        disposeGroup(model)
        cache.delete(i)
      }
    }
    const blend = rangeBlend(t)
    illumination(light, key, ids, t - 6, blend)
    shadow.x = shadow.strength = 0
    // A half resolution back plate is needed only during selective focus.
    const blur = ease(0.57, 0.98, max)
    if (blur > 0 && alpha > 0) {
      pieces[selected].visible = false
      gl.render(scene, camera)
      context.clearRect(0, 0, behind.width, behind.height)
      context.drawImage(canvas, 0, 0, behind.width, behind.height)
      behind.style.filter = 'blur(' + blur * Math.min(3.8, w * 0.005) + 'px)'
      behind.style.opacity = String((1 - 0.38 * blur) * alpha)
      pieces.forEach((p, i) => (p.visible = i === selected))
    } else behind.style.opacity = '0'

    // Build only the current and adjacent exhibits, never a stack of alternative ends.
    for (let i = 6; i <= 16; i++) {
      const d = t - i
      if (Math.abs(d) > 1.12) continue
      if (!cache.has(i)) {
        const obj = displayModel(m, families[i - 6].id)
        cache.set(i, obj)
        scene.add(obj)
      }
      const obj = cache.get(i)!
      obj.visible = Math.abs(d) < (blend === 1 ? travelLimit : 0.9)
      if (!obj.visible) continue
      const factor = portrait
        ? Math.min(i === 16 ? 0.48 : 0.565, ratio * 1.17)
        : Math.min(i === 16 ? 0.92 : 1, ratio * 0.68)
      const lid = i < 12
      // Retain the original entry and exit at both construction handoffs.
      if (blend < 1) {
        const away = ease(0.13, 0.87, Math.abs(d))
        const side = i % 2 ? 1 : -1
        const sign = Math.sign(d)
        const z = 2.65 - away * 6
        const scale = 1 - z / distance
        const centre = portrait ? 0 : 0.239 * side
        // The products share the screen at the midpoint, then clear the copy column.
        const sweep = ease(0.42, 0.8, Math.abs(d))
        const travel = portrait ? 0.52 * away + 0.83 * sweep : 0.69 * sweep - 0.095 * Math.sin(away * Math.PI)
        obj.position.set(
          (centre + travel * side) * width * scale,
          ((portrait ? 0.158 : -0.023) +
            sign * away * (portrait ? 0.086 : 0.235) +
            0.016 * Math.sin(away * Math.PI)) *
            height *
            scale,
          z,
        )
        obj.scale.setScalar(
          height * scale * (lid ? 0.295 : 0.191) * factor * (1 - (portrait ? 0.69 : 0.47) * away),
        )
        obj.rotation.set(
          (lid ? 1.02 : 0.46) + 0.14 * Math.sin(i) + sign * away * 0.94,
          (lid ? -0.48 : 0.23) * side + sign * away * 1.77 + d * 0.19,
          side * (-0.24 + sign * away * 0.56) + d * 0.064,
          'ZXY',
        )
      }
      if (blend > 0) {
        const pose = place(
          obj,
          ids[i - 6],
          d,
          homeSides[i - 6],
          ratio,
          portrait,
          distance,
          factor * (lid ? 0.282 : i === 15 ? 0.212 : !portrait && (i === 13 || i === 14) ? 0.166 : 0.19),
          false,
          false,
          0,
          blend,
        )
        shadow.x += pose.x * pose.weight
        shadow.strength += pose.weight * (1 - pose.close)
      }
    }
    gl.render(scene, camera)
  }
  size()
  return {
    shadow,
    paint,
    size,
    dispose() {
      cache.forEach(disposeGroup)
      pieces.forEach(disposeGroup)
      Object.values(m).forEach((mat) => mat.dispose())
      gl.dispose()
    },
  }
}
