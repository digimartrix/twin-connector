import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, ChevronRight, ShieldCheck, Code2, Palette, TrendingUp, BarChart3,
  UserCheck, Building2, CheckCircle2, ChevronDown, Terminal, GitBranch, FileCheck2
} from 'lucide-react';
import Button from '../components/Button';
import VerificationGraph from '../components/VerificationGraph';
import logoImg from '../assets/logo.png';

function useReveal(threshold = 0.15) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, visible];
}

const IMPACT_STATS = [
  { label: 'Verification Standard', value: '2-Step', sub: 'Business + Mentor sign-off' },
  { label: 'Commercial Tracks', value: '04', sub: 'Engineering, Design, Growth, Data' },
  { label: 'Credential Format', value: 'Public URL', sub: 'Inspectable deliverables & reviews' },
  { label: 'Student Enrollment', value: 'Free', sub: 'Free for verified students worldwide' },
];

const STEPS = [
  {
    num: '01',
    title: 'Match with an Industry Mentor',
    desc: 'Pick your specialization track and pair with a practicing engineer, designer, or analyst who sets your technical milestones.',
    badge: 'GUIDANCE',
    icon: UserCheck,
  },
  {
    num: '02',
    title: 'Ship Real Commercial Briefs',
    desc: 'Apply to scoped production briefs posted by verified startups and businesses — never synthetic classroom prompts.',
    badge: 'EXECUTION',
    icon: Code2,
  },
  {
    num: '03',
    title: 'Earn Dual-Signed Proof',
    desc: 'Both the hiring business and your mentor audit and sign your submission, publishing a permanent, verifiable portfolio record.',
    badge: 'VERIFICATION',
    icon: ShieldCheck,
  },
];

const TRACKS = [
  {
    id: 'tech',
    name: 'Tech / Web Development',
    short: 'Full-Stack & APIs',
    desc: 'Production web apps, REST/GraphQL services, database schemas, and cloud deployments for verified startups.',
    icon: Code2,
    skills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'Tailwind CSS'],
    sampleProject: 'Sample: Customer SaaS Analytics Portal',
    company: 'Verified Business Brief',
    deliverable: 'Auth RBAC + Telemetry API + Responsive Dashboard',
    timeline: '2–3 Weeks',
  },
  {
    id: 'design',
    name: 'Design / UI-UX',
    short: 'Product & Systems',
    desc: 'Design token architectures, high-craft product interfaces, user flows, and developer-ready Figma handoffs.',
    icon: Palette,
    skills: ['Figma', 'Design Systems', 'Prototyping', 'User Research'],
    sampleProject: 'Sample: Onboarding Flow & Component Kit',
    company: 'Verified Business Brief',
    deliverable: 'Component Library + Interactive Prototype',
    timeline: '2 Weeks',
  },
  {
    id: 'growth',
    name: 'Marketing / Business Growth',
    short: 'Acquisition & Funnels',
    desc: 'Performance marketing audits, conversion funnel experiments, SEO architecture, and retention playbooks.',
    icon: TrendingUp,
    skills: ['Growth Loops', 'SEO Analytics', 'Conversion Funnels', 'Copywriting'],
    sampleProject: 'Sample: B2B Activation Funnel Audit',
    company: 'Verified Business Brief',
    deliverable: 'Funnel Telemetry Report + Landing Copy Overhaul',
    timeline: '2 Weeks',
  },
  {
    id: 'data',
    name: 'Data / Analytics',
    short: 'SQL & Pipelines',
    desc: 'Quantitative data pipelines, cohort retention models, SQL metric layers, and executive BI dashboards.',
    icon: BarChart3,
    skills: ['Python', 'PostgreSQL', 'SQL', 'Data Dashboards'],
    sampleProject: 'Sample: Cohort Retention Telemetry Engine',
    company: 'Verified Business Brief',
    deliverable: 'Automated ETL Script + Retention Dashboard',
    timeline: '2–3 Weeks',
  },
];

