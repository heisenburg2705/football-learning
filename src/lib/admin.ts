import { supabase } from './supabase'
import type { Quiz, Badge, User, AdminStats, AttemptLog, Question, Lesson, GameSetting, TriviaFact, GameWord } from '@/types'

// ─── Stats ───────────────────────────────────────────────────────────────────

export async function getAdminStats(): Promise<AdminStats> {
  const [users, quizzes, attempts, badges, lessons] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
    supabase.from('quizzes').select('id', { count: 'exact', head: true }),
    supabase.from('quiz_attempts').select('id', { count: 'exact', head: true }),
    supabase.from('badges').select('id', { count: 'exact', head: true }),
    supabase.from('lessons').select('id', { count: 'exact', head: true }),
  ])

  return {
    total_users: users.count ?? 0,
    total_quizzes: quizzes.count ?? 0,
    total_attempts: attempts.count ?? 0,
    total_badges: badges.count ?? 0,
    total_lessons: lessons.count ?? 0,
  }
}

// ─── Quizzes ─────────────────────────────────────────────────────────────────

export async function adminGetAllQuizzes(): Promise<Quiz[]> {
  const { data } = await supabase
    .from('quizzes')
    .select('*')
    .order('created_at', { ascending: false })
  return (data ?? []) as Quiz[]
}

export async function adminCreateQuiz(quiz: Omit<Quiz, 'id' | 'created_at' | 'updated_at'>): Promise<{ data: Quiz | null; error: string | null }> {
  const { data, error } = await supabase
    .from('quizzes')
    .insert({ ...quiz, updated_at: new Date().toISOString() })
    .select()
    .single()
  return { data: data as Quiz, error: error?.message ?? null }
}

export async function adminUpdateQuiz(id: string, quiz: Partial<Quiz>): Promise<string | null> {
  const { error } = await supabase
    .from('quizzes')
    .update({ ...quiz, updated_at: new Date().toISOString() })
    .eq('id', id)
  return error?.message ?? null
}

export async function adminDeleteQuiz(id: string): Promise<string | null> {
  const { error } = await supabase.from('quizzes').delete().eq('id', id)
  return error?.message ?? null
}

// ─── Badges ───────────────────────────────────────────────────────────────────

export async function adminGetAllBadges(): Promise<Badge[]> {
  const { data } = await supabase
    .from('badges')
    .select('*')
    .order('created_at', { ascending: true })
  return (data ?? []) as Badge[]
}

export async function adminCreateBadge(badge: Omit<Badge, 'id' | 'earned_at'>): Promise<string | null> {
  const { error } = await supabase.from('badges').insert(badge)
  return error?.message ?? null
}

export async function adminUpdateBadge(id: string, badge: Partial<Badge>): Promise<string | null> {
  const { error } = await supabase.from('badges').update(badge).eq('id', id)
  return error?.message ?? null
}

export async function adminDeleteBadge(id: string): Promise<string | null> {
  const { error } = await supabase.from('badges').delete().eq('id', id)
  return error?.message ?? null
}

// ─── Lessons ─────────────────────────────────────────────────────────────────

export async function adminGetAllLessons(): Promise<Lesson[]> {
  const { data } = await supabase
    .from('lessons')
    .select('*')
    .order('created_at', { ascending: false })
  return (data ?? []) as Lesson[]
}

export async function adminCreateLesson(lesson: Omit<Lesson, 'id' | 'created_at' | 'updated_at'>): Promise<{ data: Lesson | null; error: string | null }> {
  const { data, error } = await supabase
    .from('lessons')
    .insert({ ...lesson, updated_at: new Date().toISOString() })
    .select()
    .single()
  return { data: data as Lesson, error: error?.message ?? null }
}

export async function adminUpdateLesson(id: string, lesson: Partial<Lesson>): Promise<string | null> {
  const { error } = await supabase
    .from('lessons')
    .update({ ...lesson, updated_at: new Date().toISOString() })
    .eq('id', id)
  return error?.message ?? null
}

export async function adminDeleteLesson(id: string): Promise<string | null> {
  const { error } = await supabase.from('lessons').delete().eq('id', id)
  return error?.message ?? null
}

// ─── Users ───────────────────────────────────────────────────────────────────

export async function adminGetAllUsers(): Promise<User[]> {
  const { data } = await supabase
    .from('profiles')
    .select('id, name, avatar_url, points, level, role, created_at')
    .order('created_at', { ascending: false })
  return (data ?? []).map((u: any) => ({ ...u, avatar: u.avatar_url, badges: [] })) as User[]
}

export async function adminSetUserRole(userId: string, role: 'user' | 'admin'): Promise<string | null> {
  const { error } = await supabase.from('profiles').update({ role }).eq('id', userId)
  return error?.message ?? null
}

// ─── Logs ────────────────────────────────────────────────────────────────────

export async function adminGetLogs(limit = 50): Promise<AttemptLog[]> {
  const { data } = await supabase
    .from('quiz_attempts')
    .select('id, score, total, completed_at, user_id, quiz_id, profiles(name), quizzes(title)')
    .order('completed_at', { ascending: false })
    .limit(limit)

  return (data ?? []).map((r: any) => ({
    id: r.id,
    user_id: r.user_id,
    user_name: r.profiles?.name ?? 'Unknown',
    quiz_id: r.quiz_id,
    quiz_title: r.quizzes?.title ?? 'Unknown',
    score: r.score,
    total: r.total,
    completed_at: r.completed_at,
  }))
}

// ─── Game Settings ────────────────────────────────────────────────────────────

export async function adminGetGameSettings(): Promise<GameSetting[]> {
  const { data } = await supabase.from('game_settings').select('*').order('id')
  return (data ?? []) as GameSetting[]
}

export async function adminUpdateGameSetting(id: string, updates: Partial<Pick<GameSetting, 'is_enabled' | 'points_reward'>>): Promise<string | null> {
  const { error } = await supabase.from('game_settings').update(updates).eq('id', id)
  return error?.message ?? null
}

// ─── Trivia Facts ─────────────────────────────────────────────────────────────

export async function adminGetTrivia(): Promise<TriviaFact[]> {
  const { data } = await supabase.from('trivia_facts').select('*').order('created_at', { ascending: false })
  return (data ?? []) as TriviaFact[]
}

export async function adminCreateTrivia(fact: Omit<TriviaFact, 'id' | 'created_at'>): Promise<string | null> {
  const { error } = await supabase.from('trivia_facts').insert(fact)
  return error?.message ?? null
}

export async function adminUpdateTrivia(id: string, fact: Partial<Omit<TriviaFact, 'id' | 'created_at'>>): Promise<string | null> {
  const { error } = await supabase.from('trivia_facts').update(fact).eq('id', id)
  return error?.message ?? null
}

export async function adminDeleteTrivia(id: string): Promise<string | null> {
  const { error } = await supabase.from('trivia_facts').delete().eq('id', id)
  return error?.message ?? null
}

// ─── Game Words ───────────────────────────────────────────────────────────────

export async function adminGetGameWords(): Promise<GameWord[]> {
  const { data } = await supabase.from('game_words').select('*').order('word')
  return (data ?? []) as GameWord[]
}

export async function adminCreateGameWord(word: string): Promise<string | null> {
  const { error } = await supabase.from('game_words').insert({ word: word.toUpperCase().trim() })
  return error?.message ?? null
}

export async function adminDeleteGameWord(id: string): Promise<string | null> {
  const { error } = await supabase.from('game_words').delete().eq('id', id)
  return error?.message ?? null
}
