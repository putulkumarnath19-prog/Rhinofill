import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  FileCheck2,
  LayoutDashboard,
  Play,
  Puzzle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { ExamPresetKey, VaultData } from '../types/vault';
import { RhinoHeroIllustration, RhinoStepOval } from './RhinoLogo';

interface HomeViewProps {
  vault: VaultData;
  onNavigate: (
    tab: 'home' | 'dashboard' | 'vault' | 'resizer' | 'simulator' | 'extension'
  ) => void;
  onOpenPreset: (preset: ExamPresetKey) => void;
  onLoadSample: () => void;
}

export function HomeView({ vault, onNavigate, onOpenPreset, onLoadSample }: HomeViewProps) {
  const filledCount = Object.values(vault.profile).filter((v) => v.trim().length > 0).length;
  const docsCount = [
    vault.documents.passportPhoto,
    vault.documents.signature,
    vault.documents.marksheet,
  ].filter(Boolean).length;

  const reasons = [
    {
      icon: ShieldCheck,
      title: '100% On-Device Privacy',
      description:
        'Your Aadhaar, marksheets, photos, and signature stay strictly inside your browser with optional 4-digit PIN lock and AES-GCM encrypted backups.',
      cta: 'Open Vault',
      action: () => onNavigate('vault'),
    },
    {
      icon: FileCheck2,
      title: 'Assam Exam Auto-Resizer',
      description:
        'Instant Canvas calibration for APSC CCE, SLPRB Assam Police, ADRE, NEET UG, SSC, and UPSC exact pixel dimensions and strict KB bounds.',
      cta: 'Resize Photos',
      action: () => onNavigate('resizer'),
    },
    {
      icon: Puzzle,
      title: 'Works On Other Websites',
      description:
        'Drag the live RHINO Bookmarklet or install the Manifest V3 Browser Extension to autofill real government portals in one comfortable click.',
      cta: 'Get Extension',
      action: () => onNavigate('extension'),
    },
  ];

  const steps = [
    {
      num: '01.',
      title: 'Save Your Profile Once',
      desc: 'Enter personal & SEBA/AHSEC/CBSE academic details plus master photo and signature.',
      action: () => onNavigate('vault'),
    },
    {
      num: '02.',
      title: 'Pick An Assam or Exam Preset',
      desc: 'RHINO formats your photo & signature strictly inside the required KB limits.',
      action: () => onNavigate('resizer'),
    },
    {
      num: '03.',
      title: 'Autofill Any Portal Site',
      desc: 'Run the Simulator or click the RHINO Extension on APSC, SLPRB, NEET & SSC sites.',
      action: () => onNavigate('extension'),
    },
  ];

  const popularPortals: {
    preset: ExamPresetKey;
    title: string;
    subtitle: string;
    badge: string;
    desc: string;
  }[] = [
    {
      preset: 'apsc',
      title: 'APSC CCE & Assam State',
      subtitle: 'apscrecruitment.in',
      badge: 'Assam',
      desc: 'Passport photo 210×270 px (20–50 KB) and signature 180×60 px (10–30 KB) ready for Assam PSC forms.',
    },
    {
      preset: 'slprb',
      title: 'SLPRB Assam Police',
      subtitle: 'slprbassam.in',
      badge: 'Assam',
      desc: 'Auto-calibrated 320×400 px color photo (10–45 KB) and crisp signature (5–30 KB) for police recruitment.',
    },
    {
      preset: 'adre',
      title: 'ADRE Grade III & IV',
      subtitle: 'site.sebaonline.org',
      badge: 'Assam',
      desc: 'One-click ready 200×250 px photograph (15–100 KB) and 150×60 px signature for Assam Direct Recruitment.',
    },
    {
      preset: 'neet',
      title: 'NEET UG (NTA)',
      subtitle: 'examinationservices.nic.in',
      badge: 'National',
      desc: 'Passport photo, 4×6 postcard portrait, and running-hand signature formatted strictly for NTA portals.',
    },
    {
      preset: 'ssc_upsc',
      title: 'SSC & UPSC Portals',
      subtitle: 'ssc.gov.in',
      badge: 'National',
      desc: 'Strict 3.5×4.5 cm (275×354 px, 20–50 KB) photo and 140×60 px (10–20 KB) signature calibration.',
    },
    {
      preset: 'assam_custom',
      title: 'Any Custom Portal',
      subtitle: 'DHS, DME, Gauhati Univ & more',
      badge: 'Custom',
      desc: 'Adjust exact width, height, and maximum KB sliders to match any state or university application form.',
    },
  ];

  return (
    <div className="bg-white">
      {/* HERO SECTION — Deep Forest Teal matching the reference layout */}
      <section className="relative bg-[#214443] text-white pt-10 pb-20 sm:pt-14 sm:pb-28">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
          {/* Left Copy Column */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-white/85">
              <span className="text-[#F2AC29]">★ ★ ★ ★ ★</span>
              <span>Built for Assam Applicants · 100% On-Device</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-extrabold leading-[1.08] tracking-tight text-balance">
              Because Assam Forms Are Complicated Enough.
            </h1>

            <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-xl">
              Meet <strong className="text-white font-semibold">RHINO</strong> — your comfortable,
              all-in-one Assam exam vault, automatic image resizer, and cross-website autofill
              extension for APSC, SLPRB, ADRE, NEET, SSC &amp; UPSC portals.
            </p>

            {/* Primary CTA Buttons matching photo */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="min-h-[48px] px-5 py-3 rounded-full bg-[#132928] hover:bg-[#0D1E1D] border border-white/15 text-white text-sm font-semibold inline-flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <LayoutDashboard className="h-4 w-4 text-[#F2AC29]" />
                <span>Open Dashboard</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (filledCount === 0 && docsCount === 0) onLoadSample();
                  onNavigate('simulator');
                }}
                className="min-h-[48px] px-3 py-2 rounded-full text-white hover:text-[#F2AC29] text-sm font-semibold inline-flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <span className="h-10 w-10 rounded-full bg-[#F2AC29] text-[#183231] flex items-center justify-center shrink-0">
                  <Play className="h-4 w-4 fill-current ml-0.5" />
                </span>
                <span>Try Live Demo</span>
              </button>
            </div>

            {/* Quiet Sample Data helper if empty */}
            {filledCount === 0 && docsCount === 0 && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={onLoadSample}
                  className="text-xs font-medium text-[#F2AC29] hover:text-[#ffd275] inline-flex items-center gap-1.5 underline underline-offset-4 cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>New here? Load sample Assam student data in 1 click</span>
                </button>
              </div>
            )}

            {/* 3 Hero Stats matching reference */}
            <div className="pt-4 grid grid-cols-3 gap-4 max-w-md border-t border-white/15">
              <div className="pt-3 pr-2 border-r border-white/15">
                <p className="font-display text-2xl sm:text-3xl font-bold tabular-nums">
                  {filledCount > 0 ? `${filledCount}/19` : '19+'}
                </p>
                <p className="text-[11px] sm:text-xs text-white/70 mt-0.5">
                  {filledCount > 0 ? 'Vault fields saved' : 'Local vault fields'}
                </p>
              </div>
              <div className="pt-3 pr-2 border-r border-white/15">
                <p className="font-display text-2xl sm:text-3xl font-bold tabular-nums">6+</p>
                <p className="text-[11px] sm:text-xs text-white/70 mt-0.5">
                  Assam &amp; exam presets
                </p>
              </div>
              <div className="pt-3">
                <p className="font-display text-2xl sm:text-3xl font-bold tabular-nums">0 KB</p>
                <p className="text-[11px] sm:text-xs text-white/70 mt-0.5">
                  Uploaded to servers
                </p>
              </div>
            </div>
          </div>

          {/* Right Kaziranga Rhino Visual Column */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <RhinoHeroIllustration />
          </div>
        </div>

        {/* Signature Curved Bottom Notch Dip matching the reference screenshot */}
        <div className="pointer-events-none absolute -bottom-[1px] left-0 right-0 overflow-hidden leading-none">
          <svg
            viewBox="0 0 1440 100"
            preserveAspectRatio="none"
            className="w-full h-[64px] sm:h-[82px]"
            aria-hidden="true"
          >
            {/* Outer subtle gray halo ring */}
            <path
              d="M0,40 L590,40 C630,40 650,94 720,94 C790,94 810,40 850,40 L1440,40 L1440,100 L0,100 Z"
              fill="#FFFFFF"
            />
            <path
              d="M0,40 L590,40 C630,40 650,94 720,94 C790,94 810,40 850,40 L1440,40"
              fill="none"
              stroke="#D5E2E1"
              strokeWidth="12"
              strokeOpacity="0.65"
            />
          </svg>
        </div>

        {/* Down Arrow inside the notch */}
        <a
          href="#rhino-reasons"
          aria-label="Scroll to features"
          className="hidden sm:flex absolute bottom-3 left-1/2 -translate-x-1/2 h-9 w-9 rounded-full bg-[#214443] text-white items-center justify-center hover:bg-[#183231] transition-colors z-10"
        >
          <ChevronDown className="h-4 w-4" />
        </a>
      </section>

      {/* SECTION 2: 3 REASONS TO CHOOSE RHINO — Signature diagonal corner-bracket cards */}
      <section id="rhino-reasons" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[#162B2A] tracking-tight text-balance">
            3 Reasons To Choose RHINO
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#536867]">
            Simple, calm, and dependable tools crafted for students and job seekers across Assam.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7 lg:gap-8">
          {reasons.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className="rhino-corner-card p-7 sm:p-8 flex flex-col justify-between gap-6"
              >
                <div className="space-y-5">
                  <div className="h-14 w-14 rounded-2xl bg-[#214443] text-white flex items-center justify-center">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="space-y-2.5">
                    <h3 className="font-display text-lg font-bold text-[#162B2A]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#536867] leading-relaxed">{item.description}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={item.action}
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#162B2A] hover:text-[#214443] group cursor-pointer w-fit"
                >
                  <span>{item.cta}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* SECTION 3: 3 SIMPLE STEPS + CENTER OVAL + VERTICAL STATS */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-20">
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[#162B2A] tracking-tight text-balance">
            Follow These 3 Simple Steps to Apply Faster!
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left: 3 Numbered Steps */}
          <div className="lg:col-span-4 space-y-6">
            {steps.map((step) => (
              <div
                key={step.num}
                className="border-t border-slate-200 pt-5 flex items-start justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-xs font-semibold text-[#536867]">
                      {step.num}
                    </span>
                    <h3 className="font-display text-lg font-bold text-[#162B2A] leading-snug">
                      {step.title}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-[#536867] pl-7 leading-relaxed">
                    {step.desc}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={step.action}
                  aria-label={step.title}
                  className="h-9 w-9 rounded-full bg-[#214443] hover:bg-[#F2AC29] text-white hover:text-[#183231] flex items-center justify-center shrink-0 transition-colors cursor-pointer mt-1"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Center: Vertical Oval Kaziranga Rhino Showcase */}
          <div className="lg:col-span-5 flex justify-center py-2">
            <RhinoStepOval />
          </div>

          {/* Right: 4 Clean Stacked Metrics matching the reference */}
          <div className="lg:col-span-3 flex flex-row flex-wrap lg:flex-col justify-around lg:justify-center gap-6 lg:gap-8 text-center lg:text-right">
            <div>
              <p className="font-display text-3xl sm:text-4xl font-extrabold text-[#162B2A] tabular-nums">
                34
              </p>
              <p className="text-xs text-[#536867] mt-1">Assam Districts Supported</p>
            </div>
            <div>
              <p className="font-display text-3xl sm:text-4xl font-extrabold text-[#162B2A] tabular-nums">
                6+
              </p>
              <p className="text-xs text-[#536867] mt-1">Exam Photo Presets</p>
            </div>
            <div>
              <p className="font-display text-3xl sm:text-4xl font-extrabold text-[#162B2A] tabular-nums">
                0.4s
              </p>
              <p className="text-xs text-[#536867] mt-1">One-Click Autofill Speed</p>
            </div>
            <div>
              <p className="font-display text-3xl sm:text-4xl font-extrabold text-[#162B2A] tabular-nums">
                100%
              </p>
              <p className="text-xs text-[#536867] mt-1">Private Browser Storage</p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: POPULAR ASSAM & EXAM PORTALS (Dark Forest Teal Band) */}
      <section className="bg-[#214443] text-white py-16 sm:py-20 mt-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-balance">
              Popular Assam &amp; Exam Portals
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-white/75">
              Click any portal below to immediately open the Canvas resizer with its exact pixel &amp; KB constraints.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {popularPortals.map((portal) => (
              <button
                key={portal.preset}
                type="button"
                onClick={() => onOpenPreset(portal.preset)}
                className="text-left rounded-2xl border border-white/15 bg-white/[0.06] hover:bg-white/[0.12] hover:border-[#F2AC29]/60 p-6 transition-all flex flex-col justify-between gap-4 cursor-pointer group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono text-[#F2AC29]">{portal.badge} Preset</span>
                    <span className="text-[11px] text-white/60 font-mono truncate">
                      {portal.subtitle}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-white">{portal.title}</h3>
                  <p className="text-xs sm:text-sm text-white/75 leading-relaxed">{portal.desc}</p>
                </div>

                <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#F2AC29] group-hover:translate-x-0.5 transition-transform">
                  <span>Open Preset</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
