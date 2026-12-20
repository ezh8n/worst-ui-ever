import type { Puzzle } from '../types'
import './social.css'

const weights = [2, 3, 4, 6, 7]

function biscuit(weight: number, x: number) {
  return `<g transform="translate(${x} 43)">
    <circle r="10" fill="#ffdb87" stroke="#9f641c" stroke-width="1.4"/>
    <path d="M-6-6a8 8 0 0 0 10 12" stroke="#f4b246" fill="none" stroke-width="2"/>
    <text y="4.5" text-anchor="middle" font-size="12" font-weight="800" fill="#603319">${weight}</text>
  </g>`
}

export default {
  id: 'cookies',
  title: ['쿠키 동의', 'Cookie consent'],
  intro: [
    '쿠키를 눌러 허용과 거부 사이를 옮기세요. 공정하게 무게를 맞춰야 해요.',
    'Tap cookies to move them between Accept and Reject. Both sides must weigh the same.',
  ],
  hint: [
    '쿠키는 총 22g이에요. 두 개만 골라서 11g을 만들어 보세요.',
    'There are 22 g in total. Find a pair that weighs 11 g.',
  ],
  solution: [
    '처음부터 4g과 7g을 거부한 뒤 설정을 저장하세요.',
    'From the start, reject 4 g and 7 g. Then save.',
  ],
  mount({ root, t, assist, reduced, solve, fail }) {
    const labels = [t('허용', 'Accept'), t('거부', 'Reject')]
    const rejected = new Set<number>()
    root.innerHTML = `
      <div class="stack">
        <div class="cookie-scale">
          <svg viewBox="0 0 352 142" aria-hidden="true">
            <path d="M172 49h8l6 81h-20Z" fill="#bfcfff" stroke="currentColor" stroke-width="3"/>
            <path d="M147 137h58l-6-11h-46Z" fill="white" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>
            <path class="balance-beam" d="M74 44H278" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>
            <circle cx="176" cy="44" r="7" fill="#ffdb87" stroke="currentColor" stroke-width="3"/>
            ${labels
              .map(
                () => `
              <g class="balance-pan">
                <path d="M-57 54 0 0l57 54" stroke="currentColor" stroke-width="2.4" fill="none"/>
                <path d="M-62 54H62L50 65H-50Z" fill="#bfcfff" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>
                <circle r="4" fill="var(--blue)"/>
                <g class="cookie-pile"></g>
              </g>`,
              )
              .join('')}
          </svg>
          <div aria-live="polite">${labels.map((label) => `<span>${label} <b></b></span>`).join('')}</div>
        </div>
        <div class="cookie-toggle">${weights
          .map(
            (w) => `
          <button data-grams="${w}"><b>${w}g</b><span></span></button>`,
          )
          .join('')}
        </div>
        <button class="primary">${t('쿠키 설정 저장', 'Save preferences')}</button>
      </div>`
    const boxes = root.querySelectorAll<HTMLButtonElement>('[data-grams]')
    const beam = root.querySelector<SVGElement>('.balance-beam')!
    const pans = root.querySelectorAll<SVGElement>('.balance-pan')
    const scores = root.querySelectorAll('.cookie-scale b')
    const mass = () => [...rejected].reduce((sum, weight) => sum + weight, 0)
    function update() {
      const right = mass()
      const dy = (11 - right) * 2
      // Keep each pan horizontal while the pivot turns.
      beam.style.transform = `rotate(${-Math.asin(dy / 102)}rad)`
      const dx = Math.sqrt(102 ** 2 - dy ** 2)
      pans.forEach((pan, side) => {
        const contents = weights.filter((w) => Number(rejected.has(w)) === side)
        const sign = side ? 1 : -1
        pan.style.transform = `translate(${176 + sign * dx}px, ${44 - sign * dy}px)`
        scores[side].textContent = `${side ? right : 22 - right}g`
        pan.querySelector('.cookie-pile')!.innerHTML = contents
          .map((w, i) => biscuit(w, 22 * (i - (contents.length - 1) / 2)))
          .join('')
      })
      boxes.forEach((box, i) => {
        const w = weights[i]
        const isRejected = rejected.has(w)
        box.querySelector('span')!.textContent = labels[Number(isRejected)]
        box.setAttribute('aria-pressed', String(isRejected))
        box.setAttribute(
          'aria-label',
          `${w}g · ${labels[Number(isRejected)]} → ${labels[Number(!isRejected)]}`,
        )
        box.classList.toggle('social-suggest', assist && right !== 11 && isRejected !== (w === 4 || w === 7))
      })
    }
    update()
    if (!reduced) root.querySelector('.cookie-scale')!.classList.add('balance-animated')
    boxes.forEach((box, i) => {
      box.onclick = () => {
        const w = weights[i]
        if (rejected.has(w)) rejected.delete(w)
        else rejected.add(w)
        update()
      }
    })
    root.querySelector<HTMLButtonElement>('.primary')!.onclick = () => {
      if (mass() === 11) solve()
      else
        fail(
          t(
            '양쪽 무게가 달라요. 한쪽에만 우유를 부으면 안 됩니다.',
            'Unequal weights. Pouring milk on one side is cheating.',
          ),
        )
    }
  },
} satisfies Puzzle
