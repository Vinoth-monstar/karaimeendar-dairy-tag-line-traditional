/** Browser-only bottle renderer. Loaded by MilkHero after hydration; no platform dependencies. */
import { logo } from '@/data/products'
import type { Language } from '@/data/storefront-language'
import { milkFlavours, flavoursFor } from '@/data/milk-flavours'
import type { MilkFlavour } from '@/data/milk-flavours'

type Vec3 = [number, number, number]
type Matrix = Float32Array
type Mesh = { buffer: WebGLBuffer; count: number }

const vertexShader = `
attribute vec3 aPosition;
attribute vec3 aNormal;
attribute vec2 aUv;
uniform mat4 uModel;
uniform mat4 uProjection;
uniform float uTime;
uniform float uFlow;
uniform float uWobble;
varying vec3 vNormal;
varying vec3 vPosition;
varying vec2 vUv;
void main() {
  vec3 p = aPosition;
  p.x += sin(p.y * 4.0 + uTime * 2.3) * 0.045 * uFlow;
  p.x += uWobble * (0.4 + 0.28 * sin(p.y * 3.0 + aUv.x * 4.0));
  p.y += uFlow * 0.024 * sin(p.x * 4.0 + uTime * 2.0);
  vec4 world = uModel * vec4(p, 1.0);
  vPosition = world.xyz;
  vNormal = normalize(mat3(uModel) * aNormal);
  vUv = aUv;
  gl_Position = uProjection * world;
}`

const fragmentShader = `
precision highp float;
uniform vec3 uColour;
uniform sampler2D uTexture;
uniform float uTextured;
uniform float uGloss;
uniform float uReveal;
uniform float uRibs;
varying vec3 vNormal;
varying vec3 vPosition;
varying vec2 vUv;
void main() {
  if (uReveal < 0.999 && vUv.y > uReveal) discard;
  vec3 n = normalize(vNormal);
  vec3 view = normalize(vec3(0.0, 0.4, 7.5) - vPosition);
  if (dot(n, view) < 0.0) n = -n;
  vec3 key = normalize(vec3(-3.0, 5.0, 5.0) - vPosition);
  vec3 fill = normalize(vec3(4.0, 1.0, 2.0) - vPosition);
  vec3 base = uColour * mix(vec3(1.0), texture2D(uTexture, vUv).rgb, uTextured);
  float diffuse = max(dot(n, key), 0.0);
  float bounce = max(dot(n, fill), 0.0);
  float highlight = pow(max(dot(n, normalize(key + view)), 0.0), 76.0);
  float rim = pow(1.0 - max(dot(n, view), 0.0), 3.0);
  vec3 reflected = reflect(-view, n);
  float softbox = exp(-pow(abs(reflected.x + .54) * 6.0, 2.0)) + .62 * exp(-pow(abs(reflected.x - .83) * 7.0, 2.0));
  float ribs = uRibs * (.075 + .075 * cos(vUv.x * 490.0));
  float studioShade = smoothstep(-.9,.75,n.y * .50 - n.x * .48 + n.z * .25);
  vec3 colour = base * (vec3(.62,.61,.59) + .17 * studioShade + .145 * diffuse + .07 * bounce - ribs);
  colour += uGloss * (vec3(1.0,.99,.97) * (highlight * .38 + softbox * .11) + vec3(.92,.94,.96) * rim * .14);
  gl_FragColor = vec4(colour, 1.0);
}`

function normalise(v: Vec3): Vec3 {
  const length = Math.hypot(...v) || 1
  return v.map((n) => n / length) as Vec3
}

function multiply(a: Matrix, b: Matrix): Matrix {
  const out = new Float32Array(16)
  for (let column = 0; column < 4; column++) {
    for (let row = 0; row < 4; row++) {
      for (let k = 0; k < 4; k++) out[column * 4 + row] += a[k * 4 + row] * b[column * 4 + k]
    }
  }
  return out
}

