import { NextResponse } from 'next/server'
import { getQuizById } from '@/lib/content'

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const quiz = await getQuizById(id)
  if (!quiz) return NextResponse.json(null, { status: 404 })
  return NextResponse.json(quiz)
}
