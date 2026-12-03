import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, FolderOpen, Layers } from 'lucide-react';
import { GENERATED_IMAGES } from '../data/components.ts';
import { WEBSITE_TEMPLATES } from '../data/templates.ts';
import { ProjectSummary } from '../types/siteforge.ts';

interface LandingPageProps {
  projects: ProjectSummary[];
  onOpenDashboard: () => void;
  onOpenProject: (slug: string) => void;
  onCreateAndOpen: (name: string, description: string, templateId: string) => Promise<void>;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  projects,
  onOpenDashboard,
  onOpenProject,
  onCreateAndOpen,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [siteName, setSiteName] = useState('');
  const [siteDesc, setSiteDesc] = useState('');
  const [chosenTemplate, setChosenTemplate] = useState('product');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const categories = useMemo(
    () => ['All', 'Launch', 'Creative', 'Studio', 'Corporate', 'Hospitality'],
    []
  );

  const visibleTemplates = useMemo(() => {
    if (selectedCategory === 'All') return WEBSITE_TEMPLATES.slice(0, 6);
    return WEBSITE_TEMPLATES.filter((t) => t.category === selectedCategory);
  }, [selectedCategory]);

  async function handleQuickLaunch(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const trimmed = siteName.trim();
    if (trimmed.length < 2) {
      setFormError('Enter a project name of at least 2 characters to open the visual editor.');
      return;
    }
    setSubmitting(true);
    try {
      await onCreateAndOpen(
        trimmed,
        siteDesc.trim() || 'Custom landing page built with SiteForge.',
        chosenTemplate
      );
    } catch (err) {
      setFormError((err as Error).message || 'Could not create project.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9FC] text-[#1F1B29]">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-[#FAF9FC]/95 backdrop-blur-sm border-b border-[#E6E0F0]">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-[#1F1B29] whitespace-nowrap shrink-0 flex items-center gap-2.5"
          >
            <span className="w-7 h-7 rounded-lg bg-[#6D28D9] text-white inline-flex items-center justify-center text-sm font-extrabold">
              S
            </span>
            <span style={{ fontFamily: 'var(--font-display)' }}>SiteForge</span>
          </a>

          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5D556E]"
            aria-label="Primary navigation"
          >
            <a
              href="#capabilities"
              className="hover:text-[#1F1B29] transition-colors whitespace-nowrap shrink-0"
            >
              Capabilities
            </a>
            <a
              href="#templates"
              className="hover:text-[#1F1B29] transition-colors whitespace-nowrap shrink-0"
            >
              Templates
            </a>
            <a
              href="#export"
              className="hover:text-[#1F1B29] transition-colors whitespace-nowrap shrink-0"
            >
              Export
            </a>
            <button
              type="button"
              onClick={onOpenDashboard}
              className="hover:text-[#1F1B29] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Projects
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={onOpenDashboard}
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open Builder
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* SECTION 1: HERO PROPOSITION */}
        <section className="max-w-[1200px] mx-auto px-6 pt-14 pb-16 lg:pt-20 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-[#6D28D9] tracking-normal mb-3">
                Local-First Visual Website Builder · Zero Database · Standalone HTML/CSS/JS
              </p>

              <h1
                className="font-bold tracking-tight text-[#1F1B29] leading-[1.08]"
                style={{
                  fontSize: 'clamp(2.25rem, 4vw, 3.5rem)',
                  textWrap: 'balance',
                }}
              >
                Design responsive websites visually and export clean code locally.
              </h1>

              <p className="mt-5 text-base text-[#5D556E] leading-relaxed max-w-[54ch]">
                SiteForge combines a drag-and-drop layout canvas, per-breakpoint CSS styling, and a
                synchronized code inspector. Every project stays in plain JSON on disk and compiles
                to a standalone ZIP website that runs anywhere.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-5">
                <a
                  href="#create-landing"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  Create a Landing Page
                  <ArrowRight className="w-4 h-4" />
                </a>

                <button
                  type="button"
                  onClick={onOpenDashboard}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1F1B29] hover:text-[#6D28D9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FolderOpen className="w-4 h-4 text-[#6D28D9]" />
                  Open Workspace ({projects.length})
                </button>
              </div>
            </div>

            {/* Right Dominant 16:9 Architectural Showcase */}
            <div className="lg:col-span-6 flex">
              <div className="w-full rounded-2xl border border-[#E6E0F0] bg-white overflow-hidden flex flex-col">
                <div className="px-4 py-2.5 border-b border-[#F0EBF8] bg-[#FAF8FE] flex items-center justify-between text-xs text-[#5D556E]">
                  <span className="font-medium text-[#1F1B29]">
                    Visual Canvas · Desktop 1280px
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-[#7C738F]">
                    index.html · style.css · script.js
                  </span>
                </div>
                <div className="relative flex-1 min-h-[300px] lg:min-h-[380px]">
                  <img
                    src={GENERATED_IMAGES.portfolioHero}
                    alt="Architectural studio workspace displayed inside the SiteForge visual canvas"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1F1B29]/75 via-[#1F1B29]/15 to-transparent flex items-end p-6">
                    <div className="text-white max-w-md">
                      <div className="text-xs text-[#E9D5FF] font-medium">
                        Editable Hero Block · Double-click text inline
                      </div>
                      <div className="text-lg font-bold mt-1 leading-snug">
                        Structured JSON document tree kept in sync with clean CSS rules.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width 4-column Factual Summary Strip */}
          <div className="mt-12 pt-8 border-t border-[#E6E0F0] grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <div className="text-2xl font-bold text-[#1F1B29] font-mono tabular-nums">9</div>
              <div className="text-sm text-[#5D556E] mt-1">
                Full editable website templates ready to customize
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-[#1F1B29] font-mono tabular-nums">4</div>
              <div className="text-sm text-[#5D556E] mt-1">
                Responsive breakpoints with per-viewport CSS overrides
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-[#1F1B29] font-mono tabular-nums">0</div>
              <div className="text-sm text-[#5D556E] mt-1">
                Databases or cloud accounts required to store projects
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-[#1F1B29] font-mono tabular-nums">100%</div>
              <div className="text-sm text-[#5D556E] mt-1">
                Standalone ZIP export with bundled local images and scripts
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: ASYMMETRIC CAPABILITIES BENTO */}
        <section id="capabilities" className="bg-white border-y border-[#E6E0F0] py-20">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="max-w-2xl mb-12">
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#1F1B29]">
                Visual freedom backed by a real document engine
              </h2>
              <p className="mt-3 text-base text-[#5D556E] leading-relaxed">
                Every drag, resize, typography change, and navigation menu updates a structured
                JSON tree rather than brittle inline markup.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Card 01 — Wide (7 cols) */}
              <article className="lg:col-span-7 p-7 rounded-2xl bg-[#FAF8FE] border border-[#E6E0F0] flex flex-col justify-between gap-6">
                <div>
                  <h3 className="text-lg font-bold text-[#1F1B29]">
                    01. Drag-and-Drop Canvas & Layer Hierarchy
                  </h3>
                  <p className="mt-2 text-sm text-[#5D556E] leading-relaxed max-w-xl">
                    Insert sections, multi-column grids, cards, dropdown navigation bars, and
                    validated forms directly onto the page. Reorder elements visually, edit copy
                    inline, group blocks, lock layers, and step cleanly through undo and redo
                    history.
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[#E6E0F0] text-xs text-[#5D556E]">
                  <div>
                    <div className="font-semibold text-[#1F1B29]">9 Categories</div>
                    <div className="mt-0.5">Layout, Media, Forms, Marketing & more</div>
                  </div>
                  <div>
                    <div className="font-semibold text-[#1F1B29]">Custom Blocks</div>
                    <div className="mt-0.5">Save any selection as a reusable component</div>
                  </div>
                  <div>
                    <div className="font-semibold text-[#1F1B29]">Direct Handles</div>
                    <div className="mt-0.5">Resize containers and imagery on canvas</div>
                  </div>
                </div>
              </article>

              {/* Card 02 — Narrow (5 cols) */}
              <article className="lg:col-span-5 p-7 rounded-2xl bg-white border border-[#E6E0F0] flex flex-col justify-between gap-6">
                <div>
                  <h3 className="text-lg font-bold text-[#1F1B29]">
                    02. Responsive Breakpoint Studio
                  </h3>
                  <p className="mt-2 text-sm text-[#5D556E] leading-relaxed">
                    Switch seamlessly across Desktop, Laptop, Tablet, and Mobile viewports. Adjust
                    type scale, padding, or grid columns for smaller screens and export clean media
                    queries automatically.
                  </p>
                </div>
                <div className="pt-4 border-t border-[#F0EBF8] flex items-center justify-between text-xs font-mono tabular-nums text-[#5D556E]">
                  <span>Desktop 1280px</span>
                  <span aria-hidden="true">·</span>
                  <span>Tablet 768px</span>
                  <span aria-hidden="true">·</span>
                  <span>Mobile 390px</span>
                </div>
              </article>

              {/* Card 03 — Narrow (5 cols) */}
              <article className="lg:col-span-5 p-7 rounded-2xl bg-white border border-[#E6E0F0] flex flex-col justify-between gap-6">
                <div>
                  <h3 className="text-lg font-bold text-[#1F1B29]">
                    03. Synchronized Code & Sandboxed Preview
                  </h3>
                  <p className="mt-2 text-sm text-[#5D556E] leading-relaxed">
                    Inspect generated HTML, CSS, and JavaScript side by side. Add custom styles or
                    HTML overrides with explicit sync warnings so manual edits are never silently
                    overwritten, then test multi-page navigation inside a sandboxed preview.
                  </p>
                </div>
                <div className="pt-4 border-t border-[#F0EBF8] flex items-center justify-between text-xs text-[#6D28D9] font-semibold">
                  <span>HTML · CSS · JavaScript Tabs</span>
                  <span>Sandboxed Multi-Page Iframe</span>
                </div>
              </article>

              {/* Card 04 — Wide (7 cols) */}
              <article
                id="export"
                className="lg:col-span-7 p-7 rounded-2xl bg-[#1F1B29] text-[#F7F5FC] flex flex-col justify-between gap-6"
              >
                <div>
                  <h3 className="text-lg font-bold text-white">
                    04. One-Click Standalone Website ZIP Export
                  </h3>
                  <p className="mt-2 text-sm text-[#C9C1D8] leading-relaxed max-w-xl">
                    Export a complete, zero-dependency static folder bundled with your HTML pages,
                    organized CSS variables, interactive form/navigation JavaScript, uploaded
                    images, SVG favicon, and a generated README.
                  </p>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[#342C45] font-mono text-xs text-[#DDD6FE]">
                  <div>index.html</div>
                  <div>pages/*.html</div>
                  <div>css/style.css</div>
                  <div>js/script.js</div>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* SECTION 3: EDITABLE TEMPLATES GALLERY */}
        <section id="templates" className="max-w-[1200px] mx-auto px-6 py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#1F1B29]">
                Start from an editable template
              </h2>
              <p className="mt-2 text-base text-[#5D556E]">
                Every template opens directly inside the visual editor with real responsive layouts.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-[#E6E0F0] rounded-lg">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#6D28D9] text-white'
                      : 'text-[#5D556E] hover:text-[#1F1B29]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleTemplates.map((tpl) => (
              <article
                key={tpl.id}
                className="bg-white border border-[#E6E0F0] hover:border-[#C4B5FD] rounded-2xl overflow-hidden flex flex-col transition-colors"
              >
                <div className="h-48 bg-[#EFEAF8] overflow-hidden">
                  <img
                    src={tpl.previewImage}
                    alt={`${tpl.name} website template preview`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="text-xs text-[#7C738F] font-medium">{tpl.category}</div>
                  <h3 className="text-base font-bold text-[#1F1B29] mt-1">{tpl.name}</h3>
                  <p className="text-sm text-[#5D556E] mt-1.5 flex-1 leading-relaxed">
                    {tpl.description}
                  </p>
                  <div className="mt-5 pt-4 border-t border-[#F0EBF8] flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => onCreateAndOpen(`${tpl.name} Site`, tpl.description, tpl.id)}
                      className="text-xs font-semibold text-[#6D28D9] hover:text-[#4C1D95] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      Edit in Builder
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-xs text-[#7C738F]">Responsive · ZIP Ready</span>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Existing Local Projects Quick Resume Strip */}
          {projects.length > 0 && (
            <div className="mt-12 p-6 rounded-2xl bg-white border border-[#E6E0F0] flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F3EEFE] text-[#6D28D9] flex items-center justify-center shrink-0">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-[#1F1B29]">
                    Resume a local project in SiteForgeProjects/
                  </div>
                  <div className="text-xs text-[#5D556E] mt-0.5">
                    {projects.slice(0, 3).map((p) => p.name).join(' · ')}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {projects.slice(0, 2).map((p) => (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() => onOpenProject(p.slug)}
                    className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#F3EEFE] hover:bg-[#6D28D9] text-[#5B21B6] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Open {p.name}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={onOpenDashboard}
                  className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-[#DDD5EA] hover:border-[#6D28D9] text-[#1F1B29] whitespace-nowrap cursor-pointer"
                >
                  All Projects
                </button>
              </div>
            </div>
          )}
        </section>

        {/* SECTION 4: INSTANT LANDING PAGE LAUNCHER + PROOF */}
        <section
          id="create-landing"
          className="bg-white border-t border-[#E6E0F0] py-20"
        >
          <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left: Interactive Landing Page Creator Form */}
            <div className="lg:col-span-6 p-7 rounded-2xl bg-[#FAF8FE] border border-[#E6E0F0]">
              <h2 className="text-2xl font-bold tracking-tight text-[#1F1B29]">
                Create your landing page right now
              </h2>
              <p className="mt-2 text-sm text-[#5D556E]">
                Name your project and pick a starting architecture. SiteForge writes a local JSON
                project file and opens the visual drag-and-drop canvas immediately.
              </p>

              <form onSubmit={handleQuickLaunch} className="mt-6 space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="lp-name"
                    className="block text-xs font-semibold text-[#1F1B29] mb-1.5"
                  >
                    Website Name *
                  </label>
                  <input
                    id="lp-name"
                    type="text"
                    required
                    value={siteName}
                    onChange={(e) => {
                      setSiteName(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    placeholder="e.g., Solis Launch Page"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DDD5EA] rounded-lg focus:outline-none focus:border-[#6D28D9]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="lp-template"
                    className="block text-xs font-semibold text-[#1F1B29] mb-1.5"
                  >
                    Starting Template
                  </label>
                  <select
                    id="lp-template"
                    value={chosenTemplate}
                    onChange={(e) => setChosenTemplate(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DDD5EA] rounded-lg focus:outline-none focus:border-[#6D28D9]"
                  >
                    {WEBSITE_TEMPLATES.map((tpl) => (
                      <option key={tpl.id} value={tpl.id}>
                        {tpl.name} ({tpl.category})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="lp-desc"
                    className="block text-xs font-semibold text-[#1F1B29] mb-1.5"
                  >
                    Short Description
                  </label>
                  <input
                    id="lp-desc"
                    type="text"
                    value={siteDesc}
                    onChange={(e) => setSiteDesc(e.target.value)}
                    placeholder="Product launch page with responsive sections and contact form"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DDD5EA] rounded-lg focus:outline-none focus:border-[#6D28D9]"
                  />
                </div>

                {formError && (
                  <p className="text-xs font-medium text-[#BE185D]" role="alert">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-50 text-white transition-colors cursor-pointer"
                >
                  {submitting ? 'Creating Local Project...' : 'Launch Visual Editor'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>

            {/* Right: Attributable Proof & Local-First Checklist */}
            <div className="lg:col-span-6 space-y-8 lg:pt-2">
              <div>
                <h3 className="text-lg font-bold text-[#1F1B29]">
                  Built for designers and engineers who care about output
                </h3>
                <ul className="mt-4 space-y-3 text-sm text-[#5D556E]">
                  {[
                    'Plain local JSON project storage with instant snapshot backups and restore',
                    'Real Flexbox and CSS Grid controls with clean generated stylesheets',
                    'Built-in Navigation Builder with dropdowns and client-validated Form Builder',
                    'Exported ZIP bundles run directly in any browser without SiteForge',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#6D28D9] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-6 rounded-2xl bg-white border border-[#E6E0F0]">
                <p className="text-sm text-[#1F1B29] leading-relaxed">
                  &ldquo;We replaced a slow multi-week handoff between Figma and static site
                  templates with SiteForge. Our design team ships responsive product launch pages in
                  under a day, and engineering receives clean, readable HTML and CSS with zero
                  third-party bloat.&rdquo;
                </p>
                <div className="mt-5 flex items-center gap-3.5">
                  <img
                    src={GENERATED_IMAGES.avatarDirector}
                    alt="Clara Lindholm, Creative Director at Nordik Atelier"
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 rounded-full object-cover border border-[#E6E0F0]"
                  />
                  <div>
                    <div className="text-sm font-bold text-[#1F1B29]">Clara Lindholm</div>
                    <div className="text-xs text-[#5D556E]">
                      Creative Director · Nordik Atelier, Zurich
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="bg-[#FAF9FC] border-t border-[#E6E0F0] py-10">
        <div className="max-w-[1200px] mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5D556E]">
          <div className="font-bold text-sm text-[#1F1B29]" style={{ fontFamily: 'var(--font-display)' }}>
            SiteForge
          </div>
          <div className="flex items-center gap-6">
            <a href="#capabilities" className="hover:text-[#1F1B29]">
              Capabilities
            </a>
            <a href="#templates" className="hover:text-[#1F1B29]">
              Templates
            </a>
            <a href="#export" className="hover:text-[#1F1B29]">
              Export
            </a>
            <button
              type="button"
              onClick={onOpenDashboard}
              className="hover:text-[#1F1B29] cursor-pointer"
            >
              Workspace
            </button>
          </div>
          <div>Local-First Visual Website Builder · Zero Database</div>
        </div>
      </footer>
    </div>
  );
};
