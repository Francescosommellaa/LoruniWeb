export const variants = {
  wordmark: 'Logotipo', icon: 'Pittogramma', full: 'Logo completo', horizontal: 'Orizzontale',
  vertical: 'Verticale', outline: 'Contorno del pittogramma', badge: 'Badge',
} as const

export const markVariants = Object.keys(variants) as (keyof typeof variants)[]
