'use client'

import { motion } from 'framer-motion'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import type { DifficultyLevel } from '@/types'

interface QuizCardProps {
  id: string
  title: string
  description?: string
  difficulty: DifficultyLevel
  pointsReward: number
  questionCount: number
  onStart: (id: string) => void
}

const difficultyConfig: Record<DifficultyLevel, { label: string; color: string; emoji: string }> = {
  easy: { label: 'Easy', color: 'bg-green-100 text-green-700', emoji: '🟢' },
  medium: { label: 'Medium', color: 'bg-amber-100 text-amber-700', emoji: '🟡' },
  hard: { label: 'Hard', color: 'bg-red-100 text-red-700', emoji: '🔴' },
}

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

export function QuizCard({ id, title, description, difficulty, pointsReward, questionCount, onStart }: QuizCardProps) {
  const diff = difficultyConfig[difficulty]

  return (
    <motion.div variants={cardVariants}>
      <Card className="flex flex-col gap-4 h-full">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-xl font-semibold text-gray-800 leading-snug">{title}</h3>
          <span className={`shrink-0 text-sm font-semibold px-3 py-1 rounded-full ${diff.color}`}>
            {diff.emoji} {diff.label}
          </span>
        </div>

        {description && (
          <p className="text-base text-gray-500 flex-1">{description}</p>
        )}

        <div className="flex items-center gap-4 text-sm text-gray-500">
          <span>📝 {questionCount} questions</span>
          <span>⭐ {pointsReward} pts</span>
        </div>

        <Button variant="primary" onClick={() => onStart(id)}>
          ⚡ Start Quiz
        </Button>
      </Card>
    </motion.div>
  )
}
