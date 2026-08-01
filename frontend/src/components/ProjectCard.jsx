// ProjectCard — Modern 24px curved glass card (NO SPLIT BOXES)
import React from 'react';
import { Calendar, Building2, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Card from './Card';
import TrackTag from './TrackTag';

export default function ProjectCard({ project }) {
  const deadline = project.deadline
    ? new Date(project.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : null;

  return (
    <Link to={`/projects/${project.id}`} className="block group">
      <Card className="h-full flex flex-col hover:border-[#00C49F]/50 transition-all duration-300">
        <div className="flex-1 flex flex-col">
          {/* Track Tag */}
          {project.track && (
            <div className="mb-3">
              <TrackTag name={project.track.name} />
            </div>
          )}

          {/* Title */}
          <h3 className="text-[16px] font-bold text-white mb-2 line-clamp-2 group-hover:text-[#00C49F] transition-colors leading-snug">
            {project.title}
          </h3>

          {/* Business */}
          {(project.business?.full_name || project.business_profile?.company_name) && (
            <div className="flex items-center gap-1.5 text-[12.5px] text-slate-400 mb-4">
              <Building2 size={13} className="text-[#0052FF]" />
              <span>{project.business_profile?.company_name || project.business?.full_name}</span>
            </div>
          )}

          {/* Skills */}
          {project.skills_required?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-auto pt-3">
              {project.skills_required.slice(0, 3).map((skill) => (
                <span
                  key={skill}
                  className="text-[11px] px-3 py-1 rounded-full bg-[#050A18]/80 text-slate-300 border border-white/10 font-medium"
                >
                  {skill}
                </span>
              ))}
              {project.skills_required.length > 3 && (
                <span className="text-[11px] px-2.5 py-1 rounded-full bg-[#050A18]/80 text-slate-400">
                  +{project.skills_required.length - 3}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Integrated Footer (Seamless, no split box line) */}
        <div className="pt-4 mt-4 border-t border-white/[0.06] flex items-center justify-between text-[12px] text-slate-400">
          {deadline ? (
            <div className="flex items-center gap-1.5 text-slate-400">
              <Calendar size={13} className="text-[#FF9F1C]" />
              <span>Due {deadline}</span>
            </div>
          ) : (
            <span className="text-[#00C49F] font-bold">Open for application</span>
          )}
          <span className="text-[#00C49F] font-bold flex items-center gap-0.5 group-hover:translate-x-1 transition-transform">
            View Brief <ChevronRight size={13} />
          </span>
        </div>
      </Card>
    </Link>
  );
}
