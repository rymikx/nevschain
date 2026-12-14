const reduced = matchMedia("(prefers-reduced-motion: reduce)")
const T = THREE
const webglAvailable = (() => {
  const canvas = document.createElement("canvas")
  const context = canvas.getContext("webgl2") || canvas.getContext("webgl")
  context?.getExtension("WEBGL_lose_context")?.loseContext()
  return Boolean(context)
})()
let expanded = false,
  activeBuilding = 0,
  transmitting = 0,
  quantumMode = 0
const views = new Map()
function renderView(host, kind) {
  if (!host) return
  const label = t("Исходный ракурс|Reset view|重置视角")
  if (host.querySelector("canvas")) {
    const button = host.querySelector(".viewReset")
    if (button) button.title = button.ariaLabel = label
    return
  }
  if (!webglAvailable) {
    host.classList.add("fallback")
    host.dataset.kind = kind
    return
  }
  let renderer
  try {
    renderer = new T.WebGLRenderer({
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: false,
    })
  } catch {
    host.classList.add("fallback")
    host.dataset.kind = kind
    return
  }
  const canvas = renderer.domElement
  host.append(canvas)
  const world = new T.Scene(),
    camera = new T.PerspectiveCamera(33, 1, 0.1, 80)
  const root = new T.Group()
  const free = kind === "hero" || kind === "globe"
  const rotation = new T.Group()
  world.add(rotation)
  rotation.add(root)
  const ray = new T.Raycaster(),
    pointer = new T.Vector2()
  let yaw = 0,
    pitch = 0,
    start = null,
    visible = false,
    frame = 0,
    last = 0,
    slow = 0
  const tick = builders[kind](root, world, camera)
  const isCity = kind === "city"
  const fingers = new Map()
  let velocity = 0,
    tiltVelocity = 0,
    zoom = 1,
    pinchDistance = 0
  function magnify(ratio) {
    zoom = Math.max(0.65, Math.min(3, zoom * ratio))
  }
  function applyZoom(amount) {
    camera.zoom = amount
    camera.updateProjectionMatrix()
  }
  if (isCity) {
    canvas.onwheel = (e) => {
      e.preventDefault()
      magnify(Math.exp(-e.deltaY * 0.0012))
    }
    const controls = document.createElement("div")
    controls.className = "cityZoom"
    for (const [text, ratio] of [
      ["+", 1.25],
      ["−", 0.8],
    ]) {
      const button = document.createElement("button")
      button.textContent = text
      button.onclick = () => magnify(ratio)
      controls.append(button)
    }
    host.append(controls)
  }
  if (free || isCity) {
    canvas.style.touchAction = "none"
    const reset = document.createElement("button")
    reset.className = "viewReset"
    reset.textContent = "↺"
    reset.title = reset.ariaLabel = label
    reset.onclick = () => {
      rotation.quaternion.identity()
      yaw = pitch = velocity = tiltVelocity = 0
      zoom = 1
      applyZoom(1)
      fingers.clear()
      start = null
    }
    host.append(reset)
  }
  function gap() {
    const [a, b] = fingers.values()
    return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y))
  }
  // The initial camera looks down by about 35 degrees.
  function tilt(delta) {
    pitch = T.MathUtils.clamp(pitch + delta, -0.55, 0.95)
  }
  function move(e) {
    if (isCity && fingers.has(e.pointerId)) {
      fingers.set(e.pointerId, e)
      if (fingers.size === 2) {
        const distance = gap()
        magnify(distance / pinchDistance)
        pinchDistance = distance
        return
      }
    }
    if (!start || e.pointerId !== start.id) return
    if (!start.drag && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 5)
      return
    start.drag = true
    const dx = e.clientX - start.x,
      dy = e.clientY - start.y
    start.x = e.clientX
    start.y = e.clientY
    if (free) {
      // Rotate around screen-space axes even after crossing either pole.
      const distance = Math.hypot(dx, dy)
      if (!distance) return
      const axis = new T.Vector3(dy, dx, 0)
        .normalize()
        .applyQuaternion(camera.quaternion)
      const radians =
        (distance * Math.PI) / Math.min(canvas.clientWidth, canvas.clientHeight)
      rotation.quaternion
        .premultiply(new T.Quaternion().setFromAxisAngle(axis, radians))
        .normalize()
    } else {
      if (isCity && (dx || dy)) {
        const dt = Math.max(12, e.timeStamp - start.time)
        velocity = T.MathUtils.clamp(dx * 4 / dt, -3, 3)
        tiltVelocity = T.MathUtils.clamp(dy * 2.5 / dt, -1.6, 1.6)
        start.time = e.timeStamp
      }
      yaw += dx * 0.011
      if (isCity) tilt(dy * 0.007)
      else pitch = Math.max(-0.51, Math.min(0.88, pitch + dy * 0.007))
    }
  }
  canvas.onpointermove = move
  canvas.onpointerdown = (e) => {
    if (isCity && fingers.size >= 2) return
    if (isCity && e.button === 0) {
      velocity = tiltVelocity = 0
      fingers.set(e.pointerId, e)
      if (fingers.size === 2) {
        canvas.setPointerCapture(e.pointerId)
        pinchDistance = gap()
        start = null
        return
      }
    }
    if (start || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    start = { time: e.timeStamp, x: e.clientX, y: e.clientY, id: e.pointerId, drag: false }
  }
  canvas.onpointercancel = canvas.onlostpointercapture = (e) => {
    releaseFinger(e)
    if (start?.id === e.pointerId) start = null
  }
  function releaseFinger(e) {
    if (!fingers.delete(e.pointerId) || !fingers.size) return
    const [other] = fingers.values()
    start = {
      x: other.clientX, y: other.clientY, id: other.pointerId,
      time: e.timeStamp, drag: true,
    }
  }
  canvas.onpointerup = (e) => {
    releaseFinger(e)
    if (start?.id !== e.pointerId) return
    move(e)
    if (e.timeStamp - start.time > 100) velocity = tiltVelocity = 0
    const clicked = !start.drag
    start = null
    if (!clicked) return
    const b = canvas.getBoundingClientRect()
    pointer.set(
      ((e.clientX - b.left) / b.width) * 2 - 1,
      1 - ((e.clientY - b.top) / b.height) * 2,
    )

    ray.setFromCamera(pointer, camera)
    if (kind === "city") {
      const hits = ray.intersectObjects(root.children, true)
      const badge = hits.find((hit) => hit.object.isSprite)
      const hit =
        badge ||
        hits.find(
          (hit) =>
            hit.object.userData.id !== undefined ||
            hit.object.userData.owners?.[hit.instanceId] >= 0,
        )
      if (hit)
        selectBuilding(
          hit.object.userData.id ?? hit.object.userData.owners[hit.instanceId],
        )
    }
    if (kind === "hero") document.querySelector("#explode").click()
    if (kind === "globe")
      document.querySelector('[data-action="broadcast"]')?.click()
    if (kind === "quantum")
      document
        .querySelector('[data-action="quantum' + (1 - quantumMode) + '"]')
        ?.click()
  }
  const resize = new ResizeObserver(() => {
    if (!host.clientWidth || !host.clientHeight) return
    camera.aspect = host.clientWidth / host.clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(host.clientWidth, host.clientHeight, false)
  })
  resize.observe(host)
  renderer.setPixelRatio(
    Math.min(devicePixelRatio, innerWidth < 700 ? 1.25 : 1.55),
  )
  function draw(now) {
    if (!visible) return
    frame = requestAnimationFrame(draw)
    if (now - last < (reduced.matches ? 70 : 28)) return
    if (!reduced.matches && now - last > 64 && ++slow === 25)
      renderer.setPixelRatio(0.9)
    const dt = Math.min(0.1, (now - last) / 1000)
    last = now
    const time = reduced.matches ? 0 : now / 1000
    if (isCity && camera.zoom !== zoom) {
      const remaining = (camera.zoom - zoom) * Math.exp(-16 * dt)
      applyZoom(reduced.matches || Math.abs(remaining) < 0.001 ? zoom : zoom + remaining)
    }
    if (isCity && !fingers.size && !reduced.matches) {
      const decay = Math.exp(-5 * dt)
      yaw += velocity * (1 - decay) / 5
      tilt(tiltVelocity * (1 - decay) / 5)
      velocity *= decay
      tiltVelocity *= decay
    }
    root.rotation.order = isCity ? "XYZ" : "YXZ"
    root.rotation.y = yaw
    root.rotation.x = pitch
    tick(time, now)
    renderer.render(world, camera)
  }
  const watch = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    cancelAnimationFrame(frame)
    if (visible) draw(performance.now())
  })
  watch.observe(host)
  views.set(host, () => {
    visible = false
    cancelAnimationFrame(frame)
    watch.disconnect()
    resize.disconnect()
    world.traverse((o) => {
      o.geometry?.dispose()
      o.material?.map?.dispose()
      o.material?.dispose()
    })
    renderer.dispose()
    renderer.forceContextLoss()
    views.delete(host)
  })
}
function clearViews() {
  for (const [host, dispose] of views) if (!host.isConnected) dispose()
}
function dots(root, points, color, size, opacity = 1) {
  const geo = new T.BufferGeometry().setFromPoints(points)
  const cloud = new T.Points(
    geo,
    new T.PointsMaterial({
      color,
      size,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  root.add(cloud)
  return cloud
}
function line(root, points, color, opacity = 0.55) {
  const curve = new T.Line(
    new T.BufferGeometry().setFromPoints(points),
    new T.LineBasicMaterial({ color, transparent: true, opacity }),
  )
  root.add(curve)
  return curve
}
function mesh(root, geo, color, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color }))
  m.position.set(x, y, z)
  root.add(m)
  return m
}
function ring(root, r, color, tilt, opacity) {
  const points = Array.from(
    { length: 241 },
    (_, i) =>
      new T.Vector3(
        r * Math.cos((i * Math.PI) / 120),
        0,
        r * Math.sin((i * Math.PI) / 120),
      ),
  )
  const orbit = line(root, points, color, opacity)
  orbit.rotation.z = tilt
  const bead = mesh(orbit, new T.SphereGeometry(0.032, 10, 8), color, r)
  return orbit
}
function hero(root, world, camera) {
  camera.position.set(0, 3.8, 9.3)
  camera.lookAt(0, 0, 0)
  const crystal = new T.Group()
  root.add(crystal)
  const box = new RoundedBoxGeometry(0.95, 0.95, 0.95, 4, 0.075)
  const glass = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    forceSinglePass: true,
    vertexShader: `varying vec3 p,n,v;void main(){p=position;n=normalMatrix*normal;vec4 eye=modelViewMatrix*vec4(position,1.);v=-eye.xyz;gl_Position=projectionMatrix*eye;}`,
    fragmentShader: `varying vec3 p,n,v;
   void main(){
    vec3 a=abs(p);vec3 N=normalize(n);vec3 V=normalize(v);
    float edge=max(min(a.x,a.y),max(min(a.y,a.z),min(a.x,a.z)));
    float rim=pow(1.-abs(dot(N,V)),3.);
    vec3 R=reflect(-V,N);
    float shine=smoothstep(.86,1.,sin(R.y*6.+R.x*2.7));
    float border=smoothstep(.416,.444,edge);
    float cut=1.-smoothstep(.002,.006,abs(edge-.39));
    float fleck=step(.994,fract(sin(dot(floor(p*60.),vec3(45.34,87.33,26.8)))*2345.4));
    vec3 tint=mix(vec3(.015,.94,.76),vec3(.39,.28,1.),smoothstep(-.28,.84,R.x-R.y*.45));
    float glow=border*.72+rim*.47+cut*.4+fleck*.6;
    vec3 col=tint*(.16+.2*shine+.18*N.y+glow)+vec3(.85,1.,1.)*(pow(border,4.)*.52+rim*.27+.15*shine);
    gl_FragColor=vec4(col,.245+.52*glow+.13*shine);
   }`,
  })
  const cubes = []
  for (let x = -1; x <= 1; x++)
    for (let y = -1; y <= 1; y++)
      for (let z = -1; z <= 1; z++) {
        const cube = new T.Mesh(box, glass)
        cube.userData.origin = new T.Vector3(x, y, z)
        cubes.push(cube)
        crystal.add(cube)
      }
  mesh(crystal, new RoundedBoxGeometry(0.81, 0.81, 0.81, 3, 0.08), 0x6bffef)
  const sparks = []
  for (let i = 0; i < 1100; i++)
    sparks.push(
      new T.Vector3(
        (Math.random() - 0.5) * 8,
        (Math.random() - 0.5) * 6,
        (Math.random() - 0.5) * 5,
      ),
    )
  const stars = dots(world, sparks, 0x88ffec, 0.013, 0.62)
  const tracks = [
    ring(root, 2.77, 0x4afee1, 0.22, 0.33),
    ring(root, 3.06, 0x9784ff, -0.17, 0.37),
    ring(root, 3.32, 0x5ef7e0, 0.25, 0.13),
  ]
  const glow = document.createElement("canvas")
  glow.width = glow.height = 128
  const ctx = glow.getContext("2d"),
    g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, "#eaffff")
  g.addColorStop(0.28, "#20ffdc")
  g.addColorStop(1, "#00ffd000")
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  const light = new T.Sprite(
    new T.SpriteMaterial({
      map: new T.CanvasTexture(glow),
      transparent: true,
      blending: T.AdditiveBlending,
      depthTest: false,
      opacity: 0.6,
    }),
  )
  light.scale.setScalar(3.55)
  light.renderOrder = 10
  root.add(light)
  let separation = 1.04
  return (time) => {
    separation +=
      ((expanded ? 1.46 : 1.04) - separation) * (reduced.matches ? 1 : 0.1)
    cubes.forEach((c) =>
      c.position.copy(c.userData.origin).multiplyScalar(separation),
    )
    crystal.rotation.y = -0.63
    crystal.rotation.x = 0.1
    crystal.rotation.z = -0.105
    root.position.y = Math.sin(time * 1.1) * 0.067 + 0.15
    root.scale.setScalar(
      Math.min(0.96, camera.aspect * 1.06) * (expanded ? 0.84 : 1),
    )
    stars.rotation.y = time * 0.022 + root.rotation.y * 0.35
    tracks.forEach((o, i) => {
      o.rotation.order = "ZXY"
      o.rotation.y = time * (0.22 + i * 0.1) + i * 2
    })
    light.material.opacity = 0.56 + 0.07 * Math.sin(time * 2)
  }
}

