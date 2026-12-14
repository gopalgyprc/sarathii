import React from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Compass, Crown, Target, Sparkles, ArrowRight } from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Container } from '@/components/ui/Container'
import { sarathiiGenesis } from '@/data/philosophy'
import { getAllArticles } from '@/lib/blogs-server'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export const metadata: Metadata = {
  title: 'Our Philosophy | Sarathii — What is a Sarathii? & The Power of a Guide',
  description:
    'Discover the Sarathii philosophy: What is a Sarathii, the power of a strategic guide in Kurukshetra, and why Civil Services preparation demands clarity over brute strength.',
}

export default async function OurPhilosophyPage() {
  const { whatIsSarathii, thePowerOfAGuide, civilServicesMahabharata } = sarathiiGenesis
  const liveArticles = await getAllArticles(false)

  return (
    <div className="flex flex-col min-h-screen bg-[#17031B]">
      <Header />

      <main className="flex-grow">
        {/* =================================================================== */}
        {/* OUR PHILOSOPHY: WHAT IS A SARATHII? — THE POWER OF A GUIDE */}
        {/* =================================================================== */}
        <section
          id="what-is-sarathii"
          className="relative pt-28 pb-16 sm:pt-36 sm:pb-20 lg:pt-40 lg:pb-24 bg-[#17031B] text-white overflow-hidden border-b border-[#D4AF6A]/30"
        >
          <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-[#7B2A7A]/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/4 w-[450px] h-[450px] bg-[#D4AF6A]/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute inset-0 bg-pattern-dark opacity-30 pointer-events-none" />

          <Container className="relative z-10">
            {/* Page Title & Genesis Header */}
            <div className="max-w-3xl mx-auto text-center space-y-4">
              <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#2A0932]/90 border border-[#D4AF6A]/40 text-xs uppercase tracking-[0.2em] font-semibold text-[#E6CFA5] shadow-lg backdrop-blur-md">
                <Sparkles size={13} className="text-[#D4AF6A]" />
                <span>Our Philosophy · The Genesis · Parthasarathii</span>
              </div>

              <h1 className="font-serif text-3xl sm:text-5xl lg:text-[3.5rem] text-[#FFFDF9] font-normal leading-[1.08] tracking-tight">
                What is a Sarathii? —{' '}
                <span className="font-serif italic font-normal text-[#E6CFA5]">
                  The Power of a Guide
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[#E5DDD8]/90 leading-relaxed max-w-2xl mx-auto font-normal">
                Standing on the brink of Kurukshetra, Arjuna possessed near invincibility. Yet he realized that when opponents are evenly matched, victory depends upon something greater than mere capability: guidance.
              </p>
            </div>

            {/* Editorial Showcase Grid */}
            <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              {/* Definition Card (5 cols) */}
              <div className="lg:col-span-5 bg-gradient-to-br from-[#2A0932] via-[#350C3E] to-[#1F0724] rounded-3xl p-6 sm:p-8 lg:p-10 border border-[#D4AF6A]/40 shadow-2xl flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 text-xs uppercase tracking-widest text-[#E6CFA5] border border-white/15">
                    <Compass size={13} className="text-[#D4AF6A]" />
                    <span>{whatIsSarathii.title}</span>
                  </div>

                  <h2 className="font-serif text-2xl sm:text-3xl text-white font-normal leading-tight">
                    {whatIsSarathii.subtitle}
                  </h2>

                  <p className="text-sm sm:text-base text-[#E5DDD8] leading-relaxed font-light">
                    {whatIsSarathii.definition}
                  </p>
                </div>

                <div className="mt-6 pt-5 p-4 rounded-2xl bg-white/[0.04] border border-[#D4AF6A]/30">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#D4AF6A]">
                    <Crown size={14} />
                    <span>The Supreme Benchmark</span>
                  </div>
                  <p className="font-serif text-sm sm:text-base italic text-[#E6CFA5] mt-1">
                    &ldquo;{whatIsSarathii.idealExample}&rdquo;
                  </p>
                </div>
              </div>

              {/* Kurukshetra & The Modern Mahabharata (7 cols) */}
              <div className="lg:col-span-7 space-y-6">
                {/* Arjuna & Krishna card */}
                <div className="bg-[#2A0932]/70 rounded-3xl p-6 sm:p-8 border border-white/10 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
                    <span className="text-xs uppercase tracking-widest text-[#D4AF6A] font-bold">
                      {thePowerOfAGuide.title}
                    </span>
                    <span className="text-xs font-serif italic text-[#E6CFA5]">
                      {thePowerOfAGuide.subtitle}
                    </span>
                  </div>

                  <p className="text-sm sm:text-base text-[#E5DDD8] leading-relaxed">
                    {thePowerOfAGuide.arjunaContext}
                  </p>
                  <p className="text-sm sm:text-base text-[#E5DDD8] leading-relaxed">
                    {thePowerOfAGuide.deeperTruth}
                  </p>
                  <p className="text-sm sm:text-base text-[#E5DDD8] leading-relaxed">
                    {thePowerOfAGuide.theChoice}
                  </p>
                  <p className="text-sm sm:text-base text-[#E6CFA5] italic font-serif leading-relaxed border-t border-white/10 pt-3">
                    &ldquo;{thePowerOfAGuide.kurukshetraDecisiveFactor}&rdquo;
                  </p>
                </div>

                {/* Civil Services Exam as Mahabharata */}
                <div className="bg-[#2A0932]/70 rounded-3xl p-6 sm:p-8 border border-[#D4AF6A]/40 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#D4AF6A]">
                    <Target size={15} />
                    <span>{civilServicesMahabharata.title}</span>
                  </div>

                  <p className="text-sm sm:text-base text-[#E5DDD8] leading-relaxed">
                    {civilServicesMahabharata.battlefieldComparison}
                  </p>
                  <p className="text-sm sm:text-base text-[#E5DDD8] leading-relaxed">
                    {civilServicesMahabharata.aspirantNeed}
                  </p>
                  <p className="text-sm sm:text-base text-[#E5DDD8] leading-relaxed">
                    {civilServicesMahabharata.sarathiiRole}
                  </p>

                  <div className="mt-4 p-4 rounded-2xl bg-[#E6CFA5] text-[#2A0932] shadow-lg text-center font-serif text-sm sm:text-base font-bold">
                    &ldquo;{civilServicesMahabharata.closingMaxim}&rdquo;
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-xs uppercase tracking-[0.14em] font-semibold text-[#2A0932] bg-[#E6CFA5] hover:bg-[#FFFDF9] shadow-lg transition-all hover:scale-105 active:scale-95"
              >
                <span>Request Diagnostic Consultation</span>
                <ArrowRight size={14} />
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-xs uppercase tracking-[0.14em] font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/20 transition-all"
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
