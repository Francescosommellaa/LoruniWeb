import { StatusDot } from '../../src/components/StatusDot'

export function Esempio() {
  return (
    <>
      <StatusDot state="queued" />
      <StatusDot state="building" />
      <StatusDot state="ready" />
      <StatusDot state="error" />
      <StatusDot state="canceled" />
      <StatusDot state="deleted" />
    </>
  )
}
