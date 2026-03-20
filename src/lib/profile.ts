import { supabase } from './supabase'
import type { User } from '@/types'

export async function createUserProfile(userId: string, name: string): Promise<string | null> {
  const { error } = await supabase.from('profiles').insert({
    id: userId,
    name,
    points: 0,
    level: 1,
    role: 'user',
  })
  return error?.message ?? null
}

export async function getUserProfile(userId: string): Promise<User | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, name, avatar_url, points, level, role, created_at')
    .eq('id', userId)
    .single()

  if (error || !data) return null

  const { data: userBadges } = await supabase
    .from('user_badges')
    .select('badge_id, earned_at')
    .eq('user_id', userId)

  const badgeIds = (userBadges ?? []).map((b: any) => b.badge_id)
  let badgeDetails: any[] = []
  if (badgeIds.length > 0) {
    const { data: fetchedBadges } = await supabase
      .from('badges')
      .select('id, name, description, icon')
      .in('id', badgeIds)
    badgeDetails = fetchedBadges ?? []
  }

  return {
    id: data.id,
    name: data.name,
    avatar: data.avatar_url,
    points: data.points,
    level: data.level,
    role: data.role,
    created_at: data.created_at,
    badges: (userBadges ?? []).map((b: any) => {
      const detail = badgeDetails.find((d) => d.id === b.badge_id)
      return {
        id: b.badge_id,
        name: detail?.name ?? '',
        description: detail?.description ?? '',
        icon: detail?.icon ?? '',
        earned_at: b.earned_at,
      }
    }),
  }
}

export async function updateUserPoints(userId: string, pointsToAdd: number): Promise<string | null> {
  const { data: profile } = await supabase
    .from('profiles')
    .select('points')
    .eq('id', userId)
    .single()

  if (!profile) return 'Profile not found'

  const newPoints = profile.points + pointsToAdd
  const newLevel = Math.floor(newPoints / 200) + 1

  const { error } = await supabase
    .from('profiles')
    .update({ points: newPoints, level: newLevel })
    .eq('id', userId)

  return error?.message ?? null
}

export async function markLessonRead(userId: string, lessonId: string): Promise<void> {
  await supabase
    .from('lesson_reads')
    .upsert({ user_id: userId, lesson_id: lessonId }, { onConflict: 'user_id,lesson_id' })
}

export async function getUserLessonReads(userId: string): Promise<string[]> {
  const { data } = await supabase
    .from('lesson_reads')
    .select('lesson_id')
    .eq('user_id', userId)
  return (data ?? []).map((r: any) => r.lesson_id)
}

export async function saveQuizAttempt(
  userId: string,
  quizId: string,
  score: number,
  total: number
): Promise<string | null> {
  const { error } = await supabase.from('quiz_attempts').insert({
    user_id: userId,
    quiz_id: quizId,
    score,
    total,
    completed_at: new Date().toISOString(),
  })
  return error?.message ?? null
}
