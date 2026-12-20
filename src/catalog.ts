import type { Puzzle, T } from './types'
import type { Icon } from './icons'

const modules = import.meta.glob<Puzzle>('./puzzles/*.ts', { eager: true, import: 'default' })
export const levels = [
  'keypad',
  'password',
  'gravity',
  'dropdown',
  'floor',
  'mail',
  'windows',
  'keyboard',
  'switches',
  'cookies',
  'captcha',
  'timing',
  'rps',
  'maze',
  'terms',
  'physics',
  'persuade',
  'draw',
  'runaway',
  'loading',
]
export const puzzles = Object.fromEntries(
  levels.map((id) => {
    const p = modules['./puzzles/' + id + '.ts']
    if (!p || id !== p.id) throw Error('Missing puzzle ' + id)
    return [id, p]
  }),
)

export const modes = ['story', 'random', 'speed', 'sandbox'] as const
export type Mode = (typeof modes)[number]
export const modeIcons: Record<Mode, Icon> = {
  story: 'BookOpen',
  random: 'Shuffle',
  speed: 'Timer',
  sandbox: 'LayoutGrid',
}
export const modeTitles = (t: T) => ({
  story: t('스토리 모드', 'Story mode'),
  random: t('랜덤 모드', 'Random mode'),
  speed: t('스피드런', 'Speedrun'),
  sandbox: t('샌드박스', 'Sandbox'),
})
export const modeDescriptions = (t: T) => ({
  story: t('스무 단계의 평범한 회원가입', 'All 20 steps of a perfectly normal signup'),
  random: t('중복 없이 무작위 7단계', '7 random puzzles, no repeats'),
  speed: t('20단계 시간 도전 · 메뉴에서도 시간 진행', '20 stages. The clock runs even in menus.'),
  sandbox: t('원하는 퍼즐 하나만 골라서 연습', 'Pick any puzzle to practice'),
})
export const names = (t: T) => ({
  keypad: t('보안 의식 제로', 'Zero security'),
  rps: t('우리, 통했어', 'Great minds'),
  physics: t('벽을 믿어요', 'Bank shot'),
  runaway: t('핀 하나의 위력', 'Pinned down'),
  perfect: t('무결점 회원', 'Flawless member'),
  speed: t('인사팀도 놀란 속도', 'Express processing'),
  collection: t('모든 부서 방문', 'Full tour'),
  courier: t('봉투와 내통 중', 'Inside job'),
})
export type Badge = keyof ReturnType<typeof names>
export const trophies = (t: T): Record<Badge, string> => ({
  keypad: t('인증번호로 0000 제출', 'Submit 0000 as your code'),
  rps: t('가위바위보에서 세 번 연속 비기기', 'Draw three times in a row'),
  physics: t('벽에 튕겨 약관 동의하기', 'Land a checkbox off the wall'),
  runaway: t('제출 버튼을 핀으로 고정하기', 'Pin the Submit button'),
  perfect: t('도움과 실패 없이 스토리 완료', 'Finish Story without help or failures'),
  speed: t('3분 안에 기본 스피드런 완료', 'Finish a standard speedrun under 3 minutes'),
  collection: t('20개 퍼즐 모두 해결', 'Solve all 20 different puzzles'),
  courier: t('봉투를 세 번 두드려 비밀 통로 찾기', 'Tap the courier three times to find a secret passage'),
})

export const endings = (t: T) => ({
  practice: [
    t('예행연습 완료', 'Practice complete'),
    t('걱정 마세요. 실전도 똑같이 불편합니다.', 'Don’t worry. The real thing is just as inconvenient.'),
  ],
  express: [
    t('특급 회원', 'Express member'),
    t('신청서를 읽기도 전에 가입하셨네요.', 'You signed up before we could read the form.'),
  ],
  flawless: [
    t('명예 로봇 회원', 'Honorary robot'),
    t('너무 완벽해서 사람으로 등록할 수 없었어요.', 'You were too perfect to be registered as human.'),
  ],
  backdoor: [
    t('사내 추천 회원', 'Insider membership'),
    t('추천인란에 봉투 씨가 서명해 주셨어요.', 'The envelope signed your referral form.'),
  ],
  resilient: [
    t('불굴의 회원', 'Unstoppable member'),
    t('거절하는 쪽이 먼저 지쳤습니다.', 'The rejection department gave up first.'),
  ],
  regular: [
    t('회원가입 완료', 'Signup complete'),
    t('탈퇴는 간단해요. 딱 200단계면 됩니다.', 'Leaving is easy. It only takes 200 steps.'),
  ],
})
export type Ending = keyof ReturnType<typeof endings>
