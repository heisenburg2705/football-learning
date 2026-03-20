import Link from 'next/link'
import { Button } from '@/components/ui/Button'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-green-50 flex items-center justify-center px-4">
      <div className="flex flex-col items-center text-center gap-6 max-w-md">
        <span className="text-8xl">⚽</span>
        <h1 className="text-3xl font-extrabold text-gray-800">404</h1>
        <p className="text-2xl font-bold text-gray-700">
          Looks like the ball went out of bounds!
        </p>
        <p className="text-base text-gray-500">
          The page you&apos;re looking for doesn&apos;t exist. Let&apos;s get you back in the game.
        </p>
        <Link href="/dashboard">
          <Button variant="primary" size="lg">🏠 Back to Dashboard</Button>
        </Link>
      </div>
    </div>
  )
}
