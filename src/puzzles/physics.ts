import type { Puzzle } from '../types'
import './motion.css'

// One world unit is one logical canvas pixel. A fixed time step keeps a shot
// repeatable across devices and in the instant, reduced-motion simulation.
const dt = 1 / 180
const floor = 157,
  goal = 272
const launch = (power: number) => ({
  x: 48,
  y: floor,
  vx: 4 * power,
  vy: -4 * power,
  banked: false,
  bounced: false,
})
type Body = ReturnType<typeof launch>

function step(b: Body, tolerance: number): 'hit' | 'miss' | undefined {
  b.vy += 700 * dt
  b.x += b.vx * dt
  b.y += b.vy * dt
  if (b.x >= 345) {
    b.x = 690 - b.x
    b.vx *= -0.9
    b.banked = true
  }
  if (b.y >= floor && b.vy > 0) {
    b.y = floor
    if (b.bounced) return 'miss'
    if (Math.abs(b.x - goal) <= tolerance) return 'hit'
    b.bounced = true
    b.vy *= -0.32
    b.vx *= 0.4
  }
}

export default {
  id: 'physics',
  title: ['약관 동의', 'Accept the terms'],
  intro: ['체크박스를 날려서 점선 안에 착륙시키세요.', 'Launch the checkbox into the dashed square.'],
  hint: [
    '점들은 체크박스의 비행 경로예요. 첫 착지만 유효합니다.',
    'Dots preview your flight. Only the first landing counts.',
  ],
  solution: ['발사 세기를 70%로 맞추고 동의하세요.', 'Set launch power to 70% and press Agree.'],
  mount({ root, t, assist, reduced, fail, solve, secret }) {
    root.innerHTML = `
      <div class="stack">
        <canvas width="1080" height="591" role="img"
          aria-label="${t('오른쪽 점선으로 날아가는 체크박스. 적정 세기는 70%입니다.', 'Fly a checkbox to the right. Ideal power is 70%.')}"></canvas>
        <label class="launch-controls">
          ${t('발사 세기', 'Power')}
          <input type="range" min="30" max="100" step="2" value="50" />
          <output>50%</output>
        </label>
        <button class="primary">${t('동의합니다', 'I agree')}</button>
      </div>`
    const canvas = root.querySelector('canvas')!
    const g = canvas.getContext('2d')!
    const range = root.querySelector('input')!
    const button = root.querySelector('button')!
    const css = getComputedStyle(root)
    const blue = css.getPropertyValue('--blue').trim() || '#345bff'
    const ink = css.getPropertyValue('--ink').trim() || '#142345'
    const tolerance = assist ? 34 : 16
    let frame = 0
    g.scale(3, 3)

    function render(body = launch(range.valueAsNumber), preview = true) {
      g.clearRect(0, 0, 360, 197)
      g.beginPath()
      g.moveTo(0, 170)
      g.lineTo(360, 170)
      g.strokeStyle = '#b3bdcf'
      g.lineWidth = 1
      g.stroke()
      g.save()
      g.fillStyle = '#345bff18'
      g.strokeStyle = blue
      g.setLineDash([4, 4])
      g.lineWidth = 2
      g.beginPath()
      g.roundRect(goal - tolerance - 10, floor - 32, 2 * tolerance + 20, 45, 7)
      g.fill()
      g.stroke()
      g.restore()
      g.fillStyle = ink
      g.font = '600 13px system-ui, sans-serif'
      g.textAlign = 'center'
      g.fillText(t('동의란', 'Agree here'), goal, 188)

      // Preview and play use the same gravity, restitution and collision rules.
      if (preview) {
        const dot = { ...body }
        for (let i = 0; i < 250; i++) {
          const result = step(dot, tolerance)
          if (result || dot.bounced) break
          if (i % 9 === 0) {
            g.beginPath()
            g.arc(dot.x, dot.y, 2.4, 0, 2 * Math.PI)
            g.fillStyle = blue
            g.fill()
          }
        }
      }
      g.save()
      g.translate(body.x, body.y)
      g.rotate((floor - body.y) / 36)
      g.fillStyle = blue
      g.beginPath()
      g.roundRect(-13, -13, 26, 26, 6)
      g.fill()
      g.beginPath()
      g.moveTo(-6, 0)
      g.lineTo(-2, 4)
      g.lineTo(6, -5)
      g.strokeStyle = 'white'
      g.lineWidth = 3.3
      g.lineJoin = g.lineCap = 'round'
      g.stroke()
      g.restore()
    }
    render()
    range.oninput = () => {
      root.querySelector('output')!.textContent = range.value + '%'
      render()
    }
    button.onclick = () => {
      const body = launch(range.valueAsNumber)
      button.disabled = range.disabled = true
      let start = performance.now(),
        ticks = 0
      function fly(now: number) {
        const until = reduced ? 500 : (now - start) / (1000 * dt)
        while (ticks < until) {
          ticks++
          const result = step(body, tolerance)
          if (result === 'hit') {
            body.x = goal
            render(body, false)
            if (body.banked) secret()
            solve()
            return
          }
          if (result === 'miss') {
            button.disabled = range.disabled = false
            fail(
              t(
                '동의가 반송됐습니다. 세기를 조절해 보세요.',
                'Consent bounced. Adjust the power and try again.',
              ),
            )
            render()
            return
          }
        }
        render(body, false)
        frame = requestAnimationFrame(fly)
      }
      fly(start)
    }
    return () => cancelAnimationFrame(frame)
  },
} satisfies Puzzle
