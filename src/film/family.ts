import * as T from 'three'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { assembly, end, halfHeight, part, pullTab, turn } from './can'
import { displayModel } from './range'
import { lightStudio, surfaces, type Paint } from './studio'
import { ease, mix } from './track'

gsap.registerPlugin(ScrollTrigger)

// Closed stamped contours on the XZ panel, sized in illustration coordinates.
function contour(g: T.Group, shape: T.Path, y: number, radius: number, material: T.Material) {
  const points = shape
    .getSpacedPoints(120)
    .slice(0, -1)
    .map((p) => new T.Vector3(p.x, y, p.y))
  part(g, new T.TubeGeometry(new T.CatmullRomCurve3(points, true), 144, radius, 9, true), material)
}
function shapedEnd(m: Paint, oval: boolean) {
  // Published T604 and F311 outlines. The rib pattern is taken from the photos.
  const g = new T.Group(),
    w = 1.08,
    h = w * (oval ? 83 / 125 : 60 / 104)
  function outline(inset: number) {
    const s = new T.Shape(),
      x = w - inset,
      z = h - inset,
      r = 0.38 - inset
    if (oval) s.absellipse(0, 0, x, z, 0, 2 * Math.PI, false, 0)
    else {
      s.moveTo(-x + r, -z)
      s.lineTo(x - r, -z)
      s.absarc(x - r, -z + r, r, -Math.PI / 2, 0, false)
      s.lineTo(x, z - r)
      s.absarc(x - r, z - r, r, 0, Math.PI / 2, false)
      s.lineTo(-x + r, z)
      s.absarc(-x + r, z - r, r, Math.PI / 2, Math.PI, false)
      s.lineTo(-x, -z + r)
      s.absarc(-x + r, -z + r, r, Math.PI, 1.5 * Math.PI, false)
    }
    return s
  }
  const panel = part(
    g,
    new T.ExtrudeGeometry(outline(0.02), {
      depth: 0.046,
      bevelSegments: 4,
      bevelThickness: 0.014,
      bevelSize: 0.014,
    }),
    m.champagne,
  )
  panel.rotation.x = -Math.PI / 2
  panel.position.y = -0.06
  contour(g, outline(0.018), 0.005, 0.033, m.brass)
  contour(g, outline(0.078), 0.001, 0.009, m.dark)
  contour(g, outline(0.11), 0.001, 0.018, m.champagne)
  for (let i = -4; i <= 3; i++) {
    const x = i * 0.144
    const rib = part(g, new T.CapsuleGeometry(0.047, 0.71 - 0.43 * x * x, 6, 12), m.champagne)
    rib.rotation.x = Math.PI / 2
    rib.scale.z = 0.56
    rib.position.set(x, -0.008, 0)
  }
  const tab = pullTab(m)
  tab.rotation.y = -Math.PI / 2
  tab.position.set(0.54, 0.033, 0)
  tab.scale.setScalar(0.81)
  g.add(tab)
  return g
}

function lid(m: Paint, id: string, index: number) {
  if (id === 'beverage' && index === 1) return displayModel(m, 'beverage')
  if (id === 'easy' && index === 0) return end(m)
  if (id === 'easy' && (index === 1 || index === 2)) return shapedEnd(m, index === 2)
  const ring = id === 'beverage',
    pour = index === 3 || index === 5
  const g = index === 3 ? end(m, 'lever') : end(m, 'plain')
  const tab = pullTab(m)
  tab.position.set(0, 0.006, ring ? -0.19 : -0.285)
  if (ring) {
    tab.rotation.y = Math.PI
    tab.scale.set(1.16, 1, 1.06)
    const score = new T.Path()
    score.moveTo(-0.13, -0.04)
    score.bezierCurveTo(-0.33, 0.57, 0.33, 0.57, 0.13, -0.04)
    score.quadraticCurveTo(0, -0.21, -0.13, -0.04)
    contour(g, score, -0.022, 0.009, m.dark)
  } else if (pour) {
    const score = new T.Path()
    score.moveTo(-0.14, 0.51)
    score.lineTo(-0.39, -0.27)
    score.bezierCurveTo(-0.54, -0.93, 0.54, -0.93, 0.39, -0.27)
    score.lineTo(0.14, 0.51)
    score.quadraticCurveTo(0, 0.79, -0.14, 0.51)
    contour(g, score, -0.022, 0.008, m.dark)
    if (index === 3) {
      const bead = new T.Path()
      bead.absellipse(0, -0.12, 0.56, 0.55, 0, Math.PI * 2, false, 0)
      contour(g, bead, -0.022, 0.017, m.champagne)
    }
  } else {
    for (const sign of [-1, 1]) {
      const ridge = part(g, new T.CapsuleGeometry(0.024, 0.78, 6, 10), m.satin)
      ridge.rotation.x = Math.PI / 2
      ridge.position.set(0.44 * sign, -0.023, 0.04)
    }
  }
  g.add(tab)
  return g
}

function construction(m: Paint, three: boolean) {
  const g = new T.Group()
  if (three) {
    const [top, wall, base] = assembly(m)
    g.add(top, wall, base)
    return {
      g,
      pose: (gap: number) => {
        top.position.y = halfHeight + gap
        base.position.y = -halfHeight - gap
      },
    }
  }
  // One continuous drawn wall and floor. Only the upper closure can travel.
  const top = end(m)
  turn(
    g,
    [
      [0, -0.68],
      [0.77, -0.68],
      [0.89, -0.7],
      [0.95, -0.685],
      [0.99, -0.62],
      [0.99, 0.62],
      [1, 0.68],
      [0.98, 0.68],
      [0.97, 0.61],
      [0.97, -0.59],
      [0.92, -0.64],
      [0.76, -0.65],
      [0, -0.65],
    ],
    m.steel,
  )
  g.add(top)
  return {
    g,
    pose: (gap: number) => {
      top.position.y = 0.68 + gap
      g.position.y = -gap * 0.5
    },
  }
}

