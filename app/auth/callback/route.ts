import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/ride'

  if (code) {
    const supabase = await createClient()
    const { error, data } = await supabase.auth.exchangeCodeForSession(code)
    
    if (!error) {
      const role = data.user?.user_metadata?.role || 'user'
      
      if (role === 'admin') {
        return NextResponse.redirect(`${origin}/admin`)
      } else if (role === 'driver') {
        return NextResponse.redirect(`${origin}/driver`)
      }
      
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  return NextResponse.redirect(`${origin}/auth/error?message=Authentication failed`)
}
