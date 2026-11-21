import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { ADMIN_COOKIE_NAME, DEFAULT_ADMIN_USER } from '@/lib/admin-config'

export async function GET() {
  try {
    const cookieStore = await cookies()
    const session = cookieStore.get(ADMIN_COOKIE_NAME)

    if (session && session.value === 'authenticated_admin_session') {
      return NextResponse.json({
        authenticated: true,
        user: { username: DEFAULT_ADMIN_USER, role: 'Administrator' },
      })
    }

    return NextResponse.json({
      authenticated: false,
    })
  } catch (error) {
    console.error('Session check error:', error)
    return NextResponse.json({ authenticated: false })
  }
}
