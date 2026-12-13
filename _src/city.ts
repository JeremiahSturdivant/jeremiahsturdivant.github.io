import * as THREE from 'three'

// A one-unit plot is one voter. Bake the facade, windows and roof into a
// single colored mesh per plot so switching parties costs one tint change.
const azimuth = .56
const elevation = .959
const blue = new THREE.Color('#68b7ff')
const amber = new THREE.Color('#ffae6b')
const highlight = new THREE.Color('#ffffff')

type Block = (x: number, y: number, z: number, w: number, h: number, d: number, color: number) => void

function batch(draw: (box: Block) => void) {
  const positions: number[] = [], colors: number[] = [], indices: number[] = []
  const cube = new THREE.BoxGeometry()
  const vertices = cube.getAttribute('position')
  const color = new THREE.Color()
  // The same simulated sun and blue fill light illuminate every block.
  const shade = [.52, .41, 1, .23, .76, .64]
  draw((x, y, z, w, h, d, hex) => {
    const offset = positions.length / 3
    color.setHex(hex)
    for (let i = 0; i < vertices.count; i++) {
      positions.push(x + w * vertices.getX(i), y + h * vertices.getY(i), z + d * vertices.getZ(i))
      const light = shade[Math.floor(i / 4)]
      colors.push(color.r * light, color.g * light, color.b * light)
    }
    for (const id of cube.index!.array) indices.push(offset + id)
  })
  cube.dispose()
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  return new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true }))
}

function highrise(i: number, height: number) {
  const style = [3, 2, 0, 1, 3,
                 1, 0, 2, 3, 1,
                 3, 2, 0, 1, 2,
                 0, 1, 3, 0, 3,
                 2, 3, 1, 2, 0][i]
  const width = style === 1 ? .54 : .46
  const depth = style === 2 ? .54 : .43
  const floors = Math.max(3, Math.round(height * 8))
  const floor = height / floors
  return batch(box => {
    // Paved plaza, illuminated sidewalk and recessed lobby.
    box(0, .008, 0, .79, .02, .79, 0x5d658a)
    box(0, .025, 0, .737, .015, .737, 0xbcd6ef)
    box(0, .044, 0, .694, .028, .694, 0x353951)
    box(0, .064, 0, width + .075, .02, depth + .075, 0xffffff)
    box(0, .066 + height / 2, 0, width, height, depth, 0x42425e)

    for (let f = 0; f < floors; f++) {
      const y = .066 + (f + .54) * floor
      if (style === 1 || (style === 2 && f % 2 === 0)) {
        // Wraparound balconies.
        box(0, y, 0, width + .028, floor * .41, depth + .028, f % 3 === 0 ? 0xa8b3ce : 0xffffff)
      } else {
        // Vary the lit offices without changing them on a rerender.
        for (let n = 0; n < 4; n++) {
          const light = (i * 23 + f * 13 + n * 31 + n * f * 3) % 11
          const color = light < 2 ? 0x9195b3 : 0xffffff
          box((n - 1.5) * width / 4.8, y, 0, width / 7, floor * .52, depth + .009, color)
          box(0, y, (n - 1.5) * depth / 4.8, width + .009, floor * .52, depth / 7, color)
        }
      }
    }
    if (style !== 1) {
      for (const x of [-1, 1]) for (const z of [-1, 1]) {
        box(x * width / 2, .068 + height / 2, z * depth / 2, .025, height, .025, 0xfaffff)
      }
    }
    const y = height + .075
    box(0, y, 0, width + .032, .047, depth + .032, 0xffffff)
    box(0, y + .03, 0, width - .044, .022, depth - .044, 0x9dabc3)
    if (style === 3) {
      // Streamlined hotel penthouse with stepped central fins.
      box(0, y + .048, 0, width - .085, .066, .20, 0xb2bccf)
      box(0, y + .09, 0, width - .07, .018, .21, 0xffffff)
      for (const side of [-1, 1]) {
        box(0, y / 2 + .04, side * depth / 2, .104, y + .1, .034, 0x9ba4bb)
        box(0, y / 2 + .06, side * depth / 2, .057, y + .14, .06, 0xffffff)
      }
    } else if (style === 0) {
      box(0, y + .065, 0, .28, .074, .27, 0x97a1b9)
      box(0, y + .105, 0, .29, .023, .28, 0xffffff)
      box(0, y + .138, 0, .17, .053, .16, 0xcdd5e7)
      box(0, y + .17, 0, .18, .02, .17, 0xffffff)
      if (style === 0 && height > .40) {
        box(0, y + .28, 0, .015, .22, .015, 0xffffff)
        box(0, y + .4, 0, .033, .033, .033, 0xffffff)
      }
    } else {
      box(0, y + .047, 0, width - .12, .024, depth - .12, 0xffffff)
      box(-.04, y + .072, .046, .136, .043, .16, 0x8692a9)
      box(.073, y + .079, .046, .06, .056, .16, 0xc8cfe1)
    }
  })
}

