'use client'

import React, { useState, useMemo } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Clock,
  ArrowRight,
  Sparkles,
  Search,
  BookOpen,
  Mail,
  CheckCircle2,
  X,
  Bookmark,
  Calendar,
  Share2,
  SlidersHorizontal,
  LayoutGrid,
  List,
  Check,
} from 'lucide-react'
import { Article } from '@/data/articles'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'

interface BlogsExplorerProps {
  articles: Article[]
}

const CATEGORIES = ['All', 'Preparation', 'Leadership', 'Ethics', 'Mindset'] as const
type CategoryType = (typeof CATEGORIES)[number]

type DurationFilter = 'all' | 'quick' | 'deep'
type SortOption = 'newest' | 'longest' | 'featured'
type ViewMode = 'grid' | 'list'

export function BlogsExplorer({ articles }: BlogsExplorerProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryType>('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [durationFilter, setDurationFilter] = useState<DurationFilter>('all')
  const [sortOption, setSortOption] = useState<SortOption>('newest')
  const [viewMode, setViewMode] = useState<ViewMode>('grid')

  // Interactive Quick Preview Modal State
  const [previewArticle, setPreviewArticle] = useState<Article | null>(null)

  // Bookmarking state (session-level)
  const [bookmarkedSlugs, setBookmarkedSlugs] = useState<string[]>([])
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null)

  // Newsletter state
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  // Featured article is the first article by default
  const featuredArticle = articles[0]

  // Filter & Sort Logic
  const filteredArticles = useMemo(() => {
    return articles
      .filter((article) => {
        // Category Filter
        const matchesCategory =
          selectedCategory === 'All' || article.category === selectedCategory

        // Search Query
        const query = searchQuery.trim().toLowerCase()
        const matchesSearch =
          query === '' ||
          article.title.toLowerCase().includes(query) ||
          article.subtitle.toLowerCase().includes(query) ||
          article.excerpt.toLowerCase().includes(query) ||
          article.category.toLowerCase().includes(query)

        // Reading Duration Filter
        const minutes = parseInt(article.readTime, 10) || 5
        const matchesDuration =
          durationFilter === 'all' ||
          (durationFilter === 'quick' && minutes <= 7) ||
          (durationFilter === 'deep' && minutes >= 8)

        return matchesCategory && matchesSearch && matchesDuration
      })
      .sort((a, b) => {
        if (sortOption === 'longest') {
          const aMin = parseInt(a.readTime, 10) || 0
          const bMin = parseInt(b.readTime, 10) || 0
          return bMin - aMin
        }
        if (sortOption === 'newest') {
          return new Date(b.date).getTime() - new Date(a.date).getTime()
        }
        return 0
      })
  }, [articles, selectedCategory, searchQuery, durationFilter, sortOption])

  // Count per category
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: articles.length }
    articles.forEach((a) => {
      counts[a.category] = (counts[a.category] || 0) + 1
    })
    return counts
  }, [articles])

  const toggleBookmark = (slug: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setBookmarkedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    )
  }

  const handleShare = async (slug: string, title: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const url = `${window.location.origin}/blogs/${slug}`
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(url)
      setCopiedSlug(slug)
      setTimeout(() => setCopiedSlug(null), 2000)
    }
  }

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault()
    if (email.trim()) {
      setSubscribed(true)
      setEmail('')
    }
  }

  const getCategoryBadgeClass = (category: string) => {
    switch (category) {
      case 'Mindset':
        return 'bg-[#7B2A7A]/10 text-[#7B2A7A] border-[#7B2A7A]/25'
      case 'Leadership':
        return 'bg-[#4B1458]/10 text-[#4B1458] border-[#4B1458]/25'
      case 'Preparation':
        return 'bg-[#A8823B]/10 text-[#A8823B] border-[#A8823B]/25'
      case 'Ethics':
        return 'bg-[#2A0932]/10 text-[#2A0932] border-[#2A0932]/25'
      default:
        return 'bg-[#2A0932]/10 text-[#2A0932] border-[#2A0932]/25'
    }
  }

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* =================================================================== */}
      {/* 1. EDITORIAL SPOTLIGHT / FEATURED BLOG */}
      {/* =================================================================== */}
      {featuredArticle && selectedCategory === 'All' && !searchQuery && (
        <section className="bg-[#FFFDF9]">
          <Container>
            <div className="bg-gradient-to-br from-[#2A0932] via-[#1F0725] to-[#140218] rounded-3xl overflow-hidden border-2 border-[#D4AF6A]/40 shadow-2xl text-white grid grid-cols-1 lg:grid-cols-12 gap-0 relative group">
              <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#D4AF6A]/10 rounded-full blur-3xl pointer-events-none" />

              {/* Left Image (6 cols) */}
              <div className="lg:col-span-6 relative min-h-[300px] sm:min-h-[380px] lg:min-h-full overflow-hidden">
                <Image
                  src={featuredArticle.image}
                  alt={featuredArticle.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent pointer-events-none" />
                <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
                  <span className="px-3.5 py-1 rounded-full bg-[#E6CFA5] text-[#2A0932] text-xs uppercase tracking-widest font-bold shadow-md">
                    ★ Editor&apos;s Recommendation
                  </span>
                  <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-xs uppercase tracking-wider font-semibold border border-white/20">
                    {featuredArticle.category}
                  </span>
                </div>
              </div>

              {/* Right Content (6 cols) */}
              <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-between space-y-6 relative z-10">
                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-xs text-[#E6CFA5] font-medium">
                    <span className="flex items-center gap-1.5">
                      <Calendar size={13} />
                      {featuredArticle.formattedDate}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1.5">
                      <Clock size={13} />
                      {featuredArticle.readTime}
                    </span>
                  </div>

                  <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl text-[#FFFDF9] font-normal leading-tight group-hover:text-[#E6CFA5] transition-colors">
                    <Link href={`/blogs/${featuredArticle.slug}`}>
                      {featuredArticle.title}
                    </Link>
                  </h2>

                  <p className="text-sm sm:text-base text-[#E5DDD8]/90 leading-relaxed font-normal">
                    {featuredArticle.excerpt}
                  </p>

                  <div className="bg-white/5 border border-white/10 rounded-xl p-3.5 space-y-1">
                    <span className="text-[11px] uppercase tracking-wider font-bold text-[#E6CFA5]">
                      Core Takeaway:
                    </span>
                    <p className="text-xs text-[#E5DDD8]/85 italic">
                      &ldquo;{featuredArticle.content.takeaways[0]}&rdquo;
                    </p>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <Link
                    href={`/blogs/${featuredArticle.slug}`}
                    className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full text-xs uppercase tracking-widest font-bold text-[#2A0932] bg-[#E6CFA5] hover:bg-white transition-all shadow-lg hover:scale-105 active:scale-95"
                  >
                    <span>Read Full Blog</span>
                    <ArrowRight size={14} />
                  </Link>

                  <button
                    onClick={() => setPreviewArticle(featuredArticle)}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-xs uppercase tracking-widest font-bold text-white bg-white/10 hover:bg-white/20 border border-white/20 transition-colors"
                  >
                    <BookOpen size={14} className="text-[#D4AF6A]" />
                    <span>Quick Preview</span>
                  </button>
                </div>
              </div>
            </div>
          </Container>
        </section>
      )}

      {/* =================================================================== */}
      {/* 3. DYNAMIC CONTROLS & OPTIONS TOOLBAR */}
      {/* =================================================================== */}
      <section id="blogs-collection">
        <Container>
          <div className="bg-[#F8F5F2] rounded-3xl p-5 sm:p-7 border border-[#E5DDD8] space-y-5">
            {/* Top Row: Search & View Toggle */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
              {/* Search Box Option */}
              <div className="relative flex-1 max-w-md">
                <Search
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8C7D8F]"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search blogs, topics, keywords..."
                  className="w-full pl-11 pr-10 py-2.5 sm:py-3 rounded-full bg-white border border-[#E5DDD8] text-sm text-[#2A0932] placeholder-[#8C7D8F] focus:outline-none focus:border-[#4B1458] focus:ring-2 focus:ring-[#4B1458]/20 transition-all shadow-inner"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8C7D8F] hover:text-[#2A0932]"
                    aria-label="Clear search"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              {/* View Mode & Sort Options */}
              <div className="flex items-center gap-3 self-end md:self-auto">
                {/* Duration Filter Dropdown */}
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5D5060] bg-white px-3 py-2 rounded-xl border border-[#E5DDD8]">
                  <Clock size={14} className="text-[#7B2A7A]" />
                  <select
                    value={durationFilter}
                    onChange={(e) => setDurationFilter(e.target.value as DurationFilter)}
                    className="bg-transparent focus:outline-none cursor-pointer font-medium"
                    aria-label="Filter by reading duration"
                  >
                    <option value="all">All Durations</option>
                    <option value="quick">Quick (&le; 7 min)</option>
                    <option value="deep">In-Depth (8+ min)</option>
                  </select>
                </div>

                {/* Sort Option Dropdown */}
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5D5060] bg-white px-3 py-2 rounded-xl border border-[#E5DDD8]">
                  <SlidersHorizontal size={14} className="text-[#7B2A7A]" />
                  <select
                    value={sortOption}
                    onChange={(e) => setSortOption(e.target.value as SortOption)}
                    className="bg-transparent focus:outline-none cursor-pointer font-medium"
                    aria-label="Sort blogs"
                  >
                    <option value="newest">Newest First</option>
                    <option value="longest">Longest Read</option>
                    <option value="featured">Featured First</option>
                  </select>
                </div>

                {/* Grid vs List View Toggle Options */}
                <div className="flex items-center p-1 rounded-xl bg-white border border-[#E5DDD8]">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                      viewMode === 'grid'
                        ? 'bg-[#4B1458] text-white'
                        : 'text-[#6E6271] hover:text-[#2A0932]'
                    }`}
                    aria-label="Grid View"
                  >
                    <LayoutGrid size={16} />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                      viewMode === 'list'
                        ? 'bg-[#4B1458] text-white'
                        : 'text-[#6E6271] hover:text-[#2A0932]'
                    }`}
                    aria-label="List View"
                  >
                    <List size={16} />
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Row: Category Options Pills */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E5DDD8]">
              <span className="text-xs uppercase tracking-widest font-bold text-[#8C7D8F] mr-1">
                Filter by Category:
              </span>
              {CATEGORIES.map((cat) => {
                const count = categoryCounts[cat] || 0
                const isActive = selectedCategory === cat

                return (
                  <button
                    key={cat}
                    onClick={() => {
                      setSelectedCategory(cat)
                    }}
                    className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                      isActive
                        ? 'bg-[#4B1458] text-white shadow-sm ring-1 ring-[#D4AF6A]'
                        : 'bg-white hover:bg-[#E5DDD8] text-[#5D5060] border border-[#E5DDD8]'
                    }`}
                  >
                    <span>{cat}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                        isActive ? 'bg-[#D4AF6A] text-[#2A0932]' : 'bg-[#F0EBE5] text-[#7B2A7A]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                )
              })}

              {(selectedCategory !== 'All' || searchQuery || durationFilter !== 'all') && (
                <button
                  onClick={() => {
                    setSelectedCategory('All')
                    setSearchQuery('')
                    setDurationFilter('all')
                  }}
                  className="ml-auto text-xs text-[#7B2A7A] hover:text-[#4B1458] font-bold underline underline-offset-2 cursor-pointer"
                >
                  Reset All Filters
                </button>
              )}
            </div>
          </div>
        </Container>
      </section>

      {/* =================================================================== */}
      {/* 4. BLOGS ARCHIVE (GRID OR LIST VIEW) */}
      {/* =================================================================== */}
      <section>
        <Container>
          {/* Header count info */}
          <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#E5DDD8]">
            <p className="text-xs sm:text-sm text-[#6E6271]">
              Showing <strong className="text-[#2A0932]">{filteredArticles.length}</strong> strategic blogs
              {selectedCategory !== 'All' && (
                <span> in <strong className="text-[#4B1458]">{selectedCategory}</strong></span>
              )}
            </p>
            {bookmarkedSlugs.length > 0 && (
              <span className="text-xs text-[#7B2A7A] font-semibold flex items-center gap-1.5">
                <Bookmark size={13} className="text-[#D4AF6A]" />
                {bookmarkedSlugs.length} saved for later
              </span>
            )}
          </div>

          {filteredArticles.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-[#E5DDD8] max-w-lg mx-auto space-y-4">
              <div className="w-14 h-14 rounded-full bg-[#F8F5F2] flex items-center justify-center mx-auto text-[#7B2A7A]">
                <Search size={24} />
              </div>
              <h3 className="font-serif text-2xl text-[#2A0932]">No matching blogs found</h3>
              <p className="text-sm text-[#6E6271]">
                Try adjusting your search keywords, duration filter, or selecting a different category option.
              </p>
              <button
                onClick={() => {
                  setSelectedCategory('All')
                  setSearchQuery('')
                  setDurationFilter('all')
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs uppercase tracking-wider font-bold text-white bg-[#4B1458]"
              >
                Clear Filters
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            /* ================= GRID VIEW ================= */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredArticles.map((article, index) => {
                const isBookmarked = bookmarkedSlugs.includes(article.slug)

                return (
                  <motion.article
                    key={article.slug}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className="group flex flex-col justify-between bg-white rounded-3xl overflow-hidden border border-[#E5DDD8] hover:border-[#D4AF6A] transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
                  >
                    <div>
                      {/* Image Frame */}
                      <div className="relative w-full h-48 sm:h-52 overflow-hidden bg-[#F8F5F2]">
                        <Image
                          src={article.image}
                          alt={article.title}
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

                        {/* Top Category Badge */}
                        <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                          <span
                            className={`px-3 py-1 rounded-full text-[11px] uppercase tracking-wider font-bold shadow-sm backdrop-blur-md ${getCategoryBadgeClass(
                              article.category
                            )} bg-white/95`}
                          >
                            {article.category}
                          </span>
                        </div>

                        {/* Top Right Action Options: Bookmark & Share */}
                        <div className="absolute top-3.5 right-3.5 flex items-center gap-1.5">
                          <button
                            onClick={(e) => toggleBookmark(article.slug, e)}
                            className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer ${
                              isBookmarked
                                ? 'bg-[#D4AF6A] text-[#2A0932]'
                                : 'bg-black/40 hover:bg-black/70 text-white'
                            }`}
                            aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark blog'}
                            title="Save for later"
                          >
                            <Bookmark size={14} />
                          </button>
                          <button
                            onClick={(e) => handleShare(article.slug, article.title, e)}
                            className="w-8 h-8 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer"
                            aria-label="Share blog"
                            title="Copy link"
                          >
                            {copiedSlug === article.slug ? (
                              <Check size={14} className="text-[#D4AF6A]" />
                            ) : (
                              <Share2 size={14} />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Card Content Body */}
                      <div className="p-6 space-y-3.5">
                        <div className="flex items-center gap-2.5 text-xs text-[#8C7D8F] font-medium">
                          <span>{article.formattedDate}</span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Clock size={13} className="text-[#7B2A7A]" />
                            {article.readTime}
                          </span>
                        </div>

                        <h3 className="font-serif text-xl sm:text-2xl text-[#2A0932] font-semibold group-hover:text-[#4B1458] transition-colors leading-snug">
                          <Link href={`/blogs/${article.slug}`}>
                            {article.title}
                          </Link>
                        </h3>

                        <p className="text-xs sm:text-sm text-[#5D5060] leading-relaxed line-clamp-3">
                          {article.excerpt}
                        </p>
                      </div>
                    </div>

                    {/* Card Footer Action Options */}
                    <div className="p-6 pt-0 border-t border-[#F8F5F2] flex items-center justify-between gap-3">
                      <Link
                        href={`/blogs/${article.slug}`}
                        className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-bold text-[#4B1458] group-hover:text-[#7B2A7A] transition-colors"
                      >
                        <span>Read Blog</span>
                        <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                      </Link>

                      {/* Quick Takeaways Option */}
                      <button
                        onClick={() => setPreviewArticle(article)}
                        className="text-[11px] uppercase tracking-wider font-semibold text-[#8C7D8F] hover:text-[#4B1458] flex items-center gap-1 cursor-pointer"
                        title="View key takeaways without navigating"
                      >
                        <BookOpen size={13} />
                        <span>Key Takeaways</span>
                      </button>
                    </div>
                  </motion.article>
                )
              })}
            </div>
          ) : (
            /* ================= LIST VIEW ================= */
            <div className="space-y-4">
              {filteredArticles.map((article, index) => {
                const isBookmarked = bookmarkedSlugs.includes(article.slug)

                return (
                  <motion.article
                    key={article.slug}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: index * 0.04 }}
                    className="group bg-white rounded-2xl p-5 sm:p-6 border border-[#E5DDD8] hover:border-[#D4AF6A] transition-all hover:shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6"
                  >
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 flex-1 min-w-0">
                      <div className="relative w-full sm:w-36 h-28 shrink-0 rounded-xl overflow-hidden bg-[#F8F5F2]">
                        <Image
                          src={article.image}
                          alt={article.title}
                          fill
                          sizes="144px"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>

                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-xs text-[#8C7D8F]">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wider ${getCategoryBadgeClass(
                              article.category
                            )}`}
                          >
                            {article.category}
                          </span>
                          <span>•</span>
                          <span>{article.formattedDate}</span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Clock size={12} />
                            {article.readTime}
                          </span>
                        </div>

                        <h3 className="font-serif text-lg sm:text-xl text-[#2A0932] font-semibold group-hover:text-[#4B1458] transition-colors truncate">
                          <Link href={`/blogs/${article.slug}`}>
                            {article.title}
                          </Link>
                        </h3>

                        <p className="text-xs sm:text-sm text-[#5D5060] line-clamp-2">
                          {article.excerpt}
                        </p>
                      </div>
                    </div>

                    {/* Action Options in List View */}
                    <div className="flex items-center gap-3 shrink-0 self-end md:self-center">
                      <button
                        onClick={(e) => toggleBookmark(article.slug, e)}
                        className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                          isBookmarked
                            ? 'bg-[#D4AF6A]/20 border-[#D4AF6A] text-[#2A0932]'
                            : 'border-[#E5DDD8] text-[#8C7D8F] hover:text-[#2A0932]'
                        }`}
                        aria-label="Bookmark"
                      >
                        <Bookmark size={15} />
                      </button>

                      <button
                        onClick={() => setPreviewArticle(article)}
                        className="px-3.5 py-2 rounded-xl border border-[#E5DDD8] hover:border-[#4B1458] text-xs font-semibold text-[#5D5060] hover:text-[#4B1458] transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <BookOpen size={13} />
                        <span className="hidden sm:inline">Takeaways</span>
                      </button>

                      <Link
                        href={`/blogs/${article.slug}`}
                        className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs uppercase tracking-wider font-bold text-white bg-[#4B1458] hover:bg-[#2A0932] transition-colors shadow-sm"
                      >
                        <span>Read</span>
                        <ArrowRight size={13} />
                      </Link>
                    </div>
                  </motion.article>
                )
              })}
            </div>
          )}
        </Container>
      </section>

      {/* =================================================================== */}
      {/* 5. 1-ON-1 MAINS ANSWER AUDIT / DIAGNOSTIC CALLOUT */}
      {/* =================================================================== */}
      <section className="bg-gradient-to-r from-[#2A0932] to-[#4B1458] rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden shadow-2xl border border-[#D4AF6A]/30">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#D4AF6A]/10 rounded-full blur-3xl pointer-events-none" />
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-3 text-center lg:text-left">
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#E6CFA5]">
                Option: Forensic Copy Evaluation
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal leading-tight">
                Want Your UPSC Mains Answer Copies Audited with This Precision?
              </h3>
              <p className="text-sm sm:text-base text-[#E5DDD8]/90 max-w-2xl leading-relaxed">
                Reading blogs builds knowledge; having your answers dissected line-by-line builds rank. Book a structured 1-on-1 diagnostic evaluation with Chief Mentor Jay Prakash Singh.
              </p>
            </div>

            <div className="lg:col-span-4 flex justify-center lg:justify-end">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full text-xs uppercase tracking-widest font-bold text-[#2A0932] bg-[#E6CFA5] hover:bg-white transition-all shadow-xl hover:scale-105 active:scale-95"
              >
                <span>Schedule Copy Audit</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </Container>
      </section>

      {/* =================================================================== */}
      {/* 6. WEEKEND DISPATCH NEWSLETTER OPTION */}
      {/* =================================================================== */}
      <section className="bg-[#F8F5F2] rounded-3xl p-8 sm:p-12 border border-[#E5DDD8] text-center">
        <Container size="sm">
          <div className="max-w-xl mx-auto space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#4B1458]/10 text-[#4B1458] flex items-center justify-center mx-auto">
              <Mail size={22} />
            </div>

            <h3 className="font-serif text-2xl sm:text-3xl text-[#2A0932]">
              Receive the Weekend Administrative Dispatch
            </h3>

            <p className="text-xs sm:text-sm text-[#6E6271] leading-relaxed">
              Curated strategic notes on policy case studies, GS-4 frameworks, and mental fortitude delivered directly from Chief Mentor Jay Prakash Singh every Saturday morning.
            </p>

            {subscribed ? (
              <div className="p-4 rounded-2xl bg-[#4B1458]/10 border border-[#4B1458]/20 text-[#4B1458] font-semibold text-xs sm:text-sm flex items-center justify-center gap-2">
                <CheckCircle2 size={18} className="text-[#4B1458]" />
                <span>Thank you. You are now subscribed to the Weekend Dispatch.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2.5 max-w-md mx-auto pt-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address..."
                  className="flex-1 px-4 py-3 rounded-full bg-white border border-[#E5DDD8] text-xs sm:text-sm text-[#2A0932] placeholder-[#8C7D8F] focus:outline-none focus:border-[#4B1458]"
                />
                <button
                  type="submit"
                  className="px-6 py-3 rounded-full text-xs uppercase tracking-wider font-bold text-white bg-[#4B1458] hover:bg-[#2A0932] transition-colors shrink-0 cursor-pointer shadow-md"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </Container>
      </section>

      {/* =================================================================== */}
      {/* 7. INTERACTIVE QUICK PREVIEW MODAL */}
      {/* =================================================================== */}
      <AnimatePresence>
        {previewArticle && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-y-auto border border-[#D4AF6A] shadow-2xl relative p-6 sm:p-8 space-y-6"
            >
              {/* Close Button */}
              <button
                onClick={() => setPreviewArticle(null)}
                className="absolute top-5 right-5 p-2 rounded-full bg-[#F8F5F2] hover:bg-[#E5DDD8] text-[#2A0932] transition-colors cursor-pointer"
                aria-label="Close preview"
              >
                <X size={18} />
              </button>

              {/* Modal Header */}
              <div className="space-y-2 pr-8">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-3 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${getCategoryBadgeClass(
                      previewArticle.category
                    )}`}
                  >
                    {previewArticle.category}
                  </span>
                  <span className="text-xs text-[#8C7D8F]">
                    {previewArticle.readTime}
                  </span>
                </div>

                <h3 className="font-serif text-2xl sm:text-3xl text-[#2A0932] font-semibold leading-snug">
                  {previewArticle.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#7B2A7A] font-medium italic">
                  {previewArticle.subtitle}
                </p>
              </div>

              {/* Excerpt */}
              <div className="bg-[#FFFDF9] border-l-4 border-[#D4AF6A] p-4 rounded-r-xl">
                <p className="text-xs sm:text-sm text-[#4A3E4D] leading-relaxed">
                  {previewArticle.excerpt}
                </p>
              </div>

              {/* Key Takeaways */}
              <div className="space-y-3">
                <h4 className="text-xs uppercase tracking-widest font-bold text-[#4B1458] flex items-center gap-1.5">
                  <Sparkles size={14} className="text-[#D4AF6A]" />
                  <span>Strategic Takeaways &amp; Exam Insights</span>
                </h4>
                <ul className="space-y-2">
                  {previewArticle.content.takeaways.map((takeaway, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-[#4A3E4D] bg-[#F8F5F2] p-3 rounded-xl"
                    >
                      <CheckCircle2 size={16} className="text-[#7B2A7A] shrink-0 mt-0.5" />
                      <span>{takeaway}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Modal Actions */}
              <div className="pt-4 border-t border-[#E5DDD8] flex items-center justify-between gap-3">
                <button
                  onClick={() => setPreviewArticle(null)}
                  className="px-5 py-2.5 rounded-full text-xs uppercase tracking-wider font-semibold text-[#6E6271] hover:text-[#2A0932] cursor-pointer"
                >
                  Close Preview
                </button>

                <Link
                  href={`/blogs/${previewArticle.slug}`}
                  onClick={() => setPreviewArticle(null)}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs uppercase tracking-widest font-bold text-white bg-[#4B1458] hover:bg-[#2A0932] transition-colors shadow-md"
                >
                  <span>Read Full Blog Post</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
