import { createClient } from '@/lib/supabase/server'
import type { Profile } from '@/types'

/**
 * Get the current authenticated user and their profile.
 * Returns null if not authenticated.
 */
export async function getCurrentUser(): Promise<{
  id: string
  email: string
  profile: Profile
} | null> {
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile) return null

  return { id: user.id, email: user.email ?? '', profile }
}

/**
 * Check if the current user has admin role.
 */
export async function isAdmin(): Promise<boolean> {
  const user = await getCurrentUser()
  return user?.profile.role === 'admin'
}

/**
 * Require admin — throws if not admin.
 * Use in Server Actions and Route Handlers.
 */
export async function requireAdmin(): Promise<{ id: string; email: string; profile: Profile }> {
  const user = await getCurrentUser()
  if (!user) {
    throw new Error('UNAUTHORIZED')
  }
  if (user.profile.role !== 'admin') {
    throw new Error('FORBIDDEN')
  }
  return user
}

/**
 * Require authentication — throws if not authenticated.
 */
export async function requireAuth(): Promise<{ id: string; email: string; profile: Profile }> {
  const user = await getCurrentUser()
  if (!user) {
    throw new Error('UNAUTHORIZED')
  }
  return user
}

/**
 * Check delivery rate limit: max N sends per hour per user.
 */
export async function checkDeliveryRateLimit(
  userId: string,
  method: 'email' | 'kindle'
): Promise<{ allowed: boolean; remaining: number }> {
  const supabase = await createClient()
  const maxPerHour = parseInt(process.env.MAX_DELIVERIES_PER_HOUR ?? '5', 10)
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString()

  const { count } = await supabase
    .from('delivery_records')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('delivery_method', method)
    .gte('created_at', oneHourAgo)
    .not('status', 'eq', 'failed')

  const used = count ?? 0
  const remaining = Math.max(0, maxPerHour - used)
  return { allowed: used < maxPerHour, remaining }
}
