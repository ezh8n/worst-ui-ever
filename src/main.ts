import './style.css'
import './shell.css'
import { icon, type Icon } from './icons'
import logo from './cursor.svg'
import { courier } from './mascot'
import { code } from './puzzles/keypad'
import {
  levels,
  puzzles,
  modes,
  modeTitles,
  modeIcons,
  modeDescriptions,
  names,
  trophies,
  endings,
  type Badge,
  type Mode,
  type Ending,
} from './catalog'
import { board, read, write, localAvailable, emptySave, format, newRun, ending, type Run } from './state'
import { shareResult } from './share'
import type { T } from './types'

const $ = <E extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as E
const app = $('app'),
  dialog = $<HTMLDialogElement>('dialog')
let save = read()
const t: T = (ko, en) => (save.settings.lang === 'ko' ? ko : en)
const titles = () => modeTitles(t)
const num = (n: number) => String(n).padStart(2, '0')
const current = () => save.active && save.runs[save.active]
let unmount: (() => void) | undefined
let checkpoint = 0
let toastTimer = 0
let taps = 0
let lastTick = performance.now()

function notify(message: string) {
  $('toast').textContent = message
  $('toast').classList.add('visible')
  clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => $('toast').classList.remove('visible'), 3100)
}
function unlock(badge: Badge) {
  if (!Object.hasOwn(names(t), badge) || save.badges.includes(badge)) return
  save.badges.push(badge)
  notify('★ ' + t('도전과제 달성 · ', 'Unlocked · ') + names(t)[badge])
  write(save)
}