const FAQS = [
  {
    q: 'How does Twin Connect differ from job boards or online courses?',
    a: 'Job boards aggregate unverified resume claims, and courses issue passive completion certificates. Twin Connect is an outcome ledger: students ship real commercial deliverables under a practicing mentor, and both the business and mentor sign off on the result.',
  },
  {
    q: 'What does Dual Verification actually verify?',
    a: 'Every completed submission requires two independent sign-offs: the business manager rates commercial utility and delivery, while the industry mentor audits technical quality, architecture, and execution standards.',
  },
  {
    q: 'Who are the mentors on Twin Connect?',
    a: 'Mentors are practicing engineers, product designers, data leads, and growth operators at established tech companies and startups who review student work and surface top emerging talent.',
  },
  {
    q: 'Is Twin Connect free for college students?',
    a: 'Yes. Track enrollment, mentor pairing, commercial brief applications, and public dual-verified portfolios are free for verified college students.',
  },
];

export default function Landing() {
  const [openFaq, setOpenFaq] = useState(0);
  const [selectedTrackIdx, setSelectedTrackIdx] = useState(0);

  const [stepsRef, stepsVisible] = useReveal(0.12);
  const [tracksRef, tracksVisible] = useReveal(0.12);
  const [empRef, empVisible] = useReveal(0.12);
  const [faqRef, faqVisible] = useReveal(0.12);

  const activeTrack = TRACKS[selectedTrackIdx];
  const ActiveTrackIcon = activeTrack.icon;

  return (
    <div className="min-h-screen bg-[#060911] bg-grid text-slate-100 font-ui selection:bg-[#10B981] selection:text-[#060911]">
      {/* ── Header ────────────────────────────────── */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#060911]/90 backdrop-blur-xl border-b border-white/[0.08]">
        <div className="w-full max-w-[1600px] mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <img
              src={logoImg}
              alt="Twin Connect"
              className="w-9 h-9 rounded-full object-contain transition-transform duration-200 group-hover:scale-105"
            />
            <div>
              <span className="font-display font-extrabold text-[18px] tracking-tight leading-none text-white block">
                TWIN<span className="text-[#10B981]">CONNECT</span>
              </span>
              <span className="text-[10px] font-mono text-slate-400 tracking-wide hidden sm:block mt-0.5">
                Prove What You Can Actually Do
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-[13.5px] font-medium text-slate-400">
            <a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a>
            <a href="#tracks" className="hover:text-white transition-colors">Career Tracks</a>
            <a href="#employers" className="hover:text-white transition-colors">For Businesses</a>
            <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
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
      <section className="relative pt-24 pb-14 px-6 border-b border-white/[0.08] bg-radial-spotlight overflow-hidden">
        <div className="w-full max-w-[1600px] mx-auto grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6 animate-fade-up">
            <div className="inline-flex items-center gap-2.5 text-[11px] font-mono font-semibold tracking-wider uppercase text-[#10B981] bg-[#10B981]/10 border border-[#10B981]/25 px-3.5 py-1.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
              <span>Dual-Verified Career Ledger</span>
            </div>

            <h1
              className="font-display font-extrabold text-white tracking-tight leading-[1.08]"
              style={{ fontSize: 'clamp(36px, 4.4vw, 56px)' }}
            >
              Prove what you can <span className="text-[#10B981]">actually ship</span>, not what your resume claims.
            </h1>

            <p className="text-[16px] text-slate-300 leading-relaxed max-w-xl">
              Twin Connect pairs college talent with practicing industry mentors and real commercial project briefs. Every finished deliverable is signed off by both the hiring business and your mentor.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link to="/auth">
                <Button size="lg" icon={<ArrowRight size={16} />}>
                  Explore Career Tracks
                </Button>
              </Link>
              <Link to="/auth?role=business">
                <Button variant="outline" size="lg">
                  Post a Commercial Brief
                </Button>
              </Link>
            </div>

            <div className="pt-4 flex flex-wrap items-center gap-6 text-xs text-slate-400 font-mono">
              <span className="flex items-center gap-2">
                <ShieldCheck size={15} className="text-[#10B981]" /> Business + Mentor Dual Sign-Off
              </span>
              <span className="flex items-center gap-2">
                <GitBranch size={15} className="text-[#3B82F6]" /> Public Inspectable Deliverables
              </span>
            </div>
          </div>

          {/* Interactive SVG Verification Graph */}
          <div className="lg:col-span-6 animate-fade-up" style={{ animationDelay: '120ms' }}>
            <VerificationGraph />
          </div>
        </div>
      </section>

      {/* ── Impact Benchmarks ─────────────────────── */}
      <section className="py-10 border-b border-white/[0.08] bg-[#0C1220]/60">
        <div className="w-full max-w-[1600px] mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
          {IMPACT_STATS.map((stat, idx) => (
            <div key={idx} className="space-y-1 border-l border-white/[0.08] pl-4 first:border-l-0 first:pl-0">
              <p className="text-2xl sm:text-3xl font-extrabold font-mono text-white tracking-tight">{stat.value}</p>
              <p className="text-xs font-semibold text-[#10B981]">{stat.label}</p>
              <p className="text-[11.5px] text-slate-400">{stat.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── How Dual Verification Works ───────────── */}
      <section id="how-it-works" ref={stepsRef} className="py-16 px-6 border-b border-white/[0.08]">
        <div className={`w-full max-w-[1600px] mx-auto reveal-base ${stepsVisible ? 'reveal-visible' : ''}`}>
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div className="space-y-3 max-w-2xl">
              <span className="text-[11px] font-mono font-semibold tracking-wider uppercase text-[#3B82F6]">
                01 / THE VERIFICATION ENGINE
              </span>
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-white tracking-tight">
                How Dual Verification Works
              </h2>
            </div>
            <p className="text-slate-400 text-sm max-w-md">
              Three accountable checkpoints that turn student effort into employer-trusted proof.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-10 relative">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="pt-6 border-t border-white/[0.14] flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-slate-300 tracking-widest">
                        {step.num} · {step.badge}
                      </span>
                      <Icon size={18} className="text-[#3B82F6]" />
                    </div>

                    <h3 className="text-lg font-bold text-white">{step.title}</h3>
                    <p className="text-[13.5px] text-slate-300 leading-relaxed">{step.desc}</p>
                  </div>

                  <p className="text-[11px] font-mono text-[#10B981]">
                    Checkpoint {step.num} · Required for Credential
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Interactive Career Tracks Explorer ────── */}
      <section id="tracks" ref={tracksRef} className="py-16 px-6 border-b border-white/[0.08] bg-[#0C1220]/40">
        <div className={`w-full max-w-[1600px] mx-auto reveal-base ${tracksVisible ? 'reveal-visible' : ''}`}>
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div className="space-y-2">
              <span className="text-[11px] font-mono font-semibold tracking-wider uppercase text-[#10B981]">
                02 / SPECIALIZATION TRACKS
              </span>
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-white tracking-tight">
                Inspect Live Career Tracks
              </h2>
            </div>
            <p className="text-xs text-slate-400 max-w-md">
              Select a track to inspect its real-world brief scope, target stack, and commercial deliverable format.
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Track Selector */}
            <div className="lg:col-span-5 space-y-3">
              {TRACKS.map((track, idx) => {
                const Icon = track.icon;
                const active = idx === selectedTrackIdx;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => setSelectedTrackIdx(idx)}
                    className={`w-full text-left p-5 rounded-2xl border transition-all duration-200 cursor-pointer flex items-center justify-between gap-4 ${
                      active
                        ? 'bg-[#111A2E] border-[#2563EB]/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_12px_30px_-12px_rgba(37,99,235,0.3)]'
                        : 'bg-[#0C1220] border-white/[0.07] hover:border-white/20 hover:bg-[#111A2E]/60'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-colors ${
                          active
                            ? 'bg-[#2563EB]/20 border-[#2563EB]/50 text-[#3B82F6]'
                            : 'bg-white/[0.04] border-white/[0.08] text-slate-400'
                        }`}
                      >
                        <Icon size={18} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">{track.name}</p>
                        <p className="text-xs text-slate-400">{track.short}</p>
                      </div>
                    </div>
                    <ChevronRight
                      size={16}
                      className={`transition-transform duration-200 ${active ? 'text-[#3B82F6] translate-x-0.5' : 'text-slate-600'}`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Right Interactive Brief Inspector */}
            <div className="lg:col-span-7 bg-[#0C1220] border border-white/[0.09] rounded-2xl p-8 flex flex-col justify-between space-y-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
              <div className="space-y-5">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[#10B981]/12 border border-[#10B981]/30 flex items-center justify-center text-[#10B981]">
                      <ActiveTrackIcon size={20} />
                    </div>
                    <div>
                      <span className="text-[11px] font-mono text-[#10B981] uppercase font-semibold">Selected Track</span>
                      <h3 className="text-xl font-bold text-white">{activeTrack.name}</h3>
                    </div>
                  </div>
                  <span className="text-xs font-mono text-slate-300 bg-white/[0.05] border border-white/[0.08] px-3 py-1 rounded-lg">
                    Avg. Sprint: {activeTrack.timeline}
                  </span>
                </div>

                <p className="text-sm text-slate-300 leading-relaxed">{activeTrack.desc}</p>

                {/* Sample Commercial Brief Box */}
                <div className="bg-[#060911] border border-white/[0.08] rounded-xl p-5 space-y-3">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <Terminal size={13} className="text-[#3B82F6]" /> SAMPLE COMMERCIAL BRIEF
                    </span>
                    <span className="text-[#10B981] font-semibold">{activeTrack.company}</span>
                  </div>
                  <p className="text-base font-bold text-white">{activeTrack.sampleProject}</p>
                  <div className="flex items-center gap-2 text-xs text-slate-300">
                    <FileCheck2 size={14} className="text-[#3B82F6] flex-shrink-0" />
                    <span>Expected Deliverable: {activeTrack.deliverable}</span>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex flex-wrap gap-1.5">
                  {activeTrack.skills.map((s) => (
                    <span
                      key={s}
                      className="text-[11px] font-mono px-2.5 py-1 rounded-md bg-white/[0.04] text-slate-300 border border-white/[0.08]"
                    >
                      {s}
                    </span>
                  ))}
                </div>

                <Link
                  to="/auth?mode=signup&role=student"
                  onClick={() => {
                    try {
                      localStorage.setItem('tc_track_hint', activeTrack.name);
                    } catch { /* private mode: hint is best-effort */ }
                  }}
                  className="flex-shrink-0"
                >
                  <Button size="sm" icon={<ArrowRight size={14} />}>
                    Enroll in Track
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Business & Hiring Managers Value ────────────────────── */}
      <section id="employers" ref={empRef} className="py-16 px-6 border-b border-white/[0.08]">
        <div className={`w-full max-w-[1600px] mx-auto grid lg:grid-cols-12 gap-12 items-center reveal-base ${empVisible ? 'reveal-visible' : ''}`}>
          <div className="lg:col-span-6 space-y-5">
            <span className="text-[11px] font-mono font-semibold tracking-wider uppercase text-[#3B82F6]">
              03 / FOR BUSINESSES & STARTUPS
            </span>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-white tracking-tight">
              Post real project work. Receive mentor-audited deliverables.
            </h2>
            <p className="text-slate-300 text-sm leading-relaxed">
              Businesses get scoped deliverables built by motivated college talent — with an experienced industry mentor reviewing quality before it reaches your team.
            </p>

            <div className="space-y-3 pt-2">
              {[
                'Zero setup cost for verified startups & hiring teams',
                'Dual review guarantees deliverables meet production standards',
                'Recruit top-performing students based on shipped code, not resumes',
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-3 text-xs text-slate-200">
                  <CheckCircle2 size={16} className="text-[#10B981] flex-shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="pt-4">
              <Link to="/auth?role=business">
                <Button variant="success" size="lg" icon={<ArrowRight size={16} />}>
                  Post Commercial Project Brief
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 bg-[#0C1220] border border-white/[0.09] rounded-2xl p-7 space-y-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
            <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
              <h3 className="text-base font-bold text-white flex items-center gap-2.5">
                <Building2 size={18} className="text-[#3B82F6]" /> Signal vs. Noise Comparison
              </h3>
              <span className="text-[11px] font-mono text-slate-400">HIRING TELEMETRY</span>
            </div>

            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-[#060911] border border-white/[0.06] flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold text-slate-300 mb-1">Traditional Job Boards</p>
                  <p className="text-xs text-slate-400">Self-written resumes, inflated buzzwords, high screening overhead.</p>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/[0.05] text-slate-400">LOW SIGNAL</span>
              </div>

              <div className="p-4 rounded-xl bg-[#060911] border border-[#10B981]/35 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold text-[#10B981] mb-1">Twin Connect Outcome Ledger</p>
                  <p className="text-xs text-slate-200">Inspectable production deliverables + business rating + signed mentor endorsement.</p>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#10B981]/15 text-[#10B981] font-bold">VERIFIED</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ Section ─────────────────────────────────────────── */}
      <section id="faq" ref={faqRef} className="py-16 px-6 border-b border-white/[0.08] bg-[#0C1220]/40">
        <div className={`w-full max-w-5xl mx-auto space-y-8 reveal-base ${faqVisible ? 'reveal-visible' : ''}`}>
          <div className="text-center space-y-2">
            <span className="text-[11px] font-mono font-semibold tracking-wider uppercase text-[#3B82F6]">
              04 / FAQ
            </span>
            <h2 className="font-display font-bold text-3xl text-white tracking-tight">Everything you need to know</h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq, idx) => (
              <div key={idx} className="bg-[#0C1220] border border-white/[0.08] rounded-xl overflow-hidden transition-colors hover:border-white/15">
                <button
                  type="button"
                  aria-expanded={openFaq === idx}
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 font-semibold text-sm text-white hover:text-[#10B981] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] transition-colors cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <ChevronDown size={18} className={`flex-shrink-0 transition-transform duration-200 ${openFaq === idx ? 'rotate-180 text-[#10B981]' : 'text-slate-300'}`} />
                </button>
                {openFaq === idx && (
                  <div className="px-5 pb-5 text-xs text-slate-300 leading-relaxed border-t border-white/[0.06] pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────────────── */}
      <footer className="py-10 px-6 bg-[#060911]">
        <div className="w-full max-w-[1600px] mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <img src={logoImg} alt="Twin Connect logo" className="w-7 h-7 object-contain" />
            <span className="font-display font-bold text-white text-[15px]">TWIN CONNECT</span>
            <span className="text-slate-400 text-[12px] font-mono">
              · Built by{' '}
              <a
                href="https://digimartrix.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#10B981] hover:underline font-semibold"
              >
                DigiMartrix
              </a>
            </span>
          </div>

          <nav aria-label="Footer legal links" className="flex flex-wrap items-center gap-5 text-[12.5px] text-slate-300">
            <Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-white transition-colors">Terms & Conditions</Link>
            <Link to="/cookies" className="hover:text-white transition-colors">Cookie Policy</Link>
            <Link to="/refund-policy" className="hover:text-white transition-colors">Refund Policy</Link>
            <span className="text-slate-400">© 2026 DigiMartrix</span>
          </nav>
        </div>
      </footer>
    </div>
  );
}
