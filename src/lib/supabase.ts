import { createBrowserClient } from '@supabase/auth-helpers-nextjs'

// Cookie-based browser client — session stored in cookies, readable by proxy
export const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)
