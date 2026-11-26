'use client';
import { useState } from 'react';

interface Props {
  onSearch: (params: { location: string; service: string }) => void;
  loading?: boolean;
}

export default function SearchForm({ onSearch, loading }: Props) {
  const [location, setLocation] = useState('');
  const [service, setService] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({ location: location.trim(), service: service.trim() });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
      <input
        className="input flex-1"
        type="text"
        placeholder="Location (e.g. Pune, Pimpri, Mumbai)"
        value={location}
        onChange={e => setLocation(e.target.value)}
        maxLength={100}
        aria-label="Enter location"
      />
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
        disabled={loading}
        aria-busy={loading}
      >
        {loading ? 'Searching…' : 'Search Clinics'}
      </button>
    </form>
  );
}
