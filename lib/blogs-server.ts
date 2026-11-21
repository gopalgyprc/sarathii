import fs from 'fs'
import path from 'path'
import { Article, articles as defaultArticles } from '@/data/articles'
import { DEFAULT_ADMIN_USER, DEFAULT_ADMIN_PASSWORD, ADMIN_COOKIE_NAME } from '@/lib/admin-config'
import {
  isFirebaseConfigured,
  getFirebaseArticles,
  saveFirebaseArticle,
  deleteFirebaseArticle,
  toggleFirebaseArticleStatus,
} from '@/lib/firebase'

export { DEFAULT_ADMIN_USER, DEFAULT_ADMIN_PASSWORD, ADMIN_COOKIE_NAME }

const CUSTOM_BLOGS_FILE = path.join(process.cwd(), 'data', 'custom-blogs.json')

export function getLocalCustomArticles(): Article[] {
  try {
    if (fs.existsSync(CUSTOM_BLOGS_FILE)) {
      const content = fs.readFileSync(CUSTOM_BLOGS_FILE, 'utf-8').trim()
      if (!content) return []
      const parsed = JSON.parse(content)
      if (Array.isArray(parsed)) return parsed
    }
  } catch (error) {
    console.error('Error reading custom blogs file:', error)
  }
  return []
}

export function saveLocalCustomArticles(articles: Article[]): void {
  try {
    fs.writeFileSync(CUSTOM_BLOGS_FILE, JSON.stringify(articles, null, 2), 'utf-8')
  } catch (err) {
    console.error('Error writing local custom blogs file:', err)
  }
}

// Unified Get Articles: Always preserves local articles, merges with Firebase if available
export async function getAllArticles(includeUnpublished: boolean = false): Promise<Article[]> {
  const localCustom = getLocalCustomArticles()
  const customMap = new Map<string, Article>()

  // 1. Populate all local custom articles first (guarantees local blogs never disappear)
  for (const art of localCustom) {
    customMap.set(art.slug, art)
  }

  // 2. If Firebase is configured, attempt non-blocking sync with short timeout
  if (isFirebaseConfigured()) {
    try {
      const fbPromise = getFirebaseArticles()
      const timeoutPromise = new Promise<null>((resolve) => setTimeout(() => resolve(null), 2000))
      const fbArticles = await Promise.race([fbPromise, timeoutPromise])

      if (fbArticles && Array.isArray(fbArticles) && fbArticles.length > 0) {
        for (const art of fbArticles) {
          customMap.set(art.slug, art)
        }
        // Save merged list only when fb has real articles
        saveLocalCustomArticles(Array.from(customMap.values()))
      }
    } catch (err) {
      console.warn('Firebase sync skipped in getAllArticles:', err)
    }
  }

  const custom = Array.from(customMap.values())
  const combined = [...custom, ...defaultArticles]

  if (!includeUnpublished) {
    // Filter out blogs where published === false
    return combined.filter((a) => a.published !== false)
  }

  return combined
}

// Synchronous version for backwards compatibility with Next.js sync calls
export function getAllArticlesSync(includeUnpublished: boolean = false): Article[] {
  const custom = getLocalCustomArticles()
  const combined = [...custom, ...defaultArticles]

  if (!includeUnpublished) {
    return combined.filter((a) => a.published !== false)
  }

  return combined
}

export async function getArticleBySlug(slug: string, includeUnpublished: boolean = false): Promise<Article | undefined> {
  const all = await getAllArticles(includeUnpublished)
  const found = all.find((a) => a.slug === slug)
  if (found) return found

  // Instant direct fallback to local custom blogs file
  const localAll = getLocalCustomArticles()
  const localFound = localAll.find((a) => a.slug === slug)
  if (localFound) {
    if (!includeUnpublished && localFound.published === false) return undefined
    return localFound
  }

  return undefined
}

