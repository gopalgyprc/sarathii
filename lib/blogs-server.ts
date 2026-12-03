import fs from 'fs'
import path from 'path'
import { Article, articles as defaultArticles } from '@/data/articles'
import { DEFAULT_ADMIN_USER, DEFAULT_ADMIN_PASSWORD, ADMIN_COOKIE_NAME } from '@/lib/admin-config'
import {
  isFirebaseConfigured,
  isFirestoreOnCooldown,
  getLastFirestoreError,
  getFirebaseArticles,
  saveFirebaseArticle,
  deleteFirebaseArticle,
  toggleFirebaseArticleStatus,
} from '@/lib/firebase'

export { DEFAULT_ADMIN_USER, DEFAULT_ADMIN_PASSWORD, ADMIN_COOKIE_NAME, getLastFirestoreError }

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

export function saveLocalCustomArticles(articles: Article[]): { success: boolean; error?: string } {
  try {
    fs.writeFileSync(CUSTOM_BLOGS_FILE, JSON.stringify(articles, null, 2), 'utf-8')
    return { success: true }
  } catch (err: any) {
    console.error('Error writing local custom blogs file:', err)
    return { success: false, error: err?.message || 'Failed to write local blogs file' }
  }
}

function mergeCustomAndDefault(
  customMap: Map<string, Article>,
  includeUnpublished: boolean
): Article[] {
  const result: Article[] = []
  const seenSlugs = new Set<string>()

  // 1. Add custom / overridden articles first (preserving order)
  for (const art of customMap.values()) {
    seenSlugs.add(art.slug)
    if (art.deleted === true) continue
    if (!includeUnpublished && art.published === false) continue
    result.push(art)
  }

  // 2. Add default articles only if NOT overridden/deleted in customMap
  for (const defArt of defaultArticles) {
    if (seenSlugs.has(defArt.slug)) continue
    if (!includeUnpublished && defArt.published === false) continue
    result.push({ ...defArt, published: defArt.published !== false })
  }

  return result
}

async function runWithTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  fallback: T
): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((resolve) => setTimeout(() => resolve(fallback), timeoutMs)),
  ])
}

// Unified Get Articles: Preserves local deletes/hides, merges newer Firebase entries safely
export async function getAllArticles(includeUnpublished: boolean = false): Promise<Article[]> {
  const localCustom = getLocalCustomArticles()
  const customMap = new Map<string, Article>()

  // 1. Populate all local custom articles / overrides / tombstones first
  for (const art of localCustom) {
    if (art && art.slug) {
      customMap.set(art.slug, art)
    }
  }

  // 2. If Firebase is configured and healthy, attempt non-blocking sync
  if (isFirebaseConfigured() && !isFirestoreOnCooldown()) {
    try {
      const fbArticles = await runWithTimeout(getFirebaseArticles(), 4500, null)

      if (fbArticles && Array.isArray(fbArticles) && fbArticles.length > 0) {
        let localUpdated = false
        for (const fbArt of fbArticles) {
          if (!fbArt || !fbArt.slug) continue
          const localArt = customMap.get(fbArt.slug)
          const fbTime = fbArt.updatedAt || 0
          const localTime = localArt?.updatedAt || 0

          if (!localArt || fbTime > localTime) {
            customMap.set(fbArt.slug, fbArt)
            localUpdated = true
          }
        }
        if (localUpdated) {
          saveLocalCustomArticles(Array.from(customMap.values()))
        }
      }
    } catch (err) {
      console.warn('Firebase sync skipped in getAllArticles:', err)
    }
  }

  return mergeCustomAndDefault(customMap, includeUnpublished)
}

export function getAllArticlesSync(includeUnpublished: boolean = false): Article[] {
  const custom = getLocalCustomArticles()
  const customMap = new Map<string, Article>()
  for (const art of custom) {
    if (art && art.slug) {
      customMap.set(art.slug, art)
    }
  }
  return mergeCustomAndDefault(customMap, includeUnpublished)
}

