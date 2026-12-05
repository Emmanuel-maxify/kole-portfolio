import * as THREE from 'three'
export const hourText = (h) => { const hh = Math.floor(h), m = Math.round((h - hh) * 60); return `${((hh + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${hh < 12 ? 'am' : 'pm'}` }
const sunDir = (h) => { const a = Math.PI * (h - 6.6) / 12; return new THREE.Vector3(Math.cos(a) * 0.9, Math.max(Math.sin(a), 0.07) * 1.15, 0.55).normalize() }

export function createModel(canvas, kind = 'house', { still = false } = {}) {
  let renderer
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: still }) } catch { return null }
  renderer.setPixelRatio(still ? 1 : Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200), world = new THREE.Group(); scene.add(world)
  const parts = [], blockers = [], windows = []
  let roofOn = false
  const mat = (c) => new THREE.MeshLambertMaterial({ color: c })
  const M = { earth: mat('#c9bfa6'), conc: mat('#d9d8d0'), brick: mat('#b4512f'), wood: mat('#8a5a34'), roof: mat('#2d6650'), glass: mat('#2b4a52'), screen: mat('#e3b98f'), tank: mat('#3d4f56'), leaf: mat('#4f8a54'), sun: mat('#f4b400') }
  const lineMat = new THREE.LineBasicMaterial({ color: '#13241e', transparent: true })
  function add(geo, m, x, y, z, at, opts = {}) {
    const own = m.clone(); own.transparent = true
    const mesh = new THREE.Mesh(geo, own); mesh.position.set(x, y, z); if (opts.rx) mesh.rotation.x = opts.rx
    mesh.castShadow = mesh.receiveShadow = true
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), lineMat); edges.position.copy(mesh.position); edges.rotation.copy(mesh.rotation)
    world.add(mesh, edges); parts.push({ mesh, edges, at, y, roof: roofOn }); if (opts.block) blockers.push(mesh)
    return mesh
  }
  const box = (w, h, d, m, x, y, z, at, o) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z, at, o)
  const tree = (x, z, s) => { add(new THREE.CylinderGeometry(0.13, 0.18, 2.1 * s, 8), M.wood, x, 1.05 * s, z, 0.96); add(new THREE.IcosahedronGeometry(1.15 * s, 1), M.leaf, x, 2.7 * s, z, 0.97) }
  if (kind === 'house') {
  // plinth, floor and steps
  for (const x of [-4.4, -1.5, 1.5, 4.4]) for (const z of [-2.4, 0, 2.4]) box(0.35, 0.7, 0.35, M.conc, x, 0.35, z, 0.1)
  box(9.6, 0.25, 5.8, M.conc, 0, 0.82, 0, 0.16)
  for (let i = 0; i < 3; i++) box(1.8, 0.22, 0.4, M.conc, -0.6, 0.75 - i * 0.25, 3.1 + i * 0.4, 0.22)
  // frame
  for (const x of [-4.55, -1.6, 1.4, 4.55]) box(0.18, 2.7, 0.18, M.wood, x, 2.3, 2.65, 0.3)
  for (const x of [-4.55, 4.55]) box(0.22, 2.7, 0.22, M.conc, x, 2.3, -2.65, 0.34)
  box(9.5, 0.16, 0.2, M.wood, 0, 3.62, 2.65, 0.4); box(9.5, 0.16, 0.2, M.conc, 0, 3.62, -2.65, 0.4)
  // walls, windows, door
  box(9.1, 2.65, 0.2, M.brick, 0, 2.27, -2.45, 0.5)
  box(0.2, 2.65, 3.7, M.brick, -4.45, 2.27, -0.6, 0.54); box(0.2, 2.65, 3.7, M.brick, 4.45, 2.27, -0.6, 0.54)
  box(9.1, 2.65, 0.2, M.brick, 0, 2.27, 1.15, 0.6)
  windows.push(...[-3.1, 1.2, 3.1])
  ;[-3.1, 1.2, 3.1].forEach((x) => { box(1.25, 1.35, 0.08, M.glass, x, 2.35, 1.28, 0.68); box(1.45, 0.1, 0.2, M.wood, x, 1.63, 1.32, 0.7); box(0.07, 1.35, 0.1, M.wood, x, 2.35, 1.34, 0.7) })
  box(1.05, 2.15, 0.1, M.wood, -0.7, 2.02, 1.29, 0.68)
  // breeze-block screen at the veranda end
  for (let r = 0; r < 6; r++) { box(0.14, 0.07, 1.45, M.screen, 4.45, 1.0 + r * 0.45, 1.95, 0.72) }
  for (let c = 0; c < 5; c++) box(0.14, 2.3, 0.07, M.screen, 4.45, 2.13, 1.28 + c * 0.35, 0.72)
  roofOn = true
  // roof: two pitched planes with deep eaves, gable infill and a raised vent
  const pitch = 0.42, run = 4.15, len = run / Math.cos(pitch), ridge = 3.55 + Math.tan(pitch) * 3.0
  for (const s of [1, -1]) {
    box(11.3, 0.14, len, M.roof, 0, ridge - (Math.tan(pitch) * run) / 2, s * run / 2, 0.8, { rx: s * pitch, block: true })
    for (let x = -5.4; x <= 5.41; x += 0.6) box(0.05, 0.06, len, M.roof, x, ridge - (Math.tan(pitch) * run) / 2 + 0.11, s * run / 2, 0.82, { rx: s * pitch })
  }
  const tri = new THREE.Shape([new THREE.Vector2(-2.55, 0), new THREE.Vector2(2.55, 0), new THREE.Vector2(0, ridge - 3.65)])
  for (const x of [-4.55, 4.39]) { const g = new THREE.ExtrudeGeometry(tri, { depth: 0.16, bevelEnabled: false }); g.rotateY(Math.PI / 2); add(g, M.screen, x, 3.6, 0, 0.76) }
  box(3.2, 0.1, 1.15, M.roof, 0, ridge + 0.42, 0, 0.86, { block: true }); for (const x of [-1.4, 0, 1.4]) box(0.1, 0.4, 0.1, M.wood, x, ridge + 0.18, 0, 0.84)
  // gutter, downpipe and tank
  box(11.3, 0.12, 0.14, M.tank, 0, ridge - Math.tan(pitch) * run - 0.04, run + 0.03, 0.9)
  box(0.1, 1.5, 0.1, M.tank, 5.55, 2.4, run, 0.9)
  add(new THREE.CylinderGeometry(0.75, 0.75, 1.65, 24), M.tank, 5.75, 0.85, 3.6, 0.92)
  roofOn = false
  // veranda bench, planters and trees
  box(1.7, 0.12, 0.5, M.wood, 2.7, 1.38, 1.95, 0.94); for (const x of [2, 3.4]) box(0.1, 0.4, 0.4, M.wood, x, 1.14, 1.95, 0.94)
  box(0.5, 0.45, 0.5, M.sun, -3.9, 1.17, 2.2, 0.95); add(new THREE.IcosahedronGeometry(0.42, 0), M.leaf, -3.9, 1.72, 2.2, 0.95)
  for (const [x, z, s] of [[-6.4, -1.2, 1.25], [-5.9, 3.4, 0.85], [6.4, -2.6, 1.05]]) { add(new THREE.CylinderGeometry(0.13, 0.18, 2.1 * s, 8), M.wood, x, 1.05 * s, z, 0.96); add(new THREE.IcosahedronGeometry(1.15 * s, 1), M.leaf, x, 2.7 * s, z, 0.97) }
  // interior, seen when the roof is lifted
  for (const x of [-1.75, 1.7]) box(0.12, 2.2, 3.4, M.screen, x, 2.05, -0.65, 0.62)
  for (const [x, z] of [[-3.3, -1.5], [3.2, -1.5]]) { box(1.5, 0.35, 1.9, M.tank, x, 1.12, z, 0.9); box(1.3, 0.14, 0.45, M.conc, x, 1.36, z - 0.65, 0.9) }
  box(1.4, 0.1, 0.9, M.wood, 0, 1.55, -0.6, 0.9); for (const x of [-0.95, 0.95]) box(0.4, 0.55, 0.4, M.sun, x, 1.22, -0.6, 0.9)
  } else if (kind === 'school') {
    box(11.6, 0.4, 5.4, M.conc, 0, 0.2, 0, 0.1)
    for (const x of [-3.75, 0, 3.75]) {
      box(3.3, 2.6, 0.18, M.brick, x, 1.7, -1.9, 0.5); box(0.18, 2.6, 3, M.brick, x - 1.56, 1.7, -0.45, 0.55); box(0.18, 2.6, 3, M.brick, x + 1.56, 1.7, -0.45, 0.55)
      box(3.3, 2.6, 0.18, M.screen, x, 1.7, 1.0, 0.6); for (const d of [-0.8, 0.8]) box(0.9, 1.1, 0.08, M.glass, x + d, 1.9, 1.13, 0.68); box(0.6, 1.9, 0.1, M.wood, x, 1.35, 1.13, 0.68)
      for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) box(0.5, 0.08, 0.35, M.wood, x - 0.8 + c * 0.8, 0.95, -1.1 + r * 0.9, 0.9)
    }
    for (let x = -5.6; x <= 5.7; x += 1.87) box(0.14, 2.7, 0.14, M.wood, x, 1.75, 2.45, 0.3)
    roofOn = true
    box(12.4, 0.14, 3.5, M.roof, 0, 3.78, 1.15, 0.8, { rx: 0.24, block: true }); box(12.4, 0.14, 2.9, M.roof, 0, 3.95, -1.6, 0.8, { rx: -0.22, block: true })
    for (let x = -6; x <= 6.01; x += 0.6) { box(0.05, 0.06, 3.5, M.roof, x, 3.88, 1.15, 0.82, { rx: 0.24 }); box(0.05, 0.06, 2.9, M.roof, x, 4.05, -1.6, 0.82, { rx: -0.22 }) }
    roofOn = false
    for (let x = -5; x <= 5; x += 1.25) add(new THREE.IcosahedronGeometry(0.3, 0), M.leaf, x, 0.25, 3.45, 0.95)
    tree(-6.9, 1.5, 1); tree(6.9, -1.5, 1.2)
  } else {
    box(11, 0.35, 7, M.conc, 0, 0.18, 0, 0.1)
    for (const x of [-5, -2.5, 0, 2.5, 5]) for (const z of [-3, -0.9, 0.9, 3]) box(0.18, Math.abs(z) > 1 ? 2.7 : 3.9, 0.18, M.wood, x, 0.35 + (Math.abs(z) > 1 ? 1.35 : 1.95), z, 0.35)
    const cols = [M.sun, M.brick, M.leaf, M.screen]
    for (let i = 0; i < 4; i++) for (const z of [-2.15, 2.15]) { const x = -3.75 + i * 2.5; box(1.5, 0.75, 0.9, M.screen, x, 0.73, z, 0.6); for (let k = 0; k < 3; k++) box(0.34, 0.24, 0.5, cols[(i + k) % 4], x - 0.45 + k * 0.45, 1.23, z, 0.92) }
    roofOn = true
    for (const s of [1, -1]) { box(12, 0.14, 3.4, M.roof, 0, 3.55, s * 2.35, 0.8, { rx: s * 0.36, block: true }); for (let x = -5.8; x <= 5.81; x += 0.58) box(0.05, 0.06, 3.4, M.roof, x, 3.65, s * 2.35, 0.82, { rx: s * 0.36 }); box(11.4, 0.12, 1.35, M.roof, 0, 4.92, s * 0.58, 0.88, { rx: s * 0.3, block: true }) }
    roofOn = false
    for (const x of [-5.4, -2.5, 0, 2.5, 5.4]) box(0.1, 0.55, 0.1, M.wood, x, 4.5, 0, 0.86)
    tree(-6.8, -2.4, 1); tree(6.8, 2.6, 0.9)
  }
  const ground = new THREE.Mesh(new THREE.CircleGeometry(10, 64), new THREE.MeshLambertMaterial({ color: '#d5ddcf', transparent: true })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; world.add(ground)
  const grid = new THREE.GridHelper(18, 24, '#1c4f3d', '#1c4f3d'); grid.material.transparent = true; grid.position.y = 0.012; world.add(grid)
  scene.add(new THREE.HemisphereLight('#ffffff', '#8c9a86', 1.6))
  const sun = new THREE.DirectionalLight('#fff3d6', 2.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 60 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03
  world.add(sun, sun.target)
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 16), new THREE.MeshBasicMaterial({ color: '#f4b400' })); world.add(orb)
  // rain
  const drops = 520, pos = new Float32Array(drops * 6), seed = Array.from({ length: drops }, () => [Math.random() * 17 - 8.5, Math.random() * 9, Math.random() * 13 - 6.5])
  const rainGeo = new THREE.BufferGeometry(); rainGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: '#1c7a8c', transparent: true, opacity: 0.7 })); rain.visible = false; world.add(rain)
  const water = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 1, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#2aa7bd' })); water.position.set(5.75, 0.05, 3.6); water.visible = false; world.add(water)

  const state = { build: 1, hour: 15, angle: 0.5, lift: 0, rain: false, fill: 0, high: 0 }
  function draw(now = 0) {
    const d = sunDir(state.hour)
    sun.position.copy(d).multiplyScalar(22); orb.position.copy(d).multiplyScalar(7.6); orb.position.y += 2; orb.position.z -= 5
    sun.color.set('#fff6e2').lerp(new THREE.Color('#ff9d4d'), Math.max(0, Math.abs(state.hour - 12.5) / 5.5 - 0.35))
    sun.intensity = state.rain ? 0.8 : 2.4; orb.visible = !state.rain && !still
    for (const p of parts) {
      let k = Math.min(1, Math.max(0, (state.build - p.at + 0.1) / 0.12))
      const lift = p.roof ? state.lift : 0
      p.mesh.position.y = p.edges.position.y = p.y + lift * 3.4
      if (p.roof) k *= 1 - lift * 0.82
      p.mesh.visible = k > 0.01; p.mesh.material.opacity = k; p.mesh.material.depthWrite = k > 0.5; p.mesh.castShadow = k > 0.6
    }
    lineMat.opacity = 1 - state.build * 0.82; grid.material.opacity = 0.35 * (1 - state.build); ground.material.opacity = 0.15 + state.build * 0.85
    rain.visible = state.rain
    if (state.rain) { seed.forEach(([x, y, z], i) => { const h = ((y - now * 0.006) % 9 + 9) % 9; pos.set([x, h + 0.45, z, x + 0.06, h, z], i * 6) }); rainGeo.attributes.position.needsUpdate = true }
    water.visible = kind === 'house' && state.fill > 0.02; water.scale.y = state.fill * 1.5; water.position.y = 0.05 + state.fill * 0.75
    world.rotation.y = -state.angle
    cam.position.set(0, 10.5 + state.high * 14, 28 - state.high * 6); cam.lookAt(0, 2.4, 0)
    renderer.render(scene, cam)
  }
  function size(w, h) {
    renderer.setSize(w, h, false); const a = w / h, half = Math.max(5.4, 8.9 / a)
    Object.assign(cam, { left: -half * a, right: half * a, top: half, bottom: -half }); cam.updateProjectionMatrix()
  }
  const ray = new THREE.Raycaster()
  function shade() {
    if (!windows.length) return 0
    world.rotation.y = -state.angle; world.updateMatrixWorld(true)
    const d = sunDir(state.hour).applyQuaternion(world.quaternion); let hit = 0, all = 0
    for (const x of windows) for (const y of [1.9, 2.35, 2.8]) { all++; ray.set(world.localToWorld(new THREE.Vector3(x, y, 1.45)), d); if (ray.intersectObjects(blockers).length) hit++ }
    return Math.round((hit / all) * 100)
  }
  return { state, draw, size, shade, renderer }
}
