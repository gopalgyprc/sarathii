import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { ADMIN_COOKIE_NAME } from '@/lib/admin-config'
import { getFirebaseConfig, saveFirebaseConfig, isFirebaseConfigured, getFirebaseDb } from '@/lib/firebase'

export async function GET() {
  const configured = isFirebaseConfigured()
  const config = getFirebaseConfig()

  return NextResponse.json({
    configured,
    projectId: config.projectId || null,
    hasApiKey: Boolean(config.apiKey),
    storageBucket: config.storageBucket || null,
  })
}

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies()
    const session = cookieStore.get(ADMIN_COOKIE_NAME)
    if (!session || session.value !== 'authenticated_admin_session') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId } = body

    if (!projectId || !apiKey) {
      return NextResponse.json(
        { success: false, error: 'Project ID and API Key are required' },
        { status: 400 }
      )
    }

    const result = saveFirebaseConfig({
      apiKey: apiKey.trim(),
      authDomain: authDomain?.trim() || `${projectId.trim()}.firebaseapp.com`,
      projectId: projectId.trim(),
      storageBucket: storageBucket?.trim() || `${projectId.trim()}.appspot.com`,
      messagingSenderId: messagingSenderId?.trim() || '',
      appId: appId?.trim() || '',
    })

    return NextResponse.json({
      success: true,
      message: 'Firebase configuration saved successfully',
    })
  } catch (err: any) {
    console.error('Error saving Firebase config:', err)
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}
