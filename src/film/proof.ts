import * as T from 'three'
import { lightStudio, surfaces } from './studio'
import { assembly, halfHeight } from './can'
const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
document.body.append(renderer.domElement)
const camera = new T.PerspectiveCamera(24, innerWidth / innerHeight, 0.1, 80)
const scene = new T.Scene()
lightStudio(renderer, scene)
renderer.setSize(innerWidth, innerHeight)
const parts = assembly(surfaces())
const rig = new T.Group()
rig.add(...parts)
scene.add(rig)
function pose(t: number) {
  const u = Math.min(t, 1),
    ex = Math.max(t - 1, 0)
  rig.rotation.set(
    0.6 + 0.11 * u - 0.23 * ex,
    0.22 + 2.7 * u - 0.62 * ex,
    -0.38 + 0.62 * u + 0.57 * ex,
    'ZXY',
  )
  rig.position.y = -0.34 + 0.34 * u
  camera.position.z = 13.1 - 1.24 * u + 3.36 * ex
  parts.forEach((p, i) => (p.position.y = (1 - i) * (halfHeight + ex * 1.13)))
  renderer.render(scene, camera)
}
Object.assign(window, { pose, THREE: T })
pose(0)
