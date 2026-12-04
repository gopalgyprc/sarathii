'use client'

import React, { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Quote,
  Heading1,
  Heading2,
  Heading3,
  Link as LinkIcon,
  Minus,
  Sparkles,
  Save,
  Eye,
  LogOut,
  ExternalLink,
  SlidersHorizontal,
  FileText,
  Check,
  Undo2,
  Redo2,
  Highlighter,
  Palette,
  Indent,
  Outdent,
  Table,
  CheckCircle2,
  Trash2,
  X,
  Clock,
  Calendar,
  Layers,
  Upload,
  ArrowLeft,
  ImageIcon,
  Globe,
  FolderOpen,
  Eraser,
} from 'lucide-react'
import { siteConfig } from '@/data/site'
import { Article } from '@/data/articles'

const PRESET_IMAGES = [
  { label: 'Mindset & Fortitude', url: '/images/insight-resilience.jpg' },
  { label: 'Leadership & Vision', url: '/images/insight-leadership.jpg' },
  { label: 'Preparation & Strategy', url: '/images/insight-strategy.jpg' },
  { label: 'Ethics & Case Studies', url: '/images/insight-ethics.jpg' },
  { label: 'Crisis Governance', url: '/images/insight-governance.jpg' },
  { label: 'Personality Poise', url: '/images/insight-interview.jpg' },
]

const FONT_FAMILIES = [
  { label: 'Cormorant Garamond (Editorial Serif)', value: '"Cormorant Garamond", Georgia, serif' },
  { label: 'Plus Jakarta Sans (Modern Clean)', value: '"Plus Jakarta Sans", sans-serif' },
  { label: 'Cinzel (Classical Roman)', value: '"Cinzel", serif' },
  { label: 'Georgia (Academic Book)', value: 'Georgia, serif' },
  { label: 'Courier New (Administrative Monospace)', value: '"Courier New", monospace' },
]

const FONT_SIZES = [
  { label: '12px - Footnote', value: '12px' },
  { label: '14px - Caption', value: '14px' },
  { label: '16px - Body (Standard)', value: '16px' },
  { label: '18px - Lead Body', value: '18px' },
  { label: '22px - Subtitle / H3', value: '22px' },
  { label: '28px - Section Title / H2', value: '28px' },
  { label: '36px - Document Title / H1', value: '36px' },
]

const FONT_COLORS = [
  { label: 'Imperial Plum', color: '#4B1458' },
  { label: 'Antique Gold', color: '#D4AF6A' },
  { label: 'Deep Ink', color: '#1A041E' },
  { label: 'Crimson Red', color: '#DC2626' },
  { label: 'Forest Emerald', color: '#059669' },
  { label: 'Slate Gray', color: '#4B5563' },
]

const HIGHLIGHT_COLORS = [
  { label: 'Yellow Marker', color: '#FEF08A' },
  { label: 'Gold Amber', color: '#FDE68A' },
  { label: 'Lavender Plum', color: '#F3E8FF' },
  { label: 'Mint Green', color: '#D1FAE5' },
  { label: 'None (Remove)', color: 'transparent' },
]

