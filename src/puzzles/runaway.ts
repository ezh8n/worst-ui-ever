import type { Puzzle } from '../types'
import './controls.css'

export default {
  id: 'runaway',
  title: ['가입 신청서 제출', 'Submit application'],
  intro: [
    '제출 버튼을 눌러 주세요. 낯을 좀 가리지만 체력이 약한 편이에요.',
    'Press Submit. The button is a bit shy and very out of shape.',
  ],
  hint: [
    '계속 쫓아가면 지쳐서 멈춰요. 도망간 자리 근처에 뭔가 떨어져 있네요.',
    'Keep chasing it until it gets tired. Or look at what it dropped.',
  ],
  solution: [
    '제출 버튼을 네 번 쫓은 뒤 누르세요. 첫 도주 후 점선 핀을 누르면 바로 고정돼요.',
    'Chase it four times, then press Submit. The dotted pin after the first escape also stops it.',
  ],
  mount({ root, t, solve, secret, reduced, assist }) {
    const route = [
      [0.5, 0.5],
      [1, 0],
      [0, 1],
      [0, 0],
      [1, 1],
    ]
    let position = 0
    let left = assist ? 2 : route.length - 1
    root.innerHTML = `
      <div class="chase">
        <button class="pin" hidden aria-label="${t('선택한 버튼 고정', 'Pin the button')}" title="${t('고정', 'Pin')}">
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">
            <path d="m13 3 8 8-2 2-2-1-4 4v4l-9-9h4l4-4-1-2zM8.5 15.5 3 21"/>
          </svg>
        </button>
        <button class="primary runner">${t('제출하기', 'Submit')}</button>
      </div>
      <div class="energy" role="status"></div>`
    const runner = root.querySelector<HTMLButtonElement>('.runner')!
    const pin = root.querySelector<HTMLButtonElement>('.pin')!
    const status = root.querySelector<HTMLElement>('.energy')!
    const render = () => {
      const [x, y] = route[position]
      runner.style.left = `calc((100% - var(--bw)) * ${x})`
      runner.style.top = `calc((100% - var(--bh)) * ${y})`
      pin.hidden = !position || !left
      status.innerHTML = left
        ? `${t('버튼 체력', 'Stamina')} <b>${'♥'.repeat(left)}</b>`
        : t('잠시만요… 숨 좀 고를게요.', 'Just… catching my breath.')
    }
    const escape = () => {
      position++
      left--
      render()
    }
    runner.onpointerenter = (event) => {
      if (left && !reduced && event.pointerType === 'mouse') escape()
    }
    runner.onclick = () => {
      if (left) escape()
      else solve()
    }
    pin.onclick = () => {
      left = 0
      render()
      runner.focus({ preventScroll: true })
      secret()
    }
    render()
  },
} satisfies Puzzle