function model(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx): Matrix {
  const [cx, cy, cz, ax, ay, az] = [Math.cos(rx), Math.cos(ry), Math.cos(rz), Math.sin(rx), Math.sin(ry), Math.sin(rz)]
  const rotationX = new Float32Array([1, 0, 0, 0, 0, cx, ax, 0, 0, -ax, cx, 0, 0, 0, 0, 1])
  const rotationY = new Float32Array([cy, 0, -ay, 0, 0, 1, 0, 0, ay, 0, cy, 0, 0, 0, 0, 1])
  const rotationZ = new Float32Array([cz, az, 0, 0, -az, cz, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])
  const scale = new Float32Array([sx, 0, 0, 0, 0, sy, 0, 0, 0, 0, sz, 0, x, y, z, 1])
  return multiply(scale, multiply(rotationZ, multiply(rotationY, rotationX)))
}

function projection(aspect: number): Matrix {
  const narrow = aspect < 1
  const f = (narrow ? Math.min(.83, aspect * 1.19) : 1) / Math.tan(0.61 / 2)
  const perspective = new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, -1.002, -1, 0, 0, -0.2002, 0])
  return multiply(perspective, model(0, narrow ? -.58 : 0, -7.6, 0.075))
}

/** Tessellated surfaces use position, normal, UV (8 floats per vertex). */
function surface(rows: number, columns: number, sample: (v: number, u: number) => number[]): Float32Array {
  const grid = Array.from({ length: rows + 1 }, (_, row) =>
    Array.from({ length: columns + 1 }, (_, column) => sample(row / rows, column / columns)))
  const vertices = new Float32Array(rows * columns * 6 * 8)
  let offset = 0
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const a = grid[row][column], b = grid[row + 1][column]
      const c = grid[row + 1][column + 1], d = grid[row][column + 1]
      for (const corner of [a, b, c, a, c, d]) {
        vertices.set(corner, offset)
        offset += 8
      }
    }
  }
  return vertices
}

function lathe(profile: [number, number][], segments = 80): Float32Array {
  return surface(profile.length - 1, segments, (v, u) => {
    const i = Math.round(v * (profile.length - 1))
    const [y, radius] = profile[i]
    const previous = profile[Math.max(0, i - 1)]
    const next = profile[Math.min(profile.length - 1, i + 1)]
    const slope = (next[1] - previous[1]) / (next[0] - previous[0] || 0.001)
    const angle = (u - 0.5) * Math.PI * 2
    const normal = normalise([Math.sin(angle), -slope, Math.cos(angle)])
    return [Math.sin(angle) * radius, y, Math.cos(angle) * radius, ...normal, u, (y + 1.5) / 3]
  })
}

// Orient each sheet from the tangents of its actual curved surface.
function sheet(rows: number, columns: number, point: (v: number, u: number) => Vec3) {
  return surface(rows, columns, (v, u) => {
    const p = point(v, u)
    const a = point(v + .0002, u), b = point(v, u + .0002)
    const dx = a[0] - p[0], dy = a[1] - p[1], dz = a[2] - p[2]
    const ex = b[0] - p[0], ey = b[1] - p[1], ez = b[2] - p[2]
    return [...p, ...normalise([dy * ez - dz * ey, dz * ex - dx * ez, dx * ey - dy * ex]), u, v]
  })
}

function progress(elapsed: number, start: number, duration: number) {
  return Math.max(0, Math.min(1, (elapsed - start) / duration))
}

function rgb(hex: string): Vec3 {
  return [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255) as Vec3
}

