import type { Puzzle } from '../types'
import './social.css'

export default {
  id: 'persuade',
  title: ['버튼 노조 협상', 'Button union talks'],
  intro: [
    '버튼들이 단체 파업 중이에요. 세 버튼의 요구를 들어주고 합의를 받아내세요.',
    'The buttons are on strike. Meet all three demands to get them back to work.',
  ],
  hint: [
    '버튼을 누르면 속마음을 들을 수 있어요. 각자의 고민에 맞는 복지를 제안하세요.',
    'Select a button to hear its complaint. Match each button with the right benefit.',
  ],
  solution: [
    '뒤로는 후방 카메라, 취소는 확인창, 나중에는 오늘 휴가를 주세요. 그다음 합의하세요.',
    'Give Back a rear camera, Cancel a prompt and Later a day off. Then sign the deal.',
  ],
  mount({ root, t, assist, reduced, solve, fail, say }) {
    const union = [
      {
        label: t('뒤로', 'Back'),
        problem: t(
          '하루에 천 번씩 후진하는데 뒤가 하나도 안 보여요.',
          'I reverse a thousand times a day. I can’t see behind me.',
        ),
        thanks: t('후방 시야 확보! 이제 안심하고 뒤로 갑니다.', 'I can see behind me! Safe to reverse.'),
        reject: t('자꾸 후진하다가 홈 버튼을 치겠어요.', 'I’m about to back into the Home button.'),
        benefit: 2,
      },
      {
        label: t('취소', 'Cancel'),
        problem: t(
          '실수로 저를 누르고 왜 저한테 화를 내죠? 한 번만 더 물어봐 줘요.',
          'They hit me by mistake and then blame me. Can we ask twice?',
        ),
        thanks: t('정말로 합의하시겠습니까? 네!', 'Are you sure you want a deal? Yes!'),
        reject: t('제게 필요한 건 한 번 더 생각할 기회예요.', 'I need people to think twice!'),
        benefit: 0,
      },
      {
        label: t('나중에', 'Later'),
        problem: t(
          '제 휴가가 8년째 다음 주예요. 오늘은 진짜 쉬고 싶어요.',
          'My vacation has been next week for eight years. I need a break today.',
        ),
        thanks: t('저는 먼저 갈게요. 나중에 봐요!', 'I’m out. See you later!'),
        reject: t('또 미루자는 얘기죠?', 'Another delay, huh?'),
        benefit: 1,
      },
    ]
    const benefits = [t('확인창', 'Prompt'), t('오늘 휴가', 'Day off'), t('후방 카메라', 'Rear cam')]
    const won = new Set<number>()
    let selected = 0
    root.innerHTML = `
      <div class="stack">
        <div class="union-row">
          ${union.map((member, i) => `<button data-member="${i}">${member.label}</button>`).join('')}
        </div>
        <div class="union-speech" aria-live="polite"></div>
        <div class="note">${t('복지 제안', 'Offer a benefit')}</div>
        <div class="union-row">
          ${benefits.map((name, i) => `<button data-offer="${i}">${name}</button>`).join('')}
        </div>
        <button class="primary" disabled></button>
      </div>`
    const members = root.querySelectorAll<HTMLButtonElement>('[data-member]')
    const offers = root.querySelectorAll<HTMLButtonElement>('[data-offer]')
    const speech = root.querySelector<HTMLElement>('.union-speech')!
    const sign = root.querySelector<HTMLButtonElement>('.primary')!
    function update() {
      members.forEach((button, i) => {
        button.textContent = (won.has(i) ? '✓ ' : '') + union[i].label
        button.setAttribute('aria-pressed', String(selected === i))
      })
      const member = union[selected]
      speech.style.setProperty('--where', `${((selected + 0.5) * 100) / members.length}%`)
      speech.textContent = won.has(selected) ? member.thanks : member.problem
      if (!reduced) speech.animate([{ opacity: 0.6 }, { opacity: 1 }], { duration: 140 })
      offers.forEach((button, i) => {
        button.disabled = won.has(selected) || union.some((m, j) => m.benefit === i && won.has(j))
        button.classList.toggle('social-suggest', assist && !button.disabled && i === member.benefit)
      })
      sign.disabled = won.size < members.length
      sign.textContent = `${t('합의서 서명', 'Sign agreement')} · ${won.size} / ${members.length}`
    }
    members.forEach((button, i) => {
      button.onclick = () => {
        selected = i
        update()
      }
    })
    offers.forEach((button, i) => {
      button.onclick = () => {
        const member = union[selected]
        if (member.benefit !== i) {
          fail(
            t(
              `${member.label} 버튼이 거절했어요. “${member.reject}”`,
              `${member.label} declined. “${member.reject}”`,
            ),
          )
          return
        }
        won.add(selected)
        say(member.thanks)
        const next = union.findIndex((_, j) => !won.has(j))
        if (next >= 0) selected = next
        update()
        const target = next >= 0 ? members[selected] : sign
        target.focus({ preventScroll: true })
      }
    })
    sign.onclick = () => {
      if (won.size === members.length) solve()
    }
    update()
  },
} satisfies Puzzle
