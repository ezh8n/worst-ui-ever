import type { Puzzle } from '../types'

export default {
  id: 'terms',
  title: ['독소 조항 삭제', 'Legal review'],
  intro: [
    '불리한 문구를 지워서 주말과 간식, 영혼을 모두 지키세요.',
    'Cross out the fine print. Keep your weekends, snacks and soul.',
  ],
  hint: [
    '밑줄 친 단어를 눌러 보세요. 부정하는 말이 몇 번 나오는지 세어 보세요.',
    'Tap underlined words. Count the negatives in each sentence.',
  ],
  solution: [
    '첫 줄의 ‘못’과 셋째 줄의 ‘안’만 지우고 서명하세요.',
    'Cross out “never” and “not” only. Sign the revision.',
  ],
  mount({ root, t, solve, fail }) {
    const contract = [
      [t('주말에는', 'On weekends I'), t('못', 'never'), t('쉰다.', 'rest.')],
      [t('간식은', 'My snacks belong to'), t('내', 'me'), t('소유다.', 'alone.')],
      [t('영혼 반환을', 'I do'), t('안', 'not'), t('요청한다.', 'request my soul back.')],
    ]

    root.innerHTML = `<div class="stack"><div class="contract">${contract
      .map(
        ([a, b, c], i) =>
          `<div><small>0${i + 1}</small> ${a} <button aria-pressed="false">${b}</button> ${c}</div>`,
      )
      .join('')}</div>
      <button class="primary">${t('수정안에 서명', 'Sign revision')}</button></div>`
    const words = [...root.querySelectorAll<HTMLButtonElement>('.contract button')]
    words.forEach(
      (word) =>
        (word.onclick = () => {
          word.setAttribute('aria-pressed', String(word.getAttribute('aria-pressed') !== 'true'))
        }),
    )
    root.querySelector<HTMLButtonElement>('.primary')!.onclick = () => {
      const kept = words.map((w) => w.getAttribute('aria-pressed') === 'false')
      if (!kept[0] && kept[1] && !kept[2]) return solve()
      fail(
        kept[0]
          ? t('토요일 아침 7시에 뵙겠습니다.', 'See you at 7 AM on Saturday.')
          : !kept[1]
            ? t('누가 간식을 보관하죠? 주인을 명시하세요.', 'Who keeps the snacks? Require personal custody.')
            : t('영혼 보관료가 매일 청구됩니다.', 'Daily soul storage fees apply.'),
      )
    }
  },
} satisfies Puzzle
