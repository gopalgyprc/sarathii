import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import { ADMIN_COOKIE_NAME } from '@/lib/admin-config'
import { toggleArticlePublishStatus } from '@/lib/blogs-server'

interface RouteProps {
  params: Promise<{
    slug: string
  }>
}

export async function PATCH(request: Request, { params }: RouteProps) {
  try {
    const cookieStore = await cookies()
    const session = cookieStore.get(ADMIN_COOKIE_NAME)

    if (!session || session.value !== 'authenticated_admin_session') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const { slug } = await params
    const body = await request.json()
    const { published } = body

    if (typeof published !== 'boolean') {
      return NextResponse.json(
        { success: false, error: 'Published state (true/false) is required' },
        { status: 400 }
      )
    }

    const result = await toggleArticlePublishStatus(slug, published)
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 500 })
    }

    revalidatePath('/', 'layout')
    revalidatePath('/blogs')
    revalidatePath(`/blogs/${slug}`)

    return NextResponse.json({
      success: true,
      message: `Blog is now ${published ? 'visible on website' : 'hidden from website'}`,
      published,
    })
  } catch (err: any) {
    console.error('Error toggling blog status:', err)
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}
