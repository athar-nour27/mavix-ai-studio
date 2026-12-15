import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../lib/auth'
import { useI18n } from '../lib/i18n'
import { logUsage } from '../lib/data'
import { Icon } from '../components/Icons'
import { Badge, useToast } from '../components/UI'
import { downloadBlob, extensionFor, fileToDataURL, formatBytes, loadImageFromFile, processImage, removeBackground } from '../lib/image'

type Mode = 'compress' | 'resize' | 'convert' | 'bg'

interface Result { url: string; blob: Blob; size: number; type: string }

export default function ImageTools() {
  const { user } = useAuth()
  const { t } = useI18n()
  const toast = useToast()
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [img, setImg] = useState<HTMLImageElement | null>(null)
  const [fileName, setFileName] = useState('')
  const [originalSize, setOriginalSize] = useState(0)
  const [originalUrl, setOriginalUrl] = useState('')
  const [mode, setMode] = useState<Mode>('compress')
  const [quality, setQuality] = useState(0.8)
  const [format, setFormat] = useState<'image/jpeg' | 'image/png' | 'image/webp'>('image/jpeg')
  const [width, setWidth] = useState(0)
  const [height, setHeight] = useState(0)
  const [keepRatio, setKeepRatio] = useState(true)
  const [tolerance, setTolerance] = useState(30)
  const [result, setResult] = useState<Result | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => () => {
    if (originalUrl) URL.revokeObjectURL(originalUrl)
  }, [originalUrl])
  useEffect(() => () => {
    if (result) URL.revokeObjectURL(result.url)
  }, [result])

  const pick = async (file?: File | null) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.push(t('i.unsupported'), 'err')
      return
    }
    try {
      const image = await loadImageFromFile(file)
      setImg(image)
      setFileName(file.name)
      setOriginalSize(file.size)
      setOriginalUrl(await fileToDataURL(file))
      setWidth(image.naturalWidth)
      setHeight(image.naturalHeight)
      setResult(null)
    } catch {
      toast.push(t('i.unsupported'), 'err')
    }
  }

  const run = async () => {
    if (!img) {
      toast.push(t('i.noFile'), 'err')
      return
    }
    setBusy(true)
    try {
      let blob: Blob
      if (mode === 'bg') {
        blob = await removeBackground(img, tolerance)
      } else if (mode === 'resize') {
        blob = await processImage(img, { width: width || img.naturalWidth, height: height || img.naturalHeight, type: format, quality })
      } else if (mode === 'convert') {
        blob = await processImage(img, { width: img.naturalWidth, height: img.naturalHeight, type: format, quality })
      } else {
        blob = await processImage(img, { width: img.naturalWidth, height: img.naturalHeight, type: format, quality, background: format === 'image/png' ? undefined : '#ffffff' })
      }
      const url = URL.createObjectURL(blob)
      setResult({ url, blob, size: blob.size, type: blob.type || format })
      if (user) await logUsage(user.id, 'image', `${mode} ${formatBytes(blob.size)}`)
      toast.push(t('i.done'))
    } catch {
      toast.push(t('c.error'), 'err')
    } finally {
      setBusy(false)
    }
  }

  const changeWidth = (value: number) => {
    setWidth(value)
    if (keepRatio && img && value > 0) setHeight(Math.round((value * img.naturalHeight) / img.naturalWidth))
  }
  const changeHeight = (value: number) => {
    setHeight(value)
    if (keepRatio && img && value > 0) setWidth(Math.round((value * img.naturalWidth) / img.naturalHeight))
  }

  const modes: { id: Mode; label: string; icon: string }[] = [
    { id: 'compress', label: 'i.compress', icon: 'zap' },
    { id: 'resize', label: 'i.resize', icon: 'sliders' },
    { id: 'convert', label: 'i.convert', icon: 'refresh' },
    { id: 'bg', label: 'i.bg', icon: 'wand' },
  ]

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-black text-ink-100 sm:text-2xl">{t('i.title')}</h1>
        <p className="mt-1 text-xs text-ink-500">{t('i.sub')}</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="card p-3">
            {originalUrl ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-xs font-bold text-ink-200">{fileName}</p>
                  <button type="button" className="btn-ghost !px-2 !py-1 text-[11px]" onClick={() => inputRef.current?.click()}>{t('i.change')}</button>
                </div>
                <div className="grid place-items-center overflow-hidden rounded-xl border border-white/10 bg-[repeating-conic-gradient(#0C1224_0%_25%,#111834_0%_50%)] bg-[length:20px_20px] p-2">
                  <img src={result ? result.url : originalUrl} alt="preview" className="max-h-[52vh] w-auto rounded-lg object-contain" />
                </div>
                <div className="flex flex-wrap gap-2 text-[11px] font-bold text-ink-400">
                  <Badge tone="muted">{img?.naturalWidth} × {img?.naturalHeight}</Badge>
                  <Badge tone="muted">{formatBytes(originalSize)}</Badge>
                  {result ? <Badge tone="green">{formatBytes(result.size)} · -{Math.max(0, Math.round((1 - result.size / Math.max(1, originalSize)) * 100))}%</Badge> : null}
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault()
                  void pick(e.dataTransfer.files?.[0])
                }}
                className="flex w-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-16 text-center transition hover:border-brand-500/50 hover:bg-brand-500/5"
              >
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-500/10 text-brand-300">
                  <Icon name="upload" className="h-6 w-6" />
                </span>
                <span className="text-sm font-bold text-ink-200">{t('i.drop')}</span>
                <span className="text-[11px] text-ink-500">PNG · JPG · WebP</span>
              </button>
            )}
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                void pick(e.target.files?.[0])
                e.target.value = ''
              }}
            />
          </div>

          {result ? (
            <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="text-xs font-black text-ink-100">{t('i.result')}</p>
                <p className="text-[11px] text-ink-500">{result.type} · {formatBytes(result.size)}</p>
              </div>
              <div className="flex gap-2">
                <button type="button" className="btn-ghost !py-2" onClick={() => setResult(null)}>{t('i.reset')}</button>
                <button
                  type="button"
                  className="btn-primary !py-2"
                  onClick={() => downloadBlob(result.blob, `${(fileName || 'image').replace(/\.[^.]+$/, '')}-mavix.${extensionFor(result.type)}`)}
                >
                  <Icon name="download" className="h-4 w-4" />
                  {t('c.download')}
                </button>
              </div>
            </div>
          ) : null}
        </div>

        <div className="space-y-4">
          <div className="card p-4">
            <div className="grid grid-cols-2 gap-2">
              {modes.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-[11px] font-bold transition ${mode === m.id ? 'border-brand-500/50 bg-brand-500/15 text-ink-100' : 'border-white/10 bg-white/[0.03] text-ink-400 hover:text-ink-200'}`}
                >
                  <Icon name={m.icon} className="h-3.5 w-3.5" />
                  {t(m.label)}
                </button>
              ))}
            </div>

            <div className="mt-4 space-y-3">
              {mode === 'resize' ? (
                <div className="grid grid-cols-2 gap-2">
                  <label className="block">
                    <span className="label">{t('i.width')}</span>
                    <input className="input" type="number" min={1} value={width} onChange={(e) => changeWidth(Number(e.target.value))} />
                  </label>
                  <label className="block">
                    <span className="label">{t('i.height')}</span>
                    <input className="input" type="number" min={1} value={height} onChange={(e) => changeHeight(Number(e.target.value))} />
                  </label>
                  <label className="col-span-2 flex items-center gap-2 text-[11px] font-bold text-ink-400">
                    <input type="checkbox" checked={keepRatio} onChange={(e) => setKeepRatio(e.target.checked)} className="h-4 w-4 accent-brand-500" />
                    {t('i.ratio')}
                  </label>
                </div>
              ) : null}

              {mode === 'bg' ? (
                <label className="block">
                  <span className="label">{t('i.tol')}: {tolerance}</span>
                  <input type="range" min={5} max={80} value={tolerance} onChange={(e) => setTolerance(Number(e.target.value))} className="w-full accent-brand-500" />
                  <span className="mt-2 block rounded-lg border border-white/10 bg-navy-950/50 p-2 text-[10px] leading-relaxed text-ink-500">{t('i.bgNote')}</span>
                </label>
              ) : null}

              {mode !== 'bg' ? (
                <>
                  <label className="block">
                    <span className="label">{t('i.format')}</span>
                    <select className="input" value={format} onChange={(e) => setFormat(e.target.value as typeof format)}>
                      <option value="image/jpeg">JPEG</option>
                      <option value="image/png">PNG</option>
                      <option value="image/webp">WebP</option>
                    </select>
                  </label>
                  {format !== 'image/png' ? (
                    <label className="block">
                      <span className="label">{t('i.quality')}: {Math.round(quality * 100)}%</span>
                      <input type="range" min={0.2} max={1} step={0.05} value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="w-full accent-brand-500" />
                    </label>
                  ) : null}
                </>
              ) : null}

              <button type="button" className="btn-primary w-full !py-2.5" onClick={run} disabled={busy || !img}>
                <Icon name="play" className="h-4 w-4" />
                {t('i.run')}
              </button>
            </div>
          </div>

          <div className="card p-4 text-[10px] leading-relaxed text-ink-500">
            <Icon name="lock" className="mb-1 h-3.5 w-3.5 text-brand-300" />
            {t('i.sub')}
          </div>
        </div>
      </div>
    </div>
  )
}
