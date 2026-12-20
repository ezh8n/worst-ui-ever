import type { Puzzle } from '../types'
import './motion.css'

// Each little browser window gets a different viewport on one shared portrait.
function portrait(section: number) {
  return `<svg viewBox="${80 * section} 0 80 108" preserveAspectRatio="none" aria-hidden="true">
    <rect width="240" height="108" fill="#d9e9ff"/>
    <g fill="white">
      <path d="M26 26q0 8 8 8-8 0-8 8 0-8-8-8 8 0 8-8M201 56q0 9 9 9-9 0-9 9 0-9-9-9 9 0 9-9"/>
      <circle cx="39" cy="82" r="3"/><circle cx="212" cy="23" r="3"/>
    </g>
    <g stroke="#293655" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
      <path fill="#ffbd57" d="M66 108Q34 95 57 46L54 12Q53 3 63 9L93 26Q118 18 146 26L176 9Q186 4 185 13L183 46Q205 95 174 108Z"/>
      <path fill="#ef8469" stroke="none" d="M65 22l3 17 13-9zM174 22l-3 17-13-9z"/>
      <path fill="#e58b36" stroke="none" d="M98 26l9-1-1 12zM115 24h10l-5 18zM133 25l9 1-8 11z"/>
      <ellipse fill="#fff6de" cx="120" cy="97" rx="43" ry="28" stroke="none"/>
      <g fill="#293655" stroke="none">
        <ellipse cx="92" cy="62" rx="6" ry="8"/><ellipse cx="148" cy="62" rx="6" ry="8"/>
      </g>
      <path fill="#293655" d="M116 73h8l-4 4z"/>
      <path fill="none" d="M108 81q7 6 12-4 5 10 12 4M66 72l-25-6M66 80l-24 4M174 72l25-6M174 80l24 4"/>
      <path fill="#fff6de" d="M54 110q0-26 19-19 12 3 10 19M157 110q-2-15 10-19 19-7 19 19"/>
    </g>
  </svg>`
}

const centers = [26, 50, 74, 17, 50, 83]
const top = (slot: number) => (slot < 3 ? 5 : 54)

export default {
  id: 'windows',
  title: ['프로필 사진 복구', 'Restore your profile photo'],
  intro: [
    '창 세 개를 점선 칸에 맞춰 사진 한 장으로 합치세요.',
    'Fit the three windows into the slots to rebuild your photo.',
  ],
  hint: [
    '창을 끌거나 창과 목적지를 차례로 누르세요. 이미 놓인 창끼리 바꿀 수도 있어요.',
    'Drag a window or tap it and a destination. Occupied windows swap places.',
  ],
  solution: [
    '처음 창 순서를 기준으로 두 번째, 세 번째, 첫 번째 창을 왼쪽부터 놓으세요.',
    'From left to right, place the original second, third and first windows.',
  ],
  mount({ root, t, assist, fail, solve }) {
    const parts = [2, 0, 1]
    const names = [t('왼쪽 귀', 'Left ear'), t('얼굴', 'Face'), t('오른쪽 귀', 'Right ear')]
    root.innerHTML = `
      <div class="photo-desk">
        ${parts
          .map(
            (part, i) => `
          <button class="pane" aria-pressed="false" aria-label="${names[part]}">
            <span class="titlebar">${assist ? part + 1 : String.fromCharCode(65 + i)}<i></i></span>
            ${portrait(part)}
          </button>`,
          )
          .join('')}
        ${[1, 2, 3]
          .map(
            (n, i) => `<button class="dock" style="left:${centers[i] - 12}%"
          aria-label="${t('위치', 'Slot')} ${n}">${n}</button>`,
          )
          .join('')}
      </div>
      <output class="note">${t('창을 끌거나 창과 위치를 차례로 누르세요.', 'Drag or tap a window and then a slot.')}</output>`
    const desk = root.querySelector<HTMLElement>('.photo-desk')!
    const panes = root.querySelectorAll<HTMLButtonElement>('.pane')
    const slots = root.querySelectorAll<HTMLButtonElement>('.dock')
    const status = root.querySelector('output')!
    const positions = [3, 4, 5]
    let selected = -1
    function layout() {
      panes.forEach((pane, i) => {
        const position = positions[i]
        pane.style.left = centers[position] - 12 + '%'
        pane.style.top = top(position) + '%'
        pane.classList.toggle('docked', position < 3)
        pane.setAttribute('aria-pressed', String(selected === i))
      })
      status.textContent =
        selected < 0
          ? t('창을 끌거나 창과 위치를 차례로 누르세요.', 'Drag or tap a window and then a slot.')
          : t('위치를 선택하세요. 숫자 키 1~3도 돼요.', 'Choose a slot or press 1, 2 or 3.')
    }
    function place(i: number, to: number) {
      if (i < 0 || to < 0) return
      const other = positions.indexOf(to)
      if (other >= 0) positions[other] = positions[i]
      positions[i] = to
      selected = -1
      layout()
      if (positions.every((slot, index) => slot === parts[index])) solve()
      else if (positions.every((slot) => slot < 3)) {
        fail(
          t(
            '고양이가 분해됐어요. 창 두 개를 눌러 맞바꾸세요.',
            'Cat disassembled. Tap two windows to swap them.',
          ),
        )
      }
    }
    slots.forEach((slot, i) => {
      slot.onclick = () => place(selected, i)
    })
    desk.onkeydown = (e) => {
      if (e.key === 'Escape') {
        selected = -1
        layout()
      }
      if (/^[1-3]$/.test(e.key)) place(selected, Number(e.key) - 1)
    }
    panes.forEach((pane, i) => {
      let drag: { x: number; y: number; left: number; top: number } | undefined
      let moved = false
      pane.onclick = (e) => {
        if (moved && e.detail) return
        if (selected >= 0 && selected !== i && positions[i] < 3) place(selected, positions[i])
        else {
          selected = selected === i ? -1 : i
          layout()
        }
      }
      pane.onpointerdown = (e) => {
        if (!e.isPrimary || e.button !== 0) return
        pane.setPointerCapture(e.pointerId)
        moved = false
        drag = { x: e.clientX, y: e.clientY, left: pane.offsetLeft, top: pane.offsetTop }
      }
      pane.onpointermove = (e) => {
        if (!drag || !pane.hasPointerCapture(e.pointerId)) return
        const dx = e.clientX - drag.x,
          dy = e.clientY - drag.y
        if (!moved && Math.hypot(dx, dy) < 5) return
        moved = true
        pane.classList.add('moving')
        pane.style.left = Math.max(0, Math.min(desk.clientWidth - pane.offsetWidth, drag.left + dx)) + 'px'
        pane.style.top = Math.max(0, Math.min(desk.clientHeight - pane.offsetHeight, drag.top + dy)) + 'px'
      }
      pane.onpointerup = (e) => {
        if (!drag || !pane.hasPointerCapture(e.pointerId)) return
        drag = undefined
        if (!moved) return
        pane.classList.remove('moving')
        const center = (100 * (pane.offsetLeft + pane.offsetWidth / 2)) / desk.clientWidth
        const y = (100 * (pane.offsetTop + pane.offsetHeight / 2)) / desk.clientHeight
        if (y < 51) place(i, center < 38 ? 0 : center > 62 ? 2 : 1)
        else layout()
      }
      pane.onpointercancel = () => {
        drag = undefined
        pane.classList.remove('moving')
        layout()
      }
    })
    layout()
  },
} satisfies Puzzle
