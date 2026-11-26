'use client';
import { useState } from 'react';

export interface SearchParams {
  location: string;
  service: string;
  lat?: number;
  lng?: number;
}

interface Props {
  onSearch: (params: SearchParams) => void;
  loading?: boolean;
}

export default function SearchForm({ onSearch, loading }: Props) {
  const [location, setLocation] = useState('');
  const [service, setService] = useState('');
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoNotice, setGeoNotice] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setGeoNotice(null);
    onSearch({ location: location.trim(), service: service.trim() });
  };

  const handleUseMyLocation = () => {
    setGeoNotice(null);
    if (!navigator.geolocation) {
      setGeoNotice('Geolocation is not supported by your browser. Please enter your city manually.');
      return;
    }

    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      position => {
        setGeoLoading(false);
        const { latitude, longitude } = position.coords;
        setLocation('My Current Location (GPS)');
        onSearch({
          location: '',
          service: service.trim(),
          lat: latitude,
          lng: longitude,
        });
      },
      error => {
        setGeoLoading(false);
        if (error.code === error.PERMISSION_DENIED) {
          setGeoNotice('Location permission was denied. Please enter your city or area manually.');
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          setGeoNotice('Location information is unavailable. Please enter your city manually.');
        } else if (error.code === error.TIMEOUT) {
          setGeoNotice('Location request timed out. Please enter your city manually.');
        } else {
          setGeoNotice('Unable to retrieve location. Please enter your city manually.');
        }
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  return (
    <div className="space-y-2">
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <input
            className="input w-full pr-24"
            type="text"
            placeholder="Location (e.g. Pune, Pimpri, Mumbai)"
            value={location}
            onChange={e => {
              setLocation(e.target.value);
              setGeoNotice(null);
            }}
            maxLength={100}
            aria-label="Enter location"
          />
          <button
            type="button"
            onClick={handleUseMyLocation}
            disabled={geoLoading || loading}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#00A891] hover:text-[#0A1F44] bg-[#E0FAF7] hover:bg-[#B3F3EC] px-2 py-1 rounded-md transition-colors"
            title="Search clinics near your current GPS location"
          >
            {geoLoading ? '📍 Locating…' : '📍 Near Me'}
          </button>
        </div>
        <input
          className="input flex-1"
          type="text"
          placeholder="Service or specialty (e.g. Dental, Eye, Cardiology)"
          value={service}
          onChange={e => setService(e.target.value)}
          maxLength={100}
          aria-label="Enter service"
        />
        <button
          type="submit"
          className="btn-primary whitespace-nowrap"
          disabled={loading || geoLoading}
          aria-busy={loading}
        >
          {loading ? 'Searching…' : 'Search Clinics'}
        </button>
      </form>

      {geoNotice && (
        <div className="text-xs text-amber-200 bg-amber-900/40 border border-amber-500/40 rounded-lg px-3 py-1.5 flex items-center justify-between">
          <span>{geoNotice}</span>
          <button
            type="button"
            onClick={() => setGeoNotice(null)}
            className="text-amber-300 hover:text-white ml-2 font-bold"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
