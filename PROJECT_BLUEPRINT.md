# SARATHII — MASTER SYSTEM BLUEPRINT & ARCHITECTURE CONTEXT
> **Document Purpose**: This comprehensive document provides an exhaustive, end-to-end technical, architectural, and conceptual overview of the **Sarathii** platform (`c:\gyprc\sarathii`). Feed this document into any AI model (ChatGPT, Claude, Gemini, etc.) to give it instant, complete understanding of the project's domain, founder persona, tech stack, data models, component hierarchy, user flows, and development conventions.

---

## 1. EXECUTIVE SUMMARY & CORE MISSION

### 1.1 What is Sarathii?
**Sarathii** (`sarathii.online`) is an elite, high-altitude mentorship and intellectual sanctuary for **UPSC Civil Services Examination (CSE)** and **State PCS** aspirants, future public leaders, and reflective administrators.

Unlike conventional commercial coaching factories that churn out formulaic test series and rote memory tricks, Sarathii approaches civil services preparation through the profound civilizational metaphor of **The Charioteer (सारथी)**:
- **Civil Services as the Modern Mahabharata**: The aspirant is the warrior (Arjuna) standing on the turbulent battlefield of competitive examinations, high-stakes uncertainty, and emotional strain.
- **The Mentor as the Charioteer (Sarathii)**: The mentor does not fight the battle for the candidate, but provides the serene strategic vision, constitutional ethics, inner calm, and dialectical precision needed to conquer the examination and govern the nation with dignity.

### 1.2 Core Tagline & Positioning
- **Tagline**: *"Transform Your Potential into Excellence"*
- **Positioning**: *"Civil Services & Leadership Mentorship"*
- **Pedagogical Philosophy**: Moving candidates from **Information Overload** → **Conceptual Synthesis** → **Administrative Poise (Samatvam)**.

---

## 2. THE CHIEF MENTOR — J. P. SINGH (FOUNDATIONAL ANCHOR)

The credibility, intellectual depth, and unique tone of the entire platform stem from the lived experience of its Founder and Chief Mentor, **Shri Jay Prakash Singh (J. P. Singh)**.

### 2.1 The Rare Fourfold Public Service Achievement
J. P. Singh is distinguished by having successfully earned selection and served across four distinct sovereign pillars of the Indian state:
1. **Army Officer (Armed Forces Command)**: Selected into the Indian Armed Forces, instilling lifelong tactical stamina, unshakeable composure under crisis, and martial discipline.
2. **PCS Officer / SDM (State Civil Administration)**: Served as Sub-Divisional Magistrate in Uttar Pradesh, handling frontline grassroots revenue, land disputes, and law-and-order governance.
3. **IAS Officer (Senior Union Civil Administration)**: Spearheaded high-stakes national infrastructure modernization, Public-Private Partnership (PPP) passenger amenity frameworks, anti-corruption transparency reforms, and executive policy.
4. **Judge / Tribunal Adjudicator (Higher Judiciary)**: Adjudicated complex administrative and constitutional disputes with evidential neutrality, dialectical balance, and judicial equanimity.

### 2.2 The Extraordinary Context of His Success
What makes J. P. Singh's journey legendary for civil services aspirants:
- Qualified for both the **IAS and PCS examinations as an unreserved (General Category) candidate eight years after leaving college**.
- Achieved this while on **active military duty**, performing demanding operational obligations.
- The Army granted him barely **2 to 3 months of study leave** to prepare and appear for these exams.
- During this intense period, he was solely **supporting a large dependent family and nursing his critically ailing mother**.
- He triumphed over lakhs of younger, unencumbered full-time college graduates purely through strategic mastery, mental resilience, and crystalline answer structuring.

### 2.3 Literary Scholarship: *"Jin Rahon Par Siyaram Chale"* (जिन राहों पर सियाराम चले)
- Following five years of exhaustive historical and civilizational research across multiple countries, J. P. Singh authored the monumental work **"Jin Rahon Par Siyaram Chale"** (*In the Forest and in Life*).
- The book extracts administrative, ethical, and leadership lessons from Shri Ram's exile (*Vanvaas*), framing adversity not as suffering, but as the supreme crucible (*Tapasya*) for administrative leadership.
- This monograph forms a foundational pillar of Sarathii's GS-4 Ethics, Essay, and Personality Test pedagogical curriculum.

---

## 3. ARCHITECTURE & TECHNOLOGY STACK

