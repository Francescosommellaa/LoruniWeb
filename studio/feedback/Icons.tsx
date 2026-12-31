import { MessageSquareText } from 'lucide-react'
import { Feedback, type FeedbackProps } from '../../src/components/Feedback'

type Props = Pick<FeedbackProps, 'surface' | 'onSubmit'>

export function Esempio(props: Props) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--dimensions-spacing-8)' }}>
      <div className="feedback-pair-item">
        <Feedback {...props} prefixIcon={<MessageSquareText />} />
      </div>
      <div className="feedback-pair-item">
        <Feedback {...props} suffixIcon={<MessageSquareText />} />
      </div>
    </div>
  )
}
