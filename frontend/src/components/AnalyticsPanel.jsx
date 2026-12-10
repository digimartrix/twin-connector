// AnalyticsPanel — platform trends + funnel from GET /admin/stats.
// Pure presentational: pass the stats object, no fetching inside.
import React from 'react';



function Bars({ rows, color }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <div className="space-y-2">
      {rows.map((r) => (
        <div key={r.label} className="flex items-center gap-3">
          <span className="w-28 flex-shrink-0 truncate text-[11px] text-slate-400">{r.label}</span>
          <div className="flex-1 h-2 rounded-full bg-white/5 overflow-hidden">
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${Math.round((r.count / max) * 100)}%`, background: color }}
              role="img"
              aria-label={`${r.label}: ${r.count}`}
            />
          </div>
          <span className="w-8 text-right text-[11px] font-mono font-bold text-white">{r.count}</span>
        </div>
      ))}
    </div>
  );
}

export default function AnalyticsPanel({ stats }) {
  if (!stats) return null;

  const funnelRows = [
    { label: 'Applied', count: stats.funnel?.applied || 0 },
    { label: 'Accepted', count: stats.funnel?.accepted || 0 },
    { label: 'Submitted', count: stats.funnel?.submitted || 0 },
    { label: 'Rated', count: stats.funnel?.rated || 0 },
    { label: 'Dual-verified', count: stats.funnel?.endorsed || 0 },
  ];
  const roleRows = Object.entries(stats.usersByRole || {}).map(([label, count]) => ({
    label: label[0].toUpperCase() + label.slice(1),
    count,
  }));
  const trackRows = (stats.projectsByTrack || []).map((t) => ({ label: t.track, count: t.count }));
  const signupMax = Math.max(1, ...(stats.signupsLast14Days || []).map((d) => d.count));

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div className="p-5 rounded-3xl bg-[#0C1220] border border-white/10">
        <h3 className="text-sm font-bold text-white mb-1">Signups — last 14 days</h3>
        <p className="text-[11px] text-slate-500 mb-4">New accounts per day</p>
        <div className="flex items-end gap-1.5 h-24" role="img" aria-label="Daily signups bar chart">
          {(stats.signupsLast14Days || []).map((d) => (
            <div key={d.date} className="flex-1 flex flex-col items-center gap-1 min-w-0" title={`${d.date}: ${d.count}`}>
              <div
                className="w-full rounded-t-md bg-[#3B82F6]"
                style={{ height: `${Math.max(d.count > 0 ? 8 : 2, Math.round((d.count / signupMax) * 80))}px`, opacity: d.count > 0 ? 1 : 0.25 }}
              />
            </div>
          ))}
        </div>
        <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1">
          <span>{stats.signupsLast14Days?.[0]?.date?.slice(5)}</span>
          <span>{stats.signupsLast14Days?.[13]?.date?.slice(5)}</span>
        </div>
      </div>

      <div className="p-5 rounded-3xl bg-[#0C1220] border border-white/10">
        <h3 className="text-sm font-bold text-white mb-1">Verification funnel</h3>
        <p className="text-[11px] text-slate-500 mb-4">
          Apply → accept → submit → rate → endorse
          {stats.avgRating != null && (
            <span className="text-[#FF9F1C] font-bold"> · avg rating {stats.avgRating}/5</span>
          )}
        </p>
        <Bars rows={funnelRows} color="#00C49F" />
      </div>

      <div className="p-5 rounded-3xl bg-[#0C1220] border border-white/10">
        <h3 className="text-sm font-bold text-white mb-1">Users by role</h3>
        <p className="text-[11px] text-slate-500 mb-4">{stats.totals?.users || 0} total accounts</p>
        <Bars rows={roleRows} color="#8B5CF6" />
      </div>

      <div className="p-5 rounded-3xl bg-[#0C1220] border border-white/10">
        <h3 className="text-sm font-bold text-white mb-1">Projects by track</h3>
        <p className="text-[11px] text-slate-500 mb-4">{stats.totals?.projects || 0} total briefs</p>
        {trackRows.length > 0 ? (
          <Bars rows={trackRows} color="#FF9F1C" />
        ) : (
          <p className="text-xs text-slate-500">No projects posted yet.</p>
        )}
      </div>
    </div>
  );
}
