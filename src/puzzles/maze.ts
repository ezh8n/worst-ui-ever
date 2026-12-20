import type { Puzzle } from '../types'
import './motion.css'

const route = [0, 1, 2, 7, 6, 11, 12, 13, 18, 17, 22, 27, 28, 29]
const tracks = [
  route,
  [2, 3, 4, 9, 14],
  [9, 8],
  [6, 5, 10, 15],
  [17, 16, 21, 20, 25],
  [18, 19, 24, 23],
  [27, 26],
]
const x = (n: number) => 20 + (n % 5) * 36
const y = (n: number) => 20 + Math.floor(n / 5) * 36
const point = (n: number) => x(n) + ',' + y(n)
const neighbors = Array.from({ length: 30 }, () => new Set<number>())
for (const track of tracks) {
  for (let i = 1; i < track.length; i++) {
    neighbors[track[i]].add(track[i - 1])
    neighbors[track[i - 1]].add(track[i])
  }
}

const clauses = [
  ['본 약관을 읽으면 읽은 것으로 간주합니다.', 'If you read this, we assume you read it.'],
  ['약관은 가끔 길을 잃습니다.', 'These terms may occasionally get lost.'],
  ['회원은 매주 월요일을 한 번만 경험합니다.', 'Each member gets one Monday per week.'],
  ['스크롤바는 독립된 인격체입니다.', 'The scrollbar is a person in its own right.'],
  ['막다른 길에 대한 환불은 불가합니다.', 'There are no refunds for dead ends.'],
  ['회원은 미로 안에서 취사할 수 없습니다.', 'Cooking in the maze is prohibited.'],
  ['동의하지 않으실 권리에 동의합니다.', 'We agree to your right to disagree.'],
  ['끝까지 읽는 분이 있다니 놀랍습니다.', 'We are surprised you made it this far.'],
  ['이제 퇴근하셔도 좋습니다.', 'You may now go home.'],
] as const

export default {
  id: 'maze',
  title: ['이용약관 검토', 'Review the terms'],
  intro: [
    '스크롤 손잡이를 미로 끝까지 옮겨 약관을 읽으세요.',
    'Guide the scrollbar through the maze to read every clause.',
  ],
  hint: [
    '점들을 따라 이동하세요. 막다른 길은 되돌아갈 수 있어요.',
    'Follow the dots. You can backtrack out of dead ends.',
  ],
  solution: ['시작점에서 →→↓←↓→→↓←↓↓→→ 순서로 이동하세요.', 'From the start, follow →→↓←↓→→↓←↓↓→→.'],
  mount({ root, assist, t, solve, fail }) {
    const controls = [
      ['ArrowLeft', -1, '←'],
      ['ArrowUp', -5, '↑'],
      ['ArrowDown', 5, '↓'],
      ['ArrowRight', 1, '→'],
    ] as const
    root.innerHTML = `
      <div class="terms-maze">
        <div class="legal">
          <div class="terms-meter">${t('약관', 'Terms')} <output>0%</output></div>
          <div class="clauses">
            <article>${clauses.map(([ko, en], i) => `<p>§${i + 1}. ${t(ko, en)}</p>`).join('')}</article>
          </div>
        </div>
        <svg viewBox="0 0 184 220" role="application" tabindex="0"
             aria-label="${t('화살표 키로 스크롤 손잡이 이동', 'Move the scroll thumb with the arrow keys')}">
          ${tracks.map((track) => `<polyline points="${track.map(point).join(' ')}"/>`).join('')}
          ${assist ? `<polyline class="guide" points="${route.map(point).join(' ')}"/>` : ''}
          ${neighbors.map((_, n) => `<circle cx="${x(n)}" cy="${y(n)}" r="3"/>`).join('')}
          <circle class="goal-dot" cx="164" cy="200" r="11"/>
          <path d="M159 200l4 4 6-8" stroke="currentColor" fill="none" stroke-width="2.5"/>
          <g class="thumb" transform="translate(20,20)">
            <rect x="-15" y="-15" width="30" height="30" rx="9"/>
            <path d="M-6 -3H6 M-6 3H6" stroke="white" stroke-width="2.5" stroke-linecap="round"/>
          </g>
        </svg>
      </div>
      <div class="step-buttons">${controls
        .map(
          ([key, , glyph]) =>
            `<button data-key="${key}" aria-label="${t({ ArrowLeft: '왼쪽', ArrowRight: '오른쪽', ArrowDown: '아래', ArrowUp: '위' }[key], key.slice(5))}">${glyph}</button>`,
        )
        .join('')}</div>`
    const svg = root.querySelector('svg')!
    const article = root.querySelector('article')!
    const output = root.querySelector('output')!
    const thumb = root.querySelector('.thumb')!
    const buttons = root.querySelectorAll('button')
    let current = 0,
      progress = 0

    function redraw() {
      thumb.setAttribute('transform', `translate(${point(current)})`)
      output.textContent = Math.round(progress * 100) + '%'
      article.style.transform = `translateY(${-progress * (article.scrollHeight - article.parentElement!.clientHeight)}px)`
      buttons.forEach((b, i) => {
        b.disabled = !neighbors[current].has(current + controls[i][1])
      })
    }
    function move(next: number) {
      if (current === 29 || !neighbors[current].has(next)) return
      current = next
      if (route.includes(next)) progress = route.indexOf(next) / (route.length - 1)
      redraw()
      if (next === 29) solve()
      else if (next && neighbors[next].size === 1) {
        fail(t('이 조항은 막다른 길입니다. 돌아가세요.', 'Dead-end clause. Please backtrack.'))
      }
    }
    buttons.forEach((b, i) => {
      b.onclick = () => {
        move(current + controls[i][1])
        svg.focus({ preventScroll: true })
      }
    })
    root.onkeydown = (e) => {
      const direction = controls.find(([key]) => key === e.key)
      if (direction) {
        e.preventDefault()
        move(current + direction[1])
      }
    }
    const local = (e: PointerEvent) =>
      new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse())
    let last: DOMPoint
    function near(px: number, py: number) {
      for (const target of neighbors[current]) {
        if (Math.hypot(px - x(target), py - y(target)) < 18) {
          move(target)
          break
        }
      }
    }
    svg.onpointerdown = (e) => {
      if (!e.isPrimary) return
      svg.setPointerCapture(e.pointerId)
      last = local(e)
      near(last.x, last.y)
    }
    svg.onpointermove = (e) => {
      if (!svg.hasPointerCapture(e.pointerId)) return
      const next = local(e)
      const steps = Math.ceil(Math.hypot(next.x - last.x, next.y - last.y) / 9)
      for (let i = 1; i <= steps; i++) {
        near(last.x + (i / steps) * (next.x - last.x), last.y + (i / steps) * (next.y - last.y))
      }
      last = next
    }
    const observer = new ResizeObserver(redraw)
    observer.observe(article)
    redraw()
    return () => {
      observer.disconnect()
      root.onkeydown = null
    }
  },
} satisfies Puzzle
