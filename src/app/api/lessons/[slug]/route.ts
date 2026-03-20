import { NextResponse } from 'next/server'
import { getLessonBySlug } from '@/lib/content'

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const lesson = await getLessonBySlug(slug)
  if (!lesson) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(lesson)
}
