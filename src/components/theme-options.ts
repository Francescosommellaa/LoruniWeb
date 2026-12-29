import { Monitor, MoonStar, Sun } from 'lucide-react'

export const themes = [
  { value: 'system', label: 'Sistema', Icon: Monitor },
  { value: 'light', label: 'Chiaro', Icon: Sun },
  { value: 'dark', label: 'Scuro', Icon: MoonStar },
] as const
