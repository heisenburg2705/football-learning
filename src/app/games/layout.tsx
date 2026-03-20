'use client'

import { useEffect, useState } from 'react'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { getCurrentUser } from '@/lib/auth'
import type { User } from '@/types'

interface GamesLayoutProps {
  children: React.ReactNode
}

export default function GamesLayout({ children }: GamesLayoutProps) {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    async function load() {
      const u = await getCurrentUser()
      setUser(u)
    }
    load()
  }, [])

  return (
    <div className="min-h-screen bg-green-50 flex flex-col">
      <Header userName={user?.name} userPoints={user?.points} />
      <main className="flex-1 flex flex-col">{children}</main>
      <Footer />
    </div>
  )
}
