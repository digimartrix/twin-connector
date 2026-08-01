// Landing Page — Premium Enterprise Design (No AI-like patterns, logical flow, rich sections)
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, ChevronRight, ShieldCheck, Sparkles, Code, Palette, TrendingUp, BarChart3,
  UserCheck, BrainCircuit, Network, LineChart, Target, Building2, CheckCircle2, Star,
  HelpCircle, ChevronDown, Award, Users, Layers, ExternalLink
} from 'lucide-react';
import Button from '../components/Button';
import VerifiedBadge from '../components/VerifiedBadge';
import logoImg from '../assets/logo.png';

const IMPACT_STATS = [
  { label: 'Dual-Signed Verification', value: '100%', sub: 'Mentor + Business sign-off' },
  { label: 'Commercial Tracks', value: '4 Major', sub: 'Tech, Design, Growth, Data' },
  { label: 'Industry Mentors', value: 'Active', sub: 'From Google, Meta, Top Startups' },
  { label: 'Graduate Employability Proof', value: 'Verified', sub: 'Outcome-based records' },
];

const STEPS = [
  {
    num: '01',
    title: 'Select Specialization Track & Match Mentor',
    desc: 'Choose from Tech, Design, Marketing, or Data. Get matched 1-on-1 with an experienced industry mentor who sets your monthly objectives.',
    badge: 'Step 1 · Guidance',
    icon: UserCheck,
    color: '#0052FF',
  },
  {
    num: '02',
    title: 'Execute Real Commercial Briefs',
    desc: 'Work on actual project deliverables posted by verified startups and businesses — not artificial classroom exercises.',
    badge: 'Step 2 · Execution',
    icon: Code,
    color: '#00C49F',
  },
  {
    num: '03',
    title: 'Receive Dual-Verified Endorsement',
    desc: 'Both the business manager and your mentor review and sign off on your deliverable, publishing a permanent verified record.',
    badge: 'Step 3 · Verification',
    icon: ShieldCheck,
    color: '#F59E0B',
  },
];

const TRACKS = [
  {
    name: 'Tech / Web Development',
    accent: '#0052FF',
    desc: 'Production web apps, micro-services, APIs, and cloud infrastructure for verified businesses.',
    icon: Code,
    skills: ['React', 'Node.js', 'TypeScript', 'Tailwind', 'PostgreSQL'],
    sampleProject: 'Customer SaaS Analytics Portal · Nova Labs',
  },
  {
    name: 'Design / UI-UX',
    accent: '#00C49F',
    desc: 'Spatial user interfaces, design token systems, wireframes, and prototype handoffs.',
    icon: Palette,
    skills: ['Figma', 'Design Systems', 'User Research', 'Prototyping'],
    sampleProject: 'Design System & UI Kit · Nexus Digital',
  },
  {
    name: 'Marketing / Business Growth',
    accent: '#F59E0B',
    desc: 'Performance marketing, growth funnels, content strategies, and measured campaigns.',
    icon: TrendingUp,
    skills: ['Growth Loops', 'SEO Analytics', 'Conversion Funnels'],
    sampleProject: 'User Retention Engine · GrowthMetrics Inc.',
  },
  {
    name: 'Data / Analytics',
    accent: '#8B5CF6',
    desc: 'Quantitative data pipelines, real-time analytics dashboards, and SQL metric models.',
    icon: BarChart3,
    skills: ['Python', 'PostgreSQL', 'SQL', 'Data Dashboards'],
    sampleProject: 'E-Commerce Telemetry Engine · Apex Analytics',
  },
];