function island() {
  return batch(box => {
    box(0, -.176, 0, 4.87, .138, 4.87, 0x2a3054)
    box(0, -.123, 0, 5.016, .025, 5.016, 0xc1bbff)
    box(0, -.058, 0, 5.055, .114, 5.055, 0x252744)
    for (let i = 0; i < 25; i++) {
      const x = i % 5 - 2, z = Math.floor(i / 5) - 2
      box(x, .002, z, .838, .014, .838, 0x393d5c)
      for (const offset of [-.3, -.1, .1, .3]) {
        if (x < 2) box(x + .5, .002, z + offset, .013, .006, .099, 0x7b7b9a)
        if (z < 2) box(x + offset, .002, z + .5, .099, .006, .013, 0x7b7b9a)
      }
      for (const edge of [-1, 1]) {
        if (x === edge * 2) box(edge * 2.528, -.059, z, .006, .018, .84, 0x8997d6)
        if (z === edge * 2) box(x, -.059, edge * 2.528, .84, .018, .006, 0x8997d6)
      }
    }
  })
}

function borders(ids: string) {
  return batch(box => {
    // Draw every shared border exactly once, including the bent block plan.
    for (let n = 0; n <= 5; n++) for (let m = 0; m < 5; m++) {
      const side = n - 2.5, along = m - 2
      const outer = n === 0 || n === 5
      const x = m * 5 + n, z = n * 5 + m
      if (outer || ids[x] !== ids[x - 1]) {
        box(side, .012, along, .092, .013, 1.032, 0x93522e)
        box(side, .027, along, .051, .021, 1.049, 0xffedb5)
      }
      if (outer || ids[z] !== ids[z - 5]) {
        box(along, .011, side, 1.03, .013, .092, 0x93522e)
        box(along, .026, side, 1.052, .021, .051, 0xffedb5)
      }
    }
  })
}

// Small procedural halos are cheaper and sharper than a full-screen bloom pass.
function haloMap() {
  const pixels = new Uint8Array(64 * 64 * 4)
  for (let i = 0; i < pixels.length / 4; i++) {
    const radius = Math.hypot(i % 64 - 31.5, Math.floor(i / 64) - 31.5) / 32
    pixels.set([255, 255, 255, Math.round(255 * Math.max(0, 1 - radius) ** 2.5)], i * 4)
  }
  const map = new THREE.DataTexture(pixels, 64, 64)
  map.magFilter = map.minFilter = THREE.LinearFilter
  map.needsUpdate = true
  return map
}

