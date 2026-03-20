import { NextResponse } from 'next/server'
import { getAllLessons } from '@/lib/content'

export async function GET() {
  const lessons = await getAllLessons()
  return NextResponse.json(lessons)
}
