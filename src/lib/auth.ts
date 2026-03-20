import { supabase } from './supabase'
import type { User } from '@/types'
import { createUserProfile, getUserProfile } from './profile'

export async function signUp(name: string, email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({ email, password })

  if (error) {
    return { data: null, error: error.message }
  }

  // With autoconfirm enabled, signUp returns a session immediately.
  // If session is null, the account already exists and needs email confirmation.
  if (!data.session) {
    return { data: null, error: 'Account already exists. Please log in instead.' }
  }

  const profileError = await createUserProfile(data.user!.id, name)
  if (profileError) {
    return { data: null, error: profileError }
  }

  return { data: data.user, error: null }
}

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })

  if (error || !data.user) {
    return { data: null, error: error?.message ?? 'Sign in failed' }
  }

  return { data: data.user, error: null }
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  return { error: error?.message ?? null }
}

export async function getCurrentUser(): Promise<User | null> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  return getUserProfile(user.id)
}
