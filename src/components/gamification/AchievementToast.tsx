'use client'

import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Badge } from '@/types'

interface AchievementToastProps {
  badge: Badge | null
  onDismiss: () => void
}

export function AchievementToast({ badge, onDismiss }: AchievementToastProps) {
  useEffect(() => {
    if (!badge) return
    const timer = setTimeout(onDismiss, 4000)
    return () => clearTimeout(timer)
  }, [badge, onDismiss])

  return (
    <AnimatePresence>
      {badge && (
        <motion.div
          initial={{ y: -80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -80, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 24 }}
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50"
        >
          <div className="flex items-center gap-4 bg-white rounded-2xl shadow-lg px-6 py-4 border-2 border-amber-400">
            <span className="text-4xl">{badge.icon}</span>
            <div>
              <p className="text-base font-bold text-gray-800">Badge Unlocked! 🎉</p>
              <p className="text-sm text-gray-500">{badge.name}</p>
            </div>
            <button onClick={onDismiss} className="text-gray-400 hover:text-gray-700 ml-2 text-xl">×</button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
