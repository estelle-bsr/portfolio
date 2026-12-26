import { prefersReducedMotion } from './motion.js'

const FIELD_OF_VIEW = 75
const NEAR_PLANE = 0.1
const FAR_PLANE = 1000
const CAMERA_DISTANCE = 4
const SHAPE_RADIUS = 1.6
const SHAPE_COLOR = 0xd1345b
const SHAPE_OPACITY = 0.85
const ROTATION_PER_FRAME = 0.002
const POINTER_SENSITIVITY = 0.001
const POINTER_EASING = 0.05

/**
 * Builds the wireframe shape of the hero.
 * @param {object} three Three.js module.
 * @returns {object} Mesh to add to the scene.
 */
function createShape(three) {
  const material = new three.MeshBasicMaterial({
    color: SHAPE_COLOR,
    wireframe: true,
    transparent: true,
    opacity: SHAPE_OPACITY,
  })
  return new three.Mesh(new three.IcosahedronGeometry(SHAPE_RADIUS, 1), material)
}

/**
 * Turns the shape slowly and tilts it towards the pointer.
 * @param {object} shape Mesh to animate.
 * @param {() => void} render Draws the scene.
 * @returns {void}
 */
function animateShape(shape, render) {
  const target = { x: 0, y: 0 }
  document.addEventListener('mousemove', ({ clientX, clientY }) => {
    target.y = (clientX - window.innerWidth / 2) * POINTER_SENSITIVITY
    target.x = (clientY - window.innerHeight / 2) * POINTER_SENSITIVITY
  })

  /**
   * Draws one frame, then schedules the next one.
   * @returns {void}
   */
  function drawFrame() {
    for (const axis of ['x', 'y']) {
      const angle = shape.rotation[axis] + ROTATION_PER_FRAME
      shape.rotation[axis] = angle + (target[axis] - angle) * POINTER_EASING
    }
    render()
    requestAnimationFrame(drawFrame)
  }
  drawFrame()
}

/**
 * Displays the 3D shape of the hero. Without WebGL, the page simply shows no shape.
 * @returns {Promise<void>} Resolves once the scene is displayed.
 */
export async function initHeroScene() {
  const container = document.getElementById('hero-3d-canvas')
  if (!container) return
  const three = await import('../assets/vendor/three.js')
  const renderer = new three.WebGLRenderer({ alpha: true, antialias: true })
  const scene = new three.Scene()
  const camera = new three.PerspectiveCamera(FIELD_OF_VIEW, 1, NEAR_PLANE, FAR_PLANE)
  const shape = createShape(three)
  camera.position.z = CAMERA_DISTANCE
  scene.add(shape)
  renderer.setPixelRatio(window.devicePixelRatio)
  container.append(renderer.domElement)

  const render = renderer.render.bind(renderer, scene, camera)
  const resizeObserver = new ResizeObserver(() => {
    camera.aspect = container.clientWidth / container.clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(container.clientWidth, container.clientHeight)
    render()
  })
  resizeObserver.observe(container)
  if (!prefersReducedMotion()) animateShape(shape, render)
}
