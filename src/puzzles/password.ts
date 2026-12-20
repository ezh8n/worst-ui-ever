import type { Puzzle } from '../types'
import './controls.css'

export default {
  id: 'password',
  title: ['비밀번호 만들기', 'Create a password'],
  intro: [
    '게임용 암호 CAT을 고쳐 주세요. 실제 비밀번호는 입력하지 마세요.',
    'Edit the sample code CAT. Never enter a real password.',
  ],
  hint: [
    '규칙은 최대 다섯 개예요. 고양이는 상자 안에서 안전해요.',
    'There are five rules in all. Cats feel safe inside boxes.',
  ],
  solution: [
    'CAT 뒤에 4, 5, !를 붙이고 [ ]를 눌러 [CAT]45!를 만드세요.',
    'Add 4, 5 and ! after CAT. Press [ ] to get [CAT]45!',
  ],
  mount({ root, t, solve, fail, say }) {
    const rules: [string, (value: string) => boolean][] = [
      [t('숫자를 두 개 이상 넣으세요.', 'Include at least two digits.'), (v) => /\d.*\d/.test(v)],
      [
        t('숫자를 모두 더하면 9가 되어야 해요.', 'The digits must add up to 9.'),
        (v) => [...v].reduce((sum, ch) => sum + (Number(ch) || 0), 0) === 9,
      ],
      [t('마지막에 느낌표가 필요해요!', 'End on an excited note! Use !'), (v) => v.endsWith('!')],
      [t('CAT을 상자 [ ] 안에 넣으세요.', 'Put CAT in a box [ ].'), (v) => v.includes('[CAT]')],
      [
        t('딱 여덟 글자여야 해요. 진짜 끝.', 'Exactly 8 characters. Last rule, promise.'),
        (v) => v.length === 8,
      ],
    ]
    root.innerHTML = `
      <div class="stack">
        <div class="code-field">
          <input type="text" value="CAT" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="12"
            aria-label="${t('게임용 예시 암호', 'Sample code for this game')}">
          <button class="restore" type="button">${t('원래대로', 'Restore')}</button>
        </div>
        <div class="code-keys">
          ${['3', '!', '5', '[ ]', '4'].map((key) => `<button type="button" data-key="${key}">${key}</button>`).join('')}
        </div>
        <ul aria-live="polite"></ul>
        <button class="primary">${t('암호 확인', 'Check code')}</button>
      </div>`
    const input = root.querySelector('input')!
    const list = root.querySelector('ul')!
    let shown = 1
    const update = () => {
      const valid = rules.map(([, test]) => test(input.value))
      const first = valid.indexOf(false)
      shown = Math.max(shown, first === -1 ? rules.length : first + 1)
      list.innerHTML = rules
        .slice(0, shown)
        .map(
          ([label], index) => `
        <li class="${valid[index] ? 'valid' : ''}">
          <span>${valid[index] ? '✓' : index + 1}</span>${label}
        </li>`,
        )
        .join('')
      return first === -1
    }
    const submit = () => {
      if (update()) solve()
      else
        fail(
          t(
            '보안팀에서 수정을 요청했어요. 위의 조건을 확인하세요.',
            'Security sent it back. Check the rules above.',
          ),
        )
    }
    input.oninput = () => {
      // Keep this a toy alphabet. No input value leaves this module.
      const code = input.value.toUpperCase().replace(/[^CAT0-9!\[\]]/g, '')
      if (code !== input.value) {
        input.value = code
        say(t('C, A, T, 숫자, !, [ ]만 쓸 수 있어요.', 'Only C, A, T, digits, ! and [ ] are allowed.'))
      }
      update()
    }
    input.onkeydown = (e) => {
      if (e.key === 'Enter' && !e.isComposing) submit()
    }
    root.querySelector<HTMLButtonElement>('.restore')!.onclick = () => {
      input.value = 'CAT'
      update()
    }
    root.querySelectorAll<HTMLButtonElement>('[data-key]').forEach((button) => {
      button.onclick = () => {
        const key = button.dataset.key!
        if (key === '[ ]') {
          input.value = input.value.replace(/[\[\]]/g, '').replace('CAT', '[CAT]')
        } else if (input.value.length < input.maxLength) input.value += key
        update()
      }
    })
    root.querySelector<HTMLButtonElement>('.primary')!.onclick = submit
    update()
  },
} satisfies Puzzle
