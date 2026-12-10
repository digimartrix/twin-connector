// RatingInput — Glowing gold 1-5 star input
import React, { useState } from 'react';
import { Star } from 'lucide-react';

export default function RatingInput({ value = 0, onChange, readonly = false, size = 'md' }) {
  const [hovered, setHovered] = useState(0);
  const starSize = size === 'sm' ? 16 : 22;

  if (readonly) {
    return (
      <div className="flex items-center gap-1.5" role="img" aria-label={`Rated ${value} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={starSize}
            fill={star <= value ? '#F5A623' : 'none'}
            stroke={star <= value ? '#F5A623' : '#475569'}
            strokeWidth={1.5}
            aria-hidden="true"
            className={star <= value ? 'drop-shadow-[0_0_8px_rgba(245,166,35,0.6)]' : ''}
          />
        ))}
        {value > 0 && (
          <span className="font-mono text-[13px] text-[#F5A623] font-bold ml-1.5">
            {value}/5
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Star rating">
      {[1, 2, 3, 4, 5].map((star) => {
        const active = star <= (hovered || value);
        return (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={star === value}
            aria-label={`Rate ${star} star${star === 1 ? '' : 's'}`}
            onClick={() => onChange?.(star)}
            onMouseEnter={() => setHovered(star)}
            onMouseLeave={() => setHovered(0)}
            className="transition-all duration-150 p-0.5 rounded-md cursor-pointer hover:scale-125"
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
