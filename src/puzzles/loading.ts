import type { Puzzle } from '../types'
import './controls.css'

export default {
  id: 'loading',
  title: ['가입 처리 중', 'Processing signup'],
  intro: [
    '신청서를 전송하고 있어요. 남은 시간은 계산하기 싫다고 하네요.',
    'Sending your application. The time estimator has resigned.',
  ],
  hint: [
    '로딩이 끝나려면 1%가 더 필요해요. 할인된 건 가격이 아니었나 봐요.',
    'You need one more percent. That discount came out of the progress bar.',
  ],
  solution: [
    '1% 할인 쿠폰을 누르고 진행 막대를 누르세요. 쿠폰을 막대로 끌어도 돼요.',
    'Press the 1% coupon and then the progress bar, or drag the coupon onto the bar.',
  ],
  mount({ root, t, solve, say, assist }) {
    root.innerHTML = `
      <div class="transfer">
        <output>99%</output>
        <button class="progress-drop" aria-label="${t('가입 진행률 99%', 'Signup progress 99%')}">
          <span></span>
        </button>
        <div class="note">${t('마지막 1%를 기다리는 중…', 'Waiting for the last 1%…')}</div>
      </div>
      <div class="receipt">
        <span>${t('신규 회원 혜택', 'Welcome benefit')}</span>
        <button class="coupon" aria-pressed="false">${t('1% 할인', '1% OFF')}</button>
      </div>
      <div class="token" hidden aria-hidden="true">+1%</div>`
    const coupon = root.querySelector<HTMLButtonElement>('.coupon')!
    const bar = root.querySelector<HTMLButtonElement>('.progress-drop')!
    const token = root.querySelector<HTMLElement>('.token')!
    const note = root.querySelector<HTMLElement>('.transfer .note')!
    let selected = false
    let done = false
    let start: { x: number; y: number } | undefined
    const guide = t('진행 막대에 1%를 돌려주세요.', 'Return 1% to the progress bar.')
    function finish() {
      if (done) return
      done = true
      root.querySelector('output')!.textContent = '100%'
      bar.setAttribute('aria-label', t('가입 진행률 100%', 'Signup progress 100%'))
      bar.classList.add('complete')
      coupon.textContent = t('할인 취소', 'Refunded')
      coupon.disabled = true
      note.textContent = t('정가로 가입했어요.', 'Joined at full price.')
      solve()
    }
    function select() {
      selected = true
      coupon.setAttribute('aria-pressed', 'true')
      coupon.textContent = '+1%'
      bar.classList.add('ready')
      note.textContent = guide
      bar.focus({ preventScroll: true })
    }
    if (assist) note.textContent = t('할인 쿠폰을 눌러 보세요.', 'Try pressing the coupon.')
    bar.onclick = () => {
      if (selected) finish()
      else say(t('쿠폰을 썼더니 로딩이 1% 할인됐어요.', 'The coupon took 1% off the loading bar.'))
    }
    coupon.onclick = select
    coupon.onpointerdown = (event) => {
      if (!event.isPrimary || event.button !== 0) return
      start = { x: event.clientX, y: event.clientY }
      coupon.setPointerCapture(event.pointerId)
    }
    coupon.onpointermove = (event) => {
      if (!start || !event.isPrimary) return
      if (Math.hypot(start.x - event.clientX, start.y - event.clientY) < 6) return
      const bounds = root.getBoundingClientRect()
      token.hidden = false
      token.style.left = Math.max(25, Math.min(bounds.width - 25, event.clientX - bounds.left)) + 'px'
      token.style.top = Math.max(16, Math.min(bounds.height - 16, event.clientY - bounds.top)) + 'px'
      bar.classList.add('ready')
    }
    coupon.onpointerup = (event) => {
      if (!start || !event.isPrimary) return
      start = undefined
      token.hidden = true
      const rect = bar.getBoundingClientRect()
      if (
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top - 14 &&
        event.clientY <= rect.bottom + 14
      )
        finish()
    }
    coupon.onpointercancel = () => {
      start = undefined
      token.hidden = true
      if (!selected) bar.classList.remove('ready')
    }
  },
} satisfies Puzzle
