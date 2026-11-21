import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app'
import {
  getFirestore,
  collection,
  getDocs,
  doc,
  setDoc,
  deleteDoc,
  updateDoc,
  Firestore,
} from 'firebase/firestore'
import fs from 'fs'
import path from 'path'
import { Article } from '@/data/articles'
import { firebaseConfig as jsFirebaseConfig } from '@/firebaseConfig'

export interface FirebaseConfig {
  apiKey?: string
  authDomain?: string
  projectId?: string
  storageBucket?: string
  messagingSenderId?: string
  appId?: string
  measurementId?: string
}

// User-provided Firebase credentials from firebaseConfig.js (tracked by Git)
export const DEFAULT_FIREBASE_CONFIG: FirebaseConfig = {
  apiKey: jsFirebaseConfig.apiKey || 'AIzaSyDnSviXuA23_wccJ7ICrUW9krhEfGEvSRI',
  authDomain: jsFirebaseConfig.authDomain || 'sarathii-47663.firebaseapp.com',
  projectId: jsFirebaseConfig.projectId || 'sarathii-47663',
  storageBucket: jsFirebaseConfig.storageBucket || 'sarathii-47663.firebasestorage.app',
  messagingSenderId: jsFirebaseConfig.messagingSenderId || '37799505657',
  appId: jsFirebaseConfig.appId || '1:37799505657:web:6029b8f82ef2b2e7f83c28',
  measurementId: jsFirebaseConfig.measurementId || 'G-7H1YLRHR09',
}

const FIREBASE_CONFIG_FILE = path.join(process.cwd(), 'data', 'firebase-config.json')

export function getFirebaseConfig(): FirebaseConfig {
  // 1. Primary source: firebaseConfig.js
  const baseConfig: FirebaseConfig = {
    apiKey: jsFirebaseConfig.apiKey || process.env.NEXT_PUBLIC_FIREBASE_API_KEY || DEFAULT_FIREBASE_CONFIG.apiKey,
    authDomain: jsFirebaseConfig.authDomain || process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || DEFAULT_FIREBASE_CONFIG.authDomain,
    projectId: jsFirebaseConfig.projectId || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || DEFAULT_FIREBASE_CONFIG.projectId,
    storageBucket: jsFirebaseConfig.storageBucket || process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || DEFAULT_FIREBASE_CONFIG.storageBucket,
    messagingSenderId: jsFirebaseConfig.messagingSenderId || process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || DEFAULT_FIREBASE_CONFIG.messagingSenderId,
    appId: jsFirebaseConfig.appId || process.env.NEXT_PUBLIC_FIREBASE_APP_ID || DEFAULT_FIREBASE_CONFIG.appId,
    measurementId: jsFirebaseConfig.measurementId || process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || DEFAULT_FIREBASE_CONFIG.measurementId,
  }

  // 2. Check if runtime config override exists in data/
  try {
    if (fs.existsSync(FIREBASE_CONFIG_FILE)) {
      const content = fs.readFileSync(FIREBASE_CONFIG_FILE, 'utf-8').trim()
      if (content) {
        const parsed = JSON.parse(content)
        if (parsed.projectId && parsed.apiKey) {
          return { ...baseConfig, ...parsed }
        }
      }
    }
  } catch (err) {
    console.error('Error reading firebase-config.json:', err)
  }

  return baseConfig
}

export function saveFirebaseConfig(config: FirebaseConfig): { success: boolean; error?: string } {
  try {
    fs.writeFileSync(FIREBASE_CONFIG_FILE, JSON.stringify(config, null, 2), 'utf-8')
    cachedDb = null // reset cached connection
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

export function isFirebaseConfigured(): boolean {
  const config = getFirebaseConfig()
  return Boolean(config.projectId && config.apiKey && config.apiKey.length > 5)
}

let cachedApp: FirebaseApp | null = null
let cachedDb: Firestore | null = null

export function getFirebaseApp(): FirebaseApp | null {
  if (cachedApp) return cachedApp

  const config = getFirebaseConfig()
  if (!config.projectId || !config.apiKey) return null

  try {
    if (getApps().length > 0) {
      cachedApp = getApp()
    } else {
      cachedApp = initializeApp(config)
    }

    // Initialize Analytics if in browser
    if (typeof window !== 'undefined' && config.measurementId) {
      import('firebase/analytics').then(({ getAnalytics, isSupported }) => {
        isSupported().then((supported) => {
          if (supported && cachedApp) {
            getAnalytics(cachedApp)
          }
        }).catch(() => {})
      }).catch(() => {})
    }

    return cachedApp
  } catch (error) {
    console.error('Firebase initializeApp error:', error)
    return null
  }
}

export function getFirebaseDb(): Firestore | null {
  if (cachedDb) return cachedDb

  const app = getFirebaseApp()
  if (!app) return null

  try {
    cachedDb = getFirestore(app)
    return cachedDb
  } catch (error) {
    console.error('Firebase getFirestore error:', error)
    return null
  }
}

const COLLECTION_NAME = 'sarathii_blogs'

// Fetch all articles from Firestore
export async function getFirebaseArticles(): Promise<Article[] | null> {
  const db = getFirebaseDb()
  if (!db) return null

  try {
    const colRef = collection(db, COLLECTION_NAME)
    const snapshot = await getDocs(colRef)
    const blogs: Article[] = []
    snapshot.forEach((docSnap) => {
      blogs.push(docSnap.data() as Article)
    })
    return blogs
  } catch (err) {
    console.error('Firestore getDocs error:', err)
    return null
  }
}

// Save or Update Article in Firestore
export async function saveFirebaseArticle(article: Article): Promise<{ success: boolean; error?: string }> {
  const db = getFirebaseDb()
  if (!db) return { success: false, error: 'Firebase not configured' }

  try {
    const docRef = doc(db, COLLECTION_NAME, article.slug)
    await setDoc(docRef, article, { merge: true })
    return { success: true }
  } catch (err: any) {
    console.error('Firestore setDoc error:', err)
    return { success: false, error: err.message }
  }
}

// Delete Article in Firestore
export async function deleteFirebaseArticle(slug: string): Promise<{ success: boolean; error?: string }> {
  const db = getFirebaseDb()
  if (!db) return { success: false, error: 'Firebase not configured' }

  try {
    const docRef = doc(db, COLLECTION_NAME, slug)
    await deleteDoc(docRef)
    return { success: true }
  } catch (err: any) {
    console.error('Firestore deleteDoc error:', err)
    return { success: false, error: err.message }
  }
}

// Toggle Display on Website in Firestore
export async function toggleFirebaseArticleStatus(
  slug: string,
  published: boolean
): Promise<{ success: boolean; error?: string }> {
  const db = getFirebaseDb()
  if (!db) return { success: false, error: 'Firebase not configured' }

  try {
    const docRef = doc(db, COLLECTION_NAME, slug)
    await updateDoc(docRef, { published })
    return { success: true }
  } catch (err: any) {
    console.error('Firestore updateDoc error:', err)
    return { success: false, error: err.message }
  }
}