The project is built on the modern React/Next.js ecosystem:

| Layer | Technology | Details / Version |
| :--- | :--- | :--- |
| **Framework** | **Next.js 16.3.3** | App Router architecture (`app/` directory), Server & Client Components |
| **UI Library** | **React 19** | Modern React with Server Actions & hooks |
| **Styling** | **Tailwind CSS v4** | Modern `@tailwindcss/postcss`, custom CSS variables in `app/globals.css` |
| **Animation** | **Framer Motion 13.2.0** | Page reveals, interactive tabs, spring physics, and timeline sequencing |
| **Component Kit**| **Shadcn UI & Base UI** | Accessible headless primitives (`@base-ui/react`, `class-variance-authority`) |
| **Icons** | **Lucide React 1.16.0** | Clean SVG iconography across all dashboards and interactive tools |
| **Typography** | **Google Fonts** | `Cormorant Garamond` (Editorial Serif), `Plus Jakarta Sans` (Sans UI), `Cinzel` (Roman Titles) |
| **Package Manager**| **pnpm 12.3.4** | Monorepo/workspace ready, high-speed deterministic dependency resolution |
| **Deployment** | **Vercel** | Integrated with `@vercel/analytics` |

### 3.1 Color Palette & Visual Token System
The visual design conveys **imperial dignity, ancient scholarship, and modern minimalism**:
- **Imperial Plum**: Primary Brand Color
  - `--plum: #4B1458`
  - `--plum-dark: #2A0932`
  - `--plum-deep: #1A051F`
  - `--plum-soft: #7B2A7A`
- **Regal Gold**: Accents, Badges & Highlights
  - `--gold: #D4AF6A`
  - `--gold-light: #E6CFA5`
  - `--gold-dark: #A8823B`
  - `--gold-muted: rgba(212, 175, 106, 0.25)`
- **Architectural Cream & Sand**: Backdrops
  - `--cream: #F8F5F2`
  - `--cream-soft: #FFFDF9`
  - `--sand: #E8DCCF`
- **Typographic Ink**: High-contrast text
  - `--ink: #1F1722`
  - `--ink-light: #3D3141`
  - `--muted: #6E6271`
  - `--line: #E5DDD8`

---

## 4. CODEBASE FILE & FOLDER STRUCTURE

