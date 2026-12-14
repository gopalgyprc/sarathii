import React from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Sparkles, ArrowRight } from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Container } from '@/components/ui/Container'
import { ExtraordinaryContextCard } from '@/components/about/ExtraordinaryContextCard'
import { getAllArticles } from '@/lib/blogs-server'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export const metadata: Metadata = {
  title: 'Why Choose Sarathii | The Extraordinary Context of Achievement',
  description:
    'Discover why aspirants choose Sarathii: mentored directly by J. P. Singh, who qualified for the IAS and PCS while serving in the Indian Army.',
}

export default async function WhyChooseSarathiiPage() {
  const liveArticles = await getAllArticles(false)

  return (
    <div className="flex flex-col min-h-screen bg-[#FFFDF9]">
      <Header />

      <main className="flex-grow">
        {/* Hero Header */}
        <section className="relative pt-24 pb-10 sm:pt-32 sm:pb-12 bg-[#1A041E] text-white border-b border-[#D4AF6A]/30 text-center overflow-hidden">
          <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-[#7B2A7A]/25 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/4 w-[450px] h-[450px] bg-[#D4AF6A]/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute inset-0 bg-pattern-dark opacity-40 pointer-events-none" />

          <Container className="relative z-10">
            <div className="max-w-3xl mx-auto space-y-3">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#2A0932]/90 border border-[#D4AF6A]/40 text-xs uppercase tracking-[0.2em] font-semibold text-[#E6CFA5] shadow-lg backdrop-blur-md">
                <Sparkles size={13} className="text-[#D4AF6A]" />
                <span>The Sarathii Advantage · Chief Mentor J. P. Singh</span>
              </div>

              <h1 className="font-serif text-3xl sm:text-5xl text-[#FFFDF9] font-normal leading-tight tracking-tight">
                Why Choose{' '}
                <span className="italic text-[#E6CFA5]">Sarathii</span>
              </h1>

              <p className="text-sm sm:text-base text-[#E5DDD8]/90 leading-relaxed max-w-2xl mx-auto">
                Real mentorship comes from lived excellence under extraordinary constraints—not theory alone.
              </p>
            </div>
          </Container>

          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[#D4AF6A]/60 to-transparent" />
        </section>

        {/* Main Extraordinary Context Section */}
        <section className="py-10 lg:py-14 bg-[#FDFBF7]">
          <Container>
            <ExtraordinaryContextCard />

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-7 py-3 rounded-full text-xs uppercase tracking-[0.14em] font-semibold text-[#2A0932] bg-[#E6CFA5] hover:bg-[#FFFDF9] border border-[#D4AF6A]/50 shadow-md transition-all hover:scale-105 active:scale-95"
              >
                <span>Request Diagnostic Intake</span>
                <ArrowRight size={14} />
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-7 py-3 rounded-full text-xs uppercase tracking-[0.14em] font-semibold text-[#2A0932] bg-white hover:bg-[#F8F5F2] border border-[#E5DDD8] transition-all"
              >
                <span>Know Sarathii &amp; Founder</span>
              </Link>
            </div>
          </Container>
        </section>
      </main>

      <Footer articles={liveArticles} />
    </div>
  )
}
