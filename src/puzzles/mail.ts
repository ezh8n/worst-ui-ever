import type { Puzzle } from '../types'
import './social.css'

// Number the outlets clockwise from north. A connected tile has two outlets.
const directions: [number, number][] = [
  [3, 1],
  [3, 1],
  [3, 2],
  [1, 2],
  [3, 1],
  [0, 3],
  [0, 1],
  [3, 1],
  [3, 1],
]
const delta = [-3, 1, 3, -1]
const endpoint = ['32 0', '64 32', '32 64', '0 32']
function pipe(a: number, b: number) {
  return `M${endpoint[a]}Q32 32 ${endpoint[b]}`
}
const envelope = `<svg viewBox="0 0 38 38" aria-hidden="true">
  <rect x="3" y="7" width="32" height="24" rx="4" fill="#ffdf87"/>
  <path d="m4 10 15 11 15-11M5 29l10-10m18 10L23 19"/>
</svg>`
const inbox = `<svg viewBox="0 0 38 38" aria-hidden="true">
  <path d="M3 21 10 8h18l7 13" fill="#bfcfff"/>
  <path d="M3 21h10v4h12v-4h10v10H3Z" fill="white"/>
</svg>`

export default {
  id: 'mail',
  title: ['메일 배송지 연결', 'Connect your inbox'],
  intro: [
    '조각을 눌러 시계 방향으로 돌리세요. 인증 메일을 오른쪽 아래 수신함까지 보내 주세요.',
    'Tap tiles to turn them clockwise. Route the verification email to the inbox at the bottom right.',
  ],
  hint: [
    '메일은 파란 선을 따라가요. 첫 줄을 오른쪽으로, 가운데 줄을 왼쪽으로 연결하세요.',
    'Mail follows the blue line. Go right across the top row and left across the middle.',
  ],
  solution: [
    '초기 상태에서 각 줄을 왼쪽부터 1·0·2회, 1·1·0회, 3·1·0회 돌리고 발송하세요.',
    'From the start, turn the tiles 1·0·2, 1·1·0, 3·1·0 times by row, then send.',
  ],
  mount({ root, t, reduced, assist, fail, solve }) {
    const turns = [-1, 0, -2, -1, -1, 0, -3, -1, 0]
    const names = [t('위', 'up'), t('오른쪽', 'right'), t('아래', 'down'), t('왼쪽', 'left')]
    root.innerHTML = `
      <div class="stack">
        <div class="mail-map">
          <div class="mail-entry">${envelope}</div>
          <div class="mail-network">
            ${directions
              .map(
                ([a, b], i) => `
              <button data-pipe="${i}">
                <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
                  <path d="${pipe(a, b)}" stroke="currentColor" stroke-width="9"/>
                </svg>
              </button>`,
              )
              .join('')}
          </div>
          <div class="mail-exit">${inbox}</div>
        </div>
        <output class="note" aria-live="polite"></output>
        <button class="primary">${t('인증 메일 발송', 'Send verification email')}</button>
      </div>`
    const tiles = root.querySelectorAll<HTMLButtonElement>('[data-pipe]')
    const status = root.querySelector('output')!
    let delivered = false
    function update() {
      const ports = directions.map((pair, i) => pair.map((d) => (d + turns[i] + 4) % 4))
      const reached = new Set<number>()
      let tile = 0,
        entry = 3
      delivered = false
      while (ports[tile] && !reached.has(tile) && ports[tile].includes(entry)) {
        reached.add(tile)
        const exit = ports[tile].find((d) => d !== entry)!
        if (tile === 8 && exit === 1) {
          delivered = true
          break
        }
        if ((exit === 3 && tile % 3 === 0) || (exit === 1 && tile % 3 === 2)) break
        tile += delta[exit]
        entry = (exit + 2) % 4
      }
      tiles.forEach((button, i) => {
        const [a, b] = directions[i]
        button.querySelector('svg')!.style.transform = `rotate(${turns[i] * 90}deg)`
        button.classList.toggle('pipe-live', reached.has(i))
        button.classList.toggle('social-suggest', assist && turns[i] % (Math.abs(a - b) === 2 ? 2 : 4) !== 0)
        const row = Math.floor(i / 3) + 1,
          col = (i % 3) + 1
        const outlets = ports[i].map((d) => names[d]).join(' · ')
        const connected = reached.has(i) ? t('연결됨', 'connected') : t('연결 안 됨', 'disconnected')
        button.setAttribute(
          'aria-label',
          t(
            `${row}행 ${col}열, ${outlets}, ${connected}`,
            `Row ${row} column ${col}, ${outlets}, ${connected}`,
          ),
        )
      })
      status.textContent = delivered
        ? t('주소 확인 완료. 발송할 수 있어요.', 'Route complete. Ready to send.')
        : t(`연결된 구간 ${reached.size} / 9`, `Connected tiles ${reached.size} / 9`)
    }
    update()
    if (!reduced) root.querySelector('.mail-network')!.classList.add('mail-animated')
    tiles.forEach((button, i) => {
      button.onclick = () => {
        turns[i]++
        update()
      }
    })
    root.querySelector<HTMLButtonElement>('.primary')!.onclick = () => {
      if (delivered) solve()
      else fail(t('배송 경로가 끊겨 메일이 반송됐어요.', 'Delivery failed. The route has a gap.'))
    }
  },
} satisfies Puzzle
