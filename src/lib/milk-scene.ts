/** Browser-only bottle renderer. Loaded by MilkHero after hydration; no platform dependencies. */
import { milkFlavours } from '@/data/milk-flavours'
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
varying vec3 vNormal;
varying vec3 vPosition;
varying vec2 vUv;
void main() {
  vec3 p = aPosition;
  p.x += sin(p.y * 4.0 + uTime * 2.3) * 0.045 * uFlow;
  vec4 world = uModel * vec4(p, 1.0);
  vPosition = world.xyz;
  vNormal = normalize(mat3(uModel) * aNormal);
  vUv = aUv;
  gl_Position = uProjection * world;
}`

const fragmentShader = `
precision mediump float;
uniform vec3 uColour;
uniform sampler2D uTexture;
uniform float uTextured;
uniform float uGloss;
varying vec3 vNormal;
varying vec3 vPosition;
varying vec2 vUv;
void main() {
  vec3 n = normalize(vNormal);
  vec3 view = normalize(vec3(0.0, 0.4, 7.5) - vPosition);
  vec3 key = normalize(vec3(-3.0, 5.0, 5.0) - vPosition);
  vec3 fill = normalize(vec3(4.0, 1.0, 2.0) - vPosition);
  vec3 base = uColour * mix(vec3(1.0), texture2D(uTexture, vUv).rgb, uTextured);
  float diffuse = max(dot(n, key), 0.0);
  float bounce = max(dot(n, fill), 0.0);
  float highlight = pow(max(dot(n, normalize(key + view)), 0.0), 76.0);
  float rim = pow(1.0 - max(dot(n, view), 0.0), 3.0);
  vec3 colour = base * (0.68 + 0.28 * diffuse + 0.12 * bounce);
  colour += vec3(1.0) * highlight * uGloss + vec3(0.72, 0.81, 1.0) * rim * 0.15 * uGloss;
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
  const f = 1 / Math.tan(0.61 / 2)
  const perspective = new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, -1.002, -1, 0, 0, -0.2002, 0])
  return multiply(perspective, model(0, 0, -7.6, 0.075))
}

/** Tessellated surfaces use position, normal, UV (8 floats per vertex). */
function surface(rows: number, columns: number, sample: (v: number, u: number) => number[]): Float32Array {
  const vertices: number[] = []
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const a = sample(row / rows, column / columns)
      const b = sample((row + 1) / rows, column / columns)
      const c = sample((row + 1) / rows, (column + 1) / columns)
      const d = sample(row / rows, (column + 1) / columns)
      vertices.push(...a, ...b, ...c, ...a, ...c, ...d)
    }
  }
  return new Float32Array(vertices)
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

function rgb(hex: string): Vec3 {
  return [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255) as Vec3
}

