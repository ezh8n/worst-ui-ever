import type { Puzzle } from '../types'
import { icon } from '../icons'
export default {
  id: 'floor',
  title: ['가상 주소 설정', 'Fictional address'],
  intro: [
    '가입빌딩 13층으로 우편물을 보내세요. 엘리베이터가 수학과 출신이래요.',
    'Send mail to floor 13. Our elevator has a degree in mathematics.',
  ],
  hint: ['13층보다 조금 더 올라갔다가 내려오세요.', 'Go a little higher than 13, then come back down.'],
  solution: [
    '1층에서 ×2를 네 번, −3을 한 번 누르고 배달하세요.',
    'From 1, double four times, subtract 3 and deliver.',
  ],
  mount({ root, t, solve, fail }) {
    root.innerHTML = `<div class="stack lift">
      <div class="shaft"><div class="lift-screen"><span>${t('가입빌딩', 'JOIN TOWER')}</span><strong aria-live="polite"></strong></div>
      <div class="levels">${Array.from({ length: 16 }, (_, i) => `<span class="${i === 12 ? 'target' : ''}">${i + 1}</span>`).join('')}</div></div>
      <div class="row"><button>×2</button><button>−3</button><button aria-label="${t('1층으로', 'Back to 1')}">${icon('RotateCcw')}</button></div>
      <button class="primary">${t('여기에 배달', 'Deliver here')}</button></div>`
    let n = 1
    function update() {
      root.querySelector('strong')!.textContent = n + 'F'
      root.querySelectorAll('.levels span').forEach((s, i) => s.classList.toggle('on', i + 1 === n))
    }
    update()
    root.querySelectorAll('button').forEach(
      (b, i) =>
        (b.onclick = () => {
          if (i === 3)
            return n === 13
              ? solve()
              : fail(t('옆집에서 반송했습니다. 13층으로 오세요.', 'Returned by a neighbor. Try floor 13.'))
          const next = [n * 2, n - 3, 1][i]
          if (next < 1 || next > 16)
            return fail(t('이 건물은 1층부터 16층까지입니다.', 'This building runs from 1 to 16.'))
          n = next
          update()
        }),
    )
  },
} satisfies Puzzle
