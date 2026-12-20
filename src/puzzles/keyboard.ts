import type { Puzzle } from '../types'
import './controls.css'

export default {
  id: 'keyboard',
  title: ['추천인 코드 입력', 'Enter referral code'],
  intro: [
    '원형 자판으로 SPIN을 입력하세요. 오타 방지를 위해 자판을 골고루 섞어 드려요.',
    'Type SPIN on the wheel. We rotate the keys for even wear.',
  ],
  hint: [
    '자판 중앙에 브레이크가 있어요. 눌러서 회전을 멈춰 보세요.',
    'The center of the wheel doubles as a brake. Press it to stop the rotation.',
  ],
  solution: [
    '회전을 멈춘 뒤 S, P, I, N을 차례대로 누르세요.',
    'Stop the wheel, then select S, P, I and N in order.',
  ],
  mount({ root, t, signal, solve, fail, reduced, assist }) {
    const target = 'SPIN'
    const order = 'SOINUPTA'
    let paused = reduced || assist
    let reverse = false
    let count = 0
    root.innerHTML = `
      <div class="spelling" aria-live="polite">
        ${Array.from(target, (letter) => `<span>${letter}</span>`).join('')}
      </div>
      <div class="dial">
        <button class="brake"></button>
        <div class="orbit">
          ${Array.from(
            order,
            (letter, index) => `
            <div class="spoke" style="--angle:${index * (360 / order.length)}deg">
              <button data-letter="${letter}">${letter}</button>
            </div>`,
          ).join('')}
        </div>
      </div>`
    const orbit = root.querySelector<HTMLElement>('.orbit')!
    const brake = root.querySelector<HTMLButtonElement>('.brake')!
    const slots = root.querySelectorAll<HTMLElement>('.spelling span')
    let angle = 0
    let frame = 0
    let lastTime = 0
    const rotate = () => orbit.style.setProperty('--turn', angle + 'deg')
    function tick(now: number) {
      if (signal.aborted || paused || count === target.length) return
      const delta = Math.min(now - lastTime, 50)
      lastTime = now
      angle += delta * (reverse ? -1 : 1) * (assist ? 0.012 : 0.027)
      rotate()
      frame = requestAnimationFrame(tick)
    }
    function setPaused(stop: boolean) {
      paused = stop
      brake.innerHTML = paused
        ? `<svg width="18" height="18" aria-hidden="true"><path d="M5 2v14l11-7Z" fill="currentColor"/></svg>${t('회전', 'Spin')}`
        : `<svg width="18" height="18" aria-hidden="true"><path d="M4 2h4v14H4zm7 0h4v14h-4z" fill="currentColor"/></svg>${t('정지', 'Stop')}`
      cancelAnimationFrame(frame)
      if (!paused) {
        lastTime = performance.now()
        frame = requestAnimationFrame(tick)
      }
    }
    brake.onclick = () => setPaused(!paused)
    orbit.querySelectorAll<HTMLButtonElement>('[data-letter]').forEach((key) => {
      key.onfocus = () => {
        if (key.matches(':focus-visible')) setPaused(true)
      }
      key.onclick = () => {
        if (key.dataset.letter !== target[count]) {
          fail(
            t(
              `그건 ${key.dataset.letter}예요. 다음 글자는 ${target[count]}입니다.`,
              `That was ${key.dataset.letter}. Look for ${target[count]}.`,
            ),
          )
          return
        }
        reverse = !reverse
        const slot = slots[count++]
        slot.classList.add('typed')
        slot.setAttribute('aria-label', t(`${slot.textContent} 입력됨`, `${slot.textContent} typed`))
        if (count === target.length) {
          cancelAnimationFrame(frame)
          solve()
        }
      }
    })
    setPaused(paused)
    return () => cancelAnimationFrame(frame)
  },
} satisfies Puzzle