```
c:\gyprc\sarathii/
├── app/                              # Next.js App Router Root
│   ├── layout.tsx                    # Root layout (Fonts, Custom Cursor, Vercel Analytics)
│   ├── page.tsx                      # Master Home Page (14-Section Pedagogical Narrative)
│   ├── globals.css                   # Tailwind v4 theme tokens & typography layers
│   ├── about/
│   │   └── page.tsx                  # "Know Sarathii": J. P. Singh biography & 4 selections
│   ├── books/
│   │   └── page.tsx                  # Monograph showcase ("Jin Rahon Par Siyaram Chale")
│   ├── insights/
│   │   ├── page.tsx                  # Articles & Strategic Monographs Explorer
│   │   └── [slug]/
│   │       └── page.tsx              # Deep-reading Article Detail View
│   └── contact/
│       └── page.tsx                  # Mentorship Inquiry & Diagnostic Intake
│
├── components/                       # Reusable UI & Feature Modules
│   ├── layout/
│   │   ├── Header.tsx                # Sticky frosted navigation with mobile drawer
│   │   └── Footer.tsx                # Regal footer with quotes, address, links & newsletter
│   ├── home/                         # Home Page Pedagogical Sections
│   │   ├── Hero.tsx                  # Dramatic opening hero with portrait & core value props
│   │   ├── ImpactStrip.tsx           # Stat counters (50+ yrs experience, 5 domains, etc.)
│   │   ├── WhatIsSarathii.tsx        # Concept of Sarathii & Civil Services as Kurukshetra
│   │   ├── Philosophy.tsx            # The 4 Pillars of Leadership Development
│   │   ├── WhySarathii.tsx           # 6 Disciplines Interactive Knowledge System
│   │   ├── AnswerWritingSimulator.tsx# Before vs After Answer Writing Comparison Engine
│   │   ├── SarathiiMethod.tsx        # 4-Step Structured Pedagogical Pipeline
│   │   ├── MentorClassroom.tsx       # Digital Board Classroom & 6-Stage Transformation
│   │   ├── FounderJourney.tsx        # Interactive Timeline of 5-Stage Career
│   │   ├── ExperienceBridge.tsx      # Continuum connecting lived public service to mentorship
│   │   ├── ThinkingLab.tsx           # Multi-Perspective Administrative Decision Simulator
│   │   ├── MentorshipDNA.tsx         # The 5 DNA Strands of the Sarathii Mindset
│   │   ├── AspirantDiagnostic.tsx    # Interactive Aspirant Stage Assessment
│   │   ├── MeetTheMentor.tsx         # Founder Profile Card & Personal Invitation
│   │   ├── BookShowcase.tsx          # Book Preview & Excerpt Card
│   │   ├── InsightsPreview.tsx       # Highlights of latest strategic monographs
│   │   ├── FinalCTA.tsx              # High-Conversion Mentorship Application Banner
│   │   └── ScrollChapterNav.tsx      # Floating Desktop Chapter Navigation Bar
│   ├── about/
│   │   ├── BiographyChapters.tsx     # Deep-dive chapters into each career phase
│   │   ├── ExperienceArchive.tsx     # Archive of administrative positions held
│   │   └── ProjectArchive.tsx        # Real-world public sector infrastructure initiatives
│   ├── books/
│   │   └── BookThemes.tsx            # Interactive 6-theme philosophical monograph explorer
│   ├── insights/
│   │   └── InsightsExplorer.tsx      # Filterable search and category tabs for articles
│   └── ui/
│       ├── Container.tsx             # Responsive layout container with size constraints
│       ├── SectionHeading.tsx        # Uniform typographic heading with kicker & subtitle
│       ├── CustomCursor.tsx          # Bespoke trailing luxury cursor with interactive state
│       ├── Reveal.tsx                # Framer Motion intersection observer reveal wrapper
│       └── button.tsx                # Accessible Base UI / Shadcn button variants
│
├── data/                             # Decoupled Typed Data Models (Ground Truth)
│   ├── site.ts                       # Navigation, contact info, office address, social links
│   ├── about.ts                      # Detailed military, civil service & judicial biographies
│   ├── books.ts                      # Book metadata, chapters, Hindi/English preface, quotes
│   ├── mentorship.ts                 # 6 Disciplines, BookThemes dataset, Mentorship DNA
│   ├── philosophy.ts                 # Core tenets, transformation phases, classroom flows
│   └── articles.ts                   # 6 Full-length strategic monographs with structured content
│
├── public/                           # Static Visual Assets
│   ├── images/                       # Founder portraits, digital board, book covers
│   └── fonts/                        # Local font fallbacks
└── scripts/
    └── download_fonts.py             # Utility script to download webfonts offline
```

---

## 5. COMPLETE USER FLOW & PAGE-BY-PAGE SPECIFICATION

### 5.1 The Home Page (`app/page.tsx`) — The 14-Chapter Narrative
The homepage is structured as an immersive intellectual journey guided by `ScrollChapterNav.tsx`:
1. **Chapter 01: The Charioteer's Call (`Hero.tsx` & `ImpactStrip.tsx`)**:
   - Displays founder portrait, headline: *"Transform Your Potential into Excellence"*.
   - Key stats: 50+ Years Combined Exposure, 5 Domains of Service, 1:1 Strategic Focus.
2. **Chapter 02: The Kurukshetra of the Intellect (`WhatIsSarathii.tsx` & `Philosophy.tsx`)**:
   - Deconstructs the difference between a "Tutor" (gives notes) and a "Sarathii" (guides the consciousness).
   - Introduces the 4 core pillars: Intellectual Rigor, Tactical Strategy, Ethical Integrity, Psychological Serenity.
3. **Chapter 03: The Six Disciplines (`WhySarathii.tsx`)**:
   - Interactive tab system exploring the 6 disciplines: Defence Stamina, Administrative Pragmatism, Judicial Equity, Literary Lucidity, Civilizational Depth, and Strategic Economy.
4. **Chapter 04: The Crucible of Expression (`AnswerWritingSimulator.tsx`)**:
   - **Interactive Tool**: Side-by-side comparison of a standard coaching answer (dry bullet points, superficial) versus a Sarathii-calibrated answer (constitutional values, multidimensional analysis, balanced conclusion).
   - Displays real GS paper rubrics (GS-1, GS-2, GS-3, GS-4).
