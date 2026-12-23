import { useEffect, useRef } from 'react'
import fragment from './liquid.frag?raw'

const vertex = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2. - 1., 0., 1.);
}`

function createScene(gl: WebGL2RenderingContext) {
  const program = gl.createProgram()
  if (!program) return null
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)
    if (shader) {
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
      gl.deleteShader(shader)
    }
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    if (import.meta.env.DEV) console.warn(gl.getProgramInfoLog(program))
    gl.deleteProgram(program)
    return null
  }
  gl.useProgram(program)
  const resolution = gl.getUniformLocation(program, 'resolution')
  const time = gl.getUniformLocation(program, 'time')
  const pointer = gl.getUniformLocation(program, 'pointer')
  return {
    draw(seconds: number, x: number, y: number) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
      gl.uniform2f(resolution, gl.drawingBufferWidth, gl.drawingBufferHeight)
      gl.uniform1f(time, seconds)
      gl.uniform2f(pointer, x, y)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    dispose() { gl.deleteProgram(program) },
  }
}

export function Liquid({ paused }: { paused: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const toggle = useRef<(pause: boolean) => void>(undefined)
  useEffect(() => {
    const canvas = ref.current!
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'low-power' })
    if (!gl) return
    let scene = createScene(gl)
    let stopped = true, clock = 0
    let x = 0, y = 0, goalX = 0, goalY = 0
    let frame = 0, last = 0, visible = true

    function draw() {
      if (!scene) return
      scene.draw(clock, x, y)
      if (!canvas.classList.contains('ready')) canvas.classList.add('ready')
    }
    function render(now: number) {
      if (now - last >= 1000 / 30 - 1) {
        const dt = Math.min(.08, (now - last) / 1000)
        last = now
        clock += dt
        const smooth = 1 - Math.exp(-dt * 4)
        x += (goalX - x) * smooth
        y += (goalY - y) * smooth
        draw()
      }
      frame = requestAnimationFrame(render)
    }
    function play() {
      cancelAnimationFrame(frame)
      if (scene && visible && !stopped && !document.hidden) frame = requestAnimationFrame(render)
    }
    function resize() {
      // Supersample the curved edges, capped for high-density displays.
      const scale = Math.min(2, Math.max(1.5, window.devicePixelRatio))
      canvas.width = Math.round(canvas.clientWidth * scale)
      canvas.height = Math.round(canvas.clientHeight * scale)
      draw()
    }
    function move(event: PointerEvent) {
      if (event.pointerType !== 'mouse' || !visible || stopped) return
      goalX = event.clientX / window.innerWidth * 2 - 1
      goalY = event.clientY / window.innerHeight * 2 - 1
    }
    function lost(event: Event) {
      event.preventDefault()
      scene = null
      canvas.classList.remove('ready')
      play()
    }
    function restore() {
      if (gl) scene = createScene(gl)
      resize()
      play()
    }
    toggle.current = (pause) => {
      stopped = pause
      play()
    }
    const size = new ResizeObserver(resize)
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      play()
    })
    size.observe(canvas)
    view.observe(canvas)
    window.addEventListener('pointermove', move)
    document.addEventListener('visibilitychange', play)
    canvas.addEventListener('webglcontextlost', lost)
    canvas.addEventListener('webglcontextrestored', restore)
    return () => {
      cancelAnimationFrame(frame)
      size.disconnect()
      view.disconnect()
      window.removeEventListener('pointermove', move)
      document.removeEventListener('visibilitychange', play)
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('webglcontextrestored', restore)
      scene?.dispose()
      toggle.current = undefined
    }
  }, [])
  useEffect(() => { toggle.current?.(paused) }, [paused])
  return <canvas className="liquid" ref={ref} aria-hidden="true" />
}
