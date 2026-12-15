export function formatBytes(n: number): string {
  if (!n) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const i = Math.min(Math.floor(Math.log(n) / Math.log(1024)), units.length - 1)
  const v = n / Math.pow(1024, i)
  return `${v.toFixed(i === 0 ? 0 : 1)} ${units[i]}`
}

export function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('decode-failed'))
    }
    img.src = url
  })
}

export function fileToDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error ?? new Error('read-failed'))
    reader.readAsDataURL(file)
  })
}

export interface RenderOptions {
  width?: number
  height?: number
  type?: 'image/jpeg' | 'image/png' | 'image/webp'
  quality?: number
  background?: string
}

export function renderToCanvas(img: HTMLImageElement, opts: RenderOptions = {}): HTMLCanvasElement {
  const width = Math.max(1, Math.round(opts.width ?? img.naturalWidth))
  const height = Math.max(1, Math.round(opts.height ?? img.naturalHeight))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas-unavailable')
  if (opts.background && opts.type !== 'image/png') {
    ctx.fillStyle = opts.background
    ctx.fillRect(0, 0, width, height)
  }
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, 0, 0, width, height)
  return canvas
}

export function canvasToBlob(canvas: HTMLCanvasElement, type: RenderOptions['type'] = 'image/png', quality = 0.9): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('encode-failed'))),
      type,
      type === 'image/png' ? undefined : quality,
    )
  })
}

export async function processImage(img: HTMLImageElement, opts: RenderOptions): Promise<Blob> {
  const canvas = renderToCanvas(img, opts)
  return canvasToBlob(canvas, opts.type, opts.quality)
}

/**
 * Edge-seeded flood fill background removal (color based, NOT AI segmentation).
 * Samples the border, fills connected regions whose color is within `tolerance`
 * of the seed, and clears their alpha.
 */
export async function removeBackground(img: HTMLImageElement, tolerance = 32): Promise<Blob> {
  const canvas = renderToCanvas(img, { type: 'image/png' })
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas-unavailable')
  const { width, height } = canvas
  const data = ctx.getImageData(0, 0, width, height)
  const px = data.data
  const visited = new Uint8Array(width * height)
  const tol = Math.max(1, tolerance) * 2.55

  const dist = (i: number, r: number, g: number, b: number) => {
    const dr = px[i] - r
    const dg = px[i + 1] - g
    const db = px[i + 2] - b
    return Math.sqrt(dr * dr + dg * dg + db * db)
  }

  const queue: number[] = []
  const seeds: number[] = []
  for (let x = 0; x < width; x += 1) {
    seeds.push((0 * width + x) * 4, ((height - 1) * width + x) * 4)
  }
  for (let y = 0; y < height; y += 1) {
    seeds.push((y * width + 0) * 4, (y * width + width - 1) * 4)
  }
  for (const seed of seeds) {
    const idx = seed / 4
    if (visited[idx]) continue
    const r = px[seed]
    const g = px[seed + 1]
    const b = px[seed + 2]
    queue.push(seed)
    visited[idx] = 1
    while (queue.length) {
      const cur = queue.pop() as number
      const ci = cur / 4
      if (dist(cur, r, g, b) > tol) continue
      px[cur + 3] = 0
      const cx = ci % width
      const cy = (ci - cx) / width
      const neighbours = [
        cx > 0 ? ci - 1 : -1,
        cx < width - 1 ? ci + 1 : -1,
        cy > 0 ? ci - width : -1,
        cy < height - 1 ? ci + width : -1,
      ]
      for (const n of neighbours) {
        if (n < 0 || visited[n]) continue
        visited[n] = 1
        queue.push(n * 4)
      }
    }
  }
  ctx.putImageData(data, 0, 0)
  return canvasToBlob(canvas, 'image/png')
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}

export function extensionFor(type: string): string {
  if (type === 'image/jpeg') return 'jpg'
  if (type === 'image/webp') return 'webp'
  return 'png'
}

export function downloadText(text: string, filename: string, mime = 'text/plain;charset=utf-8'): void {
  downloadBlob(new Blob([text], { type: mime }), filename)
}