5. **Chapter 05: The Transformation Pipeline (`SarathiiMethod.tsx` & `MentorClassroom.tsx`)**:
   - The 4-step Sarathii Method: Diagnostic Assessment → Strategic Architecture → Dialectical Critique → Personality Calibration.
   - Interactive Digital Board simulation showcasing classroom teaching methodology.
6. **Chapter 06: The Crucible of Achievement (`FounderJourney.tsx` & `ExperienceBridge.tsx`)**:
   - Interactive 5-phase career timeline: Indian Army (Command) → Uttar Pradesh PCS (SDM) → Indian Administrative Service (IAS) → Higher Judiciary (Judge) → Sarathii Mentorship.
   - The *Experience Bridge* demonstrates how lived administrative problems translate into GS answer wisdom.
7. **Chapter 07: Administrative Simulations (`ThinkingLab.tsx` & `MentorshipDNA.tsx`)**:
   - **Simulation Tool**: Aspirants can select real-world administrative crises (e.g., land acquisition, communal friction, resource allocation) and switch lenses between Defence, IAS, Judicial, and Policy perspectives.
8. **Chapter 08: Aspirant Self-Diagnostic (`AspirantDiagnostic.tsx`)**:
   - Aspirants select their preparation stage (Beginner / Prelims-Stuck / Mains-Writing / Interview Stage) and receive an instant strategic audit and recommended path.
9. **Chapter 09: Civilizational Foundations (`BookShowcase.tsx` & `MeetTheMentor.tsx`)**:
   - Showcase of *"Jin Rahon Par Siyaram Chale"*, linking epic civilizational resilience to modern civil service demands.
10. **Chapter 10: The Academy & Action (`InsightsPreview.tsx` & `FinalCTA.tsx`)**:
    - Previews of strategic research monographs.
    - Application intake form for direct 1:1 mentorship cohort.

---

### 5.2 The Literature Portal (`app/books/page.tsx`)
Dedicated to J. P. Singh's landmark book *"Jin Rahon Par Siyaram Chale"* (जिन राहों पर सियाराम चले):
- **Core Summary & Extended Synthesis**: Explores the 14-year forest exile as the ultimate administrative preparation (*Tapasya*).
- **Interactive Thematic Explorer (`BookThemes.tsx`)**:
  - Aspirants can toggle between the 6 foundational themes:
    1. **Maryada & Unyielding Duty** (GS-4 Ethics bedrock)
    2. **Crucible of Adversity / Vanvaas as Training** (Overcoming exam burnout)
    3. **Servant Leadership & Collective Ownership** (Inclusive governance)
    4. **Constitutional Morality & Righteous Conduct** (Ethical dilemmas)
    5. **Accountability & Steadfast Composure / Samatvam** (Exam-hall tranquility)
    6. **Civilizational Wisdom & Modern Governance** (Distinguished essay answers)
  - Each theme presents original Hindi excerpts, English reflections, administrative relevance, and aspirant takeaways.
- **Complete Prastavana (Preface)**: Original Hindi text and English administrative reflection.
- **Chapter Architecture**: Breakdown of all 6 book chapters from Ayodhya to Lanka.

---

### 5.3 The Biography & Governance Portal (`app/about/page.tsx`)
- Detailed narrative of J. P. Singh's life and public service career.
- Deep dive into the **Extraordinary Context of His Achievement** (clearing IAS/PCS while on active military duty 8 years after college with 2-3 months preparation).
- Archive of landmark public projects:
  - Indian Railways passenger amenities modernisation.
  - Public-Private Partnership (PPP) model formulation.
  - High-accountability cleanliness and audit frameworks.
  - Anti-tout digital ticketing transparency protocols.
  - Evidential administrative dispute resolution in tribunals.

---

### 5.4 Strategic Insights & Monographs (`app/insights/page.tsx` & `[slug]/page.tsx`)
A scholarly journal providing high-level conceptual essays authored by the mentor:
1. `mental-resilience-exam-success`: The psychology of enduring the multi-year cycle.
2. `leadership-mindset-aspirants`: Thinking like a District Magistrate from day one.
3. `strategic-preparation-study-smart`: Pareto principle and syllabus containment.
4. `ethical-decision-making-under-pressure`: Navigating GS-4 case studies.
5. `crisis-governance-public-policy`: Disaster management and crisis command.
6. `mastering-upsc-personality-test`: Neutrality, intellectual honesty, and DAF mastery.

---