const FAQS = [
  {
    q: 'How does Twin Connect differ from traditional job boards or online courses?',
    a: 'Traditional job boards list claims on resumes. Online courses issue completion certificates. Twin Connect is an outcome engine: you work on real project briefs for real businesses under the guidance of an industry mentor. Your profile features dual sign-offs from both the business manager and mentor.',
  },
  {
    q: 'What is Dual Verification?',
    a: 'Dual Verification means your work is reviewed and signed off twice: first by the business owner who validates that the project met commercial requirements, and second by your industry mentor who verifies code quality, design standards, or analytical rigor.',
  },
  {
    q: 'Who are the industry mentors on Twin Connect?',
    a: 'Our mentors are senior engineers, product designers, data leaders, and growth managers working at top companies (Google, Meta, Flipkart, startups). They volunteer or consult to guide students and identify top emerging talent.',
  },
  {
    q: 'Is Twin Connect free for college students?',
    a: 'Yes, Phase 1 student enrollment, mentor matching, track guidance, and commercial project submissions are completely free for verified college students.',
  },
];

export default function Landing() {
  const [openFaq, setOpenFaq] = useState(null);

  function toggleFaq(idx) {
    setOpenFaq(openFaq === idx ? null : idx);
  }

  return (
    <div className="min-h-screen bg-[#070C18] text-white font-ui selection:bg-[#00C49F] selection:text-[#070C18]">
      {/* ── Header ────────────────────────────────── */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#070C18]/95 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative p-1 rounded-2xl bg-gradient-to-tr from-[#3B82F6]/20 to-[#10B981]/20 border border-white/10 group-hover:border-[#10B981]/50 group-hover:shadow-[0_0_20px_rgba(16,185,129,0.35)] transition-all duration-300">
              <img
                src={logoImg}
                alt="Twin Connect Emblem"
                className="w-8 h-8 object-contain group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-display font-extrabold text-[17px] tracking-tight leading-none text-white group-hover:text-[#10B981] transition-colors">
                TWIN<span className="text-[#10B981]">CONNECT</span>
              </span>
              <span className="text-[9px] font-mono text-slate-400 tracking-wider mt-0.5">
                DIGIMARTRIX · KRISHNAGIRI TN
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-[13.5px] font-medium text-slate-300">
            <a href="#how-it-works" className="hover:text-[#00C49F] transition-colors">How It Works</a>
            <a href="#tracks" className="hover:text-[#00C49F] transition-colors">Career Tracks</a>
            <a href="#employers" className="hover:text-[#00C49F] transition-colors">For Businesses</a>
            <a href="#faq" className="hover:text-[#00C49F] transition-colors">FAQ</a>
          </nav>

          <div className="flex items-center gap-3">
            <Link to="/auth?mode=login">
              <Button variant="ghost" size="sm">Sign in</Button>
            </Link>
            <Link to="/auth">
              <Button size="sm" icon={<ArrowRight size={14} />}>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* ── Hero Section ──────────────────────────── */}
      <section className="pt-32 pb-20 px-6 border-b border-white/10">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#00C49F] bg-[#00C49F]/10 border border-[#00C49F]/30 px-4 py-1.5 rounded-full">
              <Sparkles size={14} className="text-[#F59E0B]" />
              <span>CONNECTING STUDENTS. CREATING FUTURES.</span>
            </div>

            <h1 className="font-display font-bold text-white tracking-tight leading-[1.15]" style={{ fontSize: 'clamp(36px, 4.5vw, 54px)' }}>
              Transform your degree into <span className="text-[#00C49F]">dual-verified</span> proof of applied skill.
            </h1>

            <p className="text-[16.5px] text-slate-300 leading-relaxed max-w-xl">
              Twin Connect pairs college students with named industry mentors and real commercial project work from businesses. Replace unverified resume claims with dual-signed proof.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link to="/auth">
                <Button size="lg" icon={<ArrowRight size={16} />}>
                  Explore Career Tracks
                </Button>
              </Link>
              <Link to="/auth?role=business">
                <Button variant="gold" size="lg">
                  Hire Verified Talent
                </Button>
              </Link>
            </div>

            <div className="pt-6 flex items-center gap-6 text-xs text-slate-400 font-mono">
              <span className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-[#F59E0B]" /> 100% Dual Verification
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-[#00C49F]" /> Zero Resume Inflation
              </span>
            </div>
          </div>

          {/* Hero Visual Card */}
          <div className="lg:col-span-5">
            <div className="bg-[#0E1626] border border-white/10 rounded-3xl p-7 shadow-2xl space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#0052FF]/20 border border-[#0052FF]/40 flex items-center justify-center font-bold text-[#0052FF]">
                    VS
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Vikram Selvan</h3>
                    <p className="text-xs text-slate-400">PSG College of Technology</p>
                  </div>
                </div>
                <VerifiedBadge size="sm" />
              </div>

              <div className="bg-[#070C18] rounded-2xl p-4 border border-white/5 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">Customer SaaS Analytics Portal</span>
                  <span className="text-[#00C49F] font-mono font-bold">5.0 ★</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  "Delivered clean API code and responsive UI ahead of deadline." — Nova Labs
                </p>
                <div className="pt-2 flex items-center justify-between text-[11px] font-mono text-slate-400 border-t border-white/5">
                  <span>Mentor: Priya K. (Google)</span>
                  <span className="text-[#0052FF] font-bold">Signed ✓</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Impact Benchmarks ─────────────────────── */}
      <section className="py-12 border-b border-white/10 bg-[#0A101D]">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6">
          {IMPACT_STATS.map((stat, idx) => (
            <div key={idx} className="space-y-1">
              <p className="text-2xl sm:text-3xl font-bold font-mono text-white">{stat.value}</p>
              <p className="text-xs font-bold text-[#00C49F]">{stat.label}</p>
              <p className="text-[11px] text-slate-400">{stat.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── How Dual Verification Works (Logical Flow) ───────────── */}
      <section id="how-it-works" className="py-20 px-6 border-b border-white/10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-mono font-bold text-[#0052FF] bg-[#0052FF]/10 px-3.5 py-1.5 rounded-full border border-[#0052FF]/30">
              LOGICAL 3-STEP ENGINE
            </span>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-white">
              How Dual Verification Works
            </h2>
            <p className="text-slate-400 text-sm">
              We bridge the gap between classroom degrees and industry trust in three clear steps.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.num} className="bg-[#0E1626] border border-white/10 rounded-3xl p-7 space-y-4 relative">
                  <div className="flex items-center justify-between">
                    <span className="text-3xl font-bold font-mono text-slate-500">{step.num}</span>
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: `${step.color}20`, color: step.color }}
                    >
                      <Icon size={20} />
                    </div>
                  </div>

                  <span
                    className="inline-block text-[11px] font-mono font-bold px-3 py-1 rounded-full border"
                    style={{ backgroundColor: `${step.color}15`, borderColor: `${step.color}40`, color: step.color }}
                  >
                    {step.badge}
                  </span>

                  <h3 className="text-lg font-bold text-white">{step.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Specialized Career Tracks ───────────────────────────── */}
      <section id="tracks" className="py-20 px-6 border-b border-white/10 bg-[#0A101D]">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <span className="text-xs font-mono font-bold text-[#00C49F] bg-[#00C49F]/10 px-3.5 py-1.5 rounded-full border border-[#00C49F]/30">
                CURATED SPECIALIZATIONS
              </span>
              <h2 className="font-display font-bold text-3xl text-white mt-3">
                Explore Specialized Career Tracks
              </h2>
            </div>
            <p className="text-xs text-slate-400 max-w-md">
              Select your focus area to access track-specific industry mentors and real commercial project briefs.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {TRACKS.map((track) => {
              const Icon = track.icon;
              return (
                <div key={track.name} className="bg-[#0E1626] border border-white/10 rounded-3xl p-7 flex flex-col justify-between space-y-6">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: `${track.accent}20`, color: track.accent }}
                      >
                        <Icon size={20} />
                      </div>
                      <span className="text-[11px] font-mono text-slate-400">Sample: {track.sampleProject}</span>
                    </div>

                    <h3 className="text-xl font-bold text-white">{track.name}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{track.desc}</p>
                  </div>

                  <div className="space-y-4 pt-4 border-t border-white/10">
                    <div className="flex flex-wrap gap-1.5">
                      {track.skills.map(s => (
                        <span key={s} className="text-[11px] px-3 py-1 rounded-full bg-[#070C18] text-slate-300 border border-white/10 font-medium">
                          {s}
                        </span>
                      ))}
                    </div>

                    <Link to={`/auth?track=${encodeURIComponent(track.name)}`} className="inline-flex items-center gap-1.5 text-xs font-bold" style={{ color: track.accent }}>
                      <span>Enroll in Track Briefs</span>
                      <ChevronRight size={14} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Business & Hiring Managers Value ────────────────────── */}
      <section id="employers" className="py-20 px-6 border-b border-white/10">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-5">
            <span className="text-xs font-mono font-bold text-[#F59E0B] bg-[#F59E0B]/10 px-3.5 py-1.5 rounded-full border border-[#F59E0B]/30">
              FOR BUSINESSES & STARTUPS
            </span>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-white">
              Post real project work. Receive dual-endorsed deliverables.
            </h2>
            <p className="text-slate-300 text-sm leading-relaxed">
              Businesses get high-quality project tasks completed by motivated college talent, guided and code-reviewed by experienced industry mentors.
            </p>

            <div className="space-y-3 pt-2">
              {[
                'Zero cost setup for early-stage startups & verified businesses',
                'Dual review ensures deliverables meet commercial production standards',
                'Identify and recruit top-performing students before graduation',
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-3 text-xs text-slate-200">
                  <CheckCircle2 size={16} className="text-[#00C49F] flex-shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="pt-4">
              <Link to="/auth?role=business">
                <Button variant="gold" size="lg">
                  Post Commercial Project Brief
                </Button>
              </Link>
            </div>
          </div>

          <div className="bg-[#0E1626] border border-white/10 rounded-3xl p-8 space-y-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Building2 size={20} className="text-[#0052FF]" /> Employer Value Comparison
            </h3>

            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-[#070C18] border border-red-500/20">
                <p className="text-xs font-bold text-red-400 mb-1">Traditional Job Boards</p>
                <p className="text-xs text-slate-400">Self-written resumes, unverified claims, 90% applicant filtering noise.</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#070C18] border border-[#00C49F]/30">
                <p className="text-xs font-bold text-[#00C49F] mb-1">Twin Connect Outcome Engine</p>
                <p className="text-xs text-slate-300">Actual production code/designs + 5.0★ business rating + signed mentor endorsement.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ Section ─────────────────────────────────────────── */}
      <section id="faq" className="py-20 px-6 border-b border-white/10 bg-[#0A101D]">
        <div className="max-w-4xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <span className="text-xs font-mono font-bold text-[#0052FF] bg-[#0052FF]/10 px-3.5 py-1.5 rounded-full border border-[#0052FF]/30">
              FREQUENTLY ASKED QUESTIONS
            </span>
            <h2 className="font-display font-bold text-3xl text-white">Everything you need to know</h2>
          </div>

          <div className="space-y-4">
            {FAQS.map((faq, idx) => (
              <div key={idx} className="bg-[#0E1626] border border-white/10 rounded-2xl overflow-hidden">
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 font-bold text-sm text-white hover:text-[#00C49F] transition-colors cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <ChevronDown size={18} className={`transition-transform ${openFaq === idx ? 'rotate-180 text-[#00C49F]' : 'text-slate-500'}`} />
                </button>
                {openFaq === idx && (
                  <div className="px-5 pb-5 text-xs text-slate-300 leading-relaxed border-t border-white/5 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer CTA ──────────────────────────────────────────── */}
      <footer className="py-16 px-6 bg-[#070C18]">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <img src={logoImg} alt="Twin Connect Emblem" className="w-8 h-8 object-contain" />
            <span className="font-display font-bold text-white text-[16px]">TWIN CONNECT</span>
            <span className="text-slate-500 text-[12px] font-mono">| DigiMartrix TN</span>
          </div>

          <p className="text-slate-400 text-[13px]">
            Connecting Students. Creating Futures. © 2026
          </p>
        </div>
      </footer>
    </div>
  );
}
