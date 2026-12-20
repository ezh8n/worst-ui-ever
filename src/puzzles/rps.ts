import type { Puzzle } from '../types'
import './social.css'

// The bot copies the previous play, so no throw ever depends on chance.
const icons = [
  '<path d="m5 24 5-11 12-5 12 6 3 13-9 7H12Z" fill="#d2dcff"/><path d="m10 13 8 6 10-2 6-3M5 24l11 3 2-8m-2 8-4 7m16 0-3-8 3-9" fill="none"/>',
  '<path d="M9 5h17l7 7v24H9z" fill="white"/><path d="M26 5v8h7" fill="#9bb5ff"/><path d="M15 19h12m-12 5h12m-12 5h7"/>',
  '<path d="M15 27 32 5 21 21 9 5l17 22" fill="none" stroke-width="3"/><circle cx="12" cy="30" r="6" fill="#ffdf87"/><circle cx="29" cy="30" r="6" fill="#ffdf87"/><circle cx="20.5" cy="20" r="1.5" fill="white"/>',
]
export default {
  id: 'rps',
  title: ['가위바위보 인증', 'Rock, paper, scissors'],
  intro: [
    '승부욕이 강한 인증 봇을 두 번 이겨야 버튼이 열려요.',
    'Beat our very competitive bot twice to unlock the button.',
  ],
  hint: [
    '봇은 처음에 바위를 내고, 그다음부터는 직전에 당신이 낸 손을 따라 해요.',
    'The bot starts with rock, then copies your previous move.',
  ],
  solution: [
    '처음부터 보, 가위 순서로 내고 인증 버튼을 누르세요.',
    'From the start, play paper, then scissors. Press Verify.',
  ],
  mount({ root, t, assist, reduced, solve, fail, say, secret }) {
    const names = [t('바위', 'Rock'), t('보', 'Paper'), t('가위', 'Scissors')]
    let opponent = 0,
      wins = 0,
      ties = 0
    root.innerHTML = `
      <div class="stack">
        <div class="rps-stage">
          <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="3" aria-hidden="true">
            <path d="M40 21V8"/><circle cx="40" cy="7" r="4" fill="#ffdf87"/>
            <rect x="3" y="33" width="74" height="23" rx="7" fill="#b5c4ff"/>
            <rect x="10" y="19" width="60" height="49" rx="14" fill="white"/>
            <rect x="17" y="27" width="46" height="23" rx="9" fill="currentColor"/>
            <g stroke="#ddffcc" stroke-width="4"><path d="M31 36v5m18-5v5"/></g>
            <path class="bot-mouth" d="M34 57q6 6 12 0"/>
          </svg>
          <div>
            <b>${t('인증 봇', 'Verifier bot')}</b>
            <p aria-live="polite">${t('처음엔 바위! 다음엔 당신의 직전 수를 따라 해요.', 'Rock first! Then I’ll copy your last move.')}</p>
          </div>
        </div>
        <div class="rps-record note">
          <span>${t('내가 직전에 낸 손', 'My last move')} <strong>—</strong></span>
          <span>${t('승리', 'Wins')} <b>0 / 2</b></span>
        </div>
        <div class="rps-hands">${names
          .map(
            (name, i) => `
          <button data-hand="${i}">
            <svg viewBox="0 0 42 42" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[i]}</svg>
            ${name}
          </button>`,
          )
          .join('')}
        </div>
        <button class="primary" disabled>${t('인증하기', 'Verify')}</button>
      </div>`
    const hand = root.querySelectorAll<HTMLButtonElement>('[data-hand]')
    const bot = root.querySelector<SVGElement>('.rps-stage svg')!
    const submit = root.querySelector<HTMLButtonElement>('.primary')!
    function draw() {
      hand.forEach((key, i) => {
        key.classList.toggle('social-suggest', assist && wins < 2 && i === (opponent + 1) % 3)
        key.disabled = wins >= 2
      })
      submit.disabled = wins < 2
      root.querySelector('.rps-record b')!.textContent = `${wins} / 2`
    }
    hand.forEach((key, me) => {
      key.onclick = () => {
        if (!reduced)
          bot.animate(
            [{ transform: 'rotate(-10deg)' }, { transform: 'rotate(6deg)' }, { transform: 'none' }],
            { duration: 230 },
          )
        const won = me === (opponent + 1) % 3
        ties = me === opponent ? ties + 1 : 0
        if (won) wins++
        root.querySelector('.rps-record strong')!.textContent = names[me]
        const speech =
          wins === 2
            ? t('버튼을 열었어요. 아무한테도 말하지 마세요.', 'Button unlocked. Let’s keep this between us.')
            : t('이번에도 당신의 직전 수를 따라 할 거예요.', 'I’m still copying your last move.')
        root.querySelector('.rps-stage p')!.textContent = speech
        root.querySelector('.bot-mouth')!.setAttribute('d', won ? 'M34 60q6-6 12 0' : 'M34 57q6 6 12 0')
        const result = won
          ? t('이겼어요!', 'You win!')
          : ties
            ? t('비겼어요.', 'A draw.')
            : t('졌어요.', 'You lose.')
        const msg = t(`봇은 ${names[opponent]}! ${result}`, `Bot played ${names[opponent]}. ${result}`)
        if (won) say(msg)
        else fail(msg)
        if (ties === 3) secret()
        opponent = me
        draw()
        if (wins === 2) submit.focus({ preventScroll: true })
      }
    })
    submit.onclick = () => {
      if (wins === 2) solve()
    }
    draw()
  },
} satisfies Puzzle
