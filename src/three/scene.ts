import {
  BackSide, AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CylinderGeometry, ExtrudeGeometry, Group, IcosahedronGeometry,
  InstancedBufferAttribute, InstancedMesh, LinearSRGBColorSpace, Matrix4, Mesh, PerspectiveCamera, PlaneGeometry, Raycaster, Scene, ShaderMaterial,
  Shape, SphereGeometry, TorusGeometry, Vector2, Vector3, Vector4, WebGLRenderer,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { FLOORS, ROOMS_PER_HALL, SIDES, roomsInHall, type RoomId } from '../data/building'
import {
  MAX_SPILL, glassFrag, glassVert, groundFrag, groundVert, haloFrag, haloVert, skyFrag, skyVert, solidFrag, solidVert,
} from './shaders'

/*
 * Een eigen model van de flat, in meters, op maat gemaakt naar hoe hij er vanaf
 * de straat uitziet: winkelplint, twee lagen baksteen, twee lagen in een bol
 * zinken dak met dakkapellen, een glazen middenstuk en ronde kopgevels.
 * Rechts de lage aanbouw van blauw golfplaat. Dat de Festus daarin zit is onze
 * eigen vrijheid.
 */
const BAY = 1.62
const MID = 5
const PLINTH = 4.2
const STOREY = 3
const EAVES = PLINTH + 2 * STOREY
const TOP = EAVES + 6.4
const HALF_D = 6.5
const HALF_L = ROOMS_PER_HALL * BAY + MID / 2
/** De lage aanbouw rechts: lengte en hoogte. */
const ANNEX = 11
const ANNEX_H = 3.7

const Kind = { brick: 0, zinc: 1, frame: 2, concrete: 3, leaf: 4, far: 5, steel: 6, pane: 7 } as const
type Glass = { x: number; y: number; z: number; w: number; h: number; kind: number; room?: RoomId | 'festus' }

export interface SceneState {
  lit: Set<string>
  myRoom?: string
  festusLit: boolean
}
export interface SceneOptions {
  still: boolean
  intro: boolean
  onPick?: (target: RoomId | 'festus') => void
}

/** Diepte van het bolle dak op hoogte y. */
const roofZ = (y: number) => HALF_D * Math.pow(Math.max(0, 1 - Math.pow((y - EAVES) / (TOP - EAVES), 2.6)), 1 / 2.6)

function gable(inset = 0) {
  const s = new Shape()
  const d = HALF_D - inset
  s.moveTo(-d, 0)
  s.lineTo(d, 0)
  s.lineTo(d, EAVES)
  for (let i = 1; i <= 28; i++) {
    const a = (i / 28) * Math.PI
    const c = Math.cos(a)
    s.lineTo(Math.sign(c) * Math.pow(Math.abs(c), 2 / 2.6) * d, EAVES + Math.pow(Math.sin(a), 2 / 2.6) * (TOP - EAVES - inset))
  }
  s.closePath()
  return s
}

function model() {
  const parts: BufferGeometry[] = []
  const glass: Glass[] = []
  const add = (g: BufferGeometry, kind: number) => {
    const flat = g.index ? g.toNonIndexed() : g
    flat.deleteAttribute('uv')
    flat.setAttribute('kind', new BufferAttribute(new Float32Array(flat.attributes.position.count).fill(kind), 1))
    parts.push(flat)
  }
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, kind: number) => add(new BoxGeometry(w, h, d).translate(x, y, z), kind)

  // romp: baksteen onder, zink boven, bakstenen kopgevels die er net bovenuit steken
  box(0, EAVES / 2, 0, HALF_L * 2, EAVES, HALF_D * 2, Kind.brick)
  const along = (depth: number, x: number, inset: number) => new ExtrudeGeometry(gable(inset), { depth, bevelEnabled: false }).rotateY(Math.PI / 2).translate(x, 0, 0)
  add(along(HALF_L * 2 - 0.2, -HALF_L + 0.1, 0.12), Kind.zinc)
  for (const x of [-HALF_L - 0.25, HALF_L - 0.25]) add(along(0.5, x, -0.14), Kind.brick)
  box(0, EAVES + 0.02, HALF_D + 0.08, HALF_L * 2, 0.16, 0.3, Kind.concrete)
  box(0, PLINTH - 0.1, HALF_D + 0.05, HALF_L * 2, 0.14, 0.22, Kind.concrete)

  /** Raam i van links, gezien vanaf de straat. */
  const bayX = (side: 'L' | 'R', i: number) => (side === 'L' ? -HALF_L : MID / 2) + (i + 0.5) * BAY
  for (const floor of FLOORS) {
    const y = PLINTH + (floor - 0.5) * STOREY
    for (const side of SIDES) {
      for (const [i, room] of roomsInHall(floor, side).entries()) {
        const x = bayX(side, i)
        if (floor <= 2) {
          box(x, y, HALF_D + 0.01, BAY, 1.62, 0.06, Kind.frame)
          box(x, y - 0.86, HALF_D + 0.1, BAY, 0.09, 0.26, Kind.concrete)
          glass.push({ x, y, z: HALF_D + 0.06, w: 1.38, h: 1.5, kind: 0, room })
        } else {
          // dakkapel: een doos die uit het bolle dak steekt
          const front = floor === 3 ? HALF_D + 0.95 : roofZ(y - 0.7) + 1.15
          const back = roofZ(y + 1.2) - 0.8
          box(x, y, (front + back) / 2, 1.24, 2.2, front - back, Kind.frame)
          box(x, y + 1.13, (front + back) / 2 + 0.06, 1.34, 0.1, front - back + 0.12, Kind.zinc)
          glass.push({ x, y: y + 0.05, z: front + 0.02, w: 0.96, h: 1.75, kind: 0, room })
        }
      }
    }
    // glazen middenstuk
    glass.push({ x: 0, y: y + 0.02, z: HALF_D + 0.74, w: MID - 0.5, h: 2.6, kind: 1 })
  }
  const bayTop = PLINTH + 4 * STOREY + 0.5
  box(0, (PLINTH + bayTop) / 2, HALF_D / 2 + 0.35, MID - 0.1, bayTop - PLINTH, HALF_D + 0.7, Kind.frame)
  box(0, bayTop + 0.08, HALF_D / 2 + 0.4, MID + 0.14, 0.18, HALF_D + 1, Kind.zinc)
  // regenpijpen
  for (const x of [-MID / 2 - 0.05, MID / 2 + 0.05]) box(x, EAVES / 2, HALF_D + 0.12, 0.13, EAVES, 0.13, Kind.concrete)

  // plint
  const shop = (ROOMS_PER_HALL * BAY) / 7
  for (let i = 0; i < 14; i++) {
    const x = (i < 7 ? -HALF_L : MID / 2 - 7 * shop) + (i + 0.5) * shop
    if (i === 4) {
      box(x, 3.25, HALF_D + 0.7, shop - 0.2, 0.22, 1.5, Kind.zinc)
      glass.push({ x, y: 1.6, z: HALF_D + 0.03, w: 2.7, h: 3.1, kind: 2 })
    } else glass.push({ x, y: 1.95, z: HALF_D + 0.03, w: 2.7, h: 2.7, kind: 2 })
  }
  glass.push({ x: 0, y: 1.95, z: HALF_D + 0.03, w: MID - 0.7, h: 3, kind: 2 })

  // rechter kopgevel: een strook trappenhuisramen onder een zinken kapje
  const end = HALF_L + 0.25
  box(end, 9.6, 0, 0.16, 12.6, 1.7, Kind.frame)
  for (let i = 0; i < 8; i++) for (const z of [-0.38, 0.38]) box(end + 0.06, 5.1 + i * 1.42, z, 0.1, 1.26, 0.64, Kind.pane)
  box(end - 0.3, TOP - 0.15, 0, 1.1, 1.3, 2.1, Kind.zinc)
  box(HALF_L + 0.12, EAVES / 2, HALF_D + 0.14, 0.13, EAVES, 0.13, Kind.concrete)

  // de lage aanbouw van blauw golfplaat, plat dak, met daarin de Festus
  const px = HALF_L + 0.3 + ANNEX / 2
  const front = HALF_D - 0.7
  box(px, ANNEX_H / 2, front - 6, ANNEX, ANNEX_H, 12, Kind.steel)
  box(px, ANNEX_H + 0.06, front - 6, ANNEX + 0.16, 0.2, 12.2, Kind.frame)
  box(px, 0.16, front + 0.03, ANNEX, 0.32, 0.12, Kind.concrete)
  const fx = px - 1.4
  box(fx, 1.72, front + 0.02, 7, 2.95, 0.12, Kind.frame)
  glass.push({ x: fx, y: 1.75, z: front + 0.1, w: 6.7, h: 2.65, kind: 3, room: 'festus' })
  box(px + 3.7, 1.35, front + 0.03, 1.25, 2.4, 0.1, Kind.frame)
  box(px + 3.7, 2.95, front + 0.16, 0.5, 0.12, 0.3, Kind.concrete)
  // een bank voor het raam
  box(fx, 0.5, front + 1.3, 3, 0.08, 0.45, Kind.concrete)
  for (const x of [fx - 1.2, fx + 1.2]) box(x, 0.25, front + 1.3, 0.1, 0.5, 0.4, Kind.frame)

  // bomen, lantaarns en fietsen
  const rnd = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s) }
  const tree = (x: number, z: number, size: number, seed: number) => {
    add(new CylinderGeometry(0.1 * size, 0.17 * size, 3.4 * size, 7).translate(x, 1.7 * size, z), Kind.frame)
    for (let i = 0; i < 6; i++) {
      const r = (1.15 + rnd(seed + i) * 0.75) * size
      add(new IcosahedronGeometry(r, 2).translate(x + (rnd(seed + i * 3) - 0.5) * 2.4 * size, (4.1 + rnd(seed + i * 5) * 2.2) * size, z + (rnd(seed + i * 7) - 0.5) * 2.2 * size), Kind.leaf)
    }
  }
  tree(-32, 9, 1.25, 1); tree(-36, -2, 1.7, 2); tree(42, 5, 1.35, 3); tree(45, -7, 1.9, 4); tree(-41, 11, 1.1, 5); tree(-30, -12, 1.8, 6)
  for (const x of [-14.5, 13]) {
    box(x, 2.6, 15.5, 0.1, 5.2, 0.1, Kind.frame)
    box(x, 5.2, 15.1, 0.22, 0.1, 1, Kind.frame)
  }
  for (let i = 0; i < 11; i++) {
    const x = -9.8 + i * 0.85 + (i > 5 ? 1.4 : 0)
    const lean = new Matrix4().makeRotationY(1.25 + rnd(i) * 0.25).setPosition(x, 0.36, HALF_D + 2.1)
    const bike = [
      new TorusGeometry(0.34, 0.035, 5, 18).translate(-0.52, 0, 0),
      new TorusGeometry(0.34, 0.035, 5, 18).translate(0.52, 0, 0),
      new BoxGeometry(0.75, 0.05, 0.05).rotateZ(0.5).translate(0.12, 0.2, 0),
      new BoxGeometry(0.62, 0.05, 0.05).translate(0.05, 0.42, 0),
      new BoxGeometry(0.05, 0.66, 0.05).translate(-0.24, 0.24, 0),
      new BoxGeometry(0.24, 0.06, 0.14).translate(-0.26, 0.6, 0),
      new BoxGeometry(0.05, 0.62, 0.05).rotateZ(0.2).translate(0.44, 0.34, 0),
      new BoxGeometry(0.06, 0.05, 0.5).translate(0.36, 0.66, 0),
    ]
    bike.forEach((g) => add(g.applyMatrix4(lean), i % 4 === 1 ? Kind.concrete : Kind.frame))
  }
  // de buurt, als silhouet
  for (let i = 0; i < 26; i++) {
    const x = -125 + i * 10 + rnd(i) * 3
    const h = 7 + rnd(i + 50) * 5
    const z = -48 - rnd(i + 9) * 22
    box(x, h / 2, z, 9, h, 9, Kind.far)
    add(new CylinderGeometry(0.01, 6.4, 4, 4, 1).rotateY(Math.PI / 4).translate(x, h + 2, z), Kind.far)
  }
  return { solid: mergeGeometries(parts), glass }
}

