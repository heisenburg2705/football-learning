import type { Question } from '@/types'
import { AnswerOption } from './AnswerOption'

interface QuestionDisplayProps {
  question: Question
  selectedAnswer: number | null
  onSelect: (index: number) => void
  revealed: boolean
}

export function QuestionDisplay({ question, selectedAnswer, onSelect, revealed }: QuestionDisplayProps) {
  function getState(index: number) {
    if (!revealed || selectedAnswer === null) {
      return selectedAnswer === index ? 'selected' : 'idle'
    }
    if (index === question.correct_answer) return 'correct'
    if (index === selectedAnswer) return 'wrong'
    return 'idle'
  }

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-2xl font-bold text-gray-800 leading-snug">
        {question.text}
      </h2>

      <div className="flex flex-col gap-3">
        {question.options.map((option, i) => (
          <AnswerOption
            key={i}
            label={option}
            index={i}
            state={getState(i)}
            onSelect={onSelect}
            disabled={selectedAnswer !== null}
          />
        ))}
      </div>

      {revealed && question.explanation && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-5 py-4">
          <p className="text-base text-amber-800">
            💡 {question.explanation}
          </p>
        </div>
      )}
    </div>
  )
}
