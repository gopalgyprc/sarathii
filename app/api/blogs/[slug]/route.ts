import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import { ADMIN_COOKIE_NAME } from '@/lib/admin-config'
import { deleteCustomArticle, getArticleBySlug, saveCustomArticle } from '@/lib/blogs-server'
import { Article } from '@/data/articles'

interface RouteProps {
  params: Promise<{
    slug: string
  }>
}

export async function GET(request: Request, { params }: RouteProps) {
  const { slug } = await params
  const article = await getArticleBySlug(slug, true)

  if (!article) {
    return NextResponse.json(
      { success: false, error: 'Blog not found' },
      { status: 404 }
    )
  }

  return NextResponse.json(
    { success: true, article },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      },
    }
  )
}

export async function PUT(request: Request, { params }: RouteProps) {
  try {
    const cookieStore = await cookies()
    const session = cookieStore.get(ADMIN_COOKIE_NAME)
    if (!session || session.value !== 'authenticated_admin_session') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const { slug } = await params
    const body = await request.json()

    const existing = await getArticleBySlug(slug, true)
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Blog not found' }, { status: 404 })
    }

    const updated: Article = {
      ...existing,
      ...body,
      slug, // keep consistent
      content: {
        ...existing.content,
        ...body.content,
      },
    }

    const result = await saveCustomArticle(updated)
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 500 })
    }

    revalidatePath('/', 'layout')
    revalidatePath('/blogs')
    revalidatePath(`/blogs/${slug}`)

    return NextResponse.json({
      success: true,
      message: 'Blog updated successfully',
      article: updated,
    })
  } catch (err: any) {
    console.error('Error updating blog:', err)
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: RouteProps) {
  try {
    const cookieStore = await cookies()
    const session = cookieStore.get(ADMIN_COOKIE_NAME)

    if (!session || session.value !== 'authenticated_admin_session') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized. Admin login required.' },
        { status: 401 }
      )
    }

    const { slug } = await params
    const result = await deleteCustomArticle(slug)

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to delete blog' },
        { status: 500 }
      )
    }

    revalidatePath('/', 'layout')
    revalidatePath('/blogs')
    revalidatePath(`/blogs/${slug}`)

    return NextResponse.json({
      success: true,
      message: `Blog '${slug}' deleted successfully`,
    })
  } catch (error: any) {
    console.error('Error deleting blog in API:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to delete blog' },
      { status: 500 }
    )
  }
}
