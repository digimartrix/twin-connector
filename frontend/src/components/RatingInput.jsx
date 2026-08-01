// RatingInput — Glowing gold 1-5 star input
import React, { useState } from 'react';
import { Star } from 'lucide-react';

export default function RatingInput({ value = 0, onChange, readonly = false, size = 'md' }) {
  const [hovered, setHovered] = useState(0);
  const starSize = size === 'sm' ? 16 : 22;

  return (
    <div className="flex items-center gap-1.5" role="group" aria-label="Star rating">
      {[1, 2, 3, 4, 5].map((star) => {
        const active = star <= (hovered || value);
        return (
          <button
            key={star}
            type="button"
            disabled={readonly}
            onClick={() => !readonly && onChange?.(star)}
            onMouseEnter={() => !readonly && setHovered(star)}
            onMouseLeave={() => !readonly && setHovered(0)}
            className={`
              transition-all duration-150 p-0.5 rounded-md
              ${readonly ? 'cursor-default' : 'cursor-pointer hover:scale-125'}
            `}
          >
            <Star
              size={starSize}
              fill={active ? '#F5A623' : 'none'}
              stroke={active ? '#F5A623' : '#475569'}
              strokeWidth={1.5}
              className={active ? 'drop-shadow-[0_0_8px_rgba(245,166,35,0.6)]' : ''}
            />
          </button>
        );
      })}
      {value > 0 && (
        <span className="font-mono text-[13px] text-[#F5A623] font-bold ml-1.5">
          {value}/5
        </span>
      )}
    </div>
  );
}
