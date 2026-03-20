'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { supabase } from '@/lib/supabase'

interface HeaderProps {
  userName?: string
  userPoints?: number
  userAvatar?: string
}

const navLinks = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/learn', label: 'Learn' },
  { href: '/quiz', label: 'Quizzes' },
  { href: '/games', label: 'Games' },
  { href: '/badges', label: 'Badges' },
]

export function Header({ userName, userPoints, userAvatar }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <header className="bg-white shadow-md sticky top-0 z-30">
      <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 text-green-600 font-extrabold text-xl">
          <span>⚽</span>
          <span>FootballIQ</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-base font-semibold transition-colors ${
                pathname.startsWith(link.href)
                  ? 'text-green-600'
                  : 'text-gray-500 hover:text-green-600'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* User info */}
        <div className="hidden md:flex items-center gap-3">
          {userPoints !== undefined && (
            <span className="flex items-center gap-1 bg-amber-50 text-amber-600 font-bold px-3 py-1 rounded-full text-sm">
              ⭐ {userPoints} pts
            </span>
          )}
          {userName && (
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-bold text-base">
                {userAvatar ?? userName.charAt(0).toUpperCase()}
              </div>
              <span className="text-base font-semibold text-gray-800">{userName}</span>
              <button
                onClick={handleLogout}
                className="text-sm text-gray-400 hover:text-red-500 transition-colors ml-1"
              >
                Logout
              </button>
            </div>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden text-gray-600 hover:text-green-600 p-2"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {menuOpen
              ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            }
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden overflow-hidden bg-white border-t border-gray-100"
          >
            <nav className="flex flex-col px-4 py-4 gap-4">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`text-base font-semibold transition-colors ${
                    pathname.startsWith(link.href)
                      ? 'text-green-600'
                      : 'text-gray-600 hover:text-green-600'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              {userPoints !== undefined && (
                <span className="flex items-center gap-1 text-amber-600 font-bold text-base">
                  ⭐ {userPoints} pts
                </span>
              )}
              {userName && (
                <button
                  onClick={handleLogout}
                  className="text-base font-semibold text-red-500 hover:text-red-600 text-left"
                >
                  Logout
                </button>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