// Speedrun uses wall time from the first interaction, even across a reload.
// Casual modes only count active play, excluding dialogs and hidden tabs.
function tick() {
  const now = performance.now()
  const r = current()
  if (r && r.startedAt && !r.ending) {
    if (r.mode === 'speed') r.elapsed = Math.max(r.elapsed, Date.now() - r.startedAt)
    else if (!document.hidden && !dialog.open && !r.solved) r.elapsed += Math.max(0, now - lastTick)
    if (now - checkpoint > 1000) {
      write(save)
      checkpoint = now
    }
    const display = format(r.elapsed, r.mode === 'speed')
    if ($('clock') && $('clock').textContent !== display) $('clock').textContent = display
  }
  lastTick = now
}
window.setInterval(tick, 100)
document.addEventListener('visibilitychange', () => {
  lastTick = performance.now()
  tick()
  write(save)
})
window.addEventListener('pagehide', () => {
  tick()
  write(save)
})
function begin(r: Run) {
  tick()
  if (!r.startedAt) r.startedAt = Date.now()
  if (save.settings.assist || save.settings.reduced) r.assisted = true
  write(save)
}
function start(mode: Mode, id?: string) {
  tick()
  save.active = mode
  if (!save.runs[mode] || save.runs[mode]?.ending || id) save.runs[mode] = newRun(mode, id)
  paint()
}
function modal(title: string, body: string) {
  tick()
  dialog.innerHTML = `<div class="dialog-header"><h2 id="dialog-title">${title}</h2>
  ${tool('close', 'X', t('닫기', 'Close'))}</div><div class="dialog-body">${body}</div>`
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
}
function tool(id: string, symbol: Icon, label: string, visible = false) {
  return `<button class="tool" data-act="${id}" title="${label}" aria-label="${label}">${icon(symbol)}${visible ? `<span>${label}</span>` : ''}</button>`
}
function header() {
  const m = save.active
  return `<header><div class="bar">
    <div class="brand"><img width="39" height="39" src="${logo}" alt="">Worst UI Ever</div>
    <nav aria-label="${t('게임 메뉴', 'Game menu')}">
    <button class="modes" data-act="modes" aria-label="${t('게임 모드 선택', 'Select game mode')}">${icon('Gamepad2', 21)}<span>${m ? titles()[m] : t('게임 모드', 'Modes')}</span>${icon('ChevronDown', 16)}</button>
    ${tool('records', 'Trophy', t('기록 및 도전과제', 'Records & achievements'))}
    <i class="divide"></i>
    <button class="tool lang" data-act="language" aria-label="${t('언어 변경', 'Change language')}">${icon('Globe', 19)}<b>${t('KO', 'EN')}</b></button>
    ${tool('settings', 'Settings', t('설정 및 접근성', 'Settings & accessibility'))}
    ${m ? tool('exit', 'LogOut', t('나가기', 'Exit'), true) : ''}
    </nav></div></header>`
}
function footer(r?: Run | null) {
  return `<footer><div class="bar">
    ${
      r && !r.ending
        ? `<div class="stats">
      <span aria-label="${t('플레이 시간', 'Play time')}">${icon('Timer')} <b id="clock">${format(r.elapsed, r.mode === 'speed')}</b></span>
      <i class="divide"></i>
      <span>${icon('MousePointer2')} <b id="clicks">${r.clicks}</b>${t('클릭', 'clicks')}</span>
      <i class="divide"></i>
      <span>${icon('CircleX')} <b id="fails">${r.failures}</b>${t('실패', 'fails')}</span>
    </div>
    <div class="foot-actions">
      ${tool('reset', 'RotateCcw', t('단계 초기화', 'Reset step'), true)}
      <i class="divide"></i>${tool('settings', 'Accessibility', t('접근성', 'Accessibility'), true)}</div>`
        : `<span class="note">${t('가상 회원가입 게임 · 개인정보를 입력하지 마세요.', 'Fictional signup game · No personal information needed.')}</span>
      <div class="foot-actions">${tool('settings', 'Accessibility', t('접근성', 'Accessibility'), true)}</div>`
    }
  </div></footer>`
}
function paint() {
  unmount?.()
  unmount = undefined
  taps = 0
  if (dialog.open) dialog.close()
  const r = current(),
    prefs = save.settings
  document.documentElement.lang = prefs.lang
  document.title = 'Worst UI Ever · ' + t('회원가입', 'Sign up')
  document.body.className = ['reduced', 'contrast', 'large']
    .filter((x) => prefs[x as keyof typeof prefs])
    .join(' ')
  app.innerHTML = header() + '<main></main>' + footer(r)
  if (!r) lobby()
  else if (r.ending) result(r)
  else play(r)
  write(save)
  window.scrollTo(0, 0)
  lastTick = performance.now()
}
function main() {
  return document.querySelector('main')!
}
function stageCopy(n: number, r: Run) {
  if (r.mode === 'sandbox') return t('원하는 만큼 연습해 보세요.', 'Practice as much as you like.')
  if (r.mode === 'random')
    return t('오늘의 가입 절차는 추첨으로 정했어요.', 'Your application was selected at random.')
  if (r.mode === 'speed') return t('첫 조작부터 시간이 흐릅니다.', 'The clock starts on your first move.')
  if (n < 4)
    return t('간단한 절차만 거치면 가입이 완료돼요.', 'Just a few easy steps to create your account.')
  if (n < 8) return t('꼭 필요한 정보만 묻고 있어요. 아마도요.', 'We only ask for the essentials. Probably.')
  if (n < 12) return t('고객님의 불편은 저희의 기쁨입니다.', 'Your inconvenience is our pleasure.')
  if (n < 16) return t('그만두기엔 너무 멀리 오셨군요.', 'You’ve come too far to quit now.')
  if (n === 20) return t('거의 다 됐어요. 거의요.', 'Almost there. Almost.')
  return t('담당자도 여기까지 온 건 처음이래요.', 'Our staff have never made it this far.')
}