export function createMilkScene(canvas: HTMLCanvasElement, onUnavailable: () => void, language: Language = 'en') {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, powerPreference: 'low-power', premultipliedAlpha: false })
  if (!gl) throw new Error('3D context unavailable')
  const maxPixelRatio = window.matchMedia('(pointer: coarse)').matches ? 1.5 : 1.75

  const buffers: WebGLBuffer[] = []
  const shaders: WebGLShader[] = []
  const program = gl.createProgram()
  const texture = gl.createTexture()
  if (!program || !texture) {
    if (program) gl.deleteProgram(program)
    if (texture) gl.deleteTexture(texture)
    throw new Error('3D resources unavailable')
  }

  function release() {
    buffers.forEach((buffer) => gl!.deleteBuffer(buffer))
    shaders.forEach((shader) => gl!.deleteShader(shader))
    gl!.deleteTexture(texture)
    gl!.deleteProgram(program)
  }

  try {
    for (const [type, source] of [[gl.VERTEX_SHADER, vertexShader], [gl.FRAGMENT_SHADER, fragmentShader]] as const) {
      const shader = gl.createShader(type)
      if (!shader) throw new Error('3D shader unavailable')
      shaders.push(shader)
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error('3D shader could not compile')
      gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('3D program could not link')
  } catch (error) {
    release()
    throw error
  }

  gl.useProgram(program)
  gl.enable(gl.DEPTH_TEST)
  gl.clearColor(0, 0, 0, 0)
  const attributes = ['aPosition', 'aNormal', 'aUv'].map((name) => gl.getAttribLocation(program, name))
  const uniforms = Object.fromEntries(['uModel', 'uProjection', 'uTime', 'uFlow', 'uColour', 'uTexture', 'uTextured', 'uGloss', 'uReveal', 'uRibs', 'uWobble'].map((name) => [name, gl.getUniformLocation(program, name)]))

  function mesh(data: Float32Array): Mesh {
    const buffer = gl!.createBuffer()
    if (!buffer) throw new Error('3D mesh unavailable')
    buffers.push(buffer)
    gl!.bindBuffer(gl!.ARRAY_BUFFER, buffer)
    gl!.bufferData(gl!.ARRAY_BUFFER, data, gl!.STATIC_DRAW)
    return { buffer, count: data.length / 8 }
  }

  let body: Mesh, cap: Mesh, rim: Mesh, stream: Mesh, splash: Mesh, curl: Mesh, droplet: Mesh
  try {
    body = mesh(lathe([
      [-1.5, 0.02], [-1.49, 0.42], [-1.46, 0.52], [-1.38, 0.57], [-1.27, 0.585],
      [-0.9, 0.59], [-0.3, 0.59], [0.35, 0.585], [0.65, 0.57], [0.8, 0.53],
      [0.95, 0.43], [1.08, 0.32], [1.19, 0.275], [1.4, 0.275], [1.44, 0.29], [1.48, 0.02],
    ]))
    cap = mesh(lathe([[1.38,.01], [1.38,.304], [1.4,.322], [1.44,.324], [1.455,.314],
      [1.47,.329], [1.62,.329], [1.65,.304], [1.66,.26], [1.661,.001]]))
    rim = mesh(lathe([[1.22,.275], [1.235,.29], [1.26,.295], [1.275,.277], [1.3,.282], [1.32,.31], [1.35,.31], [1.37,.278]]))
    stream = mesh(sheet(65, 24, (v, u) => {
      const angle = u * Math.PI * 2 + 4.5 * v
      const radius = .087 + .048 * Math.sin(v * 7.1) ** 2 + .12 * v ** 7
      return [.69 + .42 * Math.sin(v * 8.4 - 1.2) + Math.cos(angle) * radius,
        3.75 - v * 5.38, -.55 + .22 * Math.sin(v * 7) + Math.sin(angle) * radius * .72]
    }))
    splash = mesh(sheet(30, 160, (v, u) => {
      const a = u * Math.PI * 2
      const peaks = (.5 + .5 * Math.sin(a * 9 + 1.4 * Math.sin(a * 3))) ** 3
      const wave = .13 * Math.cos(3 * a) + .085 * Math.sin(7 * a + .6)
      const radius = .19 + v * (1.21 + wave) + Math.sin(Math.PI * v) * .27 + v ** 2 * peaks * .17
      const lip = (.13 + .44 * peaks + .12 * Math.cos(a * 3)) * v ** 3
      return [Math.cos(a) * radius * 1.16, .068 * Math.sin(a * 6 + v * 8) * v + lip, Math.sin(a) * radius * .84]
    }))
    // A closed, tapering cross section curls out of the impact pool and back toward the bottle.
    curl = mesh(sheet(64, 26, (v, u) => {
      const a = u * 2 * Math.PI
      const arc = -1.54 + 3.82 * v
      const taper = (.12 + .88 * Math.min(1, v * 6)) * (.055 + .945 * (1 - v ** 1.6))
      const w = (.115 + .04 * Math.sin(v * 9)) * taper
      const ridge = 1 + .20 * Math.sin(a * 4 + v * 15)
      const r = .43 + .03 * Math.sin(v * 16) + Math.cos(a) * w * ridge
      return [1.02 + .22 * Math.sin(v * 2.6) + Math.cos(arc) * r, .56 + Math.sin(arc) * (r + .15),
        -.12 + .26 * Math.sin(v * 4.5) + Math.sin(a) * w * 1.8]
    }))
    droplet = mesh(surface(12, 16, (v, u) => {
      const angle = u * Math.PI * 2, phi = v * Math.PI
      const p: Vec3 = [Math.sin(phi) * Math.cos(angle), Math.cos(phi), Math.sin(phi) * Math.sin(angle)]
      return [...p, ...p, u, v]
    }))
  } catch (error) {
    release()
    throw error
  }

  const label = document.createElement('canvas')
  label.width = label.height = 1024
  const context = label.getContext('2d')
  if (!context) { release(); throw new Error('Bottle label unavailable') }
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
  gl.uniform1i(uniforms.uTexture, 0)

  let flavour: MilkFlavour = 'cow'
  let alive = true, motion = false, visible = true, frame = 0, time = 0, previous = 0, elapsed = 0
  let pointerX = 0, pointerY = 0, tiltX = 0, tiltY = 0

  let size = 1, targetSize = 1, wobble = 0, velocity = 0
  const seal = new Image()
  function paintLabel() {
    const c = context!
    const current = flavoursFor(language)[flavour]
    c.fillStyle = current.milk
    c.fillRect(0, 0, 1024, 1024)
    c.fillStyle = '#26333c'
    c.textAlign = 'center'
    if (seal.complete && seal.naturalWidth) {
      c.save()
      c.beginPath()
      c.ellipse(512, 452, 77, 96, 0, 0, Math.PI * 2)
      c.clip()
      c.globalCompositeOperation = 'multiply'
      c.drawImage(seal, 435, 356, 154, 192)
      c.restore()
    }
    c.font = 'bold 34px Georgia, serif'; c.fillText('Karaimeendar', 512, 606)
    c.font = '700 17px sans-serif'; c.fillText(language === 'ta' ? 'பால் பண்ணை' : 'D  A  I  R  Y', 512, 637)
    c.fillRect(448, 656, 128, 2)
    c.font = 'bold 33px sans-serif'; c.fillText(current.name.toUpperCase(), 512, 716)
    c.font = '600 15px sans-serif'; c.fillText(language === 'ta' ? 'தஞ்சாவூர்' : 'T H A N J A V U R', 512, 768)
    gl!.bindTexture(gl!.TEXTURE_2D, texture)
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, label)
  }

  function draw(object: Mesh, transform: Matrix, colour: Vec3, textured = false, flow = 0, gloss = 0.65, reveal = 1, ribs = 0) {
    gl!.bindBuffer(gl!.ARRAY_BUFFER, object.buffer)
    for (const [i, size, offset] of [[0, 3, 0], [1, 3, 12], [2, 2, 24]]) {
      gl!.enableVertexAttribArray(attributes[i])
      gl!.vertexAttribPointer(attributes[i], size, gl!.FLOAT, false, 32, offset)
    }
    gl!.uniformMatrix4fv(uniforms.uModel, false, transform)
    gl!.uniform3fv(uniforms.uColour, colour)
    gl!.uniform1f(uniforms.uTextured, textured ? 1 : 0)
    gl!.uniform1f(uniforms.uFlow, flow)
    gl!.uniform1f(uniforms.uGloss, gloss)
    gl!.uniform1f(uniforms.uReveal, reveal)
    gl!.uniform1f(uniforms.uRibs, ribs)
    gl!.drawArrays(gl!.TRIANGLES, 0, object.count)
  }

  function requestFrame() {
    if (alive && visible && !document.hidden && !frame) frame = requestAnimationFrame(render)
  }

  function render(now: number) {
    frame = 0
    if (!alive || !visible || document.hidden) return
    const seconds = previous ? (now - previous) / 1000 : 0
    const delta = Math.min(seconds, .05)
    previous = now
    if (motion) {
      time += seconds
      // Keep the pour visible even when the first GPU frame stalls on shader compilation.
      elapsed += Math.min(seconds, .08)
      velocity += (-wobble * 110 - velocity * 9) * delta
      wobble += velocity * delta
    }
    const ease = motion ? 1 - Math.exp(-delta * 6) : 1
    size += (targetSize - size) * ease
    tiltX += (pointerX - tiltX) * ease
    tiltY += (pointerY - tiltY) * ease
    const ratio = Math.min(window.devicePixelRatio || 1, maxPixelRatio)
    const width = Math.round(canvas.clientWidth * ratio), height = Math.round(canvas.clientHeight * ratio)
    if (!width || !height) return
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height }
    gl!.viewport(0, 0, width, height)
    gl!.clear(gl!.COLOR_BUFFER_BIT | gl!.DEPTH_BUFFER_BIT)
    gl!.uniformMatrix4fv(uniforms.uProjection, false, projection(width / height))
    gl!.uniform1f(uniforms.uTime, time)
    const milk = rgb(milkFlavours[flavour].milk)
    const t = motion ? elapsed : 3
    const pour = progress(t, .14, .72)
    const impact = progress(t, .70, .52)
    const spread = 1 - (1 - impact) ** 3
    const rise = progress(t, .47, .96)
    const settle = (1 - rise) ** 3
    const scale = size * .99
    gl!.uniform1f(uniforms.uWobble, wobble)
    if (pour > 0) draw(stream, model(), milk, false, 1, .96, pour)
    if (pour > 0 && pour < 1) draw(droplet, model(.69 + .42 * Math.sin(pour * 8.4 - 1.2), 3.75 - pour * 5.38,
      -.55 + .22 * Math.sin(pour * 7), 0, 0, 0, .16, .2, .13), milk)
    if (impact > 0) {
      const floor = -1.56
      const swelling = .18 + spread * .82
      draw(splash, model(0, floor, 0, 0, Math.sin(time * .5) * .025, 0,
        swelling, spread * (1 + .27 * Math.sin(impact * Math.PI)), swelling), milk, false, .38, .95)
      draw(curl, model(0, floor, -.13, 0, -.10, 0, swelling, spread * 1.34, swelling), milk, false, .34, 1)
      draw(curl, model(0, floor, .14, 0, Math.PI + .10, .035, swelling * .99, spread * .96, swelling), milk, false, .32, 1)
      for (let i = 0; i < 12; i++) {
        const side = i % 2 ? 1 : -1
        const arc = -.9 + (i / 12) * 3.28
        const radius = .58 + Math.sin(i * 5.9) * .09
        const x = side * (1.27 + Math.cos(arc) * radius)
        const y = (.6 + Math.sin(arc) * (.3 + radius)) * (side === 1 ? 1.34 : .99)
        const bead = (.019 + .019 * (1 + Math.sin(5 * i))) * spread
        draw(droplet, model(x * swelling, floor + y * spread + .04 * Math.sin(time + i), .12 * Math.cos(i),
          0, 0, side * arc, bead, bead * 1.27, bead), milk)
      }
      for (let i = 0; i < 19; i++) {
        const a = i * 2.399
        const rhythm = .5 + .5 * Math.sin(i * 7.16)
        const bob = Math.sin(time * 1.2 + i) * .047
        const radius = (.86 + rhythm * .82) * swelling
        const bead = (.025 + rhythm * .041) * spread
        draw(droplet, model(Math.cos(a) * radius, floor + spread * (.25 + rhythm ** 2 * .82 + bob),
          Math.sin(a) * radius * .8, .12, 0, -.45 * Math.cos(a), bead, bead * 1.45, bead), milk, false, 0, .93)
      }
    }
    if (rise > 0) {
      const y = -1.45 + 1.50 * scale - 4.6 * settle + .14 * Math.sin(rise * Math.PI * 2) * (1 - rise)
      const bottle = model(tiltX * .035, y, 0, -.04 + tiltY * .055,
        -.035 + tiltX * .29 + Math.sin(time * .44) * .045 - settle * .72,
        -.022 + settle * .42 + wobble * .32, scale)
      draw(body, bottle, [1,1,1], true, 0, .73)
      draw(rim, bottle, [.81,.85,.83], false, 0, .95)
      draw(cap, bottle, flavour === 'cow' ? [.13,.18,.23] : rgb(milkFlavours[flavour].colour), false, 0, .6, 1, 1)
    }
    if (motion) requestFrame()
  }

  const resize = new ResizeObserver(requestFrame)
  resize.observe(canvas)
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    previous = 0
    if (visible) requestFrame()
    else { cancelAnimationFrame(frame); frame = 0 }
  }, { rootMargin: '40px' })
  observer.observe(canvas)
  const visibility = () => { previous = 0; requestFrame() }
  const pointer = (event: PointerEvent) => {
    if (!motion || event.pointerType !== 'mouse') return
    const bounds = canvas.getBoundingClientRect()
    const lastX = pointerX
    pointerX = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1))
    velocity = Math.max(-2.2, Math.min(2.2, velocity + (pointerX - lastX) * 4.6))
    pointerY = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1))
    requestFrame()
  }
  const leave = () => { pointerX = pointerY = 0; requestFrame() }
  const lost = (event: Event) => { event.preventDefault(); alive = false; cancelAnimationFrame(frame); onUnavailable() }
  const stage = canvas.closest<HTMLElement>('.milk-hero') ?? canvas
  document.addEventListener('visibilitychange', visibility)
  stage.addEventListener('pointermove', pointer)
  stage.addEventListener('pointerleave', leave)
  canvas.addEventListener('webglcontextlost', lost)
  seal.onload = () => { if (alive) { paintLabel(); requestFrame() } }
  seal.crossOrigin = 'anonymous'
  seal.src = logo
  paintLabel()
  requestFrame()

  return {
    setFlavour(next: MilkFlavour) {
      if (!alive || flavour === next) return
      flavour = next
      elapsed = 0
      paintLabel()
      requestFrame()
    },
    setVolume(litres: number) {
      targetSize = litres === 1 ? 1 : litres === 2 ? 1.13 : .79
      requestFrame()
    },
    setMotion(next: boolean) {
      motion = next
      previous = 0
      if (!next) { pointerX = pointerY = tiltX = tiltY = velocity = wobble = 0; elapsed = 3; cancelAnimationFrame(frame); frame = 0 }
      requestFrame()
    },
    dispose() {
      alive = false
      cancelAnimationFrame(frame)
      resize.disconnect()
      observer.disconnect()
      document.removeEventListener('visibilitychange', visibility)
      stage.removeEventListener('pointermove', pointer)
      stage.removeEventListener('pointerleave', leave)
      canvas.removeEventListener('webglcontextlost', lost)
      release()
    },
  }
}