export function createBuilding(canvas: HTMLCanvasElement, options: SceneOptions) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' })
  renderer.outputColorSpace = LinearSRGBColorSpace
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  const scene = new Scene()
  const camera = new PerspectiveCamera(26, 1, 1, 600)

  const { solid, glass } = model()
  const lift: Glass = { x: 0, y: 0, z: HALF_D + 0.77, w: 1.15, h: 2.1, kind: 4 }
  const all = [...glass, lift]
  const spill = Array.from({ length: MAX_SPILL }, () => new Vector4(0, 0, 0, 0))
  const time = { value: 0 }

  const info = new InstancedBufferAttribute(new Float32Array(all.length * 4), 4)
  all.forEach((g, i) => info.setXYZW(i, g.kind, (i * 0.6180339) % 1, 0, 0))
  const plane = new PlaneGeometry(1, 1)
  plane.setAttribute('info', info)

  const materials = {
    sky: new ShaderMaterial({ vertexShader: skyVert, fragmentShader: skyFrag, uniforms: { uTime: time }, side: BackSide, depthWrite: false }),
    solid: new ShaderMaterial({ vertexShader: solidVert, fragmentShader: solidFrag, uniforms: { uSpill: { value: spill } } }),
    glass: new ShaderMaterial({ vertexShader: glassVert, fragmentShader: glassFrag, uniforms: { uTime: time } }),
    halo: new ShaderMaterial({ vertexShader: haloVert, fragmentShader: haloFrag, blending: AdditiveBlending, transparent: true, depthWrite: false }),
    ground: new ShaderMaterial({ vertexShader: groundVert, fragmentShader: groundFrag, uniforms: { uSpill: { value: spill } }, transparent: true }),
  }

  const windows = new InstancedMesh(plane, materials.glass, all.length)
  const m = new Matrix4()
  const place = (i: number, g: Glass) => windows.setMatrixAt(i, m.makeScale(g.w, g.h, 1).setPosition(g.x, g.y, g.z))
  all.forEach((g, i) => place(i, g))

  const twin = (material: ShaderMaterial, order: number) => {
    const mesh = new InstancedMesh(plane, material, all.length)
    mesh.instanceMatrix = windows.instanceMatrix
    mesh.frustumCulled = false
    mesh.renderOrder = order
    return mesh
  }
  windows.frustumCulled = false
  const real = new Group().add(new Mesh(solid, materials.solid), windows, twin(materials.halo, 4))
  // het spiegelbeeld in de natte klinkers is hetzelfde gebouw, ondersteboven
  const mirror = new Group().add(new Mesh(solid, materials.solid), twin(materials.glass, 0), twin(materials.halo, 1))
  mirror.scale.y = -1
  const sky = new Mesh(new SphereGeometry(300, 32, 20), materials.sky)
  sky.frustumCulled = false
  sky.renderOrder = -1
  const ground = new Mesh(new PlaneGeometry(700, 500).rotateX(-Math.PI / 2), materials.ground)
  ground.renderOrder = 2
  scene.add(sky, mirror, ground, real)

  // toestand
  const target = new Float32Array(all.length)
  const level = new Float32Array(all.length)
  const delay = new Float32Array(all.length)
  let first = true
  let clock = 0
  let azimuth = options.still ? -0.5 : -0.8
  let wanted = -0.5
  let dragging = false
  let liftY = PLINTH + 1.3
  let liftTo = liftY
  let nextLift = 2.5
  let dolly = options.intro && !options.still ? 1 : 0
  let visible = true
  let frame = 0
  let last = 0
  let dirty = true

  function update(state: SceneState) {
    let order = 0
    all.forEach((g, i) => {
      const on = g.room === 'festus' ? state.festusLit : !!g.room && state.lit.has(g.room)
      if (on && !target[i]) delay[i] = first ? 0.5 + order++ * 0.22 : 0
      target[i] = on ? 1 : 0
      if (options.still) level[i] = target[i]
      info.setZ(i, g.room && g.room === state.myRoom ? 1 : 0)
    })
    first = false
    dirty = true
    wake()
  }

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    dirty = true
    wake()
  }

  const look = new Vector3()
  function aim() {
    // past het gebouw altijd in beeld, van smalle telefoon tot brede kop
    const half = Math.tan((camera.fov * Math.PI) / 360)
    // in een brede kop schuift het gebouw naar rechts, zodat de titel links lucht heeft
    const wide = Math.min(1, Math.max(0, (camera.aspect - 1.7) / 0.7))
    const mid = Math.min(1, Math.max(0, (camera.aspect - 1.35) / 0.2))
    const byWidth = 35 / (half * camera.aspect)
    const byHeight = (12.6 + mid * 1.6 + wide * 0.6) / half
    const distance = Math.max(byWidth, byHeight) * (1 + dolly * 0.35) + 6
    const cx = 5 - wide * 15
    const height = 5.2 + distance * 0.035 + dolly * 8
    camera.position.set(cx + Math.sin(azimuth) * distance, height, Math.cos(azimuth) * distance)
    camera.lookAt(look.set(cx, 7.9 + mid * 1.9, 0))
  }

  function tick(ms: number) {
    frame = 0
    const dt = Math.min((ms - (last || ms)) / 1000, 0.05)
    last = ms
    if (!options.still) {
      clock += dt
      time.value = clock
      if (!dragging) wanted += (-0.12 + Math.sin(clock * 0.1 - 1) * 0.46 - wanted) * dt * 0.25
      azimuth += (wanted - azimuth) * Math.min(1, dt * 3.5)
      dolly += (0 - dolly) * Math.min(1, dt * 1.3)
      if (clock > nextLift) {
        nextLift = clock + 5 + ((clock * 7.3) % 4)
        liftTo = PLINTH + Math.floor((clock * 3.7) % 4) * STOREY + 1.3
      }
      liftY += Math.sign(liftTo - liftY) * Math.min(Math.abs(liftTo - liftY), dt * 2.6)
    }
    place(all.length - 1, { ...lift, y: liftY })
    windows.instanceMatrix.needsUpdate = true

    let used = 0
    for (let i = 0; i < all.length; i++) {
      if (delay[i] > 0) delay[i] -= dt
      else level[i] += (target[i] - level[i]) * (options.still ? 1 : Math.min(1, dt * 7))
      const flicker = target[i] && level[i] < 0.9 ? 0.6 + 0.4 * Math.sin(level[i] * 26) : 1
      const value = level[i] < 0.004 ? 0 : level[i] * flicker
      info.setW(i, value)
      if (value > 0 && used < MAX_SPILL) spill[used++].set(all[i].x, all[i].y, all[i].z + 0.5, value * (all[i].room === 'festus' ? 1.3 : 0.8))
    }
    for (; used < MAX_SPILL; used++) spill[used].w = 0
    info.needsUpdate = true
    aim()
    renderer.render(scene, camera)
    dirty = false
    if (!options.still) wake()
  }
  function wake() {
    if (!frame && visible && !document.hidden && (!options.still || dirty)) frame = requestAnimationFrame(tick)
  }

  // draaien met slepen, tikken op een raam
  const ray = new Raycaster()
  let startX = 0
  let startWanted = 0
  let moved = 0
  const hitAt = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect()
    ray.setFromCamera(new Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera)
    const id = ray.intersectObject(windows)[0]?.instanceId
    return id === undefined ? undefined : all[id].room
  }
  const down = (e: PointerEvent) => { dragging = true; startX = e.clientX; startWanted = wanted; moved = 0; canvas.setPointerCapture(e.pointerId) }
  const move = (e: PointerEvent) => {
    if (!dragging) { canvas.style.cursor = options.onPick && hitAt(e) ? 'pointer' : 'grab'; return }
    moved = Math.max(moved, Math.abs(e.clientX - startX))
    wanted = Math.max(-0.95, Math.min(0.95, startWanted - (e.clientX - startX) * 0.0045))
    if (options.still) { azimuth = wanted; dirty = true; wake() }
  }
  const up = (e: PointerEvent) => {
    dragging = false
    const hit = moved < 6 ? hitAt(e) : undefined
    if (hit) options.onPick?.(hit)
  }
  const cancel = () => { dragging = false }
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', cancel)
  const sizes = new ResizeObserver(resize)
  sizes.observe(canvas)
  const sight = new IntersectionObserver(([e]) => { visible = e.isIntersecting; last = 0; wake() })
  sight.observe(canvas)
  const shown = () => { last = 0; wake() }
  document.addEventListener('visibilitychange', shown)
  resize()

  return {
    update,
    dispose() {
      cancelAnimationFrame(frame)
      frame = -1
      sizes.disconnect()
      sight.disconnect()
      document.removeEventListener('visibilitychange', shown)
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('pointercancel', cancel)
      Object.values(materials).forEach((x) => x.dispose())
      solid.dispose(); plane.dispose(); sky.geometry.dispose(); ground.geometry.dispose()
      renderer.dispose()
    },
  }
}
