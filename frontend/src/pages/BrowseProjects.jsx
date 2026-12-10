// Browse Projects — Dark filterable commercial project catalog with fallback briefs
import React, { useState, useEffect } from 'react';
import { Search, SlidersHorizontal, Briefcase } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import SidebarNav from '../components/SidebarNav';
import BottomTabBar from '../components/BottomTabBar';
import ProjectCard from '../components/ProjectCard';
import OfflineBanner from '../components/OfflineBanner';
import { supabase } from '../lib/supabase';



export default function BrowseProjects() {
  const { profile } = useAuth();
  const [projects, setProjects] = useState([]);
  const [selectedTrack, setSelectedTrack] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    supabase.from('projects')
      .select('id, title, description, skills_required, deadline, status, track:tracks(name), business_profile:business_profiles!business_id(company_name)')
      .eq('status', 'open')
      .then(({ data }) => {
        if (data) setProjects(data);
      });
  }, []);

  const filteredProjects = projects.filter(p => {
    const matchesSearch = !search || p.title.toLowerCase().includes(search.toLowerCase()) || p.description.toLowerCase().includes(search.toLowerCase());
    const matchesTrack = !selectedTrack || p.track?.name === selectedTrack;
    return matchesSearch && matchesTrack;
  });

  return (
    <div className="min-h-screen bg-[#060911] bg-grid text-white font-ui">
      <OfflineBanner />
      <Navbar />

      <div className="flex pt-16">
        <SidebarNav />

        <main className="flex-1 lg:ml-60 px-4 sm:px-6 lg:px-8 py-8 pb-28 lg:pb-8 max-w-6xl">
          {/* Header Banner */}
          <div className="mb-6 p-6 rounded-3xl bg-[#0C1220] border border-[#00C49F]/30 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
          <div className="bg-[#0C1220] rounded-3xl border border-white/10 p-5 mb-8 space-y-4">
            <div className="relative">
              <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 rounded-full bg-[#060911] border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-[#00C49F] text-sm"
                placeholder="Search commercial briefs by title or tech stack..."
              />
            </div>

            <div className="flex flex-wrap gap-2 items-center pt-1">
              <span className="text-[12px] font-mono text-slate-400 flex items-center gap-1.5 mr-2">
                <SlidersHorizontal size={14} /> FILTER BY TRACK:
              </span>
              <button
                onClick={() => setSelectedTrack(null)}
                className={`text-xs font-bold px-4 py-1.5 rounded-full border transition-colors cursor-pointer ${!selectedTrack ? 'bg-[#0052FF] text-white border-[#0052FF]' : 'bg-[#060911] border-white/10 text-slate-400 hover:text-white'}`}
              >
                All Tracks
              </button>
              {['Tech / Web Development', 'Design / UI-UX', 'Marketing / Business', 'Data / Analytics'].map(t => (
                <button
                  key={t}
                  onClick={() => setSelectedTrack(selectedTrack === t ? null : t)}
                  className={`text-xs font-bold px-4 py-1.5 rounded-full border transition-colors cursor-pointer ${selectedTrack === t ? 'bg-[#00C49F] text-[#060911] border-[#00C49F]' : 'bg-[#060911] border-white/10 text-slate-400 hover:text-white'}`}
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