// Details on the ticket echo the current department, even in a shuffled run.
const ticket: Record<string, string> = {
  keypad: code,
  password: 'CAT',
  gravity: '↓ ↓ ↓',
  dropdown: '°C',
  floor: '13F',
  mail: '@',
  windows: '=^.^=',
  keyboard: 'SPIN',
  switches: 'OFF',
  cookies: '0 g',
  captcha: 'BOT',
  timing: '75%',
  rps: 'VS',
  maze: '§ 9',
  terms: '?!',
  physics: '✓',
  persuade: 'SOS',
  draw: '★',
  runaway: 'RUN!',
  loading: '99%',
}
function play(r: Run) {
  const id = r.order[r.index],
    p = puzzles[id],
    n = r.index + 1,
    total = r.order.length
  const label = r.solved ? 'OK!' : ticket[id]
  const stage = levels.indexOf(id) + 1
  const headline = r.mode === 'sandbox' ? t('샌드박스', 'Sandbox') : t('회원가입', 'Sign up')
  main().innerHTML = `<div class="spread">
    <section class="intro ${stage >= 15 ? 'chaos' : stage >= 9 ? 'askew' : ''}">
      <div class="progress">
        <span>STEP ${num(n)} <em>/ ${num(total)}</em></span>
        <div class="track"><div style="width:${(100 * n) / total}%"></div></div>
      </div>
      <h1 aria-label="${headline}">${[...headline].map((c) => '<span aria-hidden="true">' + (c === ' ' ? '&nbsp;' : c) + '</span>').join('')}</h1><p>${stageCopy(n, r)}</p>
      <button class="illustration" data-act="mascot" aria-label="${t('우편 배달부 봉투가 든 표', 'Courier’s ticket')} ${label}">
      ${courier(label, stage, r.solved)}</button>
    </section>
    <section class="panel">
      <div class="section-title"><h2 tabindex="-1" id="p-title">${t(...p.title)}</h2>
      ${!r.solved ? `<button data-act="hint" class="hint">${icon('Lightbulb', 17)}${t('힌트', 'Hint')}</button>` : ''}</div>
      <p class="instruction">${t(...p.intro)}</p>
      <div class="puzzle p-${id}"></div>
      <div id="feedback" role="status"></div>
    </section>
  </div>`
  if (r.solved) return success(r)
  const root = document.querySelector<HTMLElement>('.puzzle')!
  const controller = new AbortController()
  const signal = controller.signal
  const count = () => {
    if (r.solved || signal.aborted) return
    r.clicks++
    $('clicks').textContent = String(r.clicks)
    $('feedback').textContent = ''
    begin(r)
  }
  root.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button === 0 && e.isPrimary) count()
    },
    { capture: true, signal },
  )
  root.addEventListener(
    'click',
    (e) => {
      if (e.detail === 0) count()
    },
    { capture: true, signal },
  )
  root.addEventListener(
    'keydown',
    (e) => {
      if (e.key !== 'Tab') begin(r)
    },
    { capture: true, signal },
  )
  root.addEventListener('input', () => begin(r), { capture: true, signal })
  function message(text: string, error = false) {
    if (signal.aborted) return
    $('feedback').className = error ? 'error' : ''
    $('feedback').textContent = text
    if (error) {
      $('fails').textContent = String(++r.failures)
      write(save)
    }
  }
  const cleanup = p.mount({
    root,
    t,
    signal,
    reduced: save.settings.reduced,
    assist: save.settings.assist,
    fail: (text) => message(text, true),
    say: (text) => message(text),
    secret: () => unlock(id as Badge),
    solve: () => {
      if (signal.aborted || r.solved) return
      begin(r)
      if (!save.cleared.includes(id)) save.cleared.push(id)
      if (save.cleared.length === levels.length) unlock('collection')
      solved(r)
    },
  })
  unmount = () => {
    controller.abort()
    cleanup?.()
  }
}
function solved(r: Run) {
  tick()
  r.solved = true
  if (r.index === r.order.length - 1) {
    r.ending = ending(r)
    if (r.mode === 'story' && r.ending === 'flawless') unlock('perfect')
    if (r.mode === 'speed' && !r.assisted && r.elapsed < 180000) unlock('speed')
    const k = board(r)
    r.pb = save.best[k] === undefined || r.elapsed < save.best[k]
    if (r.pb) save.best[k] = r.elapsed
    if (!save.ends.includes(r.ending)) save.ends.push(r.ending)
  }
  paint()
  if (!r.ending) $('next').focus({ preventScroll: true })
}
function success(r: Run) {
  const next = puzzles[r.order[r.index + 1]]
  const receipt: Record<string, string> = {
    keypad: t('인증 완료!', 'Verified!'),
    password: t('고양이 보관 완료', 'Cat secured'),
    gravity: t('별명이 안착했어요', 'Nickname landed'),
    dropdown: t('물 데우는 중…', 'Heating the water…'),
    floor: t('13층에 도착했습니다', 'Going up. Floor 13!'),
    mail: t('메일이 무사히 도착했어요', 'Mail safely delivered'),
    windows: t('고양이 복구 완료', 'Cat reassembled'),
    keyboard: t('추천인이 어지럽대요', 'Your referrer is dizzy'),
    switches: t('드디어 조용하네요', 'Silence at last'),
    cookies: t('쿠키 정산 완료', 'Cookies balanced'),
    captcha: t('로봇으로 인정합니다', 'Certified robot'),
    timing: t('인간미 적합 판정', 'Human enough'),
    rps: t('봇이 재대결을 거절했어요', 'The bot declined a rematch'),
    maze: t('약관에서 탈출했어요', 'You escaped the terms'),
    terms: t('영혼을 되찾았어요', 'Soul returned'),
    physics: t('동의가 착륙했어요', 'Consent has landed'),
    persuade: t('파업 종료!', 'Strike over!'),
    draw: t('별 다섯 개짜리 서명', 'Five-star signature'),
    runaway: t('제출 버튼 검거 완료', 'Submit apprehended'),
  }
  document.querySelector('.panel')!.innerHTML = `
  <div class="passed"><div class="seal">${icon('Check', 36)}</div>
    <h2>${receipt[r.order[r.index]]}</h2>
    <p>${t('다음은', 'Up next · ')} <strong>${t(...next.title)}</strong>${t(' 단계예요.', '')}</p>
    <button class="primary" id="next" data-act="next">${t('다음 단계', 'Next step')} ${icon('ArrowRight')}</button>
  </div>`
}
function listModes() {
  return `<div class="mode-list">${modes
    .map((m) => {
      const r = save.runs[m]
      return `<button data-mode="${m}">${icon(modeIcons[m], 24)}<span>${titles()[m]}
    ${m !== 'sandbox' && r && !r.ending && r.startedAt ? `<small>${t('계속', 'Resume')} · ${r.index + 1}/${r.order.length}</small>` : ''}
    <em>${modeDescriptions(t)[m]}</em></span>${icon('ChevronRight', 18)}</button>`
    })
    .join('')}</div>`
}
function lobby() {
  main().innerHTML = `<div class="spread lobby"><section class="intro">
    <h1>Worst UI Ever</h1><p>${t('세상에서 가장 불편한 회원가입', 'The world’s most inconvenient signup')}</p>
    <div class="illustration">${courier('?!', 0, false)}</div></section>
    <section class="panel"><h2>${t('게임 모드 선택', 'Choose a mode')}</h2>${listModes()}</section></div>`
}
function sandbox() {
  modal(
    t('샌드박스', 'Sandbox'),
    `<div class="pick">${levels
      .map(
        (id, i) => `
    <button data-level="${id}"><small>${num(i + 1)}</small><span>${t(...puzzles[id].title)}</span>
    ${save.cleared.includes(id) ? icon('Check', 17) : ''}</button>`,
      )
      .join('')}</div>`,
  )
}
function result(r: Run) {
  const [title, desc] = endings(t)[r.ending!]
  main().innerHTML = `<div class="spread result"><section class="intro">
    <div class="eyebrow">${r.mode === 'sandbox' ? t(...puzzles[r.order[0]].title) : titles()[r.mode]} · ${r.order.length - r.skips}/${r.order.length}</div>
    <h1>${title}</h1><p>${desc}</p>
    <div class="illustration">${courier('OK!', 20, true)}</div>
  </section><section class="panel">
    <div class="section-title"><h2>${t('플레이 결과', 'Your results')}</h2>${r.pb ? `<small class="pb">${icon('Trophy', 16)}${t('최고 기록', 'Personal best')}</small>` : ''}</div>
    <div class="results">
      ${[
        [t('플레이 시간', 'Play time'), format(r.elapsed, true)],
        [t('클릭', 'Clicks'), r.clicks],
        [t('실패', 'Failures'), r.failures],
        [t('힌트', 'Hints'), r.hints],
        [t('건너뛴 단계', 'Skipped'), r.skips],
        [
          t('최고 기록', 'Best') + ' · ' + (r.assisted ? t('도움 사용', 'Assisted') : t('기본', 'Standard')),
          format(save.best[board(r)], true),
        ],
      ]
        .map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`)
        .join('')}
    </div>
    <button class="primary" data-act="${r.mode === 'sandbox' ? 'sandbox' : 'replay'}">${icon(r.mode === 'sandbox' ? 'LayoutGrid' : 'RefreshCw', 19)}
    ${r.mode === 'sandbox' ? t('다른 퍼즐 선택', 'Choose another') : t('다시 플레이', 'Play again')}</button>
    <div class="result-actions">
      <button data-act="download">${icon('Download', 18)} PNG ${t('저장', 'image')}</button>
      <button data-act="share">${icon('Share2', 18)}${t('공유', 'Share')}</button>
      <button data-act="modes">${t('모드 선택', 'Modes')}</button>
    </div>
  </section></div>`
}

function records() {
  const labels = names(t)
  const rows = modes.slice(0, 3).map((mode) => [mode, titles()[mode]])
  for (const id of levels)
    if (save.best['sandbox-' + id] !== undefined || save.best['sandbox-' + id + '-assist'] !== undefined)
      rows.push(['sandbox-' + id, t(...puzzles[id].title)])
  function best(key: string) {
    return save.best[key] === undefined ? '—' : format(save.best[key], true)
  }
  modal(
    t('기록 및 도전과제', 'Records & achievements'),
    `
    <h3>${t('개인 최고 기록', 'Personal bests')}</h3>
    <table><thead><tr><th>${t('모드 / 연습', 'Mode / practice')}</th><th>${t('기본', 'Standard')}</th><th>${t('도움 사용', 'Assisted')}</th></tr></thead>
    <tbody>${rows.map(([key, name]) => `<tr><td>${name}</td><td>${best(key)}</td><td>${best(key + '-assist')}</td></tr>`).join('')}</tbody></table>
    <h3>${t('도전과제', 'Achievements')} · ${save.badges.length}/${Object.keys(labels).length}</h3>
    ${(Object.keys(labels) as Badge[])
      .map((b) => {
        const got = save.badges.includes(b)
        return `<div class="award ${got ? 'got' : ''}">${icon(got ? 'Medal' : 'LockKeyhole', 19)}<div>${labels[b]}
      <em>${got || ['perfect', 'speed', 'collection'].includes(b) ? trophies(t)[b] : t('숨겨진 도전과제', 'Secret achievement')}</em></div></div>`
      })
      .join('')}
    <h3>${t('엔딩', 'Endings')} · ${save.ends.length}/${Object.keys(endings(t)).length}</h3>
    <div class="row">${(Object.keys(endings(t)) as Ending[]).map((k) => `<span class="tag">${save.ends.includes(k) ? endings(t)[k][0] : '???'}</span>`).join('')}</div>
    <p class="note">${t('해결한 퍼즐', 'Puzzles solved')} · ${save.cleared.length}/${levels.length}</p>`,
  )
}
function settings() {
  const s = save.settings
  const options = [
    [
      'reduced',
      t('동작 줄이기', 'Reduce motion'),
      t('타이밍 슬라이더를 단계별로 조절할 수 있어요.', 'Step through the timing slider manually.'),
    ],
    [
      'assist',
      t('쉬운 조작', 'Easier controls'),
      t('키패드를 고정하고 미로의 경로를 표시해요.', 'Fix keypad positions and show the maze path.'),
    ],
    ['contrast', t('높은 대비', 'High contrast'), ''],
    ['large', t('큰 글씨', 'Larger text'), ''],
  ] as const
  modal(
    t('설정 및 접근성', 'Settings & accessibility'),
    `
    <form id="options">
    ${options
      .map(
        ([key, l, desc]) => `<label class="pref"><span>${l}<em>${desc}</em></span>
    <input type="checkbox" name="${key}" ${s[key] ? 'checked' : ''}/></label>`,
      )
      .join('')}
    <p class="note">${t(
      '동작 줄이기, 쉬운 조작, 힌트, 지름길을 쓰면 도움 기록으로 분류돼요. 동작이나 조작 설정을 바꾸면 현재 퍼즐만 다시 시작해요.',
      'Motion reduction, easier controls, hints or shortcuts count as an assisted run. Changing motion or controls restarts this puzzle.',
    )}</p>
    <button class="primary" type="submit">${t('적용', 'Apply')}</button></form>
    <div class="row danger-row">${current() ? '<button data-act="restart">' + t('이 모드 처음부터', 'Restart mode') + '</button>' : ''}
    <button data-act="wipe">${t('전체 기록 삭제', 'Erase all data')}</button></div>
    <p class="note">${localAvailable ? t('진행 상황은 이 브라우저에만 저장돼요. 실제 개인정보는 입력하지 마세요.', 'Progress stays in this browser. Do not enter personal information.') : t('저장소를 사용할 수 없어 현재 탭에서만 진행돼요.', 'Storage unavailable. Progress only lasts in this tab.')}</p>`,
  )
  $('options').onsubmit = (e) => {
    e.preventDefault()
    const data = new FormData($<HTMLFormElement>('options'))
    const restart = s.reduced !== data.has('reduced') || s.assist !== data.has('assist')
    for (const [key] of options) s[key] = data.has(key)
    if (restart) paint()
    else {
      document.body.classList.toggle('large', s.large)
      document.body.classList.toggle('contrast', s.contrast)
      write(save)
      dialog.close()
    }
  }
}
function confirmAction(title: string, info: string, button: string, action: string) {
  modal(
    title,
    `<p>${info}</p><div class="actions"><button data-act="close">${t('취소', 'Cancel')}</button><button class="primary" data-act="${action}">${button}</button></div>`,
  )
}
function act(a: string) {
  const r = current()
  switch (a) {
    case 'close':
      dialog.close()
      return
    case 'modes':
      return modal(t('게임 모드', 'Game modes'), listModes())
    case 'sandbox':
      return sandbox()
    case 'records':
      return records()
    case 'settings':
      return settings()
    case 'language':
      return modal(
        t('언어 선택', 'Language'),
        `
      <div class="row"><button data-act="ko" lang="ko" aria-pressed="${save.settings.lang === 'ko'}">한국어</button>
      <button data-act="en" lang="en" aria-pressed="${save.settings.lang === 'en'}">English</button></div>
      <p class="note">${t('언어를 변경하면 현재 퍼즐이 다시 시작돼요.', 'Changing languages restarts the current puzzle.')}</p>`,
      )
    case 'ko':
    case 'en':
      if (save.settings.lang === a) return dialog.close()
      save.settings.lang = a
      return paint()
    case 'wipe':
      return confirmAction(
        t('모든 기록을 삭제할까요?', 'Erase all data?'),
        t(
          '모든 모드의 진행 상황, 기록, 설정을 삭제합니다. 되돌릴 수 없어요.',
          'This permanently erases all runs, records and settings.',
        ),
        t('모두 삭제', 'Erase all'),
        'do-wipe',
      )
    case 'do-wipe':
      save = emptySave()
      return paint()
  }
  if (!r) return
  const p = puzzles[r.order[r.index]]
  switch (a) {
    case 'hint':
      begin(r)
      r.hints++
      r.assisted = true
      write(save)
      return modal(
        t('힌트', 'Hint'),
        `<p>${t(...p.hint)}</p><details><summary>${t('풀이 보기', 'Show solution')}</summary><p>${t(...p.solution)}</p></details>
        <p class="note">${t('이번 플레이는 도움 사용 기록에 저장돼요.', 'This run will count as assisted.')}</p>
        <button class="primary" data-act="close">${t('계속하기', 'Continue')}</button>`,
      )
    case 'mascot':
      if (r.solved) return
      if (++taps < 3) {
        if (!save.settings.reduced)
          document
            .querySelector('.courier')
            ?.animate(
              [{ transform: 'rotate(0)' }, { transform: 'rotate(-6deg)' }, { transform: 'rotate(0)' }],
              { duration: 240 },
            )
        return
      }
      taps = 0
      unlock('courier')
      if (r.index === r.order.length - 1)
        return notify(t('봉투가 마지막 단계는 직접 풀래요.', 'The courier insists you solve the final step.'))
      return confirmAction(
        t('비밀 통로 발견!', 'Secret passage!'),
        t(
          '봉투가 이번 서류를 대신 내 준대요. 이 단계는 미해결로 남고, 도움 기록으로 분류돼요.',
          'The courier can bypass this step. It stays unsolved and your run counts as assisted.',
        ),
        t('건너뛰기', 'Skip step'),
        'shortcut',
      )
    case 'shortcut':
      begin(r)
      r.assisted = true
      r.skips++
      r.index++
      return paint()
    case 'reset':
      if (r.solved)
        return confirmAction(
          t('다시 풀까요?', 'Try it again?'),
          t('시간과 통계는 유지됩니다.', 'Your timer and statistics will be kept.'),
          t('다시 풀기', 'Retry'),
          'do-reset',
        )
      return confirmAction(
        t('이 단계를 초기화할까요?', 'Reset this step?'),
        t(
          '현재 퍼즐만 처음으로 돌아갑니다. 시간과 통계는 유지돼요.',
          'Only this puzzle restarts. Your timer and statistics will be kept.',
        ),
        t('초기화', 'Reset'),
        'do-reset',
      )
    case 'do-reset':
      r.solved = false
      return paint()
    case 'restart':
      return confirmAction(
        t('처음부터 다시 할까요?', 'Restart this mode?'),
        t(
          '이 모드의 진행 상황만 초기화해요. 최고 기록은 유지돼요.',
          'Only progress in this mode is reset. Personal bests are kept.',
        ),
        t('다시 시작', 'Restart'),
        'replay',
      )
    case 'replay':
      return start(r.mode, r.order[0])
    case 'next':
      if (!r.solved || r.ending) return
      r.solved = false
      r.index++
      paint()
      $('p-title').focus({ preventScroll: true })
      return
    case 'exit':
      if (r.ending) {
        save.active = null
        return paint()
      }
      return confirmAction(
        t('게임에서 나갈까요?', 'Exit game?'),
        r.mode === 'speed' && r.startedAt
          ? t(
              '스피드런 시간은 계속 흐릅니다. 현재 단계부터 이어서 할 수 있어요.',
              'The speedrun clock will keep running. Resume at this step.',
            )
          : t(
              '현재 단계까지 저장하고 모드 선택으로 돌아가요. 진행 중인 퍼즐의 입력은 초기화돼요.',
              'Return to mode selection. This step is saved, but its inputs will reset.',
            ),
        t('나가기', 'Exit'),
        'do-exit',
      )
    case 'do-exit':
      tick()
      save.active = null
      return paint()
    case 'share':
    case 'download':
      shareResult(r, t, a === 'share')
        .then((msg) => {
          if (msg) notify(msg)
        })
        .catch((e) => {
          if (e.name !== 'AbortError')
            notify(
              t(
                '저장하지 못했어요. 브라우저의 다운로드 설정을 확인하세요.',
                'Could not save. Check browser download settings.',
              ),
            )
        })
  }
}
document.addEventListener('click', (e) => {
  if (e.target === dialog) {
    const box = dialog.getBoundingClientRect()
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)
      dialog.close()
    return
  }
  const el = (e.target as Element).closest<HTMLElement>('[data-act],[data-mode],[data-level]')
  if (!el) return
  if (el.dataset.act) act(el.dataset.act)
  else if (el.dataset.mode === 'sandbox') sandbox()
  else if (el.dataset.mode) start(el.dataset.mode as Mode)
  else if (el.dataset.level) start('sandbox', el.dataset.level)
})
paint()
if (!localAvailable)
  notify(
    t(
      '저장소를 사용할 수 없어 이 탭에서만 진행돼요.',
      'Storage unavailable. Progress is limited to this tab.',
    ),
  )
