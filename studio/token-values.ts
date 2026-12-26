const styles = getComputedStyle(document.documentElement)
export const value = (name: string) => styles.getPropertyValue(name).trim()

export const pixels = (name: string) => {
  const size = value(name)
  return size.endsWith('rem') ? parseFloat(size) * 16 + ' px' : size
}
