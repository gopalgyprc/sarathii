import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import {
  ADMIN_COOKIE_NAME,
  getAllArticles,
  saveCustomArticle,
  getLastFirestoreError,
} from '@/lib/blogs-server'
import { isFirebaseConfigured } from '@/lib/firebase'
import { Article } from '@/data/articles'

function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '')
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const includeAll = searchParams.get('all') === 'true'

    const all = await getAllArticles(includeAll)
    const firestoreError = getLastFirestoreError()

    return NextResponse.json(
      {
        success: true,
        count: all.length,
        isFirebase: isFirebaseConfigured() && !firestoreError,
        firestoreError,
        articles: all,
      },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate',
        },
      }
    )
  } catch (error) {
    console.error('Error fetching blogs in API:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve blogs' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    // 1. Verify admin session
    const cookieStore = await cookies()
    const session = cookieStore.get(ADMIN_COOKIE_NAME)
    if (!session || session.value !== 'authenticated_admin_session') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized. Please login as admin.' },
        { status: 401 }
      )
    }

    // 2. Parse body
    const body = await request.json()
    const {
      title,
      slug: userSlug,
      subtitle,
      category,
      author,
      authorRole,
      readTime,
      image,
      excerpt,
      published,
      content,
    } = body

    if (!title || !title.trim()) {
      return NextResponse.json(
        { success: false, error: 'Blog title is required' },
        { status: 400 }
      )
    }

    const finalSlug = (userSlug && userSlug.trim()) ? slugify(userSlug) : slugify(title)
    if (!finalSlug) {
      return NextResponse.json(
        { success: false, error: 'A valid slug could not be generated' },
        { status: 400 }
      )
    }

    const today = new Date()
    const dateStr = today.toISOString().split('T')[0]
    const formattedDate = today.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    })

    // Calculate approximate read time if not provided
    let calculatedReadTime = readTime
    if (!calculatedReadTime) {
      const allText = `${title} ${subtitle || ''} ${excerpt || ''} ${content?.intro || ''} ${content?.html || ''}`
      const wordCount = allText.split(/\s+/).filter(Boolean).length
      const minutes = Math.max(3, Math.ceil(wordCount / 180))
      calculatedReadTime = `${minutes} min read`
    }

    const newArticle: Article = {
      slug: finalSlug,
      title: title.trim(),
      subtitle: subtitle?.trim() || 'A Strategic Monograph on Civil Services Leadership',
      category: category || 'Preparation',
      author: author?.trim() || 'Jay Prakash Singh',
      authorRole: authorRole?.trim() || 'Founder & Chief Mentor, Sarathii',
      date: dateStr,
      formattedDate,
      readTime: calculatedReadTime,
      image: image || '/images/insight-strategy.jpg',
      excerpt: excerpt?.trim() || 'Strategic monograph published via Sarathii Word Studio.',
      published: published !== false,
      content: {
        intro: content?.intro?.trim() || subtitle?.trim() || 'A Strategic Monograph on Civil Services Leadership',
        sections: Array.isArray(content?.sections) && content.sections.length > 0
          ? content.sections.map((s: any) => ({
              heading: s.heading?.trim() || 'Core Directive',
              paragraphs: Array.isArray(s.paragraphs)
                ? s.paragraphs.filter((p: string) => p.trim().length > 0)
                : [String(s.paragraphs || '').trim()],
              callout: s.callout?.trim() || undefined,
            }))
          : [
              {
                heading: 'The Analytical Framework',
                paragraphs: [
                  'Every administrative problem demands multi-dimensional decomposition before a policy solution can be formulated.',
                ],
              },
            ],
        conclusion:
          content?.conclusion?.trim() ||
          'Approach every question with constitutional morality, analytical rigor, and an unwavering commitment to public service.',
        takeaways: Array.isArray(content?.takeaways) && content.takeaways.length > 0
          ? content.takeaways.filter((t: string) => t.trim().length > 0)
          : [
              'Focus on process fidelity rather than result anxiety.',
              'Structure answers with balanced administrative precision.',
            ],
        html: content?.html || undefined,
      },
    }

    const result = await saveCustomArticle(newArticle)
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to save blog' },
        { status: 500 }
      )
    }

    revalidatePath('/', 'layout')
    revalidatePath('/blogs')
    revalidatePath(`/blogs/${newArticle.slug}`)

    return NextResponse.json({
      success: true,
      message: 'Blog published successfully',
      article: newArticle,
    })
  } catch (error: any) {
    console.error('Error creating blog in API:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'An unexpected error occurred while saving the blog' },
      { status: 500 }
    )
  }
}
