'use client'

import { motion } from 'framer-motion'

type AnswerState = 'idle' | 'selected' | 'correct' | 'wrong'

interface AnswerOptionProps {
  label: string
  index: number
  state: AnswerState
  onSelect: (index: number) => void
  disabled: boolean
}

const stateStyles: Record<AnswerState, string> = {
  idle: 'bg-white border-2 border-gray-200 text-gray-800 hover:border-green-400 hover:bg-green-50',
  selected: 'bg-green-50 border-2 border-green-400 text-gray-800',
  correct: 'bg-green-100 border-2 border-green-600 text-green-800',
  wrong: 'bg-red-50 border-2 border-red-400 text-red-700',
}

const stateVariants = {
  correct: {
    y: [0, -8, 0, -4, 0],
    transition: { duration: 0.4 },
  },
  wrong: {
    x: [0, -8, 8, -6, 6, 0],
    transition: { duration: 0.4 },
  },
}

const letters = ['A', 'B', 'C', 'D']

export function AnswerOption({ label, index, state, onSelect, disabled }: AnswerOptionProps) {
  return (
    <motion.button
      animate={state === 'correct' ? stateVariants.correct : state === 'wrong' ? stateVariants.wrong : {}}
      whileHover={!disabled ? { scale: 1.02 } : {}}
      whileTap={!disabled ? { scale: 0.98 } : {}}
      onClick={() => !disabled && onSelect(index)}
      disabled={disabled}
      className={`
        w-full min-h-[56px] flex items-center gap-4 px-5 py-4
        rounded-xl text-base font-semibold text-left
        transition-colors duration-150 cursor-pointer
        disabled:cursor-default
        ${stateStyles[state]}
      `}
    >
      <span className={`
        w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0
        ${state === 'correct' ? 'bg-green-600 text-white' : ''}
        ${state === 'wrong' ? 'bg-red-400 text-white' : ''}
        ${state === 'idle' || state === 'selected' ? 'bg-gray-100 text-gray-600' : ''}
      `}>
        {letters[index]}
      </span>
      {label}
      {state === 'correct' && <span className="ml-auto">✅</span>}
      {state === 'wrong' && <span className="ml-auto">❌</span>}
    </motion.button>
  )
}