export function createCity(
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
  choose: (index: number) => void,
  hover: (index: number | null) => void,
  reduce: boolean,
  fallback: () => void,
) {
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  // Dispose only after Three has finished the current draw.
  renderer.debug.onShaderError = () => queueMicrotask(fallback)
  const camera = new THREE.OrthographicCamera(-4, 4, 4, -4, .1, 35)
  const scene = new THREE.Scene()
  const base = island()
  const halo = haloMap()
  scene.add(base)
  const towers = Array.from({ length: 25 }, (_, i) => {
    const x = i % 5 - 2, z = Math.floor(i / 5) - 2
    const height = .18 + ((i * 13 + x * z * 7 + 80) % 17) * .017 + .61 * Math.exp(-.44 * (x * x + z * z))
    const tower = highrise(i, height)
    tower.position.set(x, 0, z)
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: halo, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .23,
    }))
    glow.scale.setScalar(1.22)
    glow.position.y = height + .14
    tower.add(glow)
    scene.add(tower)
    return { tower, glow, tint: new THREE.Color(), kick: 0 }
  })
  const meshes = towers.map(t => t.tower)
  const pointer = new THREE.Vector2()
  const ray = new THREE.Raycaster()
  const street = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
  const ground = new THREE.Vector3()
  const origin = new THREE.Vector3(0, .245, 0)
  const savedCursor = canvas.style.cursor
  let walls: ReturnType<typeof borders> | undefined
  let votes = '', districts = ''
  let angle = azimuth, tilt = elevation, goalAngle = angle, goalTilt = tilt
  let frame = 0, previous = 0, aspect = 1, disposed = false, visible = true
  let active: number | null = null

  function invalidate() {
    if (!frame && visible && !disposed) frame = requestAnimationFrame(render)
  }

  // Demand rendering: there is no animation loop while idle.
  function render(now: number) {
    frame = 0
    let moving = false
    const dt = Math.min(40, now - previous)
    previous = now
    const ease = reduce ? 1 : 1 - Math.exp(-dt / 64)
    function toward(value: number, goal: number) {
      if (reduce || Math.abs(value - goal) < .0006) return goal
      moving = true
      return value + (goal - value) * ease
    }
    angle = toward(angle, goalAngle)
    tilt = toward(tilt, goalTilt)
    const c = Math.cos(angle), s = Math.sin(angle)
    const span = 5.12 * (Math.abs(c) + Math.abs(s))
    const height = Math.max(span / aspect, span * Math.sin(tilt) + 1.1 * Math.cos(tilt)) * .535
    camera.top = height
    camera.bottom = -height
    camera.left = -height * aspect
    camera.right = height * aspect
    camera.position.set(s * Math.cos(tilt), Math.sin(tilt), c * Math.cos(tilt)).multiplyScalar(13).add(origin)
    camera.lookAt(origin)
    camera.updateProjectionMatrix()

    towers.forEach((item, i) => {
      const { tower, glow, tint } = item
      const goal = votes[i] === 'A' ? blue : amber
      tint.r = toward(tint.r, goal.r)
      tint.g = toward(tint.g, goal.g)
      tint.b = toward(tint.b, goal.b)
      item.kick = toward(item.kick, 0)
      tower.position.y = toward(tower.position.y, active === i ? .13 : 0)
      const lift = tower.position.y / .13
      tower.scale.y = 1 + item.kick
      tower.material.color.copy(tint).lerp(highlight, .32 * lift)
      glow.material.color.copy(tint)
      glow.material.opacity = .23 + .36 * lift
    })
    renderer.render(scene, camera)
    if (moving) invalidate()
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight
    visible = w > 0 && h > 0
    if (!visible) return
    aspect = w / h
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(w, h, false)
    invalidate()
  }

  function release(mesh: ReturnType<typeof batch>) {
    scene.remove(mesh)
    mesh.geometry.dispose()
    mesh.material.dispose()
  }
  function update(nextVotes: string, nextDistricts: string) {
    if (disposed) return
    if (districts !== nextDistricts) {
      if (walls) release(walls)
      walls = borders(nextDistricts)
      scene.add(walls)
      districts = nextDistricts
    }
    towers.forEach((item, i) => {
      if (!votes) item.tint.copy(nextVotes[i] === 'A' ? blue : amber)
      else if (votes[i] !== nextVotes[i] && !reduce) item.kick = .36
    })
    votes = nextVotes
    invalidate()
  }

  function pick(event: PointerEvent) {
    const rect = canvas.getBoundingClientRect()
    pointer.set(2 * (event.clientX - rect.left) / rect.width - 1, 1 - 2 * (event.clientY - rect.top) / rect.height)
    ray.setFromCamera(pointer, camera)
    const hit = ray.intersectObjects(meshes, false)[0]
    if (hit) return meshes.findIndex(mesh => mesh === hit.object)
    // Keep the entire plot selectable, even when the tower lifts on hover.
    if (!ray.ray.intersectPlane(street, ground) || Math.max(Math.abs(ground.x), Math.abs(ground.z)) >= 2.5) return null
    return Math.floor(ground.z + 2.5) * 5 + Math.floor(ground.x + 2.5)
  }
  let drag: {id: number, x: number, y: number, angle: number, tilt: number, moved: boolean} | null = null
  function over(index: number | null) {
    canvas.style.cursor = drag?.moved ? 'grabbing' : index === null ? 'grab' : 'pointer'
    if (active === index) return
    active = index
    hover(index)
    invalidate()
  }
  function down(event: PointerEvent) {
    if (event.button !== 0 || drag) return
    canvas.setPointerCapture(event.pointerId)
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, angle, tilt, moved: false }
  }
  function move(event: PointerEvent) {
    if (!drag) return over(pick(event))
    if (event.pointerId !== drag.id) return
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y
    if (!drag.moved && Math.hypot(dx, dy) < 5) return
    drag.moved = true
    over(null)
    goalAngle = drag.angle - dx * .009
    goalTilt = Math.max(.64, Math.min(1.36, drag.tilt + dy * .005))
    invalidate()
  }
  function up(event: PointerEvent) {
    if (event.pointerId !== drag?.id) return
    const index = drag.moved || Math.hypot(event.clientX - drag.x, event.clientY - drag.y) >= 5 ? null : pick(event)
    drag = null
    over(event.pointerType === 'touch' ? null : index)
    if (index !== null) choose(index)
  }
  function cancel(event: PointerEvent) {
    if (event.pointerId !== drag?.id) return
    drag = null
    over(null)
  }
  function leave() { if (!drag) over(null) }
  function home() {
    drag = null
    over(null)
    goalAngle = azimuth + Math.round((angle - azimuth) / (2 * Math.PI)) * 2 * Math.PI
    goalTilt = elevation
    invalidate()
  }
  const listeners = new AbortController()
  const options = { signal: listeners.signal }
  canvas.addEventListener('pointerdown', down, options)
  canvas.addEventListener('pointermove', move, options)
  canvas.addEventListener('pointerup', up, options)
  canvas.addEventListener('lostpointercapture', cancel, options)
  canvas.addEventListener('pointercancel', cancel, options)
  canvas.addEventListener('pointerleave', leave, options)
  canvas.addEventListener('webglcontextrestored', resize, options)
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  over(null)
  resize()
  function dispose() {
    if (disposed) return
    disposed = true
    listeners.abort()
    observer.disconnect()
    cancelAnimationFrame(frame)
    canvas.style.cursor = savedCursor
    release(base)
    if (walls) release(walls)
    for (const { tower, glow } of towers) {
      release(tower)
      glow.material.dispose()
    }
    halo.dispose()
    renderer.dispose()
  }
  return { update, home, dispose }
}
