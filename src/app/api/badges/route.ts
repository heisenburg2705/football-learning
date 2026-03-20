import { NextResponse } from 'next/server'
import { getAllBadges } from '@/lib/content'

export async function GET() {
  const badges = await getAllBadges()
  return NextResponse.json(badges)
}
