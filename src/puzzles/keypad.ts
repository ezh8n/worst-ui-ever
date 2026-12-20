import type { Puzzle } from '../types'
import { icon } from '../icons'
export const code = '4826'
export default {
  id: 'keypad',
  title: ['인증번호 입력', 'Verification code'],
  intro: ['봉투가 들고 있는 4자리 숫자를 입력해 주세요.', 'Enter the four digits on the envelope’s ticket.'],
  hint: [
    '숫자들은 자리를 자주 바꿔요. 한 자리씩 눈으로 확인하세요.',
    'The keys trade seats. Look again after each digit.',
  ],
  solution: ['4 → 8 → 2 → 6을 순서대로 누르고 확인하세요.', 'Press 4 → 8 → 2 → 6 in order and confirm.'],
  mount({ root, t, fail, solve, assist, reduced, secret }) {
    let digits = ''
    let order = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']
    root.innerHTML = `<div class="slots" role="status"></div>
    <div class="keys">${order
      .slice(0, 9)
      .map((n) => '<button data-n="' + n + '">' + n + '</button>')
      .join('')}
      <button class="utility" data-action="clear" aria-label="${t('모두 지우기', 'Clear all')}">C</button>
      <button data-n="0">0</button>
      <button class="utility" data-action="back" aria-label="${t('한 자리 지우기', 'Delete digit')}">${icon('Delete', 23)}</button>
    </div><button class="primary verify">${t('확인', 'Verify')} ${icon('ArrowRight', 20)}</button>`
    const keys = Array.from(root.querySelectorAll<HTMLElement>('[data-n]'))
    function show() {
      root.querySelector('.slots')!.innerHTML = Array.from(
        { length: 4 },
        (_, i) => `<span class="${i === digits.length ? 'active' : ''}">${digits[i] || '<i></i>'}</span>`,
      ).join('')
    }
    function shift() {
      if (assist) return
      // A strict derangement: no digit stays in its old position.
      for (let i = 9; i > 0; i--) {
        const j = Math.floor(Math.random() * i)
        ;[order[i], order[j]] = [order[j], order[i]]
      }
      keys.forEach((el, i) => {
        el.dataset.n = el.textContent = order[i]
        if (!reduced)
          el.animate(
            [
              { opacity: 0.3, transform: 'translateY(2px)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 145 },
          )
      })
    }
    show()
    root.onclick = (event) => {
      const btn = (event.target as Element).closest('button')
      if (!btn) return
      if (btn.dataset.n && digits.length < 4) {
        digits += btn.dataset.n
        shift()
      } else if (btn.dataset.action === 'clear') digits = ''
      else if (btn.dataset.action === 'back') digits = digits.slice(0, -1)
      else if (btn.classList.contains('verify')) {
        if (digits === code) return solve()
        if (digits === '0000') secret()
        fail(
          digits.length < 4
            ? t('네 자리 모두 출석해야 해요.', 'All four digits must be present.')
            : t(
                '번호가 달라요. 숫자들이 또 자리를 바꿨네요.',
                'Incorrect. The keys have been rearranging themselves again.',
              ),
        )
        digits = ''
      }
      show()
    }
  },
} satisfies Puzzle
