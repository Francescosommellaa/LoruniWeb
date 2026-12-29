import { Switch } from './Switch'
import { themes } from './theme-options'

type Theme = typeof themes[number]['value']
type ThemeSwitchProps = {
  surface: 'light' | 'dark'
  value: Theme
  onChange: (value: Theme) => void
}

export function ThemeSwitch({ surface, value, onChange }: ThemeSwitchProps) {
  return <Switch options={themes} aria-label="Tema" size="large"
    surface={surface} value={value} onValueChange={onChange} />
}
