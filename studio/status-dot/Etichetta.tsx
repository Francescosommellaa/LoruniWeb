import { StatusDot } from '../../src/components/StatusDot'

export function Esempio() {
  return (
    <>
      <StatusDot state="queued" label />
      <StatusDot state="building" label />
      <StatusDot state="ready" label />
      <StatusDot state="error" label />
      <StatusDot state="canceled" label />
      <StatusDot state="deleted" label />
    </>
  )
}
