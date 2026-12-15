export interface DesignTemplate {
  id: string
  nameAr: string
  nameEn: string
  width: number
  height: number
  from: string
  to: string
  accent: string
  ink: string
  layout: 'poster' | 'quote' | 'cover' | 'stat'
  headlineAr: string
  headlineEn: string
  subAr: string
  subEn: string
}

export const templates: DesignTemplate[] = [
  {
    id: 'ig-post',
    nameAr: 'منشور إنستجرام',
    nameEn: 'Instagram post',
    width: 1080,
    height: 1080,
    from: '#8057FF',
    to: '#398BFF',
    accent: '#F2F4FA',
    ink: '#090D1A',
    layout: 'poster',
    headlineAr: 'فكرة واحدة تصنع الفرق',
    headlineEn: 'One idea changes everything',
    subAr: 'محتوى يستحق الوقوف عنده',
    subEn: 'Content worth stopping for',
  },
  {
    id: 'story',
    nameAr: 'ستوري ٩:١٦',
    nameEn: 'Story 9:16',
    width: 1080,
    height: 1920,
    from: '#398BFF',
    to: '#8057FF',
    accent: '#F2F4FA',
    ink: '#090D1A',
    layout: 'poster',
    headlineAr: 'اسحب لفوق',
    headlineEn: 'Swipe up',
    subAr: 'عرض جديد النهاردة',
    subEn: 'New drop today',
  },
  {
    id: 'yt-thumb',
    nameAr: 'مصغرة يوتيوب',
    nameEn: 'YouTube thumbnail',
    width: 1280,
    height: 720,
    from: '#0C1224',
    to: '#8057FF',
    accent: '#F2F4FA',
    ink: '#090D1A',
    layout: 'cover',
    headlineAr: 'أسرع طريقة للتعلم',
    headlineEn: 'The fastest way to learn',
    subAr: 'فيديو جديد على القناة',
    subEn: 'New video on the channel',
  },
  {
    id: 'linkedin',
    nameAr: 'لينكدإن',
    nameEn: 'LinkedIn banner',
    width: 1200,
    height: 627,
    from: '#090D1A',
    to: '#398BFF',
    accent: '#F2F4FA',
    ink: '#090D1A',
    layout: 'cover',
    headlineAr: 'نصنع المحتوى بذكاء',
    headlineEn: 'Building content smarter',
    subAr: 'استوديو MAVIX',
    subEn: 'MAVIX studio',
  },
  {
    id: 'quote',
    nameAr: 'كارت اقتباس',
    nameEn: 'Quote card',
    width: 1080,
    height: 1080,
    from: '#111834',
    to: '#090D1A',
    accent: '#8057FF',
    ink: '#090D1A',
    layout: 'quote',
    headlineAr: 'الاستمرارية أهم من السرعة',
    headlineEn: 'Consistency beats speed',
    subAr: 'قاعدة أسبوعية',
    subEn: 'A weekly rule',
  },
  {
    id: 'x-post',
    nameAr: 'منشور X',
    nameEn: 'X post',
    width: 1600,
    height: 900,
    from: '#8057FF',
    to: '#090D1A',
    accent: '#F2F4FA',
    ink: '#090D1A',
    layout: 'stat',
    headlineAr: '٣ أضعاف الوصول',
    headlineEn: '3x the reach',
    subAr: 'بعد تجربة القوالب',
    subEn: 'After trying templates',
  },
]

/** Draws a template into a 2D canvas context at its native size. */
export function drawTemplate(
  ctx: CanvasRenderingContext2D,
  tpl: DesignTemplate,
  values: { headline: string; subhead: string; brand: string; from: string; to: string },
): void {
  const { width, height } = tpl
  const gradient = ctx.createLinearGradient(0, 0, width, height)
  gradient.addColorStop(0, values.from)
  gradient.addColorStop(1, values.to)
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, width, height)

  // soft glow blobs
  const glow = ctx.createRadialGradient(width * 0.82, height * 0.16, 0, width * 0.82, height * 0.16, width * 0.7)
  glow.addColorStop(0, 'rgba(57,139,255,0.45)')
  glow.addColorStop(1, 'rgba(57,139,255,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, width, height)

  // dark scrim keeps white type legible over the bright end of the gradient
  const scrim = ctx.createLinearGradient(0, 0, 0, height)
  scrim.addColorStop(0, 'rgba(9,13,26,0.12)')
  scrim.addColorStop(0.5, 'rgba(9,13,26,0.42)')
  scrim.addColorStop(1, 'rgba(9,13,26,0.26)')
  ctx.fillStyle = scrim
  ctx.fillRect(0, 0, width, height)

  const pad = Math.round(width * 0.08)
  const headlineSize = Math.round(Math.min(width, height) * (tpl.layout === 'quote' ? 0.085 : 0.095))
  const subSize = Math.round(headlineSize * 0.42)
  const brandSize = Math.round(headlineSize * 0.34)

  ctx.textAlign = 'right'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = '#F2F4FA'
  ctx.font = `700 ${brandSize}px Cairo, sans-serif`
  ctx.globalAlpha = 0.85
  ctx.fillText(values.brand || 'MAVIX', width - pad, pad + brandSize)
  ctx.globalAlpha = 1

  const lines = wrapText(ctx, values.headline, width - pad * 2, headlineSize, `800 ${headlineSize}px Cairo, sans-serif`)
  const totalHeight = lines.length * headlineSize * 1.34 + subSize * 2.2
  let y = height / 2 - totalHeight / 2 + headlineSize
  ctx.font = `800 ${headlineSize}px Cairo, sans-serif`
  ctx.fillStyle = '#F2F4FA'
  for (const line of lines) {
    ctx.fillText(line, width - pad, y)
    y += headlineSize * 1.34
  }

  y += subSize * 0.6
  ctx.font = `600 ${subSize}px Cairo, sans-serif`
  ctx.fillStyle = 'rgba(242,244,250,0.82)'
  for (const line of wrapText(ctx, values.subhead, width - pad * 2, subSize, `600 ${subSize}px Cairo, sans-serif`)) {
    ctx.fillText(line, width - pad, y)
    y += subSize * 1.35
  }

  // accent bar
  ctx.fillStyle = '#F2F4FA'
  ctx.fillRect(width - pad - Math.round(width * 0.18), height - pad - Math.round(height * 0.012), Math.round(width * 0.18), Math.round(height * 0.012))
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, _size: number, font: string): string[] {
  ctx.font = font
  const words = (text || '').split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let current = ''
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word
    if (ctx.measureText(candidate).width > maxWidth && current) {
      lines.push(current)
      current = word
    } else {
      current = candidate
    }
  }
  if (current) lines.push(current)
  return lines.length ? lines.slice(0, 4) : ['']
}
