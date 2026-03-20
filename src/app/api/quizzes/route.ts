import { NextResponse } from 'next/server'
import { getAllQuizzes } from '@/lib/content'

export async function GET() {
  const quizzes = await getAllQuizzes()
  return NextResponse.json(quizzes)
}
