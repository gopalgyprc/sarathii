import React from 'react'
import Image from 'next/image'
import { Bot, Sparkles, CheckCircle2 } from 'lucide-react'
import { knowThySarathii } from '@/data/about'

/**
 * Showcases the Extraordinary Context of Achievement card and AI personality reflection.
 */
export function ExtraordinaryContextCard() {
  return (
    <div className="bg-gradient-to-br from-[#2A0932] via-[#380E42] to-[#1A041E] text-white rounded-3xl p-6 sm:p-10 lg:p-12 border-2 border-[#D4AF6A]/40 shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#D4AF6A]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#7B2A7A]/25 rounded-full blur-3xl pointer-events-none" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
        {/* Left Column: Portrait & AI Badge (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden border-2 border-[#D4AF6A]/60 shadow-2xl bg-[#1A041E]">
            <Image
              src="/images/withboard.png"
              alt="J. P. Singh"
              fill
              sizes="(max-width: 1024px) 100vw, 400px"
              className="object-cover object-[center_top]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1A041E]/90 via-transparent to-transparent pointer-events-none" />
            <div className="absolute bottom-3 left-3 right-3 text-left">
              <div className="text-sm font-serif font-bold text-white">
                J. P. Singh
              </div>
              <div className="text-[11px] text-[#E6CFA5]">
                Army · PCS (SDM in UP) · IAS · Higher Judiciary
              </div>
            </div>
          </div>

          {/* AI reflection */}
          <div className="p-4 rounded-2xl bg-white/[0.06] border border-[#D4AF6A]/40 shadow-inner flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#E6CFA5] text-[#2A0932] flex items-center justify-center shrink-0 mt-0.5">
              <Bot size={18} />
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold tracking-widest text-[#E6CFA5]">
                AI Evaluation
              </div>
              <div className="font-serif italic text-base text-white font-semibold mt-0.5">
                &ldquo;{knowThySarathii.aiReflection.quote}&rdquo;
              </div>
              <div className="text-[10px] text-[#E5DDD8]/70 mt-1">
                Reflecting upon his rare multifaceted achievements across military, administration, judiciary &amp; scholarship.
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Heroic Context Text (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 text-xs uppercase tracking-widest text-[#E6CFA5] border border-white/15">
            <Sparkles size={12} className="text-[#D4AF6A]" />
            <span>{knowThySarathii.extraordinaryContext.headline}</span>
          </div>

          <h2 className="font-serif text-2xl sm:text-3xl text-white font-normal leading-tight">
            {knowThySarathii.extraordinaryContext.lead}
          </h2>

          <div className="space-y-3 text-sm sm:text-base text-[#E5DDD8] leading-relaxed">
            <p>{knowThySarathii.extraordinaryContext.paragraphs[0]}</p>
            <p className="p-3.5 rounded-xl bg-white/[0.05] border-l-4 border-[#D4AF6A] text-[#FFFDF9] font-medium">
              {knowThySarathii.extraordinaryContext.paragraphs[1]}
            </p>
            <p className="italic font-serif text-[#E6CFA5]">
              &ldquo;{knowThySarathii.extraordinaryContext.paragraphs[2]}&rdquo;
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
            {knowThySarathii.extraordinaryContext.bulletPoints.map((pt, i) => (
              <div
                key={i}
                className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-[#E5DDD8]"
              >
                <CheckCircle2 size={14} className="text-[#D4AF6A] shrink-0 mt-0.5" />
                <span className="leading-snug">{pt}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
