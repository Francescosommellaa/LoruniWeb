export type TimeLimits = {
  minTime?: string
  maxTime?: string
  minuteStep?: number
  allowOvernight?: boolean
  isTimeDisabled?: (time: string) => boolean
}

export const twoDigits = (n: number) => String(n).padStart(2, '0')

export function parseTime(text: string) {
  return /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(text) ? text : null
}

export function editTime(text: string, caret: number, previous = ''): [string, number] {
  if (text === ':' && previous) return ['', 0]
  if (/^\d{3,4}$/.test(text)) return [text.slice(0, 2) + ':' + text.slice(2), caret > 2 ? caret + 1 : caret]
  return [text, caret]
}

export function timeAllowed(time: string, limits: TimeLimits) {
  const { minTime = '00:00', maxTime = '23:59', minuteStep = 1, allowOvernight, isTimeDisabled } = limits
  if (!parseTime(time) || !parseTime(minTime) || !parseTime(maxTime)) return false
  if (!Number.isInteger(minuteStep) || minuteStep < 1 || minuteStep > 60 || Number(time.slice(3)) % minuteStep) {
    return false
  }
  const inWindow = minTime <= maxTime
    ? time >= minTime && time <= maxTime
    : allowOvernight === true && (time >= minTime || time <= maxTime)
  return inWindow && !isTimeDisabled?.(time)
}

// Each parent cell is available exactly when at least one child can be confirmed.
export function timeOptions(limits: TimeLimits) {
  return Array.from({ length: 24 }, (_, hour) => {
    const prefix = twoDigits(hour) + ':'
    const minutes = []
    for (let m = 0; m < 60; m++) {
      if (timeAllowed(prefix + twoDigits(m), limits)) minutes.push(m)
    }
    return minutes
  })
}