export function createMilkScene(canvas: HTMLCanvasElement, onUnavailable: () => void) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, powerPreference: 'low-power', premultipliedAlpha: false })
  if (!gl) throw new Error('3D context unavailable')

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
  const uniforms = Object.fromEntries(['uModel', 'uProjection', 'uTime', 'uFlow', 'uColour', 'uTexture', 'uTextured', 'uGloss'].map((name) => [name, gl.getUniformLocation(program, name)]))

  function mesh(data: Float32Array): Mesh {
    const buffer = gl!.createBuffer()
    if (!buffer) throw new Error('3D mesh unavailable')
    buffers.push(buffer)
    gl!.bindBuffer(gl!.ARRAY_BUFFER, buffer)
    gl!.bufferData(gl!.ARRAY_BUFFER, data, gl!.STATIC_DRAW)
    return { buffer, count: data.length / 8 }
  }

  let body: Mesh, cap: Mesh, rim: Mesh, stream: Mesh, splash: Mesh, droplet: Mesh
  try {
    body = mesh(lathe([
      [-1.5, 0.02], [-1.49, 0.42], [-1.46, 0.52], [-1.38, 0.57], [-1.27, 0.585],
      [-0.9, 0.59], [-0.3, 0.59], [0.35, 0.585], [0.65, 0.57], [0.8, 0.53],
      [0.95, 0.43], [1.08, 0.32], [1.19, 0.275], [1.4, 0.275], [1.44, 0.29], [1.48, 0.02],
    ]))
    const capProfile: [number, number][] = [[1.38, 0.01], [1.38, 0.307], [1.42, 0.325]]
    for (let i = 0; i < 12; i++) capProfile.push([1.43 + i * 0.017, i % 2 ? 0.323 : 0.332])
    capProfile.push([1.64, 0.315], [1.67, 0.28], [1.67, 0.01])
    cap = mesh(lathe(capProfile))
    rim = mesh(lathe([[1.29, 0.274], [1.3, 0.3], [1.33, 0.3], [1.35, 0.274]]))
    stream = mesh(surface(64, 12, (v, u) => {
      const angle = u * Math.PI * 2
      const x = 0.7 + Math.sin(v * 7.5) * 0.48
      const y = 3.4 - v * 5.1
      const radius = 0.075 + Math.sin(v * 12) * 0.02 + v * 0.025
      return [x + Math.cos(angle) * radius, y, -0.7 + Math.sin(angle) * radius, Math.cos(angle), 0, Math.sin(angle), u, v]
    }))
    splash = mesh(surface(10, 96, (v, u) => {
      const a = u * Math.PI * 2
      const radius = 0.58 + v * (0.94 + Math.sin(a * 7) * 0.12)
      const height = Math.pow(v, 5) * (0.08 + Math.pow((Math.sin(a * 7) + 1) / 2, 6) * 0.34)
      return [Math.cos(a) * radius, -1.7 + height, Math.sin(a) * radius, Math.cos(a) * v * 0.3, 1, Math.sin(a) * v * 0.3, u, v]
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
  let alive = true, motion = false, visible = true, frame = 0, time = 0, previous = 0, turn = 0
  let pointerX = 0, pointerY = 0, tiltX = 0, tiltY = 0

  function paintLabel() {
    const c = context!
    const current = milkFlavours[flavour]
    c.fillStyle = current.milk
    c.fillRect(0, 0, 1024, 1024)
    c.fillStyle = current.colour
    c.fillRect(0, 340, 1024, 530)
    c.fillStyle = '#f7f4e9'
    c.fillRect(0, 355, 1024, 3)
    c.fillRect(0, 850, 1024, 3)
    c.textAlign = 'center'
    c.fillStyle = '#f7f4e9'
    // A small sun seal and the original wordmark keep the label legible as the bottle turns.
    c.save()
    c.translate(512, 432)
    for (let i = 0; i < 12; i++) {
      c.rotate(Math.PI / 6)
      c.fillRect(-2, -40, 4, 13)
    }
    c.beginPath(); c.arc(0, 0, 19, 0, Math.PI * 2); c.fill()
    c.restore()
    c.font = '800 27px sans-serif'; c.fillText('KARAIMEENDAR', 512, 520)
    c.font = '600 19px sans-serif'; c.fillText('D A I R Y', 512, 554)
    c.font = 'bold 61px Georgia, serif'
    const words = current.name.split(' ')
    c.fillText(words[0].toUpperCase(), 512, 644)
    c.fillText('MILK', 512, 709)
    c.font = '400 15px sans-serif'; c.fillText('TRADITIONAL TASTE', 512, 771)
    c.fillText('PURE QUALITY', 512, 796)
    gl!.bindTexture(gl!.TEXTURE_2D, texture)
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, label)
  }

  function draw(object: Mesh, transform: Matrix, colour: Vec3, textured = false, flow = 0, gloss = 0.65) {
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
    gl!.drawArrays(gl!.TRIANGLES, 0, object.count)
  }

  function requestFrame() {
    if (alive && visible && !document.hidden && !frame) frame = requestAnimationFrame(render)
  }

  function render(now: number) {
    frame = 0
    if (!alive || !visible || document.hidden) return
    const delta = previous ? Math.min((now - previous) / 1000, 0.05) : 0
    previous = now
    if (motion) time += delta
    const ease = motion ? 1 - Math.exp(-delta * 6) : 1
    turn += (0 - turn) * ease
    tiltX += (pointerX - tiltX) * ease
    tiltY += (pointerY - tiltY) * ease
    const ratio = Math.min(window.devicePixelRatio || 1, 1.75)
    const width = Math.round(canvas.clientWidth * ratio), height = Math.round(canvas.clientHeight * ratio)
    if (!width || !height) return
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height }
    gl!.viewport(0, 0, width, height)
    gl!.clear(gl!.COLOR_BUFFER_BIT | gl!.DEPTH_BUFFER_BIT)
    gl!.uniformMatrix4fv(uniforms.uProjection, false, projection(width / height))
    gl!.uniform1f(uniforms.uTime, time)
    const milk = rgb(milkFlavours[flavour].milk)
    draw(stream, model(0, 0, 0, 0, Math.sin(time * 0.35) * 0.06), milk, false, 1)
    draw(splash, model(0, -0.03, 0, 0.04, Math.sin(time * 0.3) * 0.05), milk, false, 0.35)
    const bottle = model(0, 0.08 + Math.sin(time * 0.75) * 0.055, 0, -0.055 + tiltY * 0.1, -0.08 + tiltX * 0.3 + Math.sin(time * 0.5) * 0.08 + turn, -0.11 + Math.sin(time * 0.6) * 0.035)
    draw(body, bottle, [1, 1, 1], true, 0, 0.38)
    draw(rim, bottle, [0.88, 0.92, 0.95], false, 0, 0.8)
    draw(cap, bottle, rgb(milkFlavours[flavour].colour), false, 0, 0.34)
    for (let i = 0; i < 9; i++) {
      const a = i * 2.399
      const bob = Math.sin(time * 1.1 + i) * 0.09
      const radius = 1.05 + i % 3 * 0.15
      const size = 0.035 + (i % 3) * 0.014
      draw(droplet, model(Math.cos(a) * radius, -1.24 + i % 4 * 0.24 + bob, Math.sin(a) * radius, 0, 0, a, size, size * 1.55, size), milk)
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
    pointerX = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1))
    pointerY = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1))
    requestFrame()
  }
  const leave = () => { pointerX = pointerY = 0; requestFrame() }
  const lost = (event: Event) => { event.preventDefault(); alive = false; cancelAnimationFrame(frame); onUnavailable() }
  document.addEventListener('visibilitychange', visibility)
  canvas.addEventListener('pointermove', pointer)
  canvas.addEventListener('pointerleave', leave)
  canvas.addEventListener('webglcontextlost', lost)
  paintLabel()
  requestFrame()

  return {
    setFlavour(next: MilkFlavour) {
      if (!alive || flavour === next) return
      flavour = next
      turn = motion ? -0.8 : 0
      paintLabel()
      requestFrame()
    },
    setMotion(next: boolean) {
      motion = next
      previous = 0
      if (!next) { pointerX = pointerY = tiltX = tiltY = turn = 0; cancelAnimationFrame(frame); frame = 0 }
      requestFrame()
    },
    dispose() {
      alive = false
      cancelAnimationFrame(frame)
      resize.disconnect()
      observer.disconnect()
      document.removeEventListener('visibilitychange', visibility)
      canvas.removeEventListener('pointermove', pointer)
      canvas.removeEventListener('pointerleave', leave)
      canvas.removeEventListener('webglcontextlost', lost)
      release()
    },
  }
}
