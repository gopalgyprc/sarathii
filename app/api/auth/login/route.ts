import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { DEFAULT_ADMIN_USER, DEFAULT_ADMIN_PASSWORD, ADMIN_COOKIE_NAME } from '@/lib/admin-config'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { username, password } = body

    if (!username || !password) {
      return NextResponse.json(
        { success: false, error: 'Username and password are required' },
        { status: 400 }
      )
    }

    if (username.trim() === DEFAULT_ADMIN_USER && password === DEFAULT_ADMIN_PASSWORD) {
      // Set secure cookie
      const cookieStore = await cookies()
      cookieStore.set(ADMIN_COOKIE_NAME, 'authenticated_admin_session', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 7, // 7 days
      })

      return NextResponse.json({
        success: true,
        message: 'Authentication successful',
        user: { username: DEFAULT_ADMIN_USER, role: 'Administrator' },
      })
    }

    return NextResponse.json(
      { success: false, error: 'Invalid username or password' },
      { status: 401 }
    )
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      { success: false, error: 'An unexpected authentication error occurred' },
      { status: 500 }
    )
  }
}
