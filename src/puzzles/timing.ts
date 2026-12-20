import type { Puzzle } from '../types'
import './controls.css'

export default {
  id: 'timing',
  title: ['인간미 측정', 'Humanity check'],
  intro: [
    '인간미를 70~80%에서 멈추세요. 100% 인간은 오히려 수상해요.',
    'Stop the slider at 70–80% human. Anyone 100% human is suspicious.',
  ],
  hint: [
    '놓칠 때마다 조금씩 느려져요. 손잡이가 파란 구간에 들어오면 버튼을 누르세요.',
    'The slider slows down after a miss. Press the button when the knob is in the blue zone.',
  ],
  solution: [
    '출발 후 75% 근처에서 멈추세요. 동작 줄이기에서는 +5%로 70%까지 올리고 확인하세요.',
    'Start, then stop near 75%. With reduced motion, step up to 70% and confirm.',
  ],
  mount({ root, t, signal, solve, fail, reduced, assist }) {
    root.innerHTML = `
      <div class="humanity">
        <output aria-live="off">0%</output>
        <div class="scale" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"
            aria-label="${t('인간미', 'Humanity')}">
          <div class="sweet"></div>
          <span class="knob"></span>
        </div>
        <div class="ticks"><span>0%</span><strong>70–80%</strong><span>100%</span></div>
      </div>
      <div class="stack">
        ${reduced ? '<div class="steps"><button data-step="-5">−5%</button><button data-step="5">+5%</button></div>' : ''}
        <button class="primary"></button>
      </div>`
    const action = root.querySelector<HTMLButtonElement>('.primary')!
    const meter = root.querySelector<HTMLElement>('.scale')!
    const output = root.querySelector('output')!
    let value = 0
    let running = false
    let misses = 0
    let position = 0
    let frame = 0
    let lastTime = 0

    const draw = (percent: number) => {
      value = Math.max(0, Math.min(100, Math.round(percent)))
      meter.setAttribute('aria-valuenow', String(value))
      meter.style.setProperty('--position', value + '%')
      meter.classList.toggle('in-zone', value >= 70 && value <= 80)
      output.textContent = value + '%'
    }
    const move = (now: number) => {
      if (!running || signal.aborted) return
      // Clamp dropped frames so the entire target can't be skipped on a slow phone.
      const speed = assist ? 0.012 : 0.037 / (1 + Math.min(4, misses) * 0.5)
      position = (position + Math.min(now - lastTime, 50) * speed) % 200
      lastTime = now
      draw(100 - Math.abs(100 - position))
      frame = requestAnimationFrame(move)
    }
    root.querySelectorAll<HTMLButtonElement>('[data-step]').forEach((button) => {
      button.onclick = () => draw(value + Number(button.dataset.step))
    })
    action.textContent = reduced ? t('확인', 'Confirm') : t('측정 시작', 'Start test')
    action.onclick = () => {
      if (!running && !reduced) {
        running = true
        draw((position = 0))
        action.textContent = t('지금 멈추기', 'Stop now')
        lastTime = performance.now()
        frame = requestAnimationFrame(move)
        return
      }
      running = false
      cancelAnimationFrame(frame)
      if (value >= 70 && value <= 80) solve()
      else {
        misses++
        if (!reduced) action.textContent = t('다시 측정', 'Try again')
        fail(
          value < 70
            ? t(`${value}%라니, 로봇 쪽에 더 가깝네요.`, `${value}%? Mostly robot.`)
            : t(`${value}%라니, 사람인 척하는 로봇 같아요.`, `${value}%? A robot trying too hard.`),
        )
      }
    }
    return () => cancelAnimationFrame(frame)
  },
} satisfies Puzzle