### 5.5 Contact & Mentorship Intake (`app/contact/page.tsx`)
- Mentorship application form with field specialization, exam stage, and specific pain points.
- Office headquarters: **1601, A Block, Spectrum Metro, Sector-75, Noida, Gautam Buddha Nagar, UP 201301**.
- Official email: `sarathii@sarathii.online`.

---

## 6. DATA SCHEMAS & CONTENT SPECIFICATIONS

All text, curriculum, book chapters, and biographies are maintained in TypeScript data dictionaries under `data/`:

### 6.1 `data/site.ts`
Controls site-wide metadata, navigation links, contact details, social links, and key stats.
```typescript
export interface SiteConfig {
  name: string
  tagline: string
  concept: string
  logo: string
  founderPortrait: string
  navItems: { label: string; href: string }[]
  stats: { value: string; label: string; description?: string }[]
  contact: {
    address: { line1: string; line2: string; city: string; state: string; pincode: string; full: string }
    email: string
    phone: string
    hours: string
  }
  socials: { platform: string; url: string; icon: string }[]
}
```

### 6.2 `data/books.ts`
Manages book metadata, chapters, themes, Hindi text, and preface reflections.
```typescript
export interface BookDetail {
  id: string
  hindiTitle: string
  englishTitle: string
  hindiSubtitle: string
  englishSubtitle: string
  authorHindi: string
  authorEnglish: string
  coverImage: string
  summary: string
  extendedSummary: string[]
  prastavanaHindi: string[]
  prastavanaEnglishReflection: string[]
  themes: { title: string; description: string; relevanceToAspirants: string }[]
  chapters: { number: string; hindiTitle: string; englishTitle: string; description: string }[]
  quotes: string[]
}
```

### 6.3 `data/mentorship.ts`
Contains the 6 Disciplines, BookThemes dataset (`bookThemesData`), Aspirant diagnostic questions, and Mentorship DNA sequence.

### 6.4 `data/articles.ts`
Structured articles with sections, callouts, conclusions, and key takeaways for the `/insights` sub-routes.

---

## 7. CRITICAL DESIGN & CODING PRINCIPLES FOR ANY AI AGENT

When writing or modifying code in the Sarathii codebase, any AI **must adhere strictly to the following rules**:

1. **Maintain Dignified, Intellectual Gravitas**:
   - Never use sensationalist, loud coaching slogans ("Crack UPSC in 30 Days!", "Hacks & Tricks").
   - Use elevated, articulate prose: *intellectual fortitude, constitutional equity, dialectical balance, administrative poise, samatvam, crucible of preparation*.
2. **Respect the Founder's Real Biography**:
   - The founder is **J. P. Singh (Jay Prakash Singh)**.
   - His 4-fold career spans **Army Officer**, **UP PCS (SDM)**, **IAS Officer**, and **Higher Judiciary Judge**.
   - His book is **"Jin Rahon Par Siyaram Chale"**.
   - All factual references must preserve these milestones.
3. **Preserve the Imperial Color Palette**:
   - Backgrounds should use `#FFFDF9` (Cream Soft) and `#F8F5F2` (Architectural Cream).
   - Accents must use `#4B1458` (Imperial Plum) and `#D4AF6A` (Regal Gold).
   - Avoid stark generic blue, red, or pure black (#000) backgrounds unless styling specific dark terminal/board elements.
4. **Bilingual Sensitivity (Hindi/Devanagari & English)**:
   - Ensure all Hindi titles (e.g., *जिन राहों पर सियाराम चले*, *मर्यादा और कर्तव्य*) are encoded in pristine UTF-8.
   - Combine Devanagari calligraphy with elegant Cormorant Garamond typography.
5. **Interactive Component Conventions**:
   - Client components MUST include `'use client'` at the very top.
   - Use `framer-motion` for smooth tab switches (`<AnimatePresence mode="wait">`).
   - Use responsive design patterns (grid-cols-1 sm:grid-cols-2 lg:grid-cols-3) to ensure mobile and desktop excellence.

---

## 8. QUICK RUN & BUILD COMMANDS

- **Install Dependencies**: `pnpm install`
- **Run Local Development**: `pnpm dev` (Runs on `http://localhost:3000`)
- **Build Production Bundle**: `pnpm build`
- **Production Preview**: `pnpm start`

---
*Document Version: 1.0.0 | Updated: October 2026 | Maintained for Sarathii Leadership Mentorship*