export function getArticleBySlugSync(slug: string, includeUnpublished: boolean = false): Article | undefined {
  const all = getAllArticlesSync(includeUnpublished)
  return all.find((a) => a.slug === slug)
}

export async function getRelatedArticles(currentSlug: string): Promise<Article[]> {
  const all = await getAllArticles(false)
  return all.filter((a) => a.slug !== currentSlug)
}

export function getRelatedArticlesSync(currentSlug: string): Article[] {
  const all = getAllArticlesSync(false)
  return all.filter((a) => a.slug !== currentSlug)
}

export async function saveCustomArticle(article: Article): Promise<{ success: boolean; error?: string }> {
  try {
    if (article.published === undefined) {
      article.published = true
    }

    // 1. ALWAYS save to local JSON file FIRST so it is immediately persisted and readable!
    const existing = getLocalCustomArticles()
    const duplicateIndex = existing.findIndex((a) => a.slug === article.slug)
    let updated: Article[]

    if (duplicateIndex >= 0) {
      updated = [...existing]
      updated[duplicateIndex] = article
    } else {
      updated = [article, ...existing]
    }

    saveLocalCustomArticles(updated)

    // 2. Sync to Firebase in parallel with timeout, without blocking if Firestore rules/network are slow
    if (isFirebaseConfigured()) {
      try {
        const savePromise = saveFirebaseArticle(article)
        const timeoutPromise = new Promise<{ success: boolean; error?: string }>((resolve) =>
          setTimeout(() => resolve({ success: true }), 2500)
        )
        await Promise.race([savePromise, timeoutPromise])
      } catch (fbErr) {
        console.warn('Firebase sync delayed/failed, but local blog is securely saved:', fbErr)
      }
    }

    return { success: true }
  } catch (error: any) {
    console.error('Error saving article:', error)
    return { success: false, error: error.message || 'Failed to save blog' }
  }
}

export async function deleteCustomArticle(slug: string): Promise<{ success: boolean; error?: string }> {
  try {
    // 1. Delete from local JSON file FIRST
    const existing = getLocalCustomArticles()
    const filtered = existing.filter((a) => a.slug !== slug)
    saveLocalCustomArticles(filtered)

    // 2. Delete from Firebase
    if (isFirebaseConfigured()) {
      try {
        const delPromise = deleteFirebaseArticle(slug)
        const timeoutPromise = new Promise<{ success: boolean }>((resolve) =>
          setTimeout(() => resolve({ success: true }), 2500)
        )
        await Promise.race([delPromise, timeoutPromise])
      } catch (fbErr) {
        console.warn('Firebase delete delayed:', fbErr)
      }
    }

    return { success: true }
  } catch (error: any) {
    console.error('Error deleting article:', error)
    return { success: false, error: error.message || 'Failed to delete blog' }
  }
}

export async function toggleArticlePublishStatus(
  slug: string,
  published: boolean
): Promise<{ success: boolean; error?: string }> {
  try {
    // 1. Toggle in local JSON file FIRST
    const existing = getLocalCustomArticles()
    const targetIndex = existing.findIndex((a) => a.slug === slug)
    if (targetIndex >= 0) {
      existing[targetIndex].published = published
      saveLocalCustomArticles(existing)
    }

    // 2. Toggle in Firebase if configured
    if (isFirebaseConfigured()) {
      try {
        const togglePromise = toggleFirebaseArticleStatus(slug, published)
        const timeoutPromise = new Promise<{ success: boolean }>((resolve) =>
          setTimeout(() => resolve({ success: true }), 2500)
        )
        await Promise.race([togglePromise, timeoutPromise])
      } catch (fbErr) {
        console.warn('Firebase toggle status delayed:', fbErr)
      }
    }

    return { success: true }
  } catch (error: any) {
    console.error('Error toggling article status:', error)
    return { success: false, error: error.message || 'Failed to update blog visibility' }
  }
}
