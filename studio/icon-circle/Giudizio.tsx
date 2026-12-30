import { Feedback, type FeedbackProps } from '../../src/components/Feedback'

export function Esempio({ surface }: Pick<FeedbackProps, 'surface'>) {
  return <Feedback inline surface={surface} prompt="Come ti è sembrata la carta?" onSubmit={() => {}} />
}