function spherePoint(lon, lat, r) {
  const a = (lon * Math.PI) / 180,
    b = (lat * Math.PI) / 180
  return new T.Vector3(
    Math.sin(a) * Math.cos(b) * r,
    Math.sin(b) * r,
    Math.cos(a) * Math.cos(b) * r,
  )
}
function globe(root, world, camera) {
  camera.position.z = 8
  mesh(root, new T.SphereGeometry(1.69, 48, 36), 0x071921)
  const pts = []
  land.forEach((poly) =>
    poly.forEach(([lon, lat]) => pts.push(spherePoint(lon, lat, 1.72))),
  )
  dots(root, pts, 0x6fffe0, 0.022)
  const wire = mesh(root, new T.SphereGeometry(1.71, 36, 22), 0x173943)
  wire.material.wireframe = true
  const nodes = [
    [-53, 8],
    [30, 53],
    [60, -15],
  ].map(([a, b]) => spherePoint(a, b, 1.75))
  const markers = nodes.map((p) => {
    const m = mesh(root, new T.SphereGeometry(0.095), 0x56ffcf)
    m.position.copy(p)
    return m
  })
  const routes = nodes.map((p, i) => {
    const end = nodes[(i + 1) % 3]
    const curve = new T.QuadraticBezierCurve3(
      p,
      p.clone().add(end).normalize().multiplyScalar(3.25),
      end,
    )
    return {
      curve,
      path: line(root, curve.getPoints(50), 0x5fffe3),
      pulse: mesh(root, new T.SphereGeometry(0.053), 0xffffff),
    }
  })
  return (time, now) => {
    root.scale.setScalar(Math.min(1, camera.aspect))
    markers[0].material.color.set(modified ? 0xff4167 : 0x58ffbc)
    markers[2].material.color.set(offline ? 0x536272 : 0xa78cff)
    routes.forEach(({ curve, path, pulse }, i) => {
      path.visible = i === 0 || !offline
      pulse.visible = path.visible && now < transmitting
      pulse.position.copy(curve.getPoint((now % 950) / 950))
    })
  }
}
function city(root, world, camera) {
  camera.position.set(0, 12, 16)
  camera.lookAt(0, 0.65, 0)
  world.add(new T.HemisphereLight(0xe4f6ff, 0x8977a6, 1.8))
  const sun = new T.DirectionalLight(0xffedd3, 2.1)
  sun.position.set(-5, 9, 5)
  world.add(sun)
  const geometry = new T.BoxGeometry()
  const shapes = {
    box: geometry,
    leaf: new T.IcosahedronGeometry(0.55),
    pillar: new T.CylinderGeometry(0.5, 0.5, 1, 10),
    roof: new T.ConeGeometry(0.71, 1, 4),
  }
  shapes.roof.rotateY(Math.PI / 4)
  // Batch repeated facade and street details into a handful of draw calls.
  const batches = {},
    dummy = new T.Object3D()
  let owner = -1
  const stone = 0xd4c4a8,
    shadow = 0x142739,
    glass = 0x286681,
    ice = 0x9feafa,
    trim = 0x526576,
    green = 0x297363
  function part(x, y, z, w, h, d, color, shape = "box", lit = false) {
    const key = shape + lit
    const batch = (batches[key] ??= { shape, lit, items: [] })
    dummy.position.set(x, y, z)
    dummy.scale.set(w, h, d)
    dummy.updateMatrix()
    batch.items.push({ matrix: dummy.matrix.clone(), color, owner })
  }
  function tree(x, z, size = 1) {
    part(x, 0.31, z, 0.07, 0.5, 0.07, 0x664a33)
    part(
      x,
      0.69 * size,
      z,
      0.46 * size,
      0.68 * size,
      0.46 * size,
      green,
      "leaf",
    )
    part(
      x,
      0.85 * size,
      z,
      0.35 * size,
      0.48 * size,
      0.35 * size,
      0x599a67,
      "leaf",
    )
  }
  function car(x, z, color) {
    part(x, 0.105, z, 0.6, 0.16, 0.28, color)
    part(x, 0.23, z, 0.34, 0.11, 0.265, shadow)
    part(x, 0.29, z, 0.31, 0.03, 0.26, color)
    for (const dir of [-1, 1]) {
      part(x + dir * 0.19, 0.074, z, 0.115, 0.14, 0.302, 0x11151d)
      part(
        x + 0.3,
        0.15,
        z + dir * 0.085,
        0.018,
        0.05,
        0.06,
        0xffebb5,
        "box",
        true,
      )
    }
  }
  part(0, -0.17, 0, 13, 0.31, 8.65, shadow)
  part(0, -0.01, 0, 12.95, 0.02, 8.6, 0x293441)
  for (const x of [-3.61, 3.61])
    for (const z of [-2.46, 2.46]) {
      part(x, 0.059, z, 5.63, 0.118, 3.43, 0x8e9ba3)
      part(x, 0.125, z, 5.55, 0.02, 3.33, 0x697b87)
      for (let i = 0; i < 18; i++)
        part(x - 2.7 + i * 0.32, 0.14, z, 0.012, 0.006, 3.32, trim)
      for (let i = 0; i < 9; i++)
        part(x, 0.14, z - 1.6 + i * 0.4, 5.53, 0.005, 0.014, trim)
    }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 12; j++)
      part(s * (0.87 + 0.47 * j), 0.01, 0, 0.26, 0.01, 0.024, stone)
    for (let j = 0; j < 8; j++)
      part(0, 0.01, s * (0.89 + 0.44 * j), 0.024, 0.01, 0.22, stone)
    for (let j = -4; j <= 4; j++) {
      part(s * 1.14, 0.017, j * 0.145, 0.44, 0.01, 0.074, 0xe3eced)
      part(j * 0.155, 0.017, s * 1.1, 0.08, 0.01, 0.43, 0xe3eced)
    }
    for (const x of [-5.98, -3.22, -1.65, 1.69, 3.19, 6.06]) {
      tree(x, s * 0.99, 0.88)
      part(x, 0.18, s * 0.99, 0.42, 0.09, 0.43, 0x354956)
    }
    for (const x of [-5.5, -1.46, 1.46, 5.55]) {
      part(x, 0.72, s * 0.79, 0.036, 1.18, 0.036, shadow)
      part(x, 1.32, s * 0.68, 0.045, 0.045, 0.28, shadow)
      part(x, 1.29, s * 0.56, 0.09, 0.05, 0.18, 0xffe6a3, "box", true)
    }
  }
  const labels = [],
    pads = []
  const sites = [
    [-4.67, -2.62, 1.96, 2.79],
    [-1.99, -2.78, 1.66, 1.56],
    [3.57, -2.95, 3.76, 1.56],
    [-4.82, 2.54, 2.05, 0.96],
    [-1.95, 2.65, 1.77, 1.69],
    [2.25, 2.51, 2.23, 1.11],
    [5.04, 2.65, 1.87, 1.46],
  ]
  sites.forEach(([x, z, w, h], i) => {
    owner = i
    const depth = i === 2 ? 1.54 : 1.75,
      front = z + depth / 2
    const base = mesh(
      root,
      new T.BoxGeometry(w + 0.25, 0.055, depth + 0.26),
      0x293e51,
      x,
      0.16,
      z,
    )
    base.userData.id = i
    pads.push(base)
    const facade = [
      0x235471,
      0xd4e5e9,
      0xa7583f,
      0xddaf71,
      stone,
      0x77899a,
      0xe2d2b7,
    ][i]
    part(x, 0.2 + h / 2, z, w, h, depth, facade)
    part(x, h + 0.22, z, w + 0.08, 0.09, depth + 0.08, trim)
    part(x, h + 0.28, z, w - 0.13, 0.055, depth - 0.13, 0x84959a)
    const floors = [7, 3, 3, 1, 3, 1, 3][i]
    const columns = Math.floor(w / 0.32)
    for (let j = 0; j < floors; j++) {
      const y = 0.2 + ((j + 0.53) * h) / floors
      const pane = (h / floors) * (i === 0 ? 0.84 : 0.58)
      for (let k = 0; k < columns; k++) {
        part(
          x - w / 2 + ((k + 0.5) * w) / columns,
          y,
          z - depth / 2 - 0.012,
          (w / columns) * 0.72,
          pane,
          0.034,
          (k + j) % 5 === 0 ? 0xffdb94 : glass,
        )
        if (j === 0 && Math.abs(k - (columns - 1) / 2) < 1.15) continue
        const tint = (k + j * 3 + i) % 7 === 0 ? 0xf9cd89 : glass
        part(
          x - w / 2 + ((k + 0.5) * w) / columns,
          y,
          front + 0.011,
          (w / columns) * 0.76,
          pane,
          0.033,
          tint,
        )
      }
      for (const s of [-1, 1])
        for (let n = 0; n < 5; n++)
          part(
            x + (s * w) / 2,
            y,
            z + ((n - 2) * depth) / 5,
            0.035,
            pane,
            0.23,
            i === 5 ? trim : glass,
          )
    }
    part(x, 0.47, z - depth / 2 - 0.05, 0.4, 0.54, 0.06, trim)
    part(x, 0.77, z - depth / 2 - 0.09, 0.52, 0.06, 0.22, stone)
    part(x, 0.48, front + 0.024, 0.51, 0.56, 0.05, shadow)
    for (const dir of [-1, 1])
      part(x + dir * 0.11, 0.48, front + 0.06, 0.19, 0.49, 0.032, glass)
    part(x, 0.8, front + 0.16, 0.84, 0.057, 0.37, i === 1 ? 0x208a99 : trim)
    for (let j = 0; j < 3; j++)
      part(
        x,
        0.17,
        front + 0.13 + j * 0.105,
        0.84,
        0.135 - 0.04 * j,
        0.114,
        stone,
      )
    if (i === 0) {
      for (let k = -3; k <= 3; k++)
        part(x + k * 0.31, 1.59, front + 0.05, 0.045, 2.79, 0.065, 0x82a8b7)
      part(x, h + 0.52, z, 1.33, 0.45, 1.1, trim)
      part(x + 0.41, h + 1, z, 0.034, 0.7, 0.034, ice)
      part(x, h + 0.08, front + 0.05, w, 0.065, 0.05, 0x51ffdb, "box", true)
    } else if (i === 1) {
      part(x, 1.59, front + 0.06, 0.62, 0.62, 0.06, 0xffffff)
      part(x, 1.59, front + 0.11, 0.47, 0.14, 0.052, 0xef324a)
      part(x, 1.59, front + 0.11, 0.14, 0.47, 0.052, 0xef324a)
      car(x, -1.32, 0xffffff)
      part(x, 0.245, -1.32, 0.08, 0.05, 0.14, 0x1688ff, "box", true)
      part(x, 0.16, -1.16, 0.11, 0.05, 0.02, 0xff3054)
      part(x, 0.16, -1.16, 0.04, 0.12, 0.02, 0xff3054)
    } else if (i === 2 || i === 4) {
      const size = i === 2 ? 1.61 : w
      part(
        x,
        h + 0.42,
        z,
        size,
        0.44,
        depth + 0.14,
        i === 2 ? 0x583841 : trim,
        "roof",
      )
      for (let j = 0; j < 6; j++)
        part(
          x - size * 0.45 + size * 0.18 * j,
          0.2 + h * 0.47,
          front + 0.18,
          0.105,
          h * 0.94,
          0.105,
          stone,
          "pillar",
        )
      part(x, h + 0.12, front + 0.14, size + 0.07, 0.14, 0.48, stone)
      if (i === 2) {
        for (let j = -3; j <= 3; j++)
          part(x + j * 0.32, 0.15, -1.6, 0.29, 0.02, 0.56, green)
        for (const s of [-1, 1]) tree(x + s * 1.39, -1.7)
      } else {
        part(x, h + 1, z, 0.035, 0.87, 0.035, ice)
        part(x + 0.18, h + 1.31, z, 0.35, 0.21, 0.03, 0x34ceb6)
      }
    } else if (i === 3) {
      for (const s of [-1, 1])
        part(x + s * 0.63, 0.58, front + 0.045, 0.65, 0.63, 0.03, 0x58abbb)
      for (let j = -6; j <= 6; j++)
        part(
          x + j * 0.16,
          0.95,
          front + 0.21,
          0.16,
          0.115,
          0.47,
          j % 2 ? 0xca4638 : 0xffeed9,
        )
      for (const s of [-1, 1])
        part(x + s * 0.69, 0.28, front + 0.25, 0.45, 0.21, 0.22, green)
    } else if (i === 5) {
      for (let j = -1; j <= 1; j++) {
        part(x + j * 0.7, 0.6, front + 0.08, 0.62, 0.82, 0.16, shadow)
        for (let l = 0; l < 6; l++)
          part(
            x + j * 0.7,
            0.3 + l * 0.12,
            front + 0.174,
            0.53,
            0.105,
            0.03,
            0x9ca5a5,
          )
        part(x + j * 0.7, 0.24, front + 0.34, 0.5, 0.21, 0.27, 0xb78247)
      }
      for (let j = 0; j < 8; j++)
        part(x - 0.98 + j * 0.28, h + 0.33, z, 0.056, 0.055, depth, 0xadbcc3)
    } else {
      part(x, 1.44, front + 0.036, 0.64, 0.41, 0.09, 0x56378a)
      for (const s of [-1, 1])
        part(
          x + s * 0.081,
          1.46,
          front + 0.1,
          0.17,
          0.17,
          0.08,
          0xff98c6,
          "leaf",
        )
      part(x, 1.39, front + 0.1, 0.14, 0.14, 0.06, 0xff98c6, "leaf")
    }
    // Roof arrays and service entrances are visible from above and behind.
    if ([1, 3, 6].includes(i)) {
      part(x, h + 0.33, z + 0.31, w * 0.76, 0.045, 0.67, 0xacc5cf)
      for (let row = 0; row < 2; row++)
        for (let col = 0; col < 5; col++)
          part(x + (col - 2) * w * 0.147, h + 0.36, z + 0.15 + row * 0.32,
            w * 0.132, 0.025, 0.28, 0x24446a)
    }
    const rear = z - depth / 2
    for (const side of [-1, 1]) {
      part(x + side * (w / 2 - 0.055), h / 2 + 0.2, rear - 0.035,
        0.04, h, 0.045, 0x718994)
      part(x + side * 0.17, 0.72, rear - 0.1, 0.12, 0.035, 0.05, 0xffe6a3, "box", true)
    }
    if (i !== 4)
      for (let k = 0; k < 2; k++)
        part(x - w * 0.27 + k * 0.37, h + 0.4, z - 0.37, 0.28, 0.2, 0.35, trim)
    const label = document.createElement("canvas")
    label.width = label.height = 96
    const ctx = label.getContext("2d")
    ctx.beginPath()
    ctx.arc(48, 48, 42, 0, Math.PI * 2)
    ctx.fillStyle = "#061521"
    ctx.fill()
    ctx.strokeStyle = "#63ffdf"
    ctx.lineWidth = 4
    ctx.stroke()
    ctx.fillStyle = "#e3fffa"
    ctx.font = "bold 56px Arial"
    ctx.textAlign = "center"
    ctx.fillText(i + 1, 48, 68)
    const sign = new T.Sprite(
      new T.SpriteMaterial({
        map: new T.CanvasTexture(label),
        depthTest: false,
      }),
    )
    sign.position.set(x, h + (i === 0 ? 1.6 : 1.13), z)
    sign.userData.id = i
    sign.renderOrder = 5
    root.add(sign)
    labels.push(sign)
  })
  owner = -1
  for (const x of [-5.1, -4.24, -3.4])
    car(x, -1.42, x === -4.24 ? 0xf2bc5f : 0x5d829e)
  for (const side of [-1, 1]) {
    for (const x of [-5.64, -3.64, -1.34, 1.49, 3.64, 5.79]) {
      const z = side * 3.97
      part(x, 0.2, z, 0.58, 0.15, 0.29, 0x364855)
      for (const dx of [-0.16, 0, 0.16])
        part(x + dx, 0.34, z, 0.23, dx ? 0.25 : 0.36, 0.26,
          dx ? green : 0x72ad71, "leaf")
    }
    for (const z of [-3.6, -1.6, 1.6, 3.6]) {
      part(side * 0.68, 0.01, z, 0.14, 0.01, 0.28, shadow)
      for (let k = -2; k <= 2; k++)
        part(side * 0.68, 0.019, z + k * 0.05, 0.13, 0.01, 0.016, trim)
    }
  }
  // Bus shelter and street furniture.
  for (const x of [4.1, 5.35]) part(x, 0.51, -1.21, 0.045, 0.75, 0.045, trim)
  part(4.73, 0.91, -1.22, 1.4, 0.07, 0.46, 0x2da4ae)
  part(4.73, 0.33, -1.26, 1.2, 0.08, 0.2, 0xbc894d)

  for (const { items, shape, lit } of Object.values(batches)) {
    const material = lit
      ? new T.MeshBasicMaterial()
      : new T.MeshStandardMaterial({ roughness: 0.72 })
    const batch = new T.InstancedMesh(shapes[shape], material, items.length)
    batch.userData.owners = items.map((o) => o.owner)
    items.forEach((item, i) => {
      batch.setMatrixAt(i, item.matrix)
      batch.setColorAt(i, new T.Color(item.color))
    })
    root.add(batch)
  }
  // Share one soft light texture across the street lamps and moving headlights.
  const light = document.createElement("canvas")
  light.width = light.height = 64
  const brush = light.getContext("2d")
  const halo = brush.createRadialGradient(32, 32, 0, 32, 32, 32)
  halo.addColorStop(0, "#ffe8a6")
  halo.addColorStop(1, "#ffe8a600")
  brush.fillStyle = halo
  brush.fillRect(0, 0, 64, 64)
  const texture = new T.CanvasTexture(light)
  const plane = new T.PlaneGeometry().rotateX(-Math.PI / 2)
  function pool(parent, x, z, width, depth, intensity) {
    const glow = new T.Mesh(plane, new T.MeshBasicMaterial({
      map: texture, blending: T.AdditiveBlending, depthWrite: false,
      transparent: true, opacity: intensity,
    }))
    glow.scale.set(width, 1, depth)
    glow.position.set(x, 0.025, z)
    parent.add(glow)
    return glow
  }
  for (const z of [-0.46, 0.46])
    for (const x of [-5.5, -1.46, 1.46, 5.55])
      pool(root, x, z, 1.55, 1.15, 0.18)
  // Project each fragment onto the road, independently of camera rotation.
  const worldToCity = new T.Matrix4()
  function softenEdge(shader) {
    shader.uniforms.worldToCity = { value: worldToCity }
    shader.vertexShader = `
      uniform mat4 worldToCity;
      varying vec2 roadPosition;
    ` + shader.vertexShader.replace("#include <project_vertex>", `
      #include <project_vertex>
      roadPosition = (worldToCity * modelMatrix * vec4(transformed, 1.0)).xz;
    `)
    shader.fragmentShader = "varying vec2 roadPosition;\n" +
      shader.fragmentShader.replace("#include <opaque_fragment>", `
        vec2 remaining = vec2(6.46, 4.29) - abs(roadPosition);
        float edge = min(remaining.x / 1.48, remaining.y / 1.08);
        if (edge <= 0.0) discard;
        float solid = smoothstep(0.1, 0.96, edge);
        outgoingLight = mix(vec3(0.05, 1.0, 0.8), outgoingLight, solid);
        diffuseColor.a *= solid;
        #include <opaque_fragment>
      `)
  }
  // Sample a fixed cloud inside each vehicle. Its path reverses on entry.
  const pixel = new T.BoxGeometry(1, 1, 1)
  const transform = new T.Object3D()
  function fragments(car, length, height, limit, span) {
    const count = 48
    const cloud = new T.InstancedMesh(pixel, new T.MeshBasicMaterial({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    }), count)
    cloud.frustumCulled = false
    cloud.renderOrder = 2
    car.add(cloud)
    const points = Array.from({ length: count }, (_, j) => {
      cloud.setColorAt(j, new T.Color([0x45ffdb, 0x31caff, 0xcdfff9][j % 3]))
      return [(j / count - 0.5) * length, (j * 0.618034) % 1,
        (j * 0.414214) % 1 - 0.5]
    })
    return (distance) => {
      cloud.visible = Math.abs(distance) > limit - span - length / 2
      if (!cloud.visible) return
      points.forEach(([x, h, z], j) => {
        const f = T.MathUtils.smoothstep(Math.abs(distance + x), limit - span, limit + 0.14)
        const strength = Math.sin(Math.PI * f)
        transform.position.set(x + Math.sign(distance) * f * h * 0.42,
          0.08 + h * height + f * f * (0.32 + h), z * (0.32 + f * 0.96))
        transform.scale.setScalar(strength * (0.032 + h * 0.044))
        transform.rotation.set(f * 3, j, f * 5)
        transform.updateMatrix()
        cloud.setMatrixAt(j, transform.matrix)
      })
      cloud.instanceMatrix.needsUpdate = true
    }
  }
  const cars = Array.from({ length: 8 }, (_, i) => {
    const car = new T.Group()
    const vertical = i % 2 === 1,
      dir = i % 4 < 2 ? 1 : -1
    const bus = i === 1,
      truck = i === 4 || i === 7
    const length = bus ? 1.26 : truck ? 1.02 : i === 6 ? 0.79 : 0.69
    const tint = [
      0x59dcca, 0xffbd51, 0xef6852, 0x7487ee, 0x4785ae, 0xe6edf7, 0xefa939,
      0x9384aa,
    ][i]
    const wheels = []
    function piece(shape, color, x, y, z, glow = false) {
      const mat = glow
        ? new T.MeshBasicMaterial({ color })
        : new T.MeshStandardMaterial({ color, roughness: 0.48 })
      const item = new T.Mesh(shape, mat)
      item.position.set(x, y, z)
      car.add(item)
      return item
    }
    function box(w, h, d, color, x, y, z, glow) {
      return piece(new T.BoxGeometry(w, h, d), color, x, y, z, glow)
    }
    box(length, 0.15, 0.32, tint, 0, 0.15, 0)
    if (truck) {
      box(0.63, 0.39, 0.35, 0xd9e2ef, -0.19, 0.33, 0)
      box(0.34, 0.24, 0.31, tint, 0.33, 0.31, 0)
      box(0.32, 0.13, 0.32, shadow, 0.35, 0.34, 0)
    } else if (bus) {
      box(length, 0.34, 0.34, tint, 0, 0.32, 0)
      for (let j = 0; j < 6; j++)
        box(0.174, 0.18, 0.35, shadow, j * 0.204 - 0.51, 0.345, 0)
      box(0.03, 0.18, 0.31, glass, 0.63, 0.345, 0)
      box(1.25, 0.04, 0.35, ice, 0, 0.51, 0)
    } else {
      piece(
        new RoundedBoxGeometry(length * 0.63, 0.185, 0.294, 2, 0.057),
        shadow,
        -0.025,
        0.263,
        0,
      )
      box(length * 0.47, 0.026, 0.26, tint, -0.03, 0.358, 0)
      box(0.036, 0.16, 0.3, tint, -0.035, 0.274, 0)
    }
    for (const s of [-1, 1]) {
      box(0.025, 0.055, 0.086, 0xfff5bb, length / 2, 0.165, s * 0.104, true)
      box(0.025, 0.056, 0.075, 0xff263c, -length / 2, 0.165, s * 0.105, true)
      for (const axle of [-1, 1]) {
        const wheel = piece(
          new T.CylinderGeometry(0.085, 0.085, 0.055, 16).rotateX(Math.PI / 2),
          0x11151c,
          axle * length * 0.327,
          0.093,
          s * 0.16,
        )
        mesh(wheel, new T.BoxGeometry(0.09, 0.03, 0.061), 0xd6e0e9)
        wheels.push(wheel)
      }
    }
    const beam = pool(car, length / 2 + 0.28, 0, 0.88, 0.5, 0.46)
    car.rotation.y = vertical ? (-dir * Math.PI) / 2 : dir < 0 ? Math.PI : 0
    const materials = []
    car.traverse((part) => {
      if (!part.material) return
      part.material.onBeforeCompile = softenEdge
      part.material.transparent = true
      if (part !== beam) materials.push(part.material)
    })
    const dissolve = fragments(car, length, bus ? 0.44 : 0.31,
      vertical ? 4.29 : 6.46, vertical ? 1.08 : 1.48)
    root.add(car)
    return (time) => {
      const period = 12
      const phase =
        (time + 1.4 + (vertical ? 3 : 0) + (i >= 4 ? period / 2 : 0)) % period
      // Both axes cross in alternating three-second windows.
      const distance = (phase - period / 2) * (vertical ? 0.87 : 1.22)
      const opacity =
        1 -
        T.MathUtils.smoothstep(
          Math.abs(distance),
          vertical ? 3.99 : 6.16,
          vertical ? 5.08 : 7.24,
        )
      car.visible = opacity > 0
      dissolve(distance)
      car.position.set(
        vertical ? -0.34 * dir : distance * dir,
        0,
        vertical ? distance * dir : 0.34 * dir,
      )
      wheels.forEach((w) => (w.rotation.z = -distance / 0.085))
      beam.material.opacity = 0.46 * opacity
      for (const material of materials) material.opacity = opacity
    }
  })

  return (time) => {
    root.rotation.y -= 0.21
    root.scale.setScalar(Math.min(0.97, camera.aspect * 0.72))
    labels.forEach((label, i) => {
      label.scale.setScalar(
        (i === activeBuilding ? 0.83 : 0.68) *
          Math.max(1, 1.32 / camera.aspect),
      )
      pads[i].material.color.set(i === activeBuilding ? 0x4effce : 0x33465a)
    })
    root.updateWorldMatrix(true, false)
    worldToCity.copy(root.matrixWorld).invert()
    cars.forEach((update) => update(time))
  }
}
function quantumScene(root, world, camera) {
  camera.position.z = 8.5
  const lattice = []
  for (let a = -5; a <= 5; a++)
    for (let b = -5; b <= 5; b++)
      for (let c = -5; c <= 5; c++)
        lattice.push(new T.Vector3(a, b, c).multiplyScalar(0.27))
  const q = dots(root, lattice, 0xbd9aff, 0.047)
  const rings = Array.from({ length: 13 }, (_, i) =>
    ring(root, 1.85, 0xb38cff, i * 0.24, 0.44),
  )
  return (time) => {
    root.rotation.y += time * 0.21 + 0.4
    root.rotation.x += 0.3
    q.visible = !!quantumMode
    rings.forEach((r, i) => {
      r.visible = !quantumMode
      r.rotation.y = time * 0.035 * (i + 1)
    })
  }
}
const builders = { hero, globe, city, quantum: quantumScene }
