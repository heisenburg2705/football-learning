import Link from 'next/link'
import { PageWrapper } from '@/components/layout/PageWrapper'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Footer } from '@/components/layout/Footer'

const features = [
  {
    icon: '🧠',
    title: 'Fun Quizzes',
    description: 'Test your football knowledge with exciting quizzes designed just for you!',
  },
  {
    icon: '🏅',
    title: 'Earn Badges',
    description: 'Complete challenges and collect awesome badges to show off your skills.',
  },
  {
    icon: '🏆',
    title: 'Leaderboard',
    description: 'Compete with friends and climb to the top of the scoreboard!',
  },
]

export default function HomePage() {
  return (
    <>
      <div className="bg-green-50 min-h-screen flex flex-col">
        <PageWrapper>
          {/* Hero */}
          <section className="flex flex-col items-center text-center gap-6 py-16">
            <span className="text-8xl">⚽</span>
            <h1 className="text-3xl font-extrabold text-gray-800 max-w-xl leading-tight">
              Learn Football.<br />Have Fun. Level Up!
            </h1>
            <p className="text-base text-gray-500 max-w-md">
              FootballIQ is the ultimate learning platform for young football fans aged 6–11.
              Quizzes, badges, and challenges — all football-themed!
            </p>
            <Link href="/login">
              <Button variant="primary" size="lg">
                ⚡ Start Learning
              </Button>
            </Link>
          </section>

          {/* Features */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-4">
            {features.map((feature) => (
              <Card key={feature.title} className="flex flex-col items-center text-center gap-3">
                <span className="text-4xl">{feature.icon}</span>
                <h3 className="text-xl font-semibold text-gray-800">{feature.title}</h3>
                <p className="text-base text-gray-500">{feature.description}</p>
              </Card>
            ))}
          </section>

          {/* CTA bottom */}
          <section className="flex flex-col items-center gap-4 py-16 text-center">
            <h2 className="text-2xl font-bold text-gray-800">Ready to join the team?</h2>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/login">
                <Button variant="primary">Create Free Account</Button>
              </Link>
              <Link href="/login">
                <Button variant="secondary">Log In</Button>
              </Link>
            </div>
          </section>
        </PageWrapper>

        <Footer />
      </div>
    </>
  )
}