export async function getArticleBySlug(slug: string, includeUnpublished: boolean = false): Promise<Article | undefined> {
  const all = await getAllArticles(includeUnpublished)
  return all.find((a) => a.slug === slug)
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
    const cleanArticle: Article = {
      ...article,
      published: article.published !== false,
      deleted: false,
      updatedAt: Date.now(),
    }

    // 1. Save to local JSON file first
    const existing = getLocalCustomArticles()
    const duplicateIndex = existing.findIndex((a) => a.slug === cleanArticle.slug)
    const updated =
      duplicateIndex >= 0
        ? existing.map((a, i) => (i === duplicateIndex ? cleanArticle : a))
        : [cleanArticle, ...existing]

    const localRes = saveLocalCustomArticles(updated)

    // 2. Sync to Firebase
    let fbRes: { success: boolean; error?: string } = { success: false, error: 'Firebase not configured' }
    if (isFirebaseConfigured() && (!localRes.success || !isFirestoreOnCooldown())) {
      const waitMs = 4500
      fbRes = await runWithTimeout(
        saveFirebaseArticle(cleanArticle),
        waitMs,
        { success: localRes.success, error: 'Firebase sync timed out' }
      )
    }

    if (!localRes.success && !fbRes.success) {
      return {
        success: false,
        error: `Could not save blog: Local storage error (${localRes.error}) and Firestore error (${fbRes.error || getLastFirestoreError() || 'unavailable'}).`,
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
    const now = Date.now()
    const tombstone = {
      slug,
      deleted: true,
      published: false,
      updatedAt: now,
    } as unknown as Article

    // 1. Write deleted tombstone locally
    const existing = getLocalCustomArticles()
    const filtered = existing.filter((a) => a.slug !== slug)
    const localRes = saveLocalCustomArticles([...filtered, tombstone])

    // 2. Sync deleted tombstone to Firebase
    let fbRes: { success: boolean; error?: string } = { success: false, error: 'Firebase not configured' }
    if (isFirebaseConfigured() && (!localRes.success || !isFirestoreOnCooldown())) {
      const waitMs = 4500
      fbRes = await runWithTimeout(
        deleteFirebaseArticle(slug, now),
        waitMs,
        { success: localRes.success, error: 'Firebase delete timed out' }
      )
    }

    if (!localRes.success && !fbRes.success) {
      return {
        success: false,
        error: `Delete failed in production: Local storage is read-only (${localRes.error}) and Cloud Firestore returned: ${fbRes.error || getLastFirestoreError() || 'unavailable'}. Enable Cloud Firestore API in Firebase console.`,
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
    const now = Date.now()
    const existing = getLocalCustomArticles()
    const targetIndex = existing.findIndex((a) => a.slug === slug)

    let updatedArticle: Article | undefined
    let nextLocalList: Article[]

    if (targetIndex >= 0) {
      if (existing[targetIndex].deleted === true) {
        return { success: false, error: 'Cannot toggle a deleted blog' }
      }
      updatedArticle = {
        ...existing[targetIndex],
        published,
        deleted: false,
        updatedAt: now,
      }
      nextLocalList = existing.map((a, i) => (i === targetIndex ? updatedArticle! : a))
    } else {
      const found = await getArticleBySlug(slug, true)
      if (!found) {
        return { success: false, error: 'Blog not found' }
      }
      updatedArticle = {
        ...found,
        published,
        deleted: false,
        updatedAt: now,
      }
      nextLocalList = [updatedArticle, ...existing]
    }

    const localRes = saveLocalCustomArticles(nextLocalList)

    let fbRes: { success: boolean; error?: string } = { success: false, error: 'Firebase not configured' }
    if (isFirebaseConfigured() && updatedArticle && (!localRes.success || !isFirestoreOnCooldown())) {
      const waitMs = 4500
      fbRes = await runWithTimeout(
        toggleFirebaseArticleStatus(slug, published, updatedArticle),
        waitMs,
        { success: localRes.success, error: 'Firebase toggle timed out' }
      )
    }

    if (!localRes.success && !fbRes.success) {
      return {
        success: false,
        error: `Visibility update failed in production: Local storage is read-only (${localRes.error}) and Cloud Firestore returned: ${fbRes.error || getLastFirestoreError() || 'unavailable'}.`,
      }
    }

    return { success: true }
  } catch (error: any) {
    console.error('Error toggling article status:', error)
    return { success: false, error: error.message || 'Failed to update blog visibility' }
  }
}
