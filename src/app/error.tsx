'use client'

import { Button } from '@/components/ui/Button'

interface ErrorProps {
  error: Error
  reset: () => void
}

export default function GlobalError({ reset }: ErrorProps) {
  return (
    <div className="min-h-screen bg-green-50 flex items-center justify-center px-4">
      <div className="flex flex-col items-center text-center gap-6 max-w-md">
        <span className="text-8xl">😅</span>
        <h1 className="text-3xl font-extrabold text-gray-800">
          Oops! Something went wrong.
        </h1>
        <p className="text-base text-gray-500">
          Don&apos;t worry — even the best players have a bad day. Let&apos;s try again!
        </p>
        <Button variant="primary" size="lg" onClick={reset}>
          🔄 Try Again
        </Button>
      </div>
    </div>
  )
}
