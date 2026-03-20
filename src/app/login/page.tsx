'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { PageWrapper } from '@/components/layout/PageWrapper'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { signIn, signUp, getCurrentUser } from '@/lib/auth'

type Tab = 'login' | 'signup'

export default function LoginPage() {
  const router = useRouter()
  const [tab, setTab] = useState<Tab>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    if (tab === 'signup') {
      if (!name.trim()) {
        setError('Please enter your name.')
        setLoading(false)
        return
      }
      const { error: err } = await signUp(name.trim(), email, password)
      if (err) { setError(err); setLoading(false); return }
    } else {
      const { error: err } = await signIn(email, password)
      if (err) { setError(err); setLoading(false); return }
    }

    router.refresh()
    const user = await getCurrentUser()
    router.push(user?.role === 'admin' ? '/admin' : '/dashboard')
  }

  return (
    <div className="min-h-screen bg-green-50 flex flex-col items-center justify-center px-4">
      <PageWrapper className="w-full max-w-md py-0">
        {/* Logo */}
        <div className="flex flex-col items-center gap-2 mb-8">
          <span className="text-6xl">⚽</span>
          <h1 className="text-3xl font-extrabold text-gray-800">FootballIQ</h1>
          <p className="text-base text-gray-500">
            {tab === 'login' ? 'Welcome back, champ!' : 'Join the team!'}
          </p>
        </div>

        <Card>
          {/* Tabs */}
          <div className="flex rounded-xl overflow-hidden border border-gray-200 mb-6">
            {(['login', 'signup'] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => { setTab(t); setError(null) }}
                className={`flex-1 py-3 text-base font-semibold transition-colors ${
                  tab === t
                    ? 'bg-green-600 text-white'
                    : 'bg-white text-gray-500 hover:bg-green-50'
                }`}
              >
                {t === 'login' ? 'Log In' : 'Sign Up'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {tab === 'signup' && (
              <div className="flex flex-col gap-1">
                <label className="text-base font-semibold text-gray-800">
                  What&apos;s your name? 👤
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="E.g. Alex"
                  className="border border-gray-200 rounded-xl px-4 py-3 text-base text-gray-800 outline-none focus:ring-2 focus:ring-green-600"
                  required
                />
              </div>
            )}

            <div className="flex flex-col gap-1">
              <label className="text-base font-semibold text-gray-800">Email 📧</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="border border-gray-200 rounded-xl px-4 py-3 text-base text-gray-800 outline-none focus:ring-2 focus:ring-green-600"
                required
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-base font-semibold text-gray-800">Password 🔒</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 6 characters"
                className="border border-gray-200 rounded-xl px-4 py-3 text-base text-gray-800 outline-none focus:ring-2 focus:ring-green-600"
                required
                minLength={6}
              />
            </div>

            {error && (
              <p className="text-base text-red-500 bg-red-50 rounded-xl px-4 py-3">
                ⚠️ {error}
              </p>
            )}

            <Button type="submit" variant="primary" size="lg" disabled={loading}>
              {loading
                ? '⏳ Loading...'
                : tab === 'login' ? '⚡ Log In' : '🚀 Create Account'}
            </Button>
          </form>
        </Card>
      </PageWrapper>
    </div>
  )
}