export default function WordStyleBlogWriter() {
  const router = useRouter()
  const editorRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Edit mode tracking
  const [isEditMode, setIsEditMode] = useState(false)
  const [editingSlug, setEditingSlug] = useState<string | null>(null)

  // Document metadata state (Starts 100% clean and blank)
  const [docTitle, setDocTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [subtitle, setSubtitle] = useState('')
  const [category, setCategory] = useState<'Preparation' | 'Leadership' | 'Ethics' | 'Mindset'>('Preparation')
  const [author, setAuthor] = useState('Jay Prakash Singh')
  const [authorRole, setAuthorRole] = useState('Founder & Chief Mentor, Sarathii')
  const [readTime, setReadTime] = useState('5 min read')
  const [image, setImage] = useState('')
  const [bannerImage, setBannerImage] = useState('')
  const [imageTarget, setImageTarget] = useState<'banner' | 'body'>('banner')
  const [excerpt, setExcerpt] = useState('')
  const [isPublished, setIsPublished] = useState(true)

  // UI state
  const [activeTab, setActiveTab] = useState<'word' | 'preview'>('word')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [imageModalOpen, setImageModalOpen] = useState(false)
  const [imageUploadTab, setImageUploadTab] = useState<'local' | 'url' | 'preset'>('local')
  const [customImageUrl, setCustomImageUrl] = useState('')
  const [uploadingImage, setUploadingImage] = useState(false)

  const [loading, setLoading] = useState(false)
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [publishedSlug, setPublishedSlug] = useState<string | null>(null)
  const [successModalOpen, setSuccessModalOpen] = useState(false)
  const [redirectCountdown, setRedirectCountdown] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Live Stats
  const [wordCount, setWordCount] = useState(0)
  const [charCount, setCharCount] = useState(0)

  // Color picker state
  const [colorPickerOpen, setColorPickerOpen] = useState(false)
  const [highlightPickerOpen, setHighlightPickerOpen] = useState(false)

  // Selected Font & Size tracking
  const [selectedFont, setSelectedFont] = useState(FONT_FAMILIES[0].value)
  const [selectedSize, setSelectedSize] = useState('16px')
  const [selectedBlock, setSelectedBlock] = useState('p')

  // Check auth and handle ?edit=<slug>
  useEffect(() => {
    async function init() {
      try {
        const sessionRes = await fetch('/api/auth/session')
        const sessionData = await sessionRes.json()

        if (!sessionData.authenticated) {
          router.replace('/admin')
          return
        }

        // Check if editing an existing blog via URL search query
        const urlParams = new URLSearchParams(window.location.search)
        const editTargetSlug = urlParams.get('edit')

        if (editTargetSlug) {
          setIsEditMode(true)
          setEditingSlug(editTargetSlug)

          const blogRes = await fetch(`/api/blogs/${editTargetSlug}`)
          const blogData = await blogRes.json()

          if (blogData.success && blogData.article) {
            const art: Article = blogData.article
            setDocTitle(art.title)
            setSlug(art.slug)
            setSubtitle(art.subtitle || '')
            setCategory(art.category)
            setAuthor(art.author)
            setAuthorRole(art.authorRole)
            setReadTime(art.readTime)
            setImage(art.image || '')
            setBannerImage(art.image || '')
            setExcerpt(art.excerpt)
            setIsPublished(art.published !== false)

            // Populate editor content
            if (editorRef.current) {
              if (art.content?.html) {
                editorRef.current.innerHTML = art.content.html
              } else if (art.content?.sections) {
                const generatedHtml = `
                  <p style="font-size: 18px; font-style: italic; color: #7B2A7A; border-left: 4px solid #D4AF6A; padding-left: 16px; margin: 20px 0;">${art.content.intro || ''}</p>
                  ${art.content.sections.map((s) => `<h2>${s.heading}</h2>${s.paragraphs.map((p) => `<p>${p}</p>`).join('')}${s.callout ? `<div style="background-color: #1A041E; color: #FFFDF9; border-left: 4px solid #D4AF6A; padding: 20px; border-radius: 12px; margin: 24px 0;"><p style="font-style: italic; color: #E6CFA5; margin: 0;">“${s.callout}”</p></div>` : ''}`).join('')}
                  <h3>The Way Forward</h3>
                  <p>${art.content.conclusion || ''}</p>
                `
                editorRef.current.innerHTML = generatedHtml
              }
              updateLiveStats()
            }
          }
        } else {
          // New blog: Starts completely clean and blank
          if (editorRef.current) {
            editorRef.current.innerHTML = ''
          }
          setDocTitle('')
          setSlug('')
          setSubtitle('')
          setExcerpt('')
          setImage('')
          setBannerImage('')
          updateLiveStats()
        }
      } catch (err) {
        console.error('Initialization error:', err)
        router.replace('/admin')
      } finally {
        setCheckingAuth(false)
      }
    }
    init()
  }, [router])

  // Auto-redirect timer when blog is published
  useEffect(() => {
    if (redirectCountdown === null) return
    if (redirectCountdown <= 0) {
      router.push('/admin/dashboard')
      return
    }
    const timer = setTimeout(() => {
      setRedirectCountdown((prev) => (prev !== null ? prev - 1 : null))
    }, 1000)
    return () => clearTimeout(timer)
  }, [redirectCountdown, router])

  // Update live word & char stats
  const updateLiveStats = () => {
    if (!editorRef.current) return
    const text = editorRef.current.innerText || ''
    const words = text.trim() ? text.trim().split(/\s+/).filter(Boolean).length : 0
    setWordCount(words)
    setCharCount(text.length)
    const minutes = Math.max(1, Math.ceil(words / 160))
    setReadTime(`${minutes} min read`)
  }

  // Clear entire document to a clean blank page
  const handleClearDocument = () => {
    if (typeof window !== 'undefined' && window.confirm('Clear all content to start with a clean blank page?')) {
      if (editorRef.current) {
        editorRef.current.innerHTML = ''
      }
      setDocTitle('')
      setSlug('')
      setSubtitle('')
      setExcerpt('')
      setImage('')
      setBannerImage('')
      updateLiveStats()
    }
  }

  // Word formatting command runner
  const execCmd = (command: string, value: string | undefined = undefined) => {
    if (!editorRef.current) return
    editorRef.current.focus()
    document.execCommand(command, false, value)
    updateLiveStats()
  }

  // Custom Font Size Applier
  const applyFontSize = (size: string) => {
    setSelectedSize(size)
    if (!editorRef.current) return
    editorRef.current.focus()

    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
      execCmd('fontSize', '4')
      return
    }

    const range = selection.getRangeAt(0)
    const span = document.createElement('span')
    span.style.fontSize = size
    span.appendChild(range.extractContents())
    range.insertNode(span)
    updateLiveStats()
  }

  // Custom Font Family Applier
  const applyFontFamily = (fontFamily: string) => {
    setSelectedFont(fontFamily)
    if (!editorRef.current) return
    editorRef.current.focus()

    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
      execCmd('fontName', fontFamily)
      return
    }

    const range = selection.getRangeAt(0)
    const span = document.createElement('span')
    span.style.fontFamily = fontFamily
    span.appendChild(range.extractContents())
    range.insertNode(span)
    updateLiveStats()
  }

  // Heading Block Format Applier
  const applyBlockFormat = (tag: string) => {
    setSelectedBlock(tag)
    execCmd('formatBlock', tag)
  }

  // Color Appliers
  const applyTextColor = (color: string) => {
    execCmd('foreColor', color)
    setColorPickerOpen(false)
  }

  const applyHighlight = (color: string) => {
    execCmd('hiliteColor', color)
    setHighlightPickerOpen(false)
  }

  // Insert Rich Word Components
  const insertCalloutBox = () => {
    const calloutHtml = `
      <div style="background-color: #1A041E; color: #FFFDF9; border-left: 4px solid #D4AF6A; padding: 20px; border-radius: 12px; margin: 24px 0;">
        <p style="font-style: italic; color: #E6CFA5; margin: 0; font-size: 17px;">
          “Insert your strategic administrative quote or constitutional citation here.”
        </p>
      </div>
      <p></p>
    `
    execCmd('insertHTML', calloutHtml)
  }

  const insertTakeawaysBox = () => {
    const takeawaysHtml = `
      <div style="background-color: #F8F5F2; border: 2px solid #D4AF6A; border-radius: 16px; padding: 20px; margin: 24px 0;">
        <h3 style="color: #4B1458; margin-top: 0; font-size: 16px; text-transform: uppercase; letter-spacing: 0.1em;">
          ★ Core Strategic Lessons
        </h3>
        <ol style="margin-bottom: 0; color: #2A0932;">
          <li>First fundamental takeaway for civil services answer writing.</li>
          <li>Second actionable lesson on multi-stakeholder governance.</li>
        </ol>
      </div>
      <p></p>
    `
    execCmd('insertHTML', takeawaysHtml)
  }

  const insertDivider = () => {
    execCmd('insertHTML', '<hr style="border: 0; height: 1px; background: #D4AF6A; margin: 32px 0;" /><p></p>')
  }

  const insertLinkPrompt = () => {
    const url = prompt('Enter the link URL (e.g. https://sarathii.online):')
    if (url) {
      execCmd('createLink', url)
    }
  }

  const insertComparisonTable = () => {
    const tableHtml = `
      <table style="width: 100%; border-collapse: collapse; margin: 24px 0; border: 1px solid #D4AF6A;">
        <thead>
          <tr style="background-color: #2A0932; color: #FFFDF9;">
            <th style="padding: 12px; text-align: left; border: 1px solid #D4AF6A; font-size: 14px;">Aspirant Approach (Average Marks)</th>
            <th style="padding: 12px; text-align: left; border: 1px solid #D4AF6A; font-size: 14px;">Sarathii Officer Method (Top Percentile)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="padding: 10px; border: 1px solid #E5DDD8; font-size: 14px;">Unstructured data points & rote memorization</td>
            <td style="padding: 10px; border: 1px solid #E5DDD8; font-size: 14px;">5-dimension policy matrix with clear subheadings</td>
          </tr>
          <tr style="background-color: #F8F5F2;">
            <td style="padding: 10px; border: 1px solid #E5DDD8; font-size: 14px;">Polarized, emotional criticisms of policy</td>
            <td style="padding: 10px; border: 1px solid #E5DDD8; font-size: 14px;">Balanced constitutional equity & fiscal realism</td>
          </tr>
        </tbody>
      </table>
      <p></p>
    `
    execCmd('insertHTML', tableHtml)
  }

  // Handle local image file upload from user's computer
  const handleLocalFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    const file = files[0]
    setUploadingImage(true)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()

      if (res.ok && data.success) {
        if (imageTarget === 'banner') {
          setImage(data.url)
          setBannerImage(data.url)
        } else {
          const imgHtml = `
            <div style="text-align: center; margin: 24px 0;">
              <img src="${data.url}" alt="Illustration" style="max-width: 100%; height: auto; border-radius: 14px; border: 1px solid #D4AF6A; box-shadow: 0 8px 25px rgba(0,0,0,0.08);" />
            </div>
            <p></p>
          `
          execCmd('insertHTML', imgHtml)
        }
        setImageModalOpen(false)
      } else {
        alert(data.error || 'Failed to upload local image')
      }
    } catch (err) {
      console.error('File upload error:', err)
      alert('Error connecting to upload API')
    } finally {
      setUploadingImage(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  // Apply custom URL image
  const handleApplyCustomUrl = () => {
    if (customImageUrl.trim()) {
      const targetUrl = customImageUrl.trim()
      if (imageTarget === 'banner') {
        setImage(targetUrl)
        setBannerImage(targetUrl)
      } else {
        const imgHtml = `
          <div style="text-align: center; margin: 24px 0;">
            <img src="${targetUrl}" alt="Illustration" style="max-width: 100%; height: auto; border-radius: 14px; border: 1px solid #D4AF6A; box-shadow: 0 8px 25px rgba(0,0,0,0.08);" />
          </div>
          <p></p>
        `
        execCmd('insertHTML', imgHtml)
      }
      setCustomImageUrl('')
      setImageModalOpen(false)
    }
  }

  // Slug auto-generation
  const handleDocTitleChange = (val: string) => {
    setDocTitle(val)
    if (!isEditMode) {
      const generated = val
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^\w\-]+/g, '')
        .replace(/\-\-+/g, '-')
      setSlug(generated)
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

  // Save / Publish / Update handler
  const handlePublishOrUpdate = async () => {
    setError(null)
    if (!editorRef.current) return

    const htmlContent = editorRef.current.innerHTML.trim()
    if (!htmlContent) {
      setError('Document is empty. Please write your blog content.')
      return
    }

    if (!docTitle.trim()) {
      setError('Please provide a document title.')
      return
    }

    const finalSlug = slug.trim() || docTitle.toLowerCase().trim().replace(/\s+/g, '-')

    setLoading(true)

    try {
      const payload = {
        title: docTitle,
        slug: finalSlug,
        subtitle,
        category,
        author,
        authorRole,
        readTime,
        image: bannerImage || image || '/images/insight-strategy.jpg',
        excerpt: excerpt || '',
        published: isPublished,
        content: {
          intro: subtitle || '',
          sections: [],
          conclusion: '',
          takeaways: [],
          html: htmlContent,
        },
      }

      // If in edit mode, use PUT /api/blogs/[slug], otherwise POST /api/blogs
      const endpoint = isEditMode && editingSlug ? `/api/blogs/${editingSlug}` : '/api/blogs'
      const method = isEditMode && editingSlug ? 'PUT' : 'POST'

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await res.json()

      if (res.ok && data.success) {
        setPublishedSlug(finalSlug)
        setIsEditMode(true)
        setEditingSlug(finalSlug)
        setSuccessModalOpen(true)
        setRedirectCountdown(5)
      } else {
        const errorMsg = data.error || 'Failed to save blog'
        setError(errorMsg)
        alert('Failed to publish: ' + errorMsg)
      }
    } catch (err) {
      console.error('Save error:', err)
      setError('Connection error while saving')
    } finally {
      setLoading(false)
    }
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#1A041E] flex items-center justify-center text-[#E6CFA5]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-[#D4AF6A] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs uppercase tracking-widest font-mono">Loading Word Editor...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#EBE7DF] text-[#1F1722] flex flex-col font-sans select-none">
      {/* Hidden local file input for image uploads */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleLocalFileUpload}
        accept="image/*"
        className="hidden"
      />

      {/* =================================================================== */}
      {/* 1. TOP APPLICATION BAR */}
      {/* =================================================================== */}
      <div className="bg-[#1A041E] text-white px-4 sm:px-6 py-2.5 flex items-center justify-between border-b border-[#D4AF6A]/30">
        <div className="flex items-center gap-3">
          {/* Back to Blogs Dashboard Button */}
          <Link
            href="/admin/dashboard"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[#E6CFA5] hover:text-white text-xs font-bold uppercase tracking-wider transition-colors border border-white/10 mr-2"
            title="Return to Blogs Management Dashboard"
          >
            <ArrowLeft size={14} />
            <span className="hidden sm:inline">Dashboard</span>
          </Link>

          <Link href="/" className="inline-block shrink-0">
            <div className="relative w-9 h-9 rounded-full overflow-hidden ring-1 ring-[#D4AF6A]/60">
              <Image
                src={siteConfig.logo}
                alt="Sarathii Logo"
                fill
                sizes="36px"
                className="object-cover scale-[1.06]"
                priority
              />
            </div>
          </Link>

          <span className="h-4 w-px bg-white/20 hidden sm:inline" />

          {/* Document Title Header */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#D4AF6A] bg-[#2A0932] px-2 py-0.5 rounded border border-[#D4AF6A]/30 hidden md:inline">
              {isEditMode ? 'Editing Monograph' : 'Sarathii Word'}
            </span>
            <input
              type="text"
              value={docTitle}
              onChange={(e) => handleDocTitleChange(e.target.value)}
              placeholder="Untitled Blog..."
              className="bg-white/10 hover:bg-white/15 focus:bg-[#2A0932] px-2.5 py-1 rounded text-xs sm:text-sm font-semibold text-white focus:outline-none focus:ring-1 focus:ring-[#D4AF6A] border border-transparent hover:border-white/20 transition-all max-w-[180px] sm:max-w-xs md:max-w-md truncate"
            />
          </div>
        </div>

        {/* Top Right Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Mode Switcher */}
          <div className="flex items-center bg-[#2A0932] p-0.5 rounded-lg border border-white/15">
            <button
              onClick={() => setActiveTab('word')}
              className={`px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'word'
                  ? 'bg-[#E6CFA5] text-[#2A0932] shadow-sm'
                  : 'text-[#E5DDD8] hover:text-white'
              }`}
            >
              <FileText size={13} />
              <span className="hidden sm:inline">Editor</span>
            </button>
            <button
              onClick={() => setActiveTab('preview')}
              className={`px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'preview'
                  ? 'bg-[#E6CFA5] text-[#2A0932] shadow-sm'
                  : 'text-[#E5DDD8] hover:text-white'
              }`}
            >
              <Eye size={13} />
              <span className="hidden sm:inline">Live Preview</span>
            </button>
          </div>

          {/* Image & Settings Buttons */}
          <button
            onClick={() => {
              setImageTarget('banner')
              setImageModalOpen(true)
            }}
            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/15 text-white border border-white/15 transition-all cursor-pointer flex items-center gap-1.5"
            title="Upload banner image from computer or enter URL"
          >
            <ImageIcon size={14} className="text-[#D4AF6A]" />
            <span className="hidden md:inline">Banner Image</span>
          </button>

          <button
            onClick={() => setSettingsOpen(!settingsOpen)}
            className={`p-1.5 sm:px-3 sm:py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer flex items-center gap-1.5 ${
              settingsOpen
                ? 'bg-[#D4AF6A] text-[#1A041E] border-[#D4AF6A]'
                : 'bg-white/10 hover:bg-white/15 text-white border-white/15'
            }`}
            title="Configure Category & Metadata"
          >
            <SlidersHorizontal size={14} />
            <span className="hidden md:inline">Metadata</span>
          </button>

          {/* Publish / Update Button */}
          <button
            onClick={handlePublishOrUpdate}
            disabled={loading}
            className="px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider bg-[#E6CFA5] hover:bg-white text-[#1A041E] transition-all shadow flex items-center gap-1.5 cursor-pointer disabled:opacity-50 hover:scale-105 active:scale-95"
          >
            {loading ? (
              <span>Saving...</span>
            ) : (
              <>
                <Save size={13} />
                <span>{isEditMode ? 'Update' : 'Publish'}</span>
              </>
            )}
          </button>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="p-1.5 rounded-lg text-red-300 hover:text-white bg-red-950/60 hover:bg-red-900 border border-red-500/30 transition-colors cursor-pointer"
            title="Logout"
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>

      {/* Success Banner */}
      <AnimatePresence>
        {publishedSlug && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-[#2A0932] text-white border-b-2 border-[#D4AF6A] px-4 sm:px-6 py-2.5 flex items-center justify-between"
          >
            <div className="flex items-center gap-2 text-xs">
              <CheckCircle2 size={16} className="text-emerald-400" />
              <span>
                Monograph successfully saved and published: <strong className="text-[#E6CFA5] font-mono">/blogs/{publishedSlug}</strong>
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href={`/blogs/${publishedSlug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-[#E6CFA5] hover:text-white underline underline-offset-2 flex items-center gap-1"
              >
                <span>View Live Blog</span>
                <ExternalLink size={12} />
              </Link>
              <button onClick={() => setPublishedSlug(null)} className="text-xs text-white/60 hover:text-white">
                &times;
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error Banner */}
      {error && (
        <div className="bg-red-900 text-white px-4 py-2 text-xs flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="text-sm font-bold">&times;</button>
        </div>
      )}

      {/* =================================================================== */}
      {/* 2. MICROSOFT WORD RIBBON TOOLBAR */}
      {/* =================================================================== */}
      {activeTab === 'word' && (
        <div className="bg-[#FAF8F5] border-b border-[#D4AF6A]/30 shadow-sm px-3 sm:px-6 py-2 sticky top-0 z-30 overflow-x-auto">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5 min-w-max">
            {/* History & Document Actions Group */}
            <div className="flex items-center gap-0.5 pr-2 border-r border-[#E5DDD8]">
              <button
                type="button"
                onClick={() => execCmd('undo')}
                className="p-1.5 rounded hover:bg-[#E5DDD8] text-[#2A0932] transition-colors cursor-pointer"
                title="Undo (Ctrl+Z)"
              >
                <Undo2 size={15} />
              </button>
              <button
                type="button"
                onClick={() => execCmd('redo')}
                className="p-1.5 rounded hover:bg-[#E5DDD8] text-[#2A0932] transition-colors cursor-pointer"
                title="Redo (Ctrl+Y)"
              >
                <Redo2 size={15} />
              </button>
              <button
                type="button"
                onClick={handleClearDocument}
                className="p-1.5 rounded hover:bg-red-50 text-red-500 hover:text-red-700 transition-colors cursor-pointer"
                title="Clear Entire Page (Start Blank)"
              >
                <Eraser size={15} />
              </button>
            </div>

            {/* Font Family Dropdown */}
            <div className="flex items-center pr-2 border-r border-[#E5DDD8]">
              <select
                value={selectedFont}
                onChange={(e) => applyFontFamily(e.target.value)}
                className="px-2 py-1 rounded border border-[#E5DDD8] bg-white text-xs font-semibold text-[#2A0932] focus:outline-none focus:border-[#4B1458] cursor-pointer"
                title="Font Family"
              >
                {FONT_FAMILIES.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Font Size Dropdown */}
            <div className="flex items-center pr-2 border-r border-[#E5DDD8]">
              <select
                value={selectedSize}
                onChange={(e) => applyFontSize(e.target.value)}
                className="px-2 py-1 rounded border border-[#E5DDD8] bg-white text-xs font-semibold text-[#2A0932] focus:outline-none focus:border-[#4B1458] cursor-pointer"
                title="Font Size"
              >
                {FONT_SIZES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Heading / Block Style Dropdown */}
            <div className="flex items-center pr-2 border-r border-[#E5DDD8]">
              <select
                value={selectedBlock}
                onChange={(e) => applyBlockFormat(e.target.value)}
                className="px-2 py-1 rounded border border-[#E5DDD8] bg-white text-xs font-semibold text-[#2A0932] focus:outline-none focus:border-[#4B1458] cursor-pointer"
                title="Paragraph Style"
              >
                <option value="p">Normal Text (Body)</option>
                <option value="h1">Heading 1 (Main Title)</option>
                <option value="h2">Heading 2 (Section)</option>
                <option value="h3">Heading 3 (Sub-section)</option>
                <option value="blockquote">Blockquote / Citation</option>
              </select>
            </div>

            {/* Basic Typography Tools */}
            <div className="flex items-center gap-0.5 pr-2 border-r border-[#E5DDD8]">
              <button
                type="button"
                onClick={() => execCmd('bold')}
                className="p-1.5 rounded hover:bg-[#E5DDD8] text-[#2A0932] transition-colors font-bold cursor-pointer"
                title="Bold (Ctrl+B)"
              >
                <Bold size={15} />
              </button>
              <button
                type="button"
                onClick={() => execCmd('italic')}
                className="p-1.5 rounded hover:bg-[#E5DDD8] text-[#2A0932] transition-colors italic cursor-pointer"
                title="Italic (Ctrl+I)"
              >
                <Italic size={15} />
              </button>
              <button
                type="button"
                onClick={() => execCmd('underline')}
                className="p-1.5 rounded hover:bg-[#E5DDD8] text-[#2A0932] transition-colors underline cursor-pointer"
                title="Underline (Ctrl+U)"
              >
                <Underline size={15} />
              </button>
              <button
                type="button"
                onClick={() => execCmd('strikeThrough')}
                className="p-1.5 rounded hover:bg-[#E5DDD8] text-[#2A0932] transition-colors line-through cursor-pointer"
                title="Strikethrough"
              >
                <Strikethrough size={15} />
              </button>
            </div>

            {/* Text Color & Highlight */}
            <div className="flex items-center gap-1 pr-2 border-r border-[#E5DDD8] relative">
              {/* Color */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setColorPickerOpen(!colorPickerOpen)
                    setHighlightPickerOpen(false)
                  }}
                  className="p-1.5 rounded hover:bg-[#E5DDD8] text-[#2A0932] transition-colors flex items-center gap-1 cursor-pointer"
                  title="Font Color"
                >
                  <Palette size={15} className="text-[#7B2A7A]" />
                  <span className="text-[10px] font-bold">A</span>
                </button>

                {colorPickerOpen && (
                  <div className="absolute top-full left-0 mt-1 bg-white p-2 rounded-xl shadow-xl border border-[#D4AF6A] z-50 grid grid-cols-3 gap-1.5 w-36">
                    {FONT_COLORS.map((c) => (
                      <button
                        key={c.color}
                        type="button"
                        onClick={() => applyTextColor(c.color)}
                        className="w-8 h-8 rounded-lg border border-black/10 transition-transform hover:scale-110 cursor-pointer"
                        style={{ backgroundColor: c.color }}
                        title={c.label}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Highlight */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setHighlightPickerOpen(!highlightPickerOpen)
                    setColorPickerOpen(false)
                  }}
                  className="p-1.5 rounded hover:bg-[#E5DDD8] text-[#2A0932] transition-colors flex items-center gap-1 cursor-pointer"
                  title="Text Highlight Marker"
                >
                  <Highlighter size={15} className="text-[#D4AF6A]" />
                </button>

                {highlightPickerOpen && (
                  <div className="absolute top-full left-0 mt-1 bg-white p-2 rounded-xl shadow-xl border border-[#D4AF6A] z-50 flex flex-col gap-1 w-32">
                    {HIGHLIGHT_COLORS.map((h) => (
                      <button
                        key={h.color}
                        type="button"
                        onClick={() => applyHighlight(h.color)}
                        className="px-2 py-1 text-xs text-left rounded hover:opacity-80 transition-colors cursor-pointer border border-black/10 flex items-center gap-1.5"
                        style={{ backgroundColor: h.color === 'transparent' ? '#FFF' : h.color }}
                      >
                        <span className="w-3 h-3 rounded-full border border-black/20" style={{ backgroundColor: h.color }} />
                        <span className="text-[11px] font-semibold text-[#1F1722]">{h.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Alignment & Justify */}
            <div className="flex items-center gap-0.5 pr-2 border-r border-[#E5DDD8]">
              <button
                type="button"
                onClick={() => execCmd('justifyLeft')}
                className="p-1.5 rounded hover:bg-[#E5DDD8] text-[#2A0932] transition-colors cursor-pointer"
                title="Align Left"
              >
                <AlignLeft size={15} />
              </button>
              <button
                type="button"
                onClick={() => execCmd('justifyCenter')}
                className="p-1.5 rounded hover:bg-[#E5DDD8] text-[#2A0932] transition-colors cursor-pointer"
                title="Align Center"
              >
                <AlignCenter size={15} />
              </button>
              <button
                type="button"
                onClick={() => execCmd('justifyRight')}
                className="p-1.5 rounded hover:bg-[#E5DDD8] text-[#2A0932] transition-colors cursor-pointer"
                title="Align Right"
              >
                <AlignRight size={15} />
              </button>
              <button
                type="button"
                onClick={() => execCmd('justifyFull')}
                className="p-1.5 rounded hover:bg-[#E5DDD8] text-[#2A0932] transition-colors cursor-pointer"
                title="Justify (Full Administrative Margin)"
              >
                <AlignJustify size={15} />
              </button>
            </div>

            {/* Lists & Indentation */}
            <div className="flex items-center gap-0.5 pr-2 border-r border-[#E5DDD8]">
              <button
                type="button"
                onClick={() => execCmd('insertUnorderedList')}
                className="p-1.5 rounded hover:bg-[#E5DDD8] text-[#2A0932] transition-colors cursor-pointer"
                title="Bulleted List"
              >
                <List size={15} />
              </button>
              <button
                type="button"
                onClick={() => execCmd('insertOrderedList')}
                className="p-1.5 rounded hover:bg-[#E5DDD8] text-[#2A0932] transition-colors cursor-pointer"
                title="Numbered List"
              >
                <ListOrdered size={15} />
              </button>
              <button
                type="button"
                onClick={() => execCmd('outdent')}
                className="p-1.5 rounded hover:bg-[#E5DDD8] text-[#2A0932] transition-colors cursor-pointer"
                title="Decrease Indent"
              >
                <Outdent size={15} />
              </button>
              <button
                type="button"
                onClick={() => execCmd('indent')}
                className="p-1.5 rounded hover:bg-[#E5DDD8] text-[#2A0932] transition-colors cursor-pointer"
                title="Increase Indent"
              >
                <Indent size={15} />
              </button>
            </div>

            {/* Inserts: Callout, Takeaways, Table, Link, Image, Divider */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={insertCalloutBox}
                className="px-2.5 py-1 rounded bg-[#2A0932] text-[#E6CFA5] hover:bg-[#4B1458] text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1 shadow-sm"
                title="Insert Official Pullquote Callout"
              >
                <Quote size={12} />
                <span>Callout</span>
              </button>

              <button
                type="button"
                onClick={insertTakeawaysBox}
                className="px-2.5 py-1 rounded bg-[#D4AF6A] text-[#1A041E] hover:bg-white text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1 shadow-sm"
                title="Insert Strategic Takeaways Box"
              >
                <Sparkles size={12} />
                <span>Takeaways</span>
              </button>

              <button
                type="button"
                onClick={insertComparisonTable}
                className="p-1.5 rounded hover:bg-[#E5DDD8] text-[#2A0932] transition-colors cursor-pointer"
                title="Insert Comparative Table"
              >
                <Table size={15} />
              </button>

              <button
                type="button"
                onClick={insertLinkPrompt}
                className="p-1.5 rounded hover:bg-[#E5DDD8] text-[#2A0932] transition-colors cursor-pointer"
                title="Insert Link"
              >
                <LinkIcon size={15} />
              </button>

              <button
                type="button"
                onClick={() => {
                  setImageTarget('banner')
                  setImageModalOpen(true)
                }}
                className="px-2 py-1 rounded bg-[#FAF8F5] text-[#7B2A7A] hover:bg-[#E5DDD8] text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1 shadow-xs border border-[#D4AF6A]/50"
                title="Upload or Change Banner Image"
              >
                <ImageIcon size={13} className="text-[#D4AF6A]" />
                <span>Banner</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setImageTarget('body')
                  setImageModalOpen(true)
                }}
                className="p-1.5 rounded hover:bg-[#E5DDD8] text-[#7B2A7A] transition-colors cursor-pointer"
                title="Insert Image inside Body"
              >
                <Upload size={15} />
              </button>

              <button
                type="button"
                onClick={insertDivider}
                className="p-1.5 rounded hover:bg-[#E5DDD8] text-[#2A0932] transition-colors cursor-pointer"
                title="Insert Gold Divider"
              >
                <Minus size={15} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* 3. MAIN WORKSPACE / A4 DOCUMENT SHEET */}
      {/* =================================================================== */}
      <div className="flex-1 flex overflow-hidden relative">
        <div className="flex-1 overflow-y-auto py-8 sm:py-12 px-4 flex flex-col items-center">
          {activeTab === 'word' ? (
            <div className="w-full max-w-[850px] flex flex-col items-center">
              {/* Document Ruler */}
              <div className="w-full max-w-[816px] bg-[#FAF8F5] border-t border-l border-r border-[#D4AF6A]/40 rounded-t-lg h-5 hidden sm:flex items-center px-8 text-[9px] font-mono text-[#8C7D8F] select-none justify-between border-b border-[#E5DDD8]">
                <span>| 1</span>
                <span>| 2</span>
                <span>| 3</span>
                <span>| 4</span>
                <span>| 5</span>
                <span>| 6</span>
                <span>| 7</span>
                <span>| 8</span>
              </div>

              {/* A4 Sheet of Paper */}
              <div
                className="w-full max-w-[816px] min-h-[1056px] bg-white rounded-b-lg sm:rounded-t-none rounded-t-lg shadow-[0_10px_35px_rgba(0,0,0,0.12),0_1px_3px_rgba(0,0,0,0.08)] border border-[#D4AF6A]/30 p-8 sm:p-14 lg:p-16 relative"
              >
                {/* Banner Section with Upload Option */}
                <div className="mb-6">
                  {!bannerImage ? (
                    <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#FAF8F5] border border-dashed border-[#D4AF6A] hover:border-[#4B1458] transition-colors">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setImageTarget('banner')
                            fileInputRef.current?.click()
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2A0932] hover:bg-[#4B1458] text-[#E6CFA5] hover:text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-sm"
                          title="Upload banner image directly from your computer"
                        >
                          <Upload size={14} className="text-[#D4AF6A]" />
                          <span>Upload Banner (From Computer)</span>
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setImageTarget('banner')
                            setImageModalOpen(true)
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-stone-50 border border-[#E5DDD8] text-xs font-semibold text-[#2A0932] transition-colors cursor-pointer shadow-xs"
                          title="Add banner from image URL or curated presets"
                        >
                          <Globe size={13} className="text-[#7B2A7A]" />
                          <span>From URL / Presets</span>
                        </button>
                      </div>

                      <span className="text-[11px] text-[#8C7D8F] font-mono hidden sm:inline">
                        Header Banner (16:9)
                      </span>
                    </div>
                  ) : (
                    <div className="relative w-full h-52 sm:h-72 rounded-2xl overflow-hidden border border-[#D4AF6A]/50 group shadow-lg bg-[#2A0932]">
                      <Image
                        src={bannerImage}
                        alt={docTitle || 'Blog Banner'}
                        fill
                        sizes="800px"
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-95 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity flex items-end justify-between p-4 sm:p-5">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              setImageTarget('banner')
                              fileInputRef.current?.click()
                            }}
                            className="px-3.5 py-2 rounded-xl bg-[#2A0932]/95 hover:bg-[#1A041E] text-white text-xs font-bold uppercase tracking-wider backdrop-blur-md border border-[#D4AF6A]/50 shadow-md flex items-center gap-1.5 cursor-pointer"
                          >
                            <Upload size={14} className="text-[#D4AF6A]" />
                            <span>Change from Computer</span>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              setImageTarget('banner')
                              setImageModalOpen(true)
                            }}
                            className="px-3.5 py-2 rounded-xl bg-white/95 hover:bg-white text-[#2A0932] text-xs font-bold uppercase tracking-wider shadow-md flex items-center gap-1.5 cursor-pointer"
                          >
                            <Globe size={14} className="text-[#7B2A7A]" />
                            <span>URL / Presets</span>
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setBannerImage('')
                            setImage('')
                          }}
                          className="px-3 py-2 rounded-xl bg-red-600/90 hover:bg-red-700 text-white text-xs font-bold shadow-md flex items-center gap-1.5 cursor-pointer"
                          title="Remove Banner"
                        >
                          <Trash2 size={14} />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Title & Subtitle / Description Fields */}
                <div
                  className="mb-6 pb-4 border-b border-[#E5DDD8]/80 relative z-20 space-y-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <input
                    type="text"
                    value={docTitle}
                    onChange={(e) => handleDocTitleChange(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    onFocus={(e) => e.stopPropagation()}
                    placeholder="Document Title (e.g., Strategic Answer Writing in UPSC Mains)"
                    className="w-full text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-[#1F1722] placeholder:text-[#BFB5C4] focus:outline-none bg-transparent cursor-text select-text"
                  />
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => {
                      setSubtitle(e.target.value)
                      if (!excerpt) setExcerpt(e.target.value)
                    }}
                    onClick={(e) => e.stopPropagation()}
                    onFocus={(e) => e.stopPropagation()}
                    placeholder="Add a subtitle or brief description for your blog..."
                    className="w-full text-base sm:text-lg font-serif italic text-[#7B2A7A] placeholder:text-[#BFA8C4] focus:outline-none bg-transparent cursor-text select-text"
                  />
                </div>

                {/* contentEditable Canvas - Pristine Blank Page */}
                <div
                  ref={editorRef}
                  contentEditable
                  suppressContentEditableWarning
                  onInput={updateLiveStats}
                  data-placeholder="Start typing your blog content here... Use the ribbon toolbar above for headings, font styles, sizes, quotes, callout boxes, and tables."
                  className="outline-none min-h-[750px] text-[#1F1722] font-serif leading-[1.8] text-base sm:text-lg focus:outline-none selection:bg-[#E6CFA5] selection:text-[#1A041E] empty:before:content-[attr(data-placeholder)] empty:before:text-[#A89CAE] empty:before:italic empty:before:pointer-events-none"
                  style={{
                    fontFamily: selectedFont,
                  }}
                  spellCheck
                />
              </div>
            </div>
          ) : (
            /* Live Preview */
            <div className="w-full max-w-4xl bg-white rounded-3xl p-6 sm:p-12 shadow-2xl border border-[#D4AF6A]/30 space-y-8">
              <div className="space-y-4">
                <span className="inline-block px-3.5 py-1 rounded-full bg-[#2A0932] text-[#E6CFA5] text-xs uppercase tracking-widest font-bold">
                  {category}
                </span>

                <h1 className="font-serif text-3xl sm:text-5xl text-[#2A0932] font-semibold leading-tight">
                  {docTitle || 'Untitled Monograph'}
                </h1>

                {subtitle && (
                  <p className="font-serif text-lg sm:text-xl italic text-[#7B2A7A]">
                    {subtitle}
                  </p>
                )}

                <div className="flex items-center gap-4 text-xs text-[#8C7D8F] pt-2 border-t border-[#E5DDD8]">
                  <span>By <strong>{author}</strong> ({authorRole})</span>
                  <span>•</span>
                  <span>{readTime}</span>
                </div>
              </div>

              {/* Cover Image in Live Preview */}
              {(bannerImage || image) ? (
                <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden bg-[#2A0932]">
                  <Image src={bannerImage || image} alt={docTitle || 'Banner'} fill sizes="800px" className="object-cover" />
                </div>
              ) : null}

              {/* Rendered HTML */}
              <div
                className="rich-word-content prose prose-lg max-w-none text-[#2A0932] space-y-6 font-sans leading-relaxed"
                dangerouslySetInnerHTML={{
                  __html: editorRef.current?.innerHTML || '<p>No content written yet.</p>',
                }}
              />
            </div>
          )}
        </div>

        {/* =================================================================== */}
        {/* 4. SETTINGS DRAWER */}
        {/* =================================================================== */}
        <AnimatePresence>
          {settingsOpen && (
            <motion.aside
              initial={{ x: 320, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 320, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="w-80 sm:w-96 bg-white border-l border-[#D4AF6A]/40 shadow-2xl p-6 flex flex-col justify-between overflow-y-auto shrink-0 z-40"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-[#E5DDD8]">
                  <h3 className="font-serif text-xl font-semibold text-[#2A0932] flex items-center gap-2">
                    <SlidersHorizontal size={17} className="text-[#D4AF6A]" />
                    <span>Monograph Settings</span>
                  </h3>
                  <button
                    onClick={() => setSettingsOpen(false)}
                    className="p-1 rounded-full hover:bg-[#F8F5F2] text-[#8C7D8F] hover:text-[#2A0932]"
                  >
                    <X size={18} />
                  </button>
                </div>

                {/* Display on Website Switch */}
                <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E5DDD8] flex items-center justify-between">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-[#4B1458] block">
                      Display on Website
                    </label>
                    <span className="text-[11px] text-[#6E6271]">
                      {isPublished ? 'Visible to public' : 'Hidden as draft'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsPublished(!isPublished)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      isPublished ? 'bg-emerald-600' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        isPublished ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* Category */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#4B1458]">
                    Category Track
                  </label>
                  <select
                    value={category}
                    onChange={(e: any) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5DDD8] text-sm text-[#2A0932] bg-[#FFFDF9]"
                  >
                    <option value="Preparation">Preparation &amp; Strategy</option>
                    <option value="Leadership">Leadership &amp; Governance</option>
                    <option value="Ethics">Ethics &amp; GS-4 Case Studies</option>
                    <option value="Mindset">Mindset &amp; Fortitude</option>
                  </select>
                </div>

                {/* Slug */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#4B1458]">
                    URL Slug
                  </label>
                  <div className="flex items-center gap-1 font-mono text-xs">
                    <span className="text-[#8C7D8F]">/blogs/</span>
                    <input
                      type="text"
                      value={slug}
                      onChange={(e) => setSlug(e.target.value)}
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-[#E5DDD8] font-mono text-xs text-[#2A0932]"
                    />
                  </div>
                </div>

                {/* Subtitle */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#4B1458]">
                    Subtitle / Directive
                  </label>
                  <textarea
                    rows={2}
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5DDD8] text-xs italic font-serif text-[#2A0932]"
                  />
                </div>

                {/* Excerpt */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#4B1458]">
                    Short Summary (Displayed on Card)
                  </label>
                  <textarea
                    rows={3}
                    value={excerpt}
                    onChange={(e) => setExcerpt(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5DDD8] text-xs text-[#2A0932]"
                  />
                </div>

                {/* Banner / Cover Image Picker Trigger */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold uppercase tracking-wider text-[#4B1458]">
                      Header Banner Image
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setImageTarget('banner')
                        setImageModalOpen(true)
                      }}
                      className="text-xs text-[#7B2A7A] hover:underline font-semibold"
                    >
                      Upload / Change &rarr;
                    </button>
                  </div>
                  <div className="relative w-full h-20 rounded-xl overflow-hidden border border-[#E5DDD8] bg-[#FAF8F5]">
                    {(bannerImage || image) ? (
                      <Image src={bannerImage || image} alt={docTitle || 'Banner'} fill sizes="200px" className="object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-[#8C7D8F] italic">
                        No banner uploaded
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Bottom Action in Drawer */}
              <div className="pt-6 border-t border-[#E5DDD8]">
                <button
                  type="button"
                  onClick={handlePublishOrUpdate}
                  disabled={loading}
                  className="w-full py-2.5 px-4 rounded-xl text-xs uppercase tracking-wider font-bold text-white bg-[#4B1458] hover:bg-[#2A0932] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-md"
                >
                  <Save size={14} />
                  <span>{loading ? 'Saving...' : isEditMode ? 'Update Monograph' : 'Publish Monograph'}</span>
                </button>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* =================================================================== */}
      {/* 5. IMAGE UPLOAD MODAL (UPLOAD LOCAL OR PASTE URL - USER REQUESTED) */}
      {/* =================================================================== */}
      <AnimatePresence>
        {imageModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 border border-[#D4AF6A] shadow-2xl relative"
            >
              <button
                onClick={() => setImageModalOpen(false)}
                className="absolute top-5 right-5 p-1.5 rounded-full hover:bg-[#F8F5F2] text-[#8C7D8F]"
              >
                <X size={18} />
              </button>

              <div className="space-y-1">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#7B2A7A] bg-[#4B1458]/10 px-2.5 py-0.5 rounded-full">
                  {imageTarget === 'banner' ? 'Header Banner Manager' : 'Document Image Manager'}
                </span>
                <h3 className="font-serif text-2xl font-semibold text-[#2A0932]">
                  {imageTarget === 'banner' ? 'Upload or Select Banner Image' : 'Insert Image into Blog'}
                </h3>
                <p className="text-xs text-[#6E6271]">
                  {imageTarget === 'banner'
                    ? 'Upload a banner image from your computer, paste an image URL, or choose a preset.'
                    : 'Upload an illustration from your computer or paste a URL to insert directly into your blog.'}
                </p>
              </div>

              {/* 3 Upload Mode Tabs */}
              <div className="flex items-center p-1 rounded-xl bg-[#F8F5F2] border border-[#E5DDD8]">
                <button
                  type="button"
                  onClick={() => setImageUploadTab('local')}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                    imageUploadTab === 'local'
                      ? 'bg-[#4B1458] text-white shadow-sm'
                      : 'text-[#6E6271] hover:text-[#2A0932]'
                  }`}
                >
                  <FolderOpen size={14} />
                  <span>From Computer</span>
                </button>
                <button
                  type="button"
                  onClick={() => setImageUploadTab('url')}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                    imageUploadTab === 'url'
                      ? 'bg-[#4B1458] text-white shadow-sm'
                      : 'text-[#6E6271] hover:text-[#2A0932]'
                  }`}
                >
                  <Globe size={14} />
                  <span>Paste URL</span>
                </button>
                <button
                  type="button"
                  onClick={() => setImageUploadTab('preset')}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                    imageUploadTab === 'preset'
                      ? 'bg-[#4B1458] text-white shadow-sm'
                      : 'text-[#6E6271] hover:text-[#2A0932]'
                  }`}
                >
                  <Sparkles size={14} />
                  <span>Presets</span>
                </button>
              </div>

              {/* Tab 1: Upload from Computer */}
              {imageUploadTab === 'local' && (
                <div className="space-y-4">
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-[#D4AF6A] hover:border-[#4B1458] rounded-2xl p-8 text-center cursor-pointer transition-colors bg-[#FAF8F5] hover:bg-[#F3EFE8] space-y-3"
                  >
                    <div className="w-12 h-12 rounded-full bg-[#4B1458]/10 text-[#4B1458] flex items-center justify-center mx-auto">
                      <Upload size={22} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#2A0932]">
                        Click to select an image from your computer
                      </p>
                      <p className="text-xs text-[#8C7D8F] mt-1">
                        Supports PNG, JPG, JPEG, WEBP (Max 10MB)
                      </p>
                    </div>
                  </div>

                  {uploadingImage && (
                    <div className="flex items-center justify-center gap-2 text-xs font-semibold text-[#7B2A7A]">
                      <div className="w-4 h-4 border-2 border-[#4B1458] border-t-transparent rounded-full animate-spin" />
                      <span>Uploading to server...</span>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 2: Enter URL */}
              {imageUploadTab === 'url' && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-[#4B1458]">
                      Image Web URL
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={customImageUrl}
                        onChange={(e) => setCustomImageUrl(e.target.value)}
                        placeholder="https://example.com/banner.jpg"
                        className="flex-1 px-3 py-2 rounded-xl border border-[#E5DDD8] text-xs font-mono"
                      />
                      <button
                        type="button"
                        onClick={handleApplyCustomUrl}
                        className="px-4 py-2 rounded-xl bg-[#4B1458] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#2A0932]"
                      >
                        Apply
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 3: Presets */}
              {imageUploadTab === 'preset' && (
                <div className="grid grid-cols-3 gap-2.5">
                  {PRESET_IMAGES.map((img) => (
                    <button
                      type="button"
                      key={img.url}
                      onClick={() => {
                        if (imageTarget === 'banner') {
                          setImage(img.url)
                          setBannerImage(img.url)
                        } else {
                          const imgHtml = `
                            <div style="text-align: center; margin: 24px 0;">
                              <img src="${img.url}" alt="${img.label}" style="max-width: 100%; height: auto; border-radius: 14px; border: 1px solid #D4AF6A; box-shadow: 0 8px 25px rgba(0,0,0,0.08);" />
                            </div>
                            <p></p>
                          `
                          execCmd('insertHTML', imgHtml)
                        }
                        setImageModalOpen(false)
                      }}
                      className={`rounded-xl overflow-hidden border-2 text-left transition-all ${
                        (bannerImage || image) === img.url
                          ? 'border-[#4B1458] ring-2 ring-[#D4AF6A]'
                          : 'border-[#E5DDD8] hover:border-[#D4AF6A]'
                      }`}
                    >
                      <div className="relative w-full h-14">
                        <Image src={img.url} alt={img.label} fill sizes="100px" className="object-cover" />
                      </div>
                      <div className="p-1.5 bg-white text-[9px] font-bold text-[#2A0932] truncate">
                        {img.label}
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Current Selected Preview */}
              <div className="pt-3 border-t border-[#E5DDD8] flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="relative w-12 h-10 rounded-lg overflow-hidden border border-[#E5DDD8] bg-[#FAF8F5]">
                    {(bannerImage || image) ? (
                      <Image src={bannerImage || image} alt="Selected" fill sizes="48px" className="object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[10px] text-stone-400">None</div>
                    )}
                  </div>
                  <div className="text-[11px] text-[#6E6271] truncate max-w-[200px]">
                    Current: <strong className="text-[#2A0932]">{bannerImage || image || 'None'}</strong>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setImageModalOpen(false)}
                  className="px-4 py-1.5 rounded-full text-xs font-semibold bg-[#4B1458] text-white"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* =================================================================== */}
      {/* 5B. BLOG PUBLISHED / UPDATED SUCCESS MODAL */}
      {/* =================================================================== */}
      <AnimatePresence>
        {successModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 border-2 border-[#D4AF6A] shadow-2xl relative text-center"
            >
              <button
                onClick={() => {
                  setSuccessModalOpen(false)
                  setRedirectCountdown(null)
                }}
                className="absolute top-5 right-5 p-1.5 rounded-full hover:bg-[#F8F5F2] text-[#8C7D8F] cursor-pointer"
                title="Close"
              >
                <X size={18} />
              </button>

              {/* Celebratory Icon */}
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner ring-8 ring-emerald-50">
                <CheckCircle2 size={36} />
              </div>

              {/* Title & Feedback */}
              <div className="space-y-2">
                <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                  {isPublished ? '● Successfully Published' : '● Saved as Draft'}
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#2A0932]">
                  {isEditMode ? 'Blog Updated Successfully!' : 'Blog Published Successfully!'}
                </h3>
                <p className="text-sm font-medium text-[#4B1458] line-clamp-2">
                  "{docTitle}"
                </p>
              </div>

              {/* Live URL Pill Box */}
              <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E5DDD8] text-left space-y-1.5">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#8C7D8F] block">
                  Public Blog Link:
                </span>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-[#2A0932] truncate">
                    /blogs/{publishedSlug}
                  </span>
                  <Link
                    href={`/blogs/${publishedSlug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#E6CFA5] hover:bg-[#D4AF6A] text-[#1A041E] text-xs font-bold transition-colors cursor-pointer shrink-0"
                  >
                    <span>View Page</span>
                    <ExternalLink size={12} />
                  </Link>
                </div>
              </div>

              {/* Auto Redirect Countdown Notice */}
              {redirectCountdown !== null && (
                <div className="flex items-center justify-center gap-2 text-xs text-[#6E6271] bg-stone-100 py-1.5 px-3 rounded-lg">
                  <Clock size={13} className="text-[#7B2A7A]" />
                  <span>
                    Auto-redirecting to Dashboard in <strong className="text-[#2A0932]">{redirectCountdown}s</strong>...
                  </span>
                  <button
                    type="button"
                    onClick={() => setRedirectCountdown(null)}
                    className="underline text-[#7B2A7A] hover:text-[#2A0932] font-semibold ml-1 cursor-pointer"
                  >
                    Stay here
                  </button>
                </div>
              )}

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <Link
                  href="/admin/dashboard"
                  onClick={() => setRedirectCountdown(null)}
                  className="w-full py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-[#2A0932] hover:bg-[#4B1458] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md hover:scale-[1.02]"
                >
                  <ArrowLeft size={14} />
                  <span>Go to Dashboard</span>
                </Link>

                <Link
                  href={`/blogs/${publishedSlug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider text-[#1A041E] bg-[#E6CFA5] hover:bg-white border border-[#D4AF6A] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md hover:scale-[1.02]"
                >
                  <span>View Live on Site</span>
                  <ExternalLink size={14} />
                </Link>
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setSuccessModalOpen(false)
                    setRedirectCountdown(null)
                  }}
                  className="text-xs text-[#8C7D8F] hover:text-[#2A0932] underline cursor-pointer"
                >
                  Continue Editing This Blog
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* =================================================================== */}
      {/* 6. BOTTOM STATUS BAR */}
      {/* =================================================================== */}
      <footer className="bg-[#FAF8F5] border-t border-[#D4AF6A]/30 px-4 sm:px-6 py-1.5 flex items-center justify-between text-[11px] text-[#6E6271] font-mono select-none">
        <div className="flex items-center gap-4">
          <span className="font-semibold text-[#2A0932]">PAGE 1 OF 1</span>
          <span>•</span>
          <span>WORDS: <strong className="text-[#2A0932]">{wordCount}</strong></span>
          <span>•</span>
          <span>CHARACTERS: <strong className="text-[#2A0932]">{charCount}</strong></span>
          <span className="hidden sm:inline">•</span>
          <span className="hidden sm:inline">READING TIME: <strong className="text-[#7B2A7A]">{readTime}</strong></span>
        </div>

        <div className="flex items-center gap-4">
          <span
            className={`font-semibold px-2 py-0.5 rounded text-[10px] ${
              isPublished ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
            }`}
          >
            {isPublished ? 'LIVE ON SITE' : 'DRAFT / HIDDEN'}
          </span>
          <span className="hidden md:inline font-semibold text-[#D4AF6A] bg-[#2A0932] px-2 py-0.5 rounded text-[10px]">
            {category.toUpperCase()}
          </span>
          <span className="hidden sm:inline">100% PRINT LAYOUT</span>
        </div>
      </footer>
    </div>
  )
}
