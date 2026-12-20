import type { Puzzle } from '../types'
import './motion.css'

export default {
  id: 'gravity',
  title: ['별명 입력', 'Enter your nickname'],
  intro: [
    '배정된 별명 FALL을 위에서 아래로 입력하세요.',
    'Fill in your assigned nickname, FALL, from top to bottom.',
  ],
  hint: ['먼저 입력한 글자일수록 아래에 깔려요.', 'The first letter you enter sinks to the bottom.'],
  solution: ['L, L, A, F 순서로 떨어뜨리세요.', 'Drop L, L, A, F, in that order.'],
  mount({ root, t, signal, solve, assist, reduced, fail }) {
    root.innerHTML = `
      <div class="stack">
        <div class="well-grid">
          <div class="assignment">
            <span>${t('배정된 별명', 'Assigned')}</span>
            <strong>FALL</strong>
            <span class="falling-arrow" aria-hidden="true">↓</span>
          </div>
          <div class="well" role="textbox" tabindex="0" aria-multiline="true"
           aria-label="${t('별명 입력. F, A, L과 백스페이스 키 사용', 'Nickname. Use F, A, L and Backspace')}">
            ${Array.from('FALL', (letter) => `<div class="level" aria-hidden="true">${assist ? letter : '·'}</div>`).join('')}
          </div>
          <div class="reading">
            <span>${t('입력한 별명', 'Your entry')}</span>
            <output>____</output>
            <button class="clear">${t('비우기', 'Clear')}</button>
          </div>
        </div>
        <div class="drop-keys">
          <button>F</button><button>A</button><button>L</button>
          <button aria-label="${t('한 글자 지우기', 'Backspace')}">⌫</button>
        </div>
      </div>`
    const well = root.querySelector<HTMLElement>('.well')!
    const clear = root.querySelector<HTMLButtonElement>('.clear')!
    const keys = root.querySelectorAll<HTMLButtonElement>('.drop-keys button')
    const output = root.querySelector('output')!
    let value = ''
    function refresh() {
      output.textContent = value.padStart(4, '_')
      clear.disabled = !value
      keys.forEach((key, i) => {
        key.disabled = i === 3 ? !value : value.length === 4
      })
    }
    function edit(key: string) {
      if (value === 'FALL') return
      if (key === 'BACKSPACE' && value) {
        well.querySelector('.glyph:last-child')?.remove()
        value = value.slice(1)
      } else if (/^[FAL]$/.test(key) && value.length < 4) {
        const tile = document.createElement('span')
        tile.className = 'glyph'
        tile.textContent = key
        tile.style.bottom = 25 * value.length + '%'
        well.append(tile)
        if (!reduced) {
          const height = 4 - value.length
          tile.animate(
            [
              { transform: `translateY(-${100 * height}%)`, easing: 'ease-in' },
              { transform: 'translateY(0)', offset: 0.72 },
              { transform: 'translateY(-9%)', offset: 0.84 },
              { transform: 'translateY(0)' },
            ],
            210 * Math.sqrt(height),
          )
        }
        value = key + value
      } else return
      refresh()
      if (value === 'FALL') solve()
      else if (value.length === 4)
        fail(
          t(
            '중력 때문에 별명이 달라졌어요. 비우고 다시 입력해 보세요.',
            'Gravity changed your nickname. Clear it and try again.',
          ),
        )
    }
    keys.forEach((button, i) => {
      button.onclick = () => edit(i === 3 ? 'BACKSPACE' : button.textContent!)
    })
    clear.onclick = () => {
      well.querySelectorAll('.glyph').forEach((tile) => tile.remove())
      value = ''
      refresh()
      well.focus({ preventScroll: true })
    }
    root.addEventListener(
      'keydown',
      (e) => {
        if (e.altKey || e.ctrlKey || e.metaKey || e.repeat || !/^(f|a|l|Backspace)$/i.test(e.key)) return
        e.preventDefault()
        edit(e.key.toUpperCase())
      },
      { signal },
    )
    refresh()
  },
} satisfies Puzzle
