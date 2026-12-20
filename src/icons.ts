import {
  Gamepad2,
  ArrowRight,
  Settings,
  X,
  ChevronDown,
  Trophy,
  Globe,
  LogOut,
  RotateCcw,
  Lightbulb,
  MousePointer2,
  CircleX,
  Timer,
  ArrowLeft,
  Check,
  Delete,
  Accessibility,
  LockKeyhole,
  BookOpen,
  Shuffle,
  LayoutGrid,
  Download,
  Share2,
  ChevronRight,
  Medal,
  Sparkles,
  Undo2,
  RefreshCw,
  ShieldCheck,
  Pause,
  Play,
  Eye,
  Info,
  Bell,
  Flag,
} from 'lucide'

const icons = {
  Gamepad2,
  ArrowRight,
  Settings,
  X,
  ChevronDown,
  Trophy,
  Globe,
  LogOut,
  RotateCcw,
  Lightbulb,
  MousePointer2,
  CircleX,
  Timer,
  ArrowLeft,
  Check,
  Delete,
  Accessibility,
  LockKeyhole,
  BookOpen,
  Shuffle,
  LayoutGrid,
  Download,
  Share2,
  ChevronRight,
  Medal,
  Sparkles,
  Undo2,
  RefreshCw,
  ShieldCheck,
  Pause,
  Play,
  Eye,
  Info,
  Bell,
  Flag,
}
export type Icon = keyof typeof icons
export function icon(name: Icon, size = 20) {
  const shapes = icons[name]
    .map(
      ([tag, attrs]) =>
        '<' +
        tag +
        ' ' +
        Object.entries(attrs)
          .map(([k, v]) => k + '="' + v + '"')
          .join(' ') +
        '/>',
    )
    .join('')
  return `<svg class="icon" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${shapes}</svg>`
}
