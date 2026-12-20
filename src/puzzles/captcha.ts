import type { Puzzle } from '../types'
import './social.css'

export default {
  id: 'captcha',
  title: ['저는 로봇입니다', 'I’m a robot'],
  intro: [
    '사람은 실수가 잦아요. 명령을 한 번씩 실행해 BOT을 만드세요.',
    'Humans make mistakes. Use each command once to spell BOT.',
  ],
  hint: [
    '왼쪽 첫 칸이 1번이에요. 숫자를 먼저 지우면 명령 두 개가 남아요.',
    'Count from 1 on the left. Get rid of all digits with the first command.',
  ],
  solution: [
    '짝수 번째 삭제 → 순서 뒤집기 → 첫 글자를 끝으로 보내세요.',
    'Delete even positions, reverse, then send the first character to the end.',
  ],
  mount({ root, t, assist, reduced, solve, fail, say }) {
    const source = 'O9B7T2'
    const commands = [
      {
        label: t('첫 글자를 끝으로', 'Move the first character to the end'),
        run: (s: string) => s.slice(1) + s[0],
      },
      { label: t('순서 뒤집기', 'Reverse the order'), run: (s: string) => [...s].reverse().join('') },
      {
        label: t('짝수 번째 삭제', 'Delete even positions'),
        run: (s: string) => [...s].filter((_, i) => i % 2 === 0).join(''),
      },
    ]
    let code = source
    const order: number[] = []
    root.innerHTML = `
      <div class="stack">
        <div class="bot-readout">
          <output aria-live="polite"></output>
          <span>${t('목표', 'Goal')} <b>BOT</b></span>
        </div>
        ${commands.map(({ label }, i) => `<button data-cmd="${i}"><span>${label}</span><b></b></button>`).join('')}
        <button class="bot-clear">${t('명령 초기화', 'Reset commands')}</button>
      </div>`
    const display = root.querySelector('output')!
    const keys = root.querySelectorAll<HTMLButtonElement>('[data-cmd]')
    const clear = root.querySelector<HTMLButtonElement>('.bot-clear')!
    function update() {
      display.setAttribute('aria-label', code.split('').join(' '))
      display.innerHTML = [...code].map((c) => `<i aria-hidden="true">${c}</i>`).join('')
      if (!reduced && order.length) display.animate([{ opacity: 0.5 }, { opacity: 1 }], { duration: 220 })
      keys.forEach((key, index) => {
        const position = order.indexOf(index)
        key.disabled = position !== -1
        key.querySelector('b')!.textContent = position < 0 ? '' : String(position + 1)
        key.classList.toggle(
          'social-suggest',
          assist && index === 2 - order.length && order.every((n, i) => n === 2 - i),
        )
      })
      clear.disabled = !order.length
    }
    keys.forEach((key, index) => {
      key.onclick = () => {
        code = commands[index].run(code)
        order.push(index)
        update()
        if (order.length === commands.length) {
          if (code === 'BOT') solve()
          else
            fail(
              t(
                '인간의 흔적이 발견됐어요. 명령을 초기화하세요.',
                'We detected a human. Reset the commands and try again.',
              ),
            )
        }
      }
    })
    clear.onclick = () => {
      code = source
      order.length = 0
      update()
      say(t('기억을 지웠습니다. 무슨 얘기였죠?', 'Memory erased. What were we talking about?'))
      keys[0].focus({ preventScroll: true })
    }
    update()
  },
} satisfies Puzzle
