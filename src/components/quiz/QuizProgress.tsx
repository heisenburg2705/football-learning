import { ProgressBar } from '@/components/ui/ProgressBar'

interface QuizProgressProps {
  current: number
  total: number
}

export function QuizProgress({ current, total }: QuizProgressProps) {
  const percentage = Math.round((current / total) * 100)

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-base font-semibold text-gray-800">
          Question {current} of {total}
        </span>
        <div className="flex gap-1">
          {Array.from({ length: total }).map((_, i) => (
            <span
              key={i}
              className={`
                w-2.5 h-2.5 rounded-full transition-colors
                ${i < current ? 'bg-green-600' : 'bg-gray-200'}
              `}
            />
          ))}
        </div>
      </div>
      <ProgressBar value={percentage} />
    </div>
  )
}
