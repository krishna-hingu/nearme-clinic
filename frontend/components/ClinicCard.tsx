'use client';
import { Clinic } from '@/types';

interface Props {
  clinic: Clinic;
  onSelect?: (clinic: Clinic) => void;
  isSelected?: boolean;
}

export default function ClinicCard({ clinic, onSelect, isSelected }: Props) {
  return (
    <div
      className={`card cursor-pointer border-2 transition-all duration-200 ${
        isSelected ? 'border-[#00C2A8] ring-2 ring-[#00C2A8]/20' : 'border-transparent'
      }`}
      onClick={() => onSelect?.(clinic)}
      role="button"
      tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && onSelect?.(clinic)}
      aria-label={`Select ${clinic.name}`}
      aria-pressed={isSelected}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-semibold text-[#0A1F44] text-lg leading-tight">{clinic.name}</h3>
          <span className="inline-block mt-1 px-2.5 py-0.5 bg-[#E0FAF7] text-[#00A891] text-xs font-semibold rounded-full border border-[#B3F3EC]">
            {clinic.category}
          </span>
        </div>
        {clinic.rating !== undefined && (
          <div className="flex items-center gap-1 text-sm font-semibold text-amber-700 bg-amber-50 px-2 py-1 rounded-lg border border-amber-200 flex-shrink-0 ml-2">
            <span>★</span>
            <span>{clinic.rating.toFixed(1)}</span>
            {clinic.ratingCount && (
              <span className="text-gray-400 font-normal text-xs">({clinic.ratingCount})</span>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
        <span>📍 {clinic.locality}, {clinic.city}</span>
        {clinic.distanceKm !== undefined && (
          <span className="text-xs font-semibold text-[#00A891] bg-[#E0FAF7] px-2 py-0.5 rounded-full border border-[#B3F3EC]">
            {clinic.distanceKm} km away
          </span>
        )}
      </div>

      {clinic.services.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {clinic.services.slice(0, 3).map(s => (
            <span key={s} className="px-2 py-0.5 bg-slate-100 text-slate-700 text-xs rounded-full">
              {s}
            </span>
          ))}
          {clinic.services.length > 3 && (
            <span className="px-2 py-0.5 bg-slate-100 text-slate-500 text-xs rounded-full">
              +{clinic.services.length - 3} more
            </span>
          )}
        </div>
      )}

      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        {clinic.consultationFee !== undefined ? (
          <span className="text-sm font-semibold text-gray-700">
            ₹{clinic.consultationFee} <span className="font-normal text-gray-400">/ consult</span>
          </span>
        ) : (
          <span className="text-sm text-gray-400">Fee not listed</span>
        )}
        {clinic.phone && (
          <span className="text-sm text-[#00A891] font-medium">{clinic.phone}</span>
        )}
      </div>

      {onSelect && (
        <button
          type="button"
          className="mt-4 w-full btn-primary text-sm py-2"
          onClick={e => {
            e.stopPropagation();
            onSelect(clinic);
          }}
          aria-label={`Book appointment at ${clinic.name}`}
        >
          Book Appointment
        </button>
      )}
    </div>
  );
}
