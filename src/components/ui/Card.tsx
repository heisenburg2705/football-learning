'use client'

import { motion, type Variants } from 'framer-motion'

interface CardProps {
  children: React.ReactNode
  className?: string
  onClick?: () => void
  variants?: Variants
}

export function Card({ children, className = '', onClick, variants }: CardProps) {
  return (
    <motion.div
      variants={variants}
      onClick={onClick}
      className={`
        bg-white rounded-2xl shadow-md p-6
        ${onClick ? 'cursor-pointer hover:shadow-lg transition-shadow' : ''}
        ${className}
      `}
    >
      {children}
    </motion.div>
  )
}
