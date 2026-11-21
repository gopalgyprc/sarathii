import React from 'react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  Home,
  Calendar,
  Clock,
  User,
  ArrowLeft,
  Search,
  LayoutGrid,
  FileText,
  GraduationCap,
  Users,
  Laptop,
  Briefcase,
  Star,
} from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Container } from '@/components/ui/Container'
import { getAllArticles, getArticleBySlug } from '@/lib/blogs-server'

export const dynamic = 'force-dynamic'
export const dynamicParams = true
export const revalidate = 0

interface PageProps {
  params: Promise<{
    slug: string
  }>
}

export async function generateStaticParams() {
  const articles = await getAllArticles(false)
  return articles.map((article) => ({
    slug: article.slug,
  }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  let article = await getArticleBySlug(slug, false)
  if (!article) {
    article = await getArticleBySlug(slug, true)
  }

  if (!article) {
    return {
      title: 'Blog Not Found | Sarathii',
    }
  }

  return {
    title: `${article.title} | Sarathii Blogs`,
    description: article.excerpt,
    openGraph: {
      title: article.title,
      description: article.excerpt,
      type: 'article',
      publishedTime: article.date,
      authors: [article.author],
      images: [
        {
          url: article.image || '/images/insight-strategy.jpg',
          width: 1200,
          height: 630,
          alt: article.title,
        },
      ],
    },
  }
}

export default async function SingleBlogPage({ params }: PageProps) {
  const { slug } = await params
  let article = await getArticleBySlug(slug, false)
  if (!article) {
    article = await getArticleBySlug(slug, true)
  }

  if (!article) {
    notFound()
  }

  const allArticles = await getAllArticles(false)
  const recentArticles = allArticles.filter((a) => a.slug !== slug).slice(0, 3)

  // Default fallback items to ensure sidebar always displays 3 rich blogs matching the layout
  const defaultRecents = [
    {
      slug: 'mental-resilience-exam-success',
      title: 'Building a Successful Career with Mentorship',
      formattedDate: 'Nov 18, 2026',
      image: '/images/insight-resilience.jpg',
    },
    {
      slug: 'ethical-governance-modern-administration',
      title: 'Digital Learning Made Simple',
      formattedDate: 'Nov 15, 2026',
      image: '/images/insight-strategy.jpg',
    },
    {
      slug: 'leadership-mindset-aspirants',
      title: 'Why Mentorship Matters?',
      formattedDate: 'Nov 12, 2026',
      image: '/images/insight-leadership.jpg',
    },
  ]

  if (recentArticles.length < 3) {
    const existingSlugs = new Set([slug, ...recentArticles.map((a) => a.slug)])
    for (const d of defaultRecents) {
      if (!existingSlugs.has(d.slug) && recentArticles.length < 3) {
        recentArticles.push(d as any)
      }
    }
  }

  const categories = [
    { name: 'Higher Education', slug: 'Preparation', icon: GraduationCap },
    { name: 'Mentorship', slug: 'Leadership', icon: Users },
    { name: 'Digital Learning', slug: 'Mindset', icon: Laptop },
    { name: 'Career Guidance', slug: 'Ethics', icon: Briefcase },
    { name: 'Student Success', slug: 'Preparation', icon: Star },
  ]

  return (
    <div className="flex flex-col min-h-screen bg-[#F7F5F2]">
      <Header />

      <style
        dangerouslySetInnerHTML={{
          __html: `
            .rich-word-content h2,
            .rich-word-content h3 {
              border-left: 4px solid #4B1458;
              padding-left: 0.75rem;
              margin-top: 1.5rem;
              margin-bottom: 0.75rem;
              font-weight: 700;
              color: #1F1722;
            }
          `,
        }}
      />

      <main className="flex-grow">
        {/* =================================================================== */}
        {/* HERO BANNER SECTION (MATCHES DESIGN) */}
        {/* =================================================================== */}
        <section className="relative pt-24 pb-8 sm:pt-28 sm:pb-10 bg-[#140218] text-white border-b border-[#D4AF6A]/20 overflow-hidden">
          {/* Subtle Ambient Learning Environment Background */}
          <div
            className="absolute inset-0 bg-cover bg-center opacity-25 filter blur-[1px] mix-blend-luminosity pointer-events-none"
            style={{ backgroundImage: "url('/images/insight-strategy.jpg')" }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#140218]/95 via-[#23052A]/90 to-[#140218]/95 pointer-events-none" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#7B2A7A]/20 via-transparent to-transparent pointer-events-none" />

          <Container className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-3 max-w-4xl">
                {/* Back Link */}
                <Link
                  href="/blogs"
                  className="inline-flex items-center gap-1.5 text-xs text-[#E6CFA5] hover:text-white transition-colors"
                >
                  <Home size={13} className="text-[#D4AF6A]" />
                  <span>Back to All Blogs</span>
                </Link>

                {/* Title */}
                <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl text-white font-normal leading-tight tracking-tight">
                  {article.title}
                </h1>

                {/* Byline */}
                <div className="flex flex-wrap items-center gap-2.5 sm:gap-4 text-xs text-[#E5DDD8]/80 pt-1">
                  <span className="flex items-center gap-1.5">
                    <Calendar size={13} className="text-[#D4AF6A]" />
                    {article.formattedDate}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1.5">
                    <Clock size={13} className="text-[#D4AF6A]" />
                    {article.readTime}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1.5">
                    <User size={13} className="text-[#D4AF6A]" />
                    {article.author}
                  </span>
                </div>
              </div>

              {/* Tagline on the Right */}
              <div className="hidden lg:block text-right shrink-0 pb-1">
                <span className="font-serif italic text-2xl sm:text-3xl text-[#E6CFA5] tracking-wide select-none drop-shadow-sm">
                  Learn • Grow • Succeed
                </span>
              </div>
            </div>
          </Container>
        </section>

        {/* =================================================================== */}
        {/* TWO-COLUMN CONTENT AREA (MATCHES DESIGN) */}
        {/* =================================================================== */}
        <section className="py-8 sm:py-10">
          <Container className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* ============================================================= */}
              {/* LEFT COLUMN: ARTICLE CONTENT (8 COLS) */}
              {/* ============================================================= */}
              <article className="lg:col-span-8 space-y-6">
                {/* Featured Banner Card */}
                {article.image && (
                  <div className="bg-white rounded-3xl p-3 sm:p-4 border border-stone-200/90 shadow-sm overflow-hidden">
                    <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden bg-stone-100">
                      <Image
                        src={article.image}
                        alt={article.title}
                        fill
                        sizes="(max-width: 1024px) 100vw, 840px"
                        className="object-cover"
                        priority
                      />
                    </div>
                  </div>
                )}

                {/* Article Prose Content Box */}
                <div className="bg-white rounded-3xl p-6 sm:p-10 border border-stone-200/90 shadow-sm">
                  {article.content?.html && article.content.html.replace(/<[^>]*>/g, '').trim() ? (
                    <div
                      className="rich-word-content prose prose-lg max-w-none text-[#2A0932] space-y-5 font-sans leading-relaxed"
                      dangerouslySetInnerHTML={{ __html: article.content.html }}
                    />
                  ) : (
                    <article className="prose prose-lg max-w-none text-[#2A0932] space-y-6 font-sans">
                      {article.content?.intro && (
                        <p className="text-base sm:text-lg leading-relaxed text-[#2A0932] font-serif italic border-l-4 border-[#D4AF6A] pl-5 py-1">
                          {article.content.intro}
                        </p>
                      )}

                      {Array.isArray(article.content?.sections) &&
                        article.content.sections.map((section, idx) => (
                          <div key={idx} className="space-y-3 pt-4">
                            {section.heading && (
                              <h2 className="font-serif text-xl sm:text-2xl text-[#2A0932] font-semibold leading-snug">
                                {section.heading}
                              </h2>
                            )}

                            {Array.isArray(section.paragraphs) &&
                              section.paragraphs.map((p, pIdx) => (
                                <p key={pIdx} className="text-base leading-relaxed text-[#4A3E4D]">
                                  {p}
                                </p>
                              ))}

                            {section.callout && (
                              <div className="my-6 p-5 rounded-xl bg-[#1A041E] text-white border-l-4 border-[#D4AF6A]">
                                <p className="font-serif text-base italic text-[#E6CFA5] leading-relaxed">
                                  &ldquo;{section.callout}&rdquo;
                                </p>
                              </div>
                            )}
                          </div>
                        ))}

                      {article.content?.conclusion && (
                        <div className="pt-6 border-t border-[#E5DDD8] space-y-2">
                          <h3 className="font-serif text-xl text-[#2A0932] font-semibold">
                            The Way Forward
                          </h3>
                          <p className="text-base leading-relaxed text-[#4A3E4D]">
                            {article.content.conclusion}
                          </p>
                        </div>
                      )}
                    </article>
                  )}

                  {/* Author Signature & Back Button Bar */}
                  <div className="mt-10 pt-6 border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className="w-12 h-12 rounded-full overflow-hidden bg-gradient-to-br from-[#2A0932] to-[#4B1458] text-[#E6CFA5] font-serif font-bold text-lg flex items-center justify-center shrink-0 border-2 border-[#D4AF6A]/50 shadow-sm">
                        JP
                      </div>
                      <div>
                        <h4 className="font-bold text-[#1F1722] text-sm sm:text-base leading-snug">
                          {article.author}
                        </h4>
                        <p className="text-xs text-[#6E6271]">
                          {article.authorRole || 'Founder & Chief Mentor, Sarathi'}
                        </p>
                      </div>
                    </div>

                    <Link
                      href="/blogs"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#4B1458] text-[#4B1458] hover:bg-[#4B1458] hover:text-white transition-all text-xs font-semibold shadow-sm"
                    >
                      <ArrowLeft size={13} />
                      <span>Back to All Blogs</span>
                    </Link>
                  </div>
                </div>
              </article>

              {/* ============================================================= */}
              {/* RIGHT COLUMN: SIDEBAR WIDGETS (4 COLS) */}
              {/* ============================================================= */}
              <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
                {/* Widget 1: Search Blogs */}
                <div className="bg-white rounded-2xl p-5 border border-stone-200/90 shadow-sm space-y-3.5">
                  <div className="flex items-center gap-2.5 text-[#2A0932] font-bold text-sm sm:text-base">
                    <div className="w-7 h-7 rounded-lg bg-[#4B1458]/10 text-[#4B1458] flex items-center justify-center">
                      <Search size={15} />
                    </div>
                    <span>Search Blogs</span>
                  </div>

                  <form action="/blogs" method="GET" className="relative">
                    <Search
                      size={15}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none"
                    />
                    <input
                      type="text"
                      name="search"
                      placeholder="Search blogs..."
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm placeholder:text-stone-400 focus:outline-none focus:border-[#4B1458] focus:ring-1 focus:ring-[#4B1458] transition-all bg-stone-50/50"
                    />
                  </form>
                </div>

                {/* Widget 2: Categories */}
                <div className="bg-white rounded-2xl p-5 border border-stone-200/90 shadow-sm space-y-3">
                  <div className="flex items-center gap-2.5 text-[#2A0932] font-bold text-sm sm:text-base">
                    <div className="w-7 h-7 rounded-lg bg-[#4B1458]/10 text-[#4B1458] flex items-center justify-center">
                      <LayoutGrid size={15} />
                    </div>
                    <span>Categories</span>
                  </div>

                  <div className="space-y-2">
                    {categories.map((cat) => {
                      const Icon = cat.icon
                      return (
                        <Link
                          key={cat.name}
                          href={`/blogs?category=${encodeURIComponent(cat.slug)}`}
                          className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-[#FAF7FB] hover:bg-[#4B1458] text-[#2A0932] hover:text-white transition-all group text-xs sm:text-sm font-medium border border-purple-100/60"
                        >
                          <Icon
                            size={16}
                            className="text-[#7B2A7A] group-hover:text-[#E6CFA5] shrink-0 transition-colors"
                          />
                          <span className="flex-1">{cat.name}</span>
                        </Link>
                      )
                    })}
                  </div>
                </div>

                {/* Widget 3: Recent Blogs */}
                <div className="bg-white rounded-2xl p-5 border border-stone-200/90 shadow-sm space-y-4">
                  <div className="flex items-center gap-2.5 text-[#2A0932] font-bold text-sm sm:text-base">
                    <div className="w-7 h-7 rounded-lg bg-[#4B1458]/10 text-[#4B1458] flex items-center justify-center">
                      <FileText size={15} />
                    </div>
                    <span>Recent Blogs</span>
                  </div>

                  <div className="space-y-3.5 divide-y divide-stone-100">
                    {recentArticles.map((b, i) => (
                      <Link
                        key={b.slug + i}
                        href={`/blogs/${b.slug}`}
                        className={`flex items-center gap-3 group block ${i > 0 ? 'pt-3.5' : ''}`}
                      >
                        <div className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 bg-stone-100 border border-stone-200">
                          <Image
                            src={b.image || '/images/insight-strategy.jpg'}
                            alt={b.title}
                            fill
                            sizes="56px"
                            className="object-cover group-hover:scale-105 transition-transform"
                          />
                        </div>
                        <div className="space-y-1 min-w-0 flex-1">
                          <h5 className="font-semibold text-xs sm:text-sm text-[#2A0932] group-hover:text-[#4B1458] transition-colors line-clamp-2 leading-snug">
                            {b.title}
                          </h5>
                          <p className="text-[11px] text-[#6E6271] flex items-center gap-1">
                            <Calendar size={11} className="text-[#D4AF6A]" />
                            <span>{b.formattedDate}</span>
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </aside>
            </div>
          </Container>
        </section>
      </main>

      <Footer />
    </div>
  )
}
