import type { Puzzle } from '../types'
import './motion.css'

type Point = { x: number; y: number }
const points = [
  { x: 150, y: 26 },
  { x: 221, y: 214 },
  { x: 36, y: 97 },
  { x: 264, y: 97 },
  { x: 79, y: 214 },
]
const star = [...points, points[0]]
const coord = (p: Point) => p.x + ',' + p.y
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
function fromLine(p: Point, a: Point, b: Point) {
  const dx = b.x - a.x,
    dy = b.y - a.y
  const u = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy)))
  return distance(p, { x: a.x + u * dx, y: a.y + u * dy })
}

export default {
  id: 'draw',
  title: ['전자 서명', 'Electronic signature'],
  intro: [
    '확인 버튼에 별을 한 획으로 그려 서명하세요.',
    'Sign by drawing a star on the confirm button in one stroke.',
  ],
  hint: [
    '1번에서 출발해 숫자 순서대로 이은 뒤, 다시 1번으로 돌아오세요.',
    'Start at 1, follow the numbers and return to 1.',
  ],
  solution: [
    '1 → 2 → 3 → 4 → 5 → 1. 그리기 어렵다면 점 연결 모드를 켜세요.',
    '1 → 2 → 3 → 4 → 5 → 1. You can switch to dot mode.',
  ],
  mount({ root, t, assist, fail, solve }) {
    root.innerHTML = `
      <div class="signature">
        <svg viewBox="0 0 300 240" tabindex="0" role="application"
          aria-label="${t('별 서명. 숫자 키 1, 2, 3, 4, 5, 1을 순서대로 누르세요.', 'Star signature. Use number keys 1, 2, 3, 4, 5, 1 in sequence.')}">
          <text x="150" y="134" class="confirm">${t('확인', 'Confirm')}</text>
          <polyline class="star-guide" points="${star.map(coord).join(' ')}"/>
          <polyline class="ink"/>
          ${points
            .map(
              (p, i) => `<g transform="translate(${coord(p)})" aria-hidden="true">
            <circle r="17"/>
            <text y="6">${i + 1}</text>
          </g>`,
            )
            .join('')}
        </svg>
      </div>
      <div class="signature-tools">
        <output></output>
        <button aria-pressed="${assist}"></button>
      </div>`
    const svg = root.querySelector('svg')!
    const ink = root.querySelector('.ink')!
    const mode = root.querySelector('button')!
    const message = root.querySelector('output')!
    const pins = root.querySelectorAll('g')
    let index = 0,
      dotMode = assist,
      guide = assist
    let pointer = -1,
      trace: Point[] = []
    function render() {
      mode.textContent = dotMode ? t('그리기 모드로', 'Draw instead') : t('점 연결 모드로', 'Use dots')
      mode.setAttribute('aria-pressed', String(dotMode))
      svg.classList.toggle('show-guide', guide || dotMode)
      pins.forEach((pin, i) => {
        pin.classList.toggle('next', i === index % 5)
        pin.classList.toggle('visited', i < index)
      })
      message.textContent = index === 6 ? '★' : t('다음 점 ', 'Next dot ') + ((index % 5) + 1)
      ink.setAttribute('points', trace.map(coord).join(' '))
    }
    function reset(miss: boolean) {
      pointer = -1
      index = 0
      trace = []
      if (miss) {
        guide = true
        fail(
          t(
            '서명이 반려됐어요. 숫자를 1부터 잇고 1로 돌아오세요.',
            'Rejected. Connect the numbers in order, then return to 1.',
          ),
        )
      }
      render()
    }
    function advance() {
      index++
      render()
      if (index === 6) {
        pointer = -1
        solve()
      }
    }
    function tap(number: number) {
      if (index === 6) return
      if (number !== (index % 5) + 1) return reset(true)
      trace.push(star[index])
      advance()
    }
    mode.onclick = () => {
      dotMode = !dotMode
      reset(false)
      svg.focus({ preventScroll: true })
    }
    svg.onkeydown = (e) => {
      if (!e.repeat && /^[1-5]$/.test(e.key)) {
        dotMode = true
        tap(Number(e.key))
      }
    }
    const local = (e: PointerEvent) =>
      new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse())
    svg.onpointerdown = (e) => {
      if (!e.isPrimary || e.button !== 0 || index === 6) return
      const p = local(e)
      if (dotMode) return tap(1 + points.findIndex((dot) => distance(dot, p) <= 30))
      if (distance(p, star[0]) > 30) return reset(true)
      pointer = e.pointerId
      svg.setPointerCapture(pointer)
      trace = [p]
      advance()
    }
    function draw(e: PointerEvent) {
      if (e.pointerId !== pointer) return
      const p = local(e)
      if (fromLine(p, star[index - 1], star[index]) > (assist ? 47 : 34)) return reset(true)
      if (distance(p, trace[trace.length - 1]) < 2) return
      trace.push(p)
      if (distance(p, star[index]) <= (assist ? 34 : 24)) advance()
      else ink.setAttribute('points', trace.map(coord).join(' '))
    }
    svg.onpointermove = draw
    svg.onpointerup = (e) => {
      draw(e)
      if (pointer === e.pointerId) reset(true)
    }
    svg.onpointercancel = () => reset(false)
    render()
  },
} satisfies Puzzle
