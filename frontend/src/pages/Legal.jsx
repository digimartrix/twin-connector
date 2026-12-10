import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import logoImg from '../assets/logo.png';

const SECTIONS = {
  privacy: {
    badge: 'PRIVACY POLICY',
    title: 'Privacy Policy',
    updated: 'Last updated: December 2026',
    blocks: [
      {
        heading: '1. Who We Are',
        body: 'Twin Connect is operated by DigiMartrix, based in Krishnagiri, Tamil Nadu, India. We provide a career credentialing and mentorship platform connecting college students, industry mentors, and businesses.',
      },
      {
        heading: '2. User Data We Collect',
        body: 'When you register or use Twin Connect, we collect: (a) Account details: full name, email address, phone number, and role (student, mentor, or business); (b) Profile details: college name, year of study, skills, bio, company name, or designation; (c) Work & verification records: project applications, submitted deliverable URLs, business ratings, and mentor endorsements.',
      },
      {
        heading: '3. Third-Party Services & Embeds',
        body: 'We use trusted infrastructure providers to operate the platform: Supabase (authentication, PostgreSQL database, and file storage), Google Fonts (typography delivery), and Vercel / Koyeb (application hosting). We do not sell your personal data to third-party advertisers.',
      },
      {
        heading: '4. Public Portfolios & Visibility',
        body: 'Your public portfolio URL displays only your name, college/track metadata, and dual-verified project endorsements. Private contact details (email and phone number) are never exposed on public portfolio pages.',
      },
      {
        heading: '5. Applicable Law & Your Rights (India DPDP Act 2023)',
        body: 'In accordance with India’s Digital Personal Data Protection Act, 2023 and the Information Technology Act, 2000, you have the right to access, correct, or request deletion of your personal data at any time by contacting DigiMartrix support.',
      },
    ],
  },
  terms: {
    badge: 'TERMS & CONDITIONS',
    title: 'Terms and Conditions',
    updated: 'Last updated: December 2026',
    blocks: [
      {
        heading: '1. Acceptance of Terms',
        body: 'By creating an account or accessing Twin Connect, you agree to these Terms and Conditions and our Privacy Policy. Twin Connect is operated by DigiMartrix (Krishnagiri, Tamil Nadu, India).',
      },
      {
        heading: '2. Deliverable Originality & Integrity',
        body: 'Students must submit original work for commercial project briefs. Plagiarism, falsified links, or misrepresentation of authorship will result in immediate account suspension and removal of endorsements.',
      },
      {
        heading: '3. Verification Authority',
        body: 'Mentor and business accounts require administrative verification before issuing official endorsements or posting commercial briefs. Dual-verified records reflect the independent sign-off of both the business partner and the assigned mentor.',
      },
      {
        heading: '4. Copyright & Intellectual Property',
        body: 'All platform branding, custom SVG graphics, and UI assets are the property of DigiMartrix, with open-source icons licensed under MIT (Lucide). No unauthorized third-party copyrighted media is used.',
      },
      {
        heading: '5. Governing Law',
        body: 'These terms are governed by the laws of India, with jurisdiction in Tamil Nadu.',
      },
    ],
  },
  cookies: {
    badge: 'COOKIE POLICY',
    title: 'Cookie Policy',
    updated: 'Last updated: December 2026',
    blocks: [
      {
        heading: '1. How We Use Cookies & Local Storage',
        body: 'Twin Connect uses strictly necessary browser storage (cookies and localStorage) to maintain your authenticated session, remember your cookie consent preference, and cache essential app shell assets for offline PWA support.',
      },
      {
        heading: '2. Essential vs. Optional Storage',
        body: 'Essential storage is required for login sessions (Supabase Auth) and security. We do not run invasive third-party ad-tracking pixels.',
      },
      {
        heading: '3. Managing Preferences',
        body: 'You can accept all cookies or restrict to essential-only storage using our cookie banner, or clear site data anytime in your browser settings.',
      },
    ],
  },
  refund: {
    badge: 'REFUND POLICY',
    title: 'Refund Policy',
    updated: 'Last updated: December 2026',
    blocks: [
      {
        heading: '1. Free Student & Early Partner Access',
        body: 'Phase 1 student enrollment, mentor matching, project applications, and public dual-verified portfolios on Twin Connect are completely free (₹0). No payment is collected from students to join or submit projects.',
      },
      {
        heading: '2. Paid Services & Institutional Plans',
        body: 'If you purchase an optional paid institutional or enterprise plan in the future, refund requests for unused billing periods or billing errors may be submitted within 14 days of payment to DigiMartrix support and will be processed to the original payment method within 7–10 business days.',
      },
    ],
  },
};

export default function Legal({ type = 'privacy' }) {
  const doc = SECTIONS[type] || SECTIONS.privacy;

  return (
    <div className="min-h-screen bg-[#060911] text-slate-100 font-ui px-6 py-12">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-6">
          <Link to="/" className="flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded-lg">
            <img src={logoImg} alt="Twin Connect logo" className="w-8 h-8 rounded-full object-contain" />
            <span className="font-display font-extrabold text-lg text-white">
              TWIN<span className="text-[#10B981]">CONNECT</span>
            </span>
          </Link>
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white transition-colors">
            <ArrowLeft size={14} /> Back to Home
          </Link>
        </div>

        <nav aria-label="Legal documents" className="flex flex-wrap gap-2 text-xs font-mono">
          <Link to="/privacy" className={`px-3 py-1.5 rounded-lg border ${type === 'privacy' ? 'border-[#10B981] text-[#10B981] bg-[#10B981]/10' : 'border-white/10 text-slate-300 hover:text-white'}`}>Privacy Policy</Link>
          <Link to="/terms" className={`px-3 py-1.5 rounded-lg border ${type === 'terms' ? 'border-[#10B981] text-[#10B981] bg-[#10B981]/10' : 'border-white/10 text-slate-300 hover:text-white'}`}>Terms & Conditions</Link>
          <Link to="/cookies" className={`px-3 py-1.5 rounded-lg border ${type === 'cookies' ? 'border-[#10B981] text-[#10B981] bg-[#10B981]/10' : 'border-white/10 text-slate-300 hover:text-white'}`}>Cookie Policy</Link>
          <Link to="/refund-policy" className={`px-3 py-1.5 rounded-lg border ${type === 'refund' ? 'border-[#10B981] text-[#10B981] bg-[#10B981]/10' : 'border-white/10 text-slate-300 hover:text-white'}`}>Refund Policy</Link>
        </nav>

        <main className="bg-[#0C1220] border border-white/[0.08] rounded-2xl p-8 space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="inline-flex items-center gap-2 text-xs font-mono text-[#10B981]">
              <ShieldCheck size={15} /> {doc.badge}
            </span>
            <span className="text-xs font-mono text-slate-400">{doc.updated}</span>
          </div>

          <h1 className="font-display font-bold text-3xl text-white">{doc.title}</h1>

          <div className="space-y-5 text-sm text-slate-300 leading-relaxed">
            {doc.blocks.map((b) => (
              <section key={b.heading} className="space-y-1.5">
                <h2 className="text-base font-semibold text-white">{b.heading}</h2>
                <p>{b.body}</p>
              </section>
            ))}
          </div>

          <div className="pt-6 border-t border-white/[0.08] text-xs text-slate-400 font-mono">
            Operated by{' '}
            <a href="https://digimartrix.com" target="_blank" rel="noopener noreferrer" className="text-[#10B981] hover:underline">
              DigiMartrix
            </a>
          </div>
        </main>
      </div>
    </div>
  );
}
