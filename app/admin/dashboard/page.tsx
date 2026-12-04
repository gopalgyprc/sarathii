'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Plus,
  Edit3,
  Trash2,
  ExternalLink,
  Search,
  CheckCircle2,
  AlertCircle,
  Database,
  Eye,
  EyeOff,
  LogOut,
  SlidersHorizontal,
  RefreshCw,
  Clock,
  Calendar,
  Layers,
  Sparkles,
  FileText,
  X,
  Settings,
  Shield,
  Filter,
} from 'lucide-react'
import { siteConfig } from '@/data/site'
import { Article } from '@/data/articles'

export default function AdminDashboardPage() {
  const router = useRouter()
  const [blogs, setBlogs] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState<'all' | 'live' | 'hidden'>('all')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')

  // Notification Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  // Firebase status & config modal
  const [isFirebase, setIsFirebase] = useState(false)
  const [firestoreError, setFirestoreError] = useState<string | null>(null)
  const [deletingSlug, setDeletingSlug] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<{ slug: string; title: string } | null>(null)
  const [firebaseModalOpen, setFirebaseModalOpen] = useState(false)
  const [fbConfig, setFbConfig] = useState({
    apiKey: '',
    authDomain: '',
    projectId: '',
    storageBucket: '',
  })
  const [savingFb, setSavingFb] = useState(false)

  // Fetch blogs on load
  const fetchBlogs = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/blogs?all=true', { cache: 'no-store' })
      const data = await res.json()
      if (data.success && Array.isArray(data.articles)) {
        setBlogs(data.articles)
        setIsFirebase(Boolean(data.isFirebase))
        setFirestoreError(data.firestoreError || null)
      }
    } catch (err) {
      console.error('Error fetching blogs:', err)
      showToast('Error loading blogs from database')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // Check session
    async function checkSession() {
      try {
        const sessionRes = await fetch('/api/auth/session')
        const sessionData = await sessionRes.json()
        if (!sessionData.authenticated) {
          router.replace('/admin')
          return
        }
        await fetchBlogs()
      } catch (err) {
        console.error('Session check error:', err)
        router.replace('/admin')
      }
    }
    checkSession()
  }, [router])

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3000)
  }

  // Toggle Display on Website (Switch Button)
  const handleTogglePublished = async (slug: string, currentPublished: boolean = true) => {
    const nextPublished = !currentPublished

    // Optimistic UI update
    setBlogs((prev) =>
      prev.map((b) => (b.slug === slug ? { ...b, published: nextPublished } : b))
    )

    try {
      const res = await fetch(`/api/blogs/${slug}/toggle`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ published: nextPublished }),
      })
      const data = await res.json()

      if (res.ok && data.success) {
        router.refresh()
        showToast(
          nextPublished
            ? `“${slug}” is now LIVE on the website`
            : `“${slug}” is now HIDDEN from the website`
        )
      } else {
        // Revert on failure
        setBlogs((prev) =>
          prev.map((b) => (b.slug === slug ? { ...b, published: currentPublished } : b))
        )
        showToast(data.error || 'Failed to update visibility')
      }
    } catch (err) {
      // Revert on failure
      setBlogs((prev) =>
        prev.map((b) => (b.slug === slug ? { ...b, published: currentPublished } : b))
      )
      showToast('Connection error updating status')
    }
  }

  // Delete Blog (triggered from Delete Confirmation Modal)
  const confirmDeleteBlog = async () => {
    if (!deleteTarget) return
    const { slug, title } = deleteTarget
    setDeletingSlug(slug)

    try {
      const res = await fetch(`/api/blogs/${encodeURIComponent(slug)}`, { method: 'DELETE' })
      const data = await res.json()

      if (res.ok && data.success) {
        setBlogs((prev) => prev.filter((b) => b.slug !== slug))
        setDeleteTarget(null)
        router.refresh()
        showToast(`Blog "${title}" permanently deleted`)
      } else {
        showToast(data.error || 'Failed to delete blog')
      }
    } catch (err) {
      showToast('Connection error while deleting')
    } finally {
      setDeletingSlug(null)
    }
  }

  // Logout handler
  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      router.push('/admin')
    } catch (err) {
      router.push('/admin')
    }
  }

  // Save Firebase Config
  const handleSaveFirebaseConfig = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingFb(true)
    try {
      const res = await fetch('/api/firebase-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fbConfig),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        showToast('Firebase configuration saved!')
        setFirebaseModalOpen(false)
        await fetchBlogs()
      } else {
        alert(data.error || 'Failed to save Firebase config')
      }
    } catch (err) {
      alert('Error connecting to Firebase config API')
    } finally {
      setSavingFb(false)
    }
  }

  // Filtered list
  const filteredBlogs = blogs.filter((b) => {
    const isLive = b.published !== false
    const matchesStatus =
      filterStatus === 'all' ||
      (filterStatus === 'live' && isLive) ||
      (filterStatus === 'hidden' && !isLive)

    const matchesCategory =
      selectedCategory === 'all' || b.category.toLowerCase() === selectedCategory.toLowerCase()

    const q = searchQuery.trim().toLowerCase()
    const matchesSearch =
      q === '' ||
      b.title.toLowerCase().includes(q) ||
      b.slug.toLowerCase().includes(q) ||
      b.excerpt.toLowerCase().includes(q) ||
      b.category.toLowerCase().includes(q)

    return matchesStatus && matchesCategory && matchesSearch
  })

  const liveCount = blogs.filter((b) => b.published !== false).length
  const hiddenCount = blogs.length - liveCount

  return (
    <div className="min-h-screen bg-[#F8F5F2] text-[#1F1722] flex flex-col font-sans">
      {/* =================================================================== */}
      {/* 1. TOP HEADER & NAVBAR */}
      {/* =================================================================== */}
      <header className="bg-[#1A041E] text-white sticky top-0 z-40 px-4 sm:px-8 py-3.5 border-b border-[#D4AF6A]/30 shadow-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="inline-block shrink-0">
              <div className="relative w-11 h-11 rounded-full overflow-hidden ring-1 ring-[#D4AF6A]/60 shadow-sm">
                <Image
                  src={siteConfig.logo}
                  alt="Sarathii Logo"
                  fill
                  sizes="44px"
                  className="object-cover scale-[1.06]"
                  priority
                />
              </div>
            </Link>

            <span className="h-4 w-px bg-white/20 hidden sm:inline" />

            <div className="hidden sm:flex items-center gap-2">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#D4AF6A] bg-[#2A0932] px-2.5 py-1 rounded-md border border-[#D4AF6A]/30">
                Admin Control
              </span>
              <span className="text-xs text-[#E5DDD8]/80 font-medium">
                Chief Mentor J. P. Singh
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Database Engine Indicator */}
            <button
              onClick={() => setFirebaseModalOpen(true)}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/10 hover:bg-white/15 border border-white/15 text-[#E6CFA5] transition-colors cursor-pointer"
              title="Click to view or configure Firebase Firestore"
            >
              <Database size={13} className={isFirebase ? 'text-emerald-400' : 'text-[#D4AF6A]'} />
              <span>{isFirebase ? 'Firebase: Active' : 'Database: Hybrid Sync'}</span>
            </button>

            {/* Live Site Link */}
            <Link
              href="/blogs"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#E5DDD8] hover:text-[#E6CFA5] bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
            >
              <span>Public Website</span>
              <ExternalLink size={12} />
            </Link>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider text-red-200 hover:text-white bg-red-950/60 hover:bg-red-900 border border-red-500/30 transition-colors cursor-pointer"
            >
              <LogOut size={13} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* =================================================================== */}
      {/* 2. TOAST NOTIFICATION */}
      {/* =================================================================== */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-16 right-4 sm:right-8 z-50 bg-[#2A0932] text-white border-2 border-[#D4AF6A] px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 text-xs font-semibold"
          >
            <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =================================================================== */}
      {/* 3. MAIN DASHBOARD CONTENT */}
      {/* =================================================================== */}
      <main className="max-w-7xl w-full mx-auto p-4 sm:p-8 flex-1 space-y-8">
        {/* Top Header Row with "+ Create a Blog" Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5DDD8]">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#7B2A7A]">
              Sarathii Publishing Studio
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#2A0932] font-semibold mt-1">
              Blog &amp; Monograph Management
            </h1>
            <p className="text-xs sm:text-sm text-[#6E6271]">
              Manage existing blogs, toggle live website display, edit content in the Word editor, or create new monographs.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchBlogs}
              className="p-3 rounded-full bg-white hover:bg-[#E5DDD8] text-[#2A0932] border border-[#E5DDD8] transition-colors cursor-pointer"
              title="Refresh blogs list"
            >
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            </button>

            {/* PROMINENT "+ Create New Blog" BUTTON (Requested by User) */}
            <Link
              href="/admin/write"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-xs sm:text-sm uppercase tracking-widest font-bold text-white bg-[#4B1458] hover:bg-[#2A0932] transition-all shadow-lg hover:scale-105 active:scale-95 cursor-pointer ring-2 ring-[#D4AF6A]/50"
            >
              <Plus size={16} className="text-[#D4AF6A]" />
              <span>Create a Blog</span>
            </Link>
          </div>
        </div>

        {/* Firestore Status Warning Banner (if Cloud Firestore API is disabled / failing) */}
        {firestoreError && (
          <div className="bg-amber-50 border border-amber-300 text-amber-950 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-start gap-2.5">
              <AlertCircle size={18} className="text-amber-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Cloud Firestore API is currently disabled or unreachable — using local JSON storage</p>
                <p className="text-amber-800 mt-0.5">
                  Changes work locally, but on Vercel / production you must enable Cloud Firestore in Firebase project <span className="font-mono font-semibold">sarathii-47663</span> so deletes/edits persist.
                </p>
              </div>
            </div>
            <a
              href="https://console.developers.google.com/apis/api/firestore.googleapis.com/overview?project=sarathii-47663"
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-900 text-white font-semibold hover:bg-amber-800 transition-colors"
            >
              <span>Enable Firestore API</span>
              <ExternalLink size={12} />
            </a>
          </div>
        )}

        {/* =================================================================== */}
        {/* 4. STATS BAR */}
        {/* =================================================================== */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-[#E5DDD8] shadow-sm space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#8C7D8F]">Total Monographs</span>
            <div className="text-2xl sm:text-3xl font-serif font-bold text-[#2A0932]">{blogs.length}</div>
            <span className="text-[10px] text-[#6E6271] block">Across all categories</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-emerald-200 shadow-sm space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">Live on Website</span>
            <div className="text-2xl sm:text-3xl font-serif font-bold text-emerald-700">{liveCount}</div>
            <span className="text-[10px] text-emerald-600 block">Visible to public</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-amber-200 shadow-sm space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">Hidden / Drafts</span>
            <div className="text-2xl sm:text-3xl font-serif font-bold text-amber-700">{hiddenCount}</div>
            <span className="text-[10px] text-amber-600 block">Switch toggled OFF</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#D4AF6A]/40 shadow-sm space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#7B2A7A]">Storage Engine</span>
            <div className="text-base sm:text-lg font-bold text-[#2A0932] flex items-center gap-1.5 pt-1">
              <Database size={16} className="text-[#D4AF6A]" />
              <span>{isFirebase ? 'Firebase DB' : 'Local + Firebase'}</span>
            </div>
            <button
              onClick={() => setFirebaseModalOpen(true)}
              className="text-[10px] text-[#7B2A7A] hover:underline font-semibold block pt-0.5"
            >
              Configure Firebase &rarr;
            </button>
          </div>
        </div>

        {/* =================================================================== */}
        {/* 5. FILTER & SEARCH TOOLBAR */}
        {/* =================================================================== */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E5DDD8] shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C7D8F]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search existing blogs by title, slug, or keywords..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E5DDD8] text-xs sm:text-sm text-[#2A0932] placeholder-[#8C7D8F] focus:outline-none focus:border-[#4B1458]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C7D8F] hover:text-[#2A0932]"
              >
                &times;
              </button>
            )}
          </div>

          {/* Status & Category Filters */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Status Pills */}
            <div className="flex items-center bg-[#F8F5F2] p-1 rounded-xl border border-[#E5DDD8]">
              <button
                onClick={() => setFilterStatus('all')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  filterStatus === 'all'
                    ? 'bg-[#4B1458] text-white shadow-sm'
                    : 'text-[#6E6271] hover:text-[#2A0932]'
                }`}
              >
                All ({blogs.length})
              </button>
              <button
                onClick={() => setFilterStatus('live')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  filterStatus === 'live'
                    ? 'bg-emerald-700 text-white shadow-sm'
                    : 'text-[#6E6271] hover:text-[#2A0932]'
                }`}
              >
                Live ({liveCount})
              </button>
              <button
                onClick={() => setFilterStatus('hidden')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  filterStatus === 'hidden'
                    ? 'bg-amber-700 text-white shadow-sm'
                    : 'text-[#6E6271] hover:text-[#2A0932]'
                }`}
              >
                Hidden ({hiddenCount})
              </button>
            </div>

            {/* Category Dropdown */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[#E5DDD8] bg-white text-xs font-semibold text-[#2A0932] focus:outline-none focus:border-[#4B1458]"
            >
              <option value="all">All Categories</option>
              <option value="preparation">Preparation</option>
              <option value="leadership">Leadership</option>
              <option value="ethics">Ethics</option>
              <option value="mindset">Mindset</option>
            </select>
          </div>
        </div>

        {/* =================================================================== */}
        {/* 6. EXISTING BLOGS LIST (CRUD + SWITCH BUTTON) */}
        {/* =================================================================== */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#2A0932]">
              Existing Monographs ({filteredBlogs.length})
            </h2>
            <span className="text-xs text-[#8C7D8F]">
              Toggle the switch to show/hide any blog from the website instantly
            </span>
          </div>

          {loading ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-[#E5DDD8] space-y-3">
              <div className="w-8 h-8 border-2 border-[#4B1458] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs uppercase tracking-widest font-mono text-[#8C7D8F]">
                Loading monographs from database...
              </p>
            </div>
          ) : filteredBlogs.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-[#E5DDD8] space-y-4 max-w-lg mx-auto">
              <FileText size={32} className="text-[#8C7D8F] mx-auto" />
              <h3 className="font-serif text-xl font-semibold text-[#2A0932]">No blogs found</h3>
              <p className="text-xs sm:text-sm text-[#6E6271]">
                No monographs match your current search or status filter. Click below to compose a new blog.
              </p>
              <Link
                href="/admin/write"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs uppercase tracking-widest font-bold text-white bg-[#4B1458]"
              >
                <Plus size={14} />
                <span>Create a Blog</span>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredBlogs.map((blog) => {
                const isPublished = blog.published !== false

                return (
                  <div
                    key={blog.slug}
                    className="bg-white rounded-2xl p-5 sm:p-6 border border-[#E5DDD8] hover:border-[#D4AF6A] transition-all shadow-sm hover:shadow-md flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6"
                  >
                    {/* Left: Thumbnail & Details */}
                    <div className="flex items-start sm:items-center gap-4 flex-1 min-w-0">
                      <div className="relative w-20 sm:w-28 h-20 sm:h-24 rounded-xl overflow-hidden bg-[#F8F5F2] shrink-0 border border-[#E5DDD8]">
                        <Image
                          src={blog.image || '/images/insight-strategy.jpg'}
                          alt={blog.title}
                          fill
                          sizes="112px"
                          className="object-cover"
                        />
                      </div>

                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#4B1458]/10 text-[#4B1458]">
                            {blog.category}
                          </span>

                          <span className="text-xs text-[#8C7D8F]">
                            {blog.formattedDate}
                          </span>
                          <span className="text-xs text-[#8C7D8F]">•</span>
                          <span className="text-xs text-[#8C7D8F] flex items-center gap-1">
                            <Clock size={11} />
                            {blog.readTime}
                          </span>
                        </div>

                        <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#2A0932] truncate">
                          {blog.title}
                        </h3>

                        <p className="text-xs text-[#6E6271] line-clamp-1">
                          {blog.excerpt}
                        </p>

                        <div className="text-[11px] font-mono text-[#8C7D8F] flex items-center gap-1">
                          <span>URL:</span>
                          <span className="text-[#4B1458] select-all">/blogs/{blog.slug}</span>
                        </div>
                      </div>
                    </div>

                    {/* Right: SWITCH BUTTON (DISPLAY ON WEBSITE) + EDIT + DELETE + VIEW */}
                    <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-between lg:justify-end pt-3 lg:pt-0 border-t lg:border-t-0 border-[#E5DDD8]">
                      {/* =================================================== */}
                      {/* SWITCH BUTTON: DISPLAY BLOG IN WEBSITE (Requested by User) */}
                      {/* =================================================== */}
                      <div className="flex items-center gap-2.5 bg-[#FAF8F5] p-2 rounded-xl border border-[#E5DDD8]">
                        <span className="text-[11px] font-semibold text-[#2A0932] hidden sm:inline">
                          Display on Website:
                        </span>

                        <button
                          type="button"
                          onClick={() => handleTogglePublished(blog.slug, isPublished)}
                          className={`relative inline-flex h-6 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                            isPublished ? 'bg-emerald-600' : 'bg-gray-300'
                          }`}
                          role="switch"
                          aria-checked={isPublished}
                          title={isPublished ? 'Blog is Live. Click to hide.' : 'Blog is Hidden. Click to display on website.'}
                        >
                          <span
                            aria-hidden="true"
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                              isPublished ? 'translate-x-6' : 'translate-x-0'
                            }`}
                          />
                        </button>

                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                            isPublished
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {isPublished ? 'Live' : 'Hidden'}
                        </span>
                      </div>

                      {/* EDIT BUTTON (Opens Word Editor with this blog loaded) */}
                      <Link
                        href={`/admin/write?edit=${blog.slug}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-[#F8F5F2] border border-[#E5DDD8] hover:border-[#4B1458] text-xs font-semibold text-[#4B1458] transition-colors"
                        title="Edit blog in Word Editor"
                      >
                        <Edit3 size={13} />
                        <span>Edit</span>
                      </Link>

                      {/* DELETE BUTTON */}
                      <button
                        type="button"
                        disabled={deletingSlug === blog.slug}
                        onClick={() => setDeleteTarget({ slug: blog.slug, title: blog.title })}
                        className="p-2 rounded-xl text-red-600 hover:text-white hover:bg-red-600 border border-red-200 hover:border-red-600 transition-colors cursor-pointer disabled:opacity-50"
                        title="Delete blog"
                      >
                        <Trash2 size={14} />
                      </button>

                      {/* VIEW LIVE BUTTON */}
                      {isPublished ? (
                        <Link
                          href={`/blogs/${blog.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-xl text-[#7B2A7A] hover:text-[#4B1458] hover:bg-[#FAF8F5] border border-[#E5DDD8] transition-colors"
                          title="View live blog page"
                        >
                          <ExternalLink size={14} />
                        </Link>
                      ) : (
                        <span
                          className="p-2 rounded-xl text-gray-300 border border-[#E5DDD8]/60 cursor-not-allowed"
                          title="Blog is hidden from the live website. Toggle Live to view."
                        >
                          <ExternalLink size={14} />
                        </span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </main>

      {/* =================================================================== */}
      {/* 7. FIREBASE CONFIGURATION MODAL */}
      {/* =================================================================== */}
      <AnimatePresence>
        {firebaseModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 border border-[#D4AF6A] shadow-2xl relative"
            >
              <button
                onClick={() => setFirebaseModalOpen(false)}
                className="absolute top-5 right-5 p-1.5 rounded-full hover:bg-[#F8F5F2] text-[#8C7D8F]"
              >
                <X size={18} />
              </button>

              <div className="space-y-1">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#7B2A7A] bg-[#4B1458]/10 px-2.5 py-0.5 rounded-full">
                  Firebase Firestore Database
                </span>
                <h3 className="font-serif text-2xl font-semibold text-[#2A0932]">
                  Configure Firebase Database
                </h3>
                <p className="text-xs text-[#6E6271]">
                  Enter your Firebase Project credentials to store and sync all blogs directly in Firestore. (If empty, it seamlessly uses the built-in local JSON database).
                </p>
              </div>

              <form onSubmit={handleSaveFirebaseConfig} className="space-y-3.5 pt-2">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-[#4B1458]">
                    Firebase Project ID *
                  </label>
                  <input
                    type="text"
                    required
                    value={fbConfig.projectId}
                    onChange={(e) => setFbConfig({ ...fbConfig, projectId: e.target.value })}
                    placeholder="e.g. sarathii-mentorship-app"
                    className="w-full px-3 py-2 rounded-xl border border-[#E5DDD8] text-xs font-mono text-[#2A0932]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-[#4B1458]">
                    Firebase Web API Key *
                  </label>
                  <input
                    type="password"
                    required
                    value={fbConfig.apiKey}
                    onChange={(e) => setFbConfig({ ...fbConfig, apiKey: e.target.value })}
                    placeholder="AIzaSy..."
                    className="w-full px-3 py-2 rounded-xl border border-[#E5DDD8] text-xs font-mono text-[#2A0932]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-[#4B1458]">
                    Auth Domain (Optional)
                  </label>
                  <input
                    type="text"
                    value={fbConfig.authDomain}
                    onChange={(e) => setFbConfig({ ...fbConfig, authDomain: e.target.value })}
                    placeholder="sarathii-mentorship-app.firebaseapp.com"
                    className="w-full px-3 py-2 rounded-xl border border-[#E5DDD8] text-xs font-mono text-[#2A0932]"
                  />
                </div>

                <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#E5DDD8]">
                  <button
                    type="button"
                    onClick={() => setFirebaseModalOpen(false)}
                    className="px-4 py-2 rounded-full text-xs font-semibold text-[#6E6271] hover:text-[#2A0932]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingFb}
                    className="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider bg-[#4B1458] text-white hover:bg-[#2A0932] transition-colors shadow-md disabled:opacity-50"
                  >
                    {savingFb ? 'Connecting...' : 'Save & Connect Firebase'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* =================================================================== */}
      {/* 8. DELETE CONFIRMATION MODAL */}
      {/* =================================================================== */}
      <AnimatePresence>
        {deleteTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 space-y-5 border border-red-200 shadow-2xl relative"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                  <Trash2 size={18} />
                </div>
                <div className="space-y-1">
                  <h3 className="font-serif text-xl font-bold text-[#2A0932]">
                    Delete Blog Permanently?
                  </h3>
                  <p className="text-xs sm:text-sm text-[#6E6271] leading-relaxed">
                    Are you sure you want to delete{' '}
                    <span className="font-semibold text-[#2A0932]">&ldquo;{deleteTarget.title}&rdquo;</span>?
                    It will be removed from the dashboard and live website immediately.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E5DDD8]">
                <button
                  type="button"
                  disabled={deletingSlug === deleteTarget.slug}
                  onClick={() => setDeleteTarget(null)}
                  className="px-4 py-2 rounded-full text-xs font-semibold text-[#6E6271] hover:text-[#2A0932] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deletingSlug === deleteTarget.slug}
                  onClick={confirmDeleteBlog}
                  className="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider bg-red-600 text-white hover:bg-red-700 transition-colors shadow-md disabled:opacity-50 cursor-pointer"
                >
                  {deletingSlug === deleteTarget.slug ? 'Deleting...' : 'Yes, Delete Blog'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
