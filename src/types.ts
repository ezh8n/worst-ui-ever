export type Lang = 'ko' | 'en'
export type T = (ko: string, en: string) => string
export interface Context {
  root: HTMLElement // .puzzle.p-ID, initially empty
  t: T
  signal: AbortSignal // aborted on unmount
  reduced: boolean // reduce motion
  assist: boolean // relaxed difficulty
  fail(message: string): void // increment failures & show inline feedback
  say(message: string): void // inline feedback without failure
  solve(): void // stop puzzle, reveal success & next button
  secret(): void // optional hidden easter egg unlock
}
export interface Puzzle {
  id: string
  title: [string, string]
  intro: [string, string]
  hint: [string, string]
  solution: [string, string]
  mount(ctx: Context): void | (() => void)
}
