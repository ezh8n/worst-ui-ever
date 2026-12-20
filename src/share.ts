import { endings, modeTitles, puzzles } from './catalog'
import { courier } from './mascot'
import { ending, format, type Run } from './state'
import type { T } from './types'
import cursor from './cursor.svg?raw'

const blue = '#345bff',
  ink = '#141b2e',
  yellow = '#ffcf42',
  muted = '#52617a'

// Explicit SVG dimensions keep the ticket sharp when rasterized in Safari.
function illustration(svg: string, width: number, height: number) {
  const image = new Image()
  const sized = svg.replace('<svg ', `<svg width="${width}" height="${height}" `)
  image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sized)
  return image.decode().then(() => image)
}

async function drawTicket(r: Run, t: T) {
  const [logo, mascot] = await Promise.all([
    illustration(cursor, 132, 132),
    illustration(courier('OK!', r.order.length, true), 840, 648),
    document.fonts.ready,
  ])
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1080
  const ctx = canvas.getContext('2d')!
  const [title, subtitle] = endings(t)[r.ending ?? ending(r)]

  // Fit whole strings so long elapsed times and translated titles never clip.
  function text(
    value: string,
    x: number,
    y: number,
    size: number,
    weight: number,
    color: string,
    limit: number,
    align: CanvasTextAlign = 'center',
  ) {
    ctx.textAlign = align
    ctx.textBaseline = 'middle'
    ctx.fillStyle = color
    do {
      ctx.font = `${weight} ${size}px Pretendard, "Pretendard Variable", Arial, sans-serif`
      size--
    } while (ctx.measureText(value).width > limit && size > 18)
    ctx.fillText(value, x, y, limit)
  }

  function line(x: number, y: number, toX: number, toY: number) {
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(toX, toY)
    ctx.stroke()
  }

  ctx.fillStyle = blue
  ctx.fillRect(0, 0, 1080, 1080)
  ctx.fillStyle = 'white'
  ctx.beginPath()
  ctx.roundRect(40, 40, 1000, 1000, 32)
  ctx.fill()
  ctx.drawImage(logo, 87, 79, 49, 49)
  text('Worst UI Ever', 149, 106, 40, 850, ink, 355, 'left')
  const assistance = r.assisted ? t('도움 사용', 'Assisted') : t('기본', 'Standard')
  text(`${modeTitles(t)[r.mode]}  ·  ${assistance}`, 983, 106, 32, 700, blue, 460, 'right')
  ctx.strokeStyle = '#dce3f2'
  ctx.lineWidth = 3
  line(91, 161, 989, 161)

  text(title, 540, 239, 82, 850, ink, 898)
  text(r.mode === 'sandbox' ? t(...puzzles[r.order[0]].title) : subtitle, 540, 313, 34, 550, muted, 884)
  ctx.drawImage(mascot, 334, 348, 420, 324)

  // The courier leaves just enough space for a hand-stamped personal best seal.
  ctx.save()
  ctx.translate(852, 478)
  ctx.rotate(0.15)
  if (r.pb) {
    ctx.beginPath()
    for (let i = 0; i < 40; i++) {
      const a = (i * Math.PI) / 20,
        radius = i % 2 ? 83 : 94
      ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius)
    }
    ctx.closePath()
    ctx.fillStyle = yellow
    ctx.fill()
    ctx.strokeStyle = ink
    ctx.lineJoin = 'round'
    ctx.lineWidth = 4
    ctx.stroke()
    text('★', 0, -41, 30, 800, ink, 80)
    text(t('최고', 'Personal'), 0, -1, 35, 850, ink, 138)
    text(t('기록', 'best'), 0, 35, 35, 850, ink, 124)
  }
  ctx.restore()

  // A torn perforation separates the illustration from the score stub.
  for (const x of [40, 1040]) {
    ctx.beginPath()
    ctx.arc(x, 692, 23, 0, Math.PI * 2)
    ctx.fillStyle = blue
    ctx.fill()
  }
  ctx.strokeStyle = '#c2cee6'
  ctx.setLineDash([13, 11])
  line(87, 692, 993, 692)
  ctx.setLineDash([])
  text(t('플레이 시간', 'Play time'), 540, 741, 30, 650, muted, 400)
  text(format(r.elapsed, true), 540, 820, 114, 850, blue, 870)

  const stats = [
    [t('해결한 단계', 'Steps solved'), `${r.order.length - r.skips} / ${r.order.length}`],
    [t('클릭', 'Clicks'), String(r.clicks)],
    [t('실패', 'Failures'), String(r.failures)],
    [t('힌트', 'Hints'), String(r.hints)],
  ]
  ctx.strokeStyle = '#dce3f2'
  stats.forEach(([label, value], i) => {
    const x = 198 + i * 228
    if (i) line(x - 114, 911, x - 114, 993)
    text(label, x, 924, 28, 600, muted, 210)
    text(value, x, 976, 51, 800, ink, 202)
  })

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Could not encode PNG'))), 'image/png')
  })
}

export async function shareResult(r: Run, t: T, share: boolean): Promise<string | void> {
  const blob = await drawTicket(r, t)
  const filename = `worst-ui-ever-${r.mode}.png`
  if (share && navigator.share && navigator.canShare) {
    try {
      const files = [new File([blob], filename, { type: blob.type })]
      if (navigator.canShare({ files })) {
        await navigator.share({ title: 'Worst UI Ever', files })
        return
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      // Some share sheets advertise file support but reject images on this device.
    }
  }

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.hidden = true
  document.body.append(link)
  try {
    link.click()
  } finally {
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
  }
  if (share)
    return t(
      '이 기기에서는 공유 대신 PNG 파일을 저장해요.',
      'File sharing unavailable. Downloading a PNG instead.',
    )
}