export function startFamily(root: HTMLElement, id: string, isLid: boolean) {
  const stage = root.querySelector<HTMLElement>('.ff-stage')!
  const canvas = stage.querySelector('canvas')!
  const copy = Array.from(stage.querySelectorAll<HTMLElement>('.ff-copy'))
  const gl = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(24, 1, 0.1, 60),
    m = surfaces()
  lightStudio(gl, scene)
  const models = copy.map((_, i) => {
    const rig = new T.Group()
    const can = id === 'general' ? construction(m, i === 1) : null
    rig.add(can?.g ?? (id === 'easy' || id === 'beverage' ? lid(m, id, i) : displayModel(m, id)))
    scene.add(rig)
    return { rig, can }
  })
  const play = { t: 0 }
  const compact = matchMedia('(max-aspect-ratio: 1/1), (max-width: 700px)')
  function draw() {
    const t = play.t,
      mobile = compact.matches,
      ratio = camera.aspect
    const progress = t / copy.length
    stage.style.setProperty('--ff-progress', String(progress))
    stage.dataset.cue = t.toFixed(4)
    stage.style.setProperty('--ff-shadow', '0')
    camera.position.z = 12
    models.forEach(({ rig, can }, i) => {
      const local = t - i,
        side = i % 2 ? -1 : 1
      const enter = i === 0 ? 0 : 1 - ease(-0.31, 0.31, local)
      const leave = i === copy.length - 1 ? 0 : ease(0.69, 1.31, local)
      const fade = i === 0 ? 1 : ease(0.065, 0.29, local)
      const alpha = fade * (i === copy.length - 1 ? 1 : 1 - ease(0.71, 0.935, local))
      const text = copy[i]
      text.style.opacity = String(alpha)
      text.inert = alpha < 0.4
      text.style.visibility = alpha ? 'visible' : 'hidden'
      text.style.transform = 'translateY(' + (enter - leave) * 32 + 'px)'
      const away = enter + leave,
        direction = leave - enter
      rig.visible = away < 1
      if (!rig.visible) return
      const arc = Math.sin(away * Math.PI)
      const u = ease(0.02, 0.98, local)
      const gap = can ? ease(0.08, 0.4, local) * (1 - ease(0.6, 0.92, local)) : 0
      can?.pose(gap * (i === 0 ? 1.42 : 1.23))
      const z = 1.3 + 0.48 * Math.sin(u * Math.PI) - 4 * away
      const height = 2 * (12 - z) * Math.tan(Math.PI / 15)
      const x = mobile ? 0.57 * away + 0.64 * away ** 3 : 0.237 - 0.066 * arc + 0.81 * away ** 3
      const y = mobile ? 0.17 + direction * 0.07 + 0.014 * gap : direction * 0.19
      if (alpha > 0) {
        stage.style.setProperty('--ff-x', 50 + (mobile ? 0 : side * 23.7) + '%')
        stage.style.setProperty('--ff-shadow', String(alpha * (mobile ? 0.52 : 0.85)))
      }
      rig.position.set(side * x * height * ratio, y * height, z)
      const fit = mobile ? Math.min(0.164, ratio * 0.334) : Math.min(0.307, ratio * 0.194)
      const base = isLid ? 1 : id === 'drink' ? 0.54 : id === 'general' ? (i ? 0.66 : 0.82) : 0.57
      const push = 1 + 0.057 * Math.sin(u * Math.PI)
      const framing = 1 - (i ? 0.34 : 0.14) * gap
      rig.scale.setScalar(
        height * fit * base * push * (1 - 0.46 * away) * framing * (mobile && can ? 0.91 : 1),
      )
      const pitch = isLid ? mix(0.82, 1.24, u) : mix(0.36, 0.58, u)
      const yaw = id === 'easy' && (i === 1 || i === 2) ? -0.1 : -0.34 * side
      rig.rotation.set(
        pitch + 0.47 * direction - (i === 1 ? 0.085 * gap : 0),
        yaw + 0.59 * u + 1.12 * direction,
        side * (-0.26 + 0.16 * u + 0.43 * direction) - (can ? 0.64 * gap : 0),
        'ZXY',
      )
    })
    gl.render(scene, camera)
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    gl.setPixelRatio(Math.min(Math.max(1.35, devicePixelRatio), 2, Math.sqrt(2600000 / (w * h))))
    gl.setSize(w, h, false)
    draw()
  }
  root.classList.add('ff-ready')
  resize()
  const tween = gsap.to(play, {
    t: copy.length,
    duration: copy.length,
    ease: 'none',
    paused: true,
    onUpdate: draw,
  })
  const trigger = ScrollTrigger.create({
    trigger: root,
    start: () => 'top top+=' + getComputedStyle(stage).top,
    end: 'bottom bottom',
    animation: tween,
    scrub: 0.64,
    onRefresh: resize,
  })
  return () => {
    trigger.kill()
    tween.kill()
    scene.traverse((o) => {
      if (o instanceof T.Mesh) o.geometry.dispose()
      if (o instanceof T.InstancedMesh) o.dispose()
    })
    Object.values(m).forEach((mat) => mat.dispose())
    gl.dispose()
  }
}
