// GoalChecklistItem — individual goal with completion toggle
import React from 'react';
import { CheckCircle2, Circle, Calendar } from 'lucide-react';

export default function GoalChecklistItem({ goal, onToggle, canToggle = false }) {
  const isDone = goal.status === 'done';
  const isOverdue = goal.due_date && !isDone && new Date(goal.due_date) < new Date();

  return (
    <div
      className={`
        flex items-start gap-3 py-3 border-b border-ink-navy/6
        last:border-0 transition-opacity duration-150
        ${isDone ? 'opacity-60' : ''}
      `}
    >
      {/* Toggle */}
      <button
        onClick={() => canToggle && !isDone && onToggle?.(goal.id)}
        disabled={!canToggle || isDone}
        aria-label={isDone ? 'Goal completed' : 'Mark goal as complete'}
        className={`
          mt-0.5 flex-shrink-0 transition-colors duration-150
          ${canToggle && !isDone ? 'cursor-pointer hover:text-growth-teal' : 'cursor-default'}
          ${isDone ? 'text-growth-teal' : 'text-ink-navy/30'}
        `}
      >
        {isDone
          ? <CheckCircle2 size={20} />
          : <Circle size={20} />
        }
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className={`text-body ${isDone ? 'line-through text-slate-400/60' : 'text-slate-300'}`}>
          {goal.goal_text}
        </p>
        {goal.due_date && (
          <div className={`flex items-center gap-1 mt-1 text-caption ${isOverdue ? 'text-alert-coral' : 'text-slate-400/50'}`}>
            <Calendar size={11} />
            <span>
              {isOverdue ? 'Overdue · ' : ''}
              {new Date(goal.due_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
            </span>
          </div>
        )}
      </div>

      {/* Status chip */}
      {isDone && (
        <span className="text-[11px] font-medium px-2 py-0.5 rounded-pill bg-growth-teal/10 text-growth-teal flex-shrink-0">
          Done
        </span>
      )}
    </div>
  );
}
