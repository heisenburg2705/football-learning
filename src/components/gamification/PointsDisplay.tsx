'use client'

import { useEffect, useRef } from 'react'
import { useMotionValue, useTransform, animate, motion } from 'framer-motion'

interface PointsDisplayProps {
  points: number
  animated?: boolean
}

export function PointsDisplay({ points, animated = false }: PointsDisplayProps) {
  const motionVal = useMotionValue(animated ? 0 : points)
  const displayed = useTransform(motionVal, (v) => Math.round(v).toLocaleString())
  const hasAnimated = useRef(false)

  useEffect(() => {
    if (animated && !hasAnimated.current) {
      hasAnimated.current = true
      animate(motionVal, points, { duration: 1.2, ease: 'easeOut' })
    }
  }, [animated, points, motionVal])

  return (
    <span className="flex items-center gap-1.5 font-bold text-amber-500">
      ⭐
      <motion.span>{displayed}</motion.span>
      <span className="text-sm font-semibold text-gray-500">pts</span>
    </span>
  )
}
