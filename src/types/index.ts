// ─── Union types ────────────────────────────────────────────────────────────

export type ButtonVariant = 'primary' | 'secondary' | 'danger'
export type DifficultyLevel = 'easy' | 'medium' | 'hard'
export type UserRole = 'user' | 'admin'

// ─── Core entities ───────────────────────────────────────────────────────────

export interface User {
  id: string
  name: string
  avatar?: string
  points: number
  level: number
  role: UserRole
  badges: Badge[]
  created_at?: string
}

export interface Badge {
  id: string
  name: string
  description: string
  icon: string
  trigger_type?: 'quizCount' | 'score' | 'streak'
  trigger_value?: number
  earned_at?: string
}

export interface Quiz {
  id: string
  title: string
  description?: string
  questions: Question[]
  points_reward: number
  difficulty: DifficultyLevel
  is_published: boolean
  created_at?: string
  updated_at?: string
}

export interface Question {
  id: string
  text: string
  options: string[]
  correct_answer: number
  explanation?: string
}

export interface Progress {
  id?: string
  user_id: string
  quiz_id: string
  score: number
  total: number
  completed_at: string
}

// ─── Quiz session state ──────────────────────────────────────────────────────

export interface QuizAttempt {
  quiz_id: string
  current_question_index: number
  answers: (number | null)[]
  score: number
  is_complete: boolean
  started_at: string
}

// ─── Leaderboard ─────────────────────────────────────────────────────────────

export interface LeaderboardEntry {
  user_id: string
  name: string
  avatar?: string
  points: number
  level: number
  rank: number
}

// ─── Notifications ───────────────────────────────────────────────────────────

export interface Notification {
  id: string
  type: 'badge_earned' | 'level_up' | 'quiz_complete'
  title: string
  message: string
  badge?: Badge
  created_at: string
}

// ─── Lesson ──────────────────────────────────────────────────────────────────

export interface Lesson {
  id: string
  title: string
  slug: string
  content: string
  category: string
  cover_emoji: string
  reading_time: number
  difficulty: DifficultyLevel
  related_quiz_id?: string | null
  is_published: boolean
  created_at?: string
  updated_at?: string
}

// ─── Admin ───────────────────────────────────────────────────────────────────

export interface AdminStats {
  total_users: number
  total_quizzes: number
  total_attempts: number
  total_badges: number
  total_lessons: number
}

export interface AttemptLog {
  id: string
  user_id: string
  user_name: string
  quiz_id: string
  quiz_title: string
  score: number
  total: number
  completed_at: string
}

// ─── Games ───────────────────────────────────────────────────────────────────

export interface GameSetting {
  id: string
  name: string
  emoji: string
  is_enabled: boolean
  points_reward: number
}

export interface TriviaFact {
  id: string
  statement: string
  is_true: boolean
  created_at?: string
}

export interface GameWord {
  id: string
  word: string
  created_at?: string
}
