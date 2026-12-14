import React from 'react'
import { Shield, Briefcase, Scale, Feather, Compass } from 'lucide-react'
import { knowThySarathii } from '@/data/about'

type AspirantGain = (typeof knowThySarathii.aspirantGains)[number]

interface AspirantGainsGridProps {
  gains: AspirantGain[]
}

const GAIN_ICONS = [Shield, Briefcase, Scale, Feather, Compass]

/**
 * Balanced 3+2 bento grid displaying the 5 mentor gains without leaving an empty 6th slot.
 */
export function AspirantGainsGrid({ gains }: AspirantGainsGridProps) {
  return (
    <div className="mt-8 space-y-5">
      <div className="text-center max-w-3xl mx-auto space-y-2.5">
        <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#4B1458]/10 border border-[#D4AF6A]/30 text-[11px] uppercase tracking-[0.2em] font-bold text-[#7B2A7A]">
          The Mentor&apos;s Gift to Serious Aspirants
        </span>
        <h3 className="font-serif text-2xl sm:text-3xl lg:text-4xl text-[#2A0932] font-normal">
          By Choosing Him as a Mentor, an Aspirant Gains:
        </h3>
        <p className="text-sm sm:text-base text-[#6E6271] leading-relaxed">
          More than four decades of distinguished service in the Indian Army, the IAS, the Judiciary, and research—combined with extensive engagement across all sections of society—endow him with rare practical wisdom.
        </p>
      </div>

      {/* 6-col grid: first 3 cards span 2 cols each; final 2 cards span 3 cols each for full symmetry */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-5">
        {gains.map((gain, idx) => {
          const Icon = GAIN_ICONS[idx % GAIN_ICONS.length]
          const isSecondRow = idx >= 3
          const spanClass = isSecondRow ? 'md:col-span-3' : 'md:col-span-2'

          return (
            <div
              key={gain.number}
              className={`${spanClass} relative bg-white rounded-3xl overflow-hidden border border-[#E5DDD8] hover:border-[#D4AF6A] shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1`}
            >
              {/* Top Royal Accent Bar */}
              <div className="h-1 w-full bg-gradient-to-r from-[#4B1458] via-[#D4AF6A] to-[#4B1458] opacity-75 group-hover:opacity-100 transition-opacity" />

              {/* Subtle Decorative Watermark Icon */}
              <Icon
                size={96}
                strokeWidth={1}
                className="absolute -bottom-4 -right-4 text-[#4B1458]/[0.04] group-hover:text-[#D4AF6A]/[0.12] transition-colors pointer-events-none"
              />

              <div className="p-6 sm:p-7 space-y-4 relative z-10 flex-1 flex flex-col justify-between">
                <div className="space-y-3.5">
                  {/* Header Row: Numbered Medallion + Pillar Pill */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="w-9 h-9 rounded-full bg-gradient-to-br from-[#2A0932] to-[#4B1458] text-[#E6CFA5] font-serif lining-nums text-xs font-bold flex items-center justify-center ring-2 ring-[#D4AF6A]/45 shadow-sm shrink-0">
                        {gain.number}
                      </span>
                      <div className="w-8 h-8 rounded-xl bg-[#FAF6F0] border border-[#D4AF6A]/35 text-[#7B2A7A] flex items-center justify-center shrink-0">
                        <Icon size={15} />
                      </div>
                    </div>

                    <span className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[#7B2A7A] font-bold bg-[#FAF6F0] border border-[#D4AF6A]/35 px-3 py-1 rounded-full text-right">
                      {gain.pillar}
                    </span>
                  </div>

                  {/* Card Title */}
                  <h4 className="font-serif text-xl sm:text-[1.35rem] font-bold text-[#2A0932] leading-snug group-hover:text-[#4B1458] transition-colors">
                    {gain.title}
                  </h4>

                  {/* Thin Editorial Rule */}
                  <div className="h-px w-14 bg-gradient-to-r from-[#D4AF6A] to-transparent" />

                  {/* Description */}
                  <p className="text-xs sm:text-sm text-[#5D5060] leading-relaxed">
                    {gain.description}
                  </p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
