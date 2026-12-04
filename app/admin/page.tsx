'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  Lock,
  User,
  KeyRound,
  ArrowRight,
  ShieldAlert,
  CheckCircle2,
  Sparkles,
  Eye,
  EyeOff,
  PenTool,
  HelpCircle,
  AlertCircle,
} from 'lucide-react'
import { siteConfig } from '@/data/site'
import { DEFAULT_ADMIN_USER, DEFAULT_ADMIN_PASSWORD } from '@/lib/admin-config'

export default function AdminLoginPage() {
  const router = useRouter()
  const [username, setUsername] = useState(DEFAULT_ADMIN_USER)
  const [password, setPassword] = useState(DEFAULT_ADMIN_PASSWORD)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [checkingSession, setCheckingSession] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [quickFilled, setQuickFilled] = useState(false)

  // Check if already authenticated on mount
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch('/api/auth/session')
        const data = await res.json()
        if (data.authenticated) {
          router.replace('/admin/dashboard')
          return
        }
      } catch (err) {
        console.error('Session check failed:', err)
      } finally {
        setCheckingSession(false)
      }
    }
    checkAuth()
  }, [router])

  const handleFillCredentials = () => {
    setUsername(DEFAULT_ADMIN_USER)
    setPassword(DEFAULT_ADMIN_PASSWORD)
    setError(null)
    setQuickFilled(true)
    setTimeout(() => setQuickFilled(false), 2000)
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })

      const data = await res.json()

      if (res.ok && data.success) {
        // Redirect to blog dashboard as requested
        router.push('/admin/dashboard')
      } else {
        setError(data.error || 'Invalid credentials. Please use the default credentials below.')
        setLoading(false)
      }
    } catch (err) {
      console.error('Login error:', err)
      setError('Connection error. Please try again.')
      setLoading(false)
    }
  }

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-[#1A041E] flex items-center justify-center text-[#E6CFA5]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-[#D4AF6A] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs uppercase tracking-widest font-mono">Verifying Administrative Access...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1A041E] via-[#2A0932] to-[#140218] text-white flex flex-col justify-between relative overflow-hidden select-none">
      {/* Ambient Lighting */}
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-[#7B2A7A]/25 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-[450px] h-[450px] bg-[#D4AF6A]/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute inset-0 bg-pattern-dark opacity-40 pointer-events-none" />

      {/* Header bar */}
      <header className="relative z-10 pt-6 px-6 sm:px-12 flex items-center justify-between">
        <Link href="/" className="inline-block group focus:outline-none">
          <div className="relative w-14 h-14 rounded-full overflow-hidden ring-2 ring-[#D4AF6A]/60 shadow-md">
            <Image
              src={siteConfig.logo}
              alt="Sarathii Logo"
              fill
              sizes="56px"
              className="object-cover scale-[1.06]"
              priority
            />
          </div>
        </Link>

        <Link
          href="/"
          className="text-xs uppercase tracking-widest font-semibold text-[#E6CFA5] hover:text-white transition-colors"
        >
          &larr; Return to Public Site
        </Link>
      </header>

      {/* Main Login Card Container */}
      <main className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-6 my-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="w-full max-w-md bg-[#230829]/95 backdrop-blur-xl border-2 border-[#D4AF6A]/40 rounded-3xl p-6 sm:p-8 shadow-[0_12px_48px_rgba(0,0,0,0.5)] space-y-6"
        >
          {/* Eyebrow & Title */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1A041E] border border-[#D4AF6A]/40 text-xs uppercase tracking-widest font-bold text-[#E6CFA5]">
              <Lock size={12} className="text-[#D4AF6A]" />
              <span>Administrative Portal</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl text-[#FFFDF9] font-normal tracking-tight">
              Sign In to <span className="italic text-[#E6CFA5]">Sarathii</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#E5DDD8]/80 max-w-xs mx-auto">
              Access the Chief Mentor&apos;s editorial desk to compose, manage, and publish strategic blogs.
            </p>
          </div>

          {/* ================================================================= */}
          {/* DEFAULT USER & PASSWORD HELPER BANNER (Requested by User) */}
          {/* ================================================================= */}
          <div className="bg-[#1A041E]/90 border border-[#D4AF6A]/60 rounded-2xl p-4 space-y-2.5 shadow-inner">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-widest font-bold text-[#D4AF6A] flex items-center gap-1.5">
                <Sparkles size={13} className="text-[#D4AF6A]" />
                <span>Default Credentials</span>
              </span>

              <button
                type="button"
                onClick={handleFillCredentials}
                className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-md bg-[#D4AF6A]/20 hover:bg-[#D4AF6A] text-[#E6CFA5] hover:text-[#2A0932] transition-colors cursor-pointer border border-[#D4AF6A]/40"
              >
                {quickFilled ? '✓ Filled!' : 'Auto Fill'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="bg-white/5 p-2 rounded-lg border border-white/10">
                <span className="text-[10px] uppercase text-[#E5DDD8]/60 block font-sans">Username</span>
                <span className="text-[#E6CFA5] font-bold select-all">admin</span>
              </div>
              <div className="bg-white/5 p-2 rounded-lg border border-white/10">
                <span className="text-[10px] uppercase text-[#E5DDD8]/60 block font-sans">Password</span>
                <span className="text-[#E6CFA5] font-bold select-all">sarathii@admin2026</span>
              </div>
            </div>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="p-3.5 rounded-xl bg-red-950/70 border border-red-500/50 text-red-200 text-xs flex items-start gap-2.5">
              <AlertCircle size={16} className="text-red-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            {/* Username Input */}
            <div className="space-y-1.5">
              <label className="text-xs uppercase tracking-wider font-semibold text-[#E5DDD8]/90 block">
                Username
              </label>
              <div className="relative">
                <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#D4AF6A]/70" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#1A041E] border border-white/15 text-white placeholder-white/40 text-sm focus:outline-none focus:border-[#D4AF6A] focus:ring-2 focus:ring-[#D4AF6A]/20 transition-all font-mono"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <label className="text-xs uppercase tracking-wider font-semibold text-[#E5DDD8]/90 block">
                Password
              </label>
              <div className="relative">
                <KeyRound size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#D4AF6A]/70" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-11 py-3 rounded-xl bg-[#1A041E] border border-white/15 text-white placeholder-white/40 text-sm focus:outline-none focus:border-[#D4AF6A] focus:ring-2 focus:ring-[#D4AF6A]/20 transition-all font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/50 hover:text-[#E6CFA5] transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3.5 px-6 rounded-full text-xs uppercase tracking-widest font-bold text-[#1A041E] bg-[#E6CFA5] hover:bg-white transition-all duration-300 shadow-[0_4px_20px_rgba(212,175,106,0.35)] hover:shadow-[0_6px_28px_rgba(212,175,106,0.5)] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98]"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-[#1A041E] border-t-transparent rounded-full animate-spin" />
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <PenTool size={14} />
                  <span>Login &amp; Open Blog Writer</span>
                  <ArrowRight size={14} />
                </>
              )}
            </button>
          </form>

          {/* Footer notice */}
          <div className="pt-2 text-center text-[11px] text-[#E5DDD8]/60">
            Protected by Sarathii administrative security. Direct URL access only.
          </div>
        </motion.div>
      </main>

      {/* Footer copyright */}
      <footer className="relative z-10 py-4 text-center text-xs text-[#E5DDD8]/50">
        &copy; {new Date().getFullYear()} Sarathii Mentorship Platform. All Rights Reserved.
      </footer>
    </div>
  )
}
