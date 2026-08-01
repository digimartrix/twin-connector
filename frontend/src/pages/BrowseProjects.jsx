// Browse Projects — Dark filterable commercial project catalog with fallback briefs
import React, { useState } from 'react';
import { Search, SlidersHorizontal, Briefcase } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import SidebarNav from '../components/SidebarNav';
import BottomTabBar from '../components/BottomTabBar';
import ProjectCard from '../components/ProjectCard';
import OfflineBanner from '../components/OfflineBanner';

const DEMO_CATALOG_PROJECTS = [
  {
    id: 'proj-1',
    title: 'Full-Stack Customer SaaS Analytics Portal',
    description: 'Build a real-time customer analytics portal with responsive dark layout, metric charts, and secure API endpoints for Nova Labs.',
    skills_required: ['React', 'TypeScript', 'Node.js', 'Tailwind CSS'],
    deadline: '2026-08-30',
    status: 'open',
    track: { name: 'Tech / Web Development' },
    business_profile: { company_name: 'Nova Labs' },
  },
  {
    id: 'proj-2',
    title: 'Spatial UI Kit & Modern Design System',
    description: 'Design a high-contrast dark theme design system with 25+ reusable UI components, color tokens, and interactive prototype flows.',
    skills_required: ['Figma', 'UI/UX Design', 'Design Systems'],
    deadline: '2026-09-05',
    status: 'open',
    track: { name: 'Design / UI-UX' },
    business_profile: { company_name: 'Nexus Digital' },
  },
  {
    id: 'proj-3',
    title: 'Real-Time Telemetry Analytics Engine',
    description: 'Engineered automated tracking pipelines and retention analytics dashboards for e-commerce performance monitoring.',
    skills_required: ['Python', 'PostgreSQL', 'Data Analytics'],
    deadline: '2026-09-12',
    status: 'open',
    track: { name: 'Data / Analytics' },
    business_profile: { company_name: 'GrowthMetrics Inc.' },
  },
  {
    id: 'proj-4',
    title: 'E-Commerce Growth Loop & SEO Conversion Pipeline',
    description: 'Structure automated growth experiments, conversion funnels, and organic search indexing pipelines.',
    skills_required: ['SEO', 'Growth Loops', 'Analytics'],
    deadline: '2026-09-20',
    status: 'open',
    track: { name: 'Marketing / Business' },
    business_profile: { company_name: 'Aether Digital' },
  },
];

export default function BrowseProjects() {
  const { profile } = useAuth();
  const [projects] = useState(DEMO_CATALOG_PROJECTS);
  const [selectedTrack, setSelectedTrack] = useState(null);
  const [search, setSearch] = useState('');

  const filteredProjects = projects.filter(p => {
    const matchesSearch = !search || p.title.toLowerCase().includes(search.toLowerCase()) || p.description.toLowerCase().includes(search.toLowerCase());
    const matchesTrack = !selectedTrack || p.track?.name === selectedTrack;
    return matchesSearch && matchesTrack;
  });

  return (
    <div className="min-h-screen bg-[#070C18] bg-grid text-white font-ui">
      <OfflineBanner />
      <Navbar />

      <div className="flex pt-16">
        <SidebarNav />

        <main className="flex-1 lg:ml-60 px-4 sm:px-6 lg:px-8 py-8 pb-28 lg:pb-8 max-w-6xl">
          {/* Header Banner */}
          <div className="mb-6 p-6 rounded-3xl bg-[#0E1626] border border-[#00C49F]/30 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-mono font-bold text-[#00C49F] uppercase tracking-wider block mb-1">
                COMMERCIAL OPPORTUNITIES · DIGIMARTRIX PLATFORM
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">Browse Commercial Projects</h1>
              <p className="text-slate-400 text-xs mt-1">Real work opportunities posted by verified businesses.</p>
            </div>

            <span className="text-xs font-mono font-bold text-[#0052FF] bg-[#0052FF]/10 px-3 py-1 rounded-full border border-[#0052FF]/30">
              {filteredProjects.length} OPEN BRIEFS
            </span>
          </div>

          {/* Filters Bar */}
          <div className="bg-[#0E1626] rounded-3xl border border-white/10 p-5 mb-8 space-y-4">
            <div className="relative">
              <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 rounded-full bg-[#070C18] border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-[#00C49F] text-sm"
                placeholder="Search commercial briefs by title or tech stack..."
              />
            </div>

            <div className="flex flex-wrap gap-2 items-center pt-1">
              <span className="text-[12px] font-mono text-slate-400 flex items-center gap-1.5 mr-2">
                <SlidersHorizontal size={14} /> FILTER BY TRACK:
              </span>
              <button
                onClick={() => setSelectedTrack(null)}
                className={`text-xs font-bold px-4 py-1.5 rounded-full border transition-colors cursor-pointer ${!selectedTrack ? 'bg-[#0052FF] text-white border-[#0052FF]' : 'bg-[#070C18] border-white/10 text-slate-400 hover:text-white'}`}
              >
                All Tracks
              </button>
              {['Tech / Web Development', 'Design / UI-UX', 'Marketing / Business', 'Data / Analytics'].map(t => (
                <button
                  key={t}
                  onClick={() => setSelectedTrack(selectedTrack === t ? null : t)}
                  className={`text-xs font-bold px-4 py-1.5 rounded-full border transition-colors cursor-pointer ${selectedTrack === t ? 'bg-[#00C49F] text-[#070C18] border-[#00C49F]' : 'bg-[#070C18] border-white/10 text-slate-400 hover:text-white'}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredProjects.map(project => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </main>
      </div>

      <BottomTabBar />
    </div>
  );
}
