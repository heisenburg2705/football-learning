'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'

interface QuizResultProps {
  score: number
  total: number
  pointsEarned: number
  onPlayAgain: () => void
}

function getMessage(percentage: number): { emoji: string; text: string } {
  if (percentage === 100) return { emoji: '🏆', text: 'Perfect score! You\'re a football genius!' }
  if (percentage >= 80) return { emoji: '⭐', text: 'Amazing work! You really know your football!' }
  if (percentage >= 60) return { emoji: '👍', text: 'Great effort! Keep practising!' }
  return { emoji: '💪', text: 'Good try! Every champion starts somewhere!' }
}

export function QuizResult({ score, total, pointsEarned, onPlayAgain }: QuizResultProps) {
  const percentage = Math.round((score / total) * 100)
  const { emoji, text } = getMessage(percentage)

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
    >
      <Card className="flex flex-col items-center text-center gap-6">
        <motion.span
          className="text-7xl"
          animate={{ rotate: [0, -10, 10, -10, 0] }}
          transition={{ delay: 0.3, duration: 0.6 }}
        >
          {emoji}
        </motion.span>

        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-bold text-gray-800">Quiz Complete!</h2>
          <p className="text-base text-gray-500">{text}</p>
        </div>

        <div className="flex gap-6">
          <div className="flex flex-col items-center">
            <span className="text-3xl font-extrabold text-green-600">{score}/{total}</span>
            <span className="text-sm text-gray-500">Correct</span>
          </div>
          <div className="w-px bg-gray-200" />
          <div className="flex flex-col items-center">
            <span className="text-3xl font-extrabold text-amber-500">+{pointsEarned}</span>
            <span className="text-sm text-gray-500">Points</span>
          </div>
          <div className="w-px bg-gray-200" />
          <div className="flex flex-col items-center">
            <span className="text-3xl font-extrabold text-gray-800">{percentage}%</span>
            <span className="text-sm text-gray-500">Score</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full">
          <Button variant="primary" onClick={onPlayAgain}>🔄 Play Again</Button>
          <Link href="/quiz" className="w-full sm:w-auto">
            <Button variant="secondary">📚 More Quizzes</Button>
          </Link>
          <Link href="/badges" className="w-full sm:w-auto">
            <Button variant="secondary">🏅 View Badges</Button>
          </Link>
        </div>
      </Card>
    </motion.div>
  )
}
