import * as T from '../vendor/three.webgpu.min.js'

export function random(seed = 87) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}

export function paint(width, height = width) {
  const c = document.createElement('canvas'),
    p = c.getContext('2d')
  c.width = width
  c.height = height
  p.imageSmoothingEnabled = false
  const rect = (color, x, y, w = 1, h = 1) => {
    p.fillStyle = color
    p.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
  }
  function line(color, x, y, X, Y, size = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x - X), Math.abs(y - Y))))
    for (let i = 0; i <= steps; i++)
      rect(color, x + ((X - x) * i) / steps, y + ((Y - y) * i) / steps, size, size)
  }
  function oval(color, x, y, w, h = w) {
    if (h <= 0) return
    for (let j = -Math.floor(h); j <= h; j++) {
      const span = Math.round(Math.sqrt(1 - (j / h) ** 2) * w)
      rect(color, x - span, y + j, span * 2 + 1)
    }
  }
  // Rasterize polygon spans without vector antialiasing.
  function poly(color, ...points) {
    const ys = points.filter((_, i) => i % 2)
    for (let y = Math.min(...ys); y <= Math.max(...ys); y++) {
      const hits = []
      for (let i = 0; i < points.length; i += 2) {
        const j = (i + 2) % points.length
        let a = points[i + 1],
          b = points[j + 1]
        if ((a <= y && b > y) || (b <= y && a > y))
          hits.push(points[i] + ((points[j] - points[i]) * (y - a)) / (b - a))
      }
      hits.sort((a, b) => a - b)
      for (let j = 1; j < hits.length; j += 2)
        rect(color, Math.round(hits[j - 1]), y, Math.round(hits[j]) - Math.round(hits[j - 1]) + 1)
    }
  }
  return { c, p, rect, oval, line, poly }
}

export function texture(canvas) {
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.magFilter = T.NearestFilter
  map.minFilter = T.NearestMipmapLinearFilter
  return map
}
export function sprite(canvas, w, h) {
  const m = new T.SpriteMaterial({ map: texture(canvas), alphaTest: 0.5, transparent: false })
  const o = new T.Sprite(m)
  o.scale.set(w, h, 1)

  return o
}
