import type { Puzzle } from '../types'
import './social.css'

export default {
  id: 'switches',
  title: ['알림 설정', 'Notifications'],
  intro: [
    '알림을 모두 꺼 주세요. 스위치끼리 같은 전선을 쓰고 있어요.',
    'Turn off every alert. Our switches share some wiring.',
  ],
  hint: [
    '한 스위치를 누르면 바로 위와 아래 스위치도 뒤집혀요. 꺼진 스위치도 눌러 보세요.',
    'Each switch also flips its immediate neighbors. Try a switch that’s already off.',
  ],
  solution: [
    '초기 상태에서 위부터 첫 번째, 두 번째, 세 번째를 한 번씩 누르고 저장하세요.',
    'From the initial state, toggle the first, second and third switches once each. Then save.',
  ],
  mount({ root, t, solve, fail, assist, reduced }) {
    const labels = [
      t('광고 도착 예고', 'Ads about upcoming ads'),
      t('오전 4시 안부 인사', 'Daily check-in at 4 AM'),
      t('배터리 소모 리포트', 'Battery drain reports'),
      t('알림이 없다는 알림', 'No new alerts alert'),
    ]
    const on = [false, true, false, true]
    // The solution is unique modulo pairs of identical presses.
    const remaining = [true, true, true, false]
    root.innerHTML = `
      <div class="stack">
        <div class="alert-switches">
          ${labels
            .map(
              (label) => `<button role="switch">
            <span>${label}</span><b aria-hidden="true"></b><i aria-hidden="true"></i>
          </button>`,
            )
            .join('')}
        </div>
        <button class="primary">${t('설정 저장', 'Save preferences')}</button>
      </div>`
    const keys = root.querySelectorAll<HTMLButtonElement>('[role=switch]')
    function update() {
      keys.forEach((key, i) => {
        key.setAttribute('aria-checked', String(on[i]))
        key.querySelector('b')!.textContent = on[i] ? t('켬', 'ON') : t('끔', 'OFF')
        key.classList.toggle('social-suggest', assist && remaining[i])
      })
    }
    keys.forEach((key, i) => {
      key.onclick = () => {
        remaining[i] = !remaining[i]
        keys.forEach((neighbor, j) => {
          if (Math.abs(i - j) <= 1) {
            on[j] = !on[j]
            if (!reduced)
              neighbor
                .querySelector('i')!
                .animate([{ transform: 'scale(1)' }, { transform: 'scale(.8)' }, { transform: 'scale(1)' }], {
                  duration: 210,
                })
          }
        })
        update()
      }
    })
    root.querySelector<HTMLButtonElement>('.primary')!.onclick = () => {
      const n = on.filter(Boolean).length
      if (n)
        fail(
          t(
            `아직 ${n}개가 켜져 있어요. 이 사실을 매일 알려 드릴까요?`,
            `${n} still on. Would you like a daily reminder?`,
          ),
        )
      else solve()
    }
    update()
  },
} satisfies Puzzle
