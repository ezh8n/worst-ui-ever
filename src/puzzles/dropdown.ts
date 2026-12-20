import type { Puzzle } from '../types'
import './controls.css'

export default {
  id: 'dropdown',
  title: ['선호 수온 설정', 'Shower preferences'],
  intro: [
    '회원 전용 샤워실의 수온을 표준값 37.428 °C로 설정하세요.',
    'Set the members-only shower to the standard 37.428 °C.',
  ],
  hint: [
    '고를 때마다 새 메뉴가 나타나요. 소수점 아래 세 자리까지 골라 주세요.',
    'Every selection reveals another menu. Go three decimal places deep.',
  ],
  solution: [
    '37 → 37.4 → 37.42 → 37.428 °C 순서로 고르세요.',
    'Choose 37, then 37.4, then 37.42, then 37.428 °C.',
  ],
  mount({ root, t, solve, fail }) {
    const target = '37.428'
    const labels = [
      t('기본 수온', 'Temperature'),
      t('세부 조정', 'Fine tuning'),
      t('초미세 조정', 'Finer tuning'),
      t('분자 단위', 'Molecular tuning'),
    ]
    root.innerHTML = `
      <div class="temperature">
        <svg width="24" height="32" viewBox="0 0 24 32" fill="none" aria-hidden="true">
          <path d="M8 18V6a4 4 0 0 1 8 0v12a7 7 0 1 1-8 0Z M12 11v12m7-16h4m-4 4h3m-3 4h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          <circle cx="12" cy="24" r="3" fill="currentColor"/>
        </svg>
        <output>––.–––</output> °C
      </div>
      <div class="stack"></div>`
    const menu = root.querySelector('.stack')!
    const value = root.querySelector('output')!

    function addLevel(level: number, prefix: string) {
      const label = document.createElement('label')
      label.textContent = labels[level]
      const select = document.createElement('select')
      select.add(new Option(t('선택하세요', 'Choose'), ''))
      // Extend the string directly so no rounding errors can trap the player.
      const digits =
        level === 0 ? Array.from({ length: 37 }, (_, i) => i + 12) : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
      for (const digit of digits) {
        const reading = prefix + (level === 1 ? '.' : '') + digit
        select.add(new Option(`${reading} °C`, reading))
      }
      select.onchange = () => {
        while (label.nextElementSibling) label.nextElementSibling.remove()
        const current = select.value || prefix
        value.textContent = current
          ? (current.length === 2 ? current + '.' : current).padEnd(6, '–')
          : '––.–––'
        if (!select.value) return
        if (level < 3) addLevel(level + 1, current)
        else if (current === target) solve()
        else
          fail(
            t(
              '수온 오차가 감지됐어요. 틀린 자리부터 다시 골라 주세요.',
              'Temperature drift detected. Correct the first mismatched digit.',
            ),
          )
      }
      label.append(select)
      menu.append(label)
    }
    addLevel(0, '')
  },
} satisfies Puzzle
