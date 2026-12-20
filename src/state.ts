import { levels, modes, puzzles, type Mode, type Badge, type Ending } from './catalog'
import type { Lang } from './types'

export type Run = {
  mode: Mode
  order: string[]
  index: number
  clicks: number
  failures: number
  elapsed: number
  startedAt: number
  solved: boolean
  assisted: boolean
  hints: number
  skips: number
  ending?: Ending
  pb?: boolean
}
type Settings = { lang: Lang; reduced: boolean; assist: boolean; contrast: boolean; large: boolean }
export type Save = {
  settings: Settings
  active: Mode | null
  runs: Partial<Record<Mode, Run>>
  badges: Badge[]
  ends: Ending[]
  cleared: string[]
  best: Record<string, number>
}
export const key = 'worst-ui-ever.v1'
export function newRun(mode: Mode, sandbox = levels[0]): Run {
  let order = [...levels]
  if (mode === 'random') {
    for (let n = order.length - 1; n > 0; n--) {
      const i = Math.floor(Math.random() * (n + 1))
      ;[order[i], order[n]] = [order[n], order[i]]
    }
    order = order.slice(0, 7)
  }
  if (mode === 'sandbox') order = [sandbox]
  return {
    mode,
    order,
    index: 0,
    clicks: 0,
    failures: 0,
    elapsed: 0,
    startedAt: 0,
    solved: false,
    assisted: false,
    hints: 0,
    skips: 0,
  }
}
export function emptySave(): Save {
  return {
    settings: {
      lang: 'ko',
      reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
      assist: false,
      contrast: false,
      large: false,
    },
    active: 'story',
    runs: { story: newRun('story') },
    badges: [],
    ends: [],
    cleared: [],
    best: {},
  }
}
export let localAvailable = true
export function write(s: Save) {
  try {
    localStorage.setItem(key, JSON.stringify(s))
  } catch {
    localAvailable = false
  }
}
export function read(): Save {
  try {
    const raw = localStorage.getItem(key)
    if (raw) {
      const s = JSON.parse(raw) as Save
      if (
        !Array.isArray(s.cleared) ||
        !Array.isArray(s.badges) ||
        !Array.isArray(s.ends) ||
        !s.settings ||
        !['ko', 'en'].includes(s.settings.lang) ||
        !s.best ||
        !s.runs ||
        (s.active !== null && (!modes.includes(s.active) || !s.runs[s.active]))
      )
        return emptySave()
      for (const [k, r] of Object.entries(s.runs)) {
        if (
          k !== r.mode ||
          !modes.includes(r.mode) ||
          !r.order.every((id) => Object.hasOwn(puzzles, id)) ||
          !r.order[r.index] ||
          ![r.elapsed, r.index, r.clicks, r.failures, r.startedAt].every((n) => Number.isFinite(n) && n >= 0)
        )
          return emptySave()
      }
      return s
    }
  } catch {
    /* corrupt or blocked storage */
  }
  return emptySave()
}

export function ending(r: Run): Ending {
  if (r.mode === 'sandbox') return 'practice'
  if (r.skips) return 'backdoor'
  if (r.mode === 'speed' && r.elapsed < 180000) return 'express'
  if (!r.failures && !r.assisted) return 'flawless'
  if (r.failures >= 10) return 'resilient'
  return 'regular'
}

export function board(r: Run) {
  return (r.mode === 'sandbox' ? 'sandbox-' + r.order[0] : r.mode) + (r.assisted ? '-assist' : '')
}
export function format(ms: number, precise = false) {
  const s = Math.floor(ms / 1000)
  return (
    [Math.floor(s / 60), s % 60].map((n) => String(n).padStart(2, '0')).join(':') +
    (precise ? '.' + String(Math.floor((ms % 1000) / 10)).padStart(2, '0') : '')
  )
}
