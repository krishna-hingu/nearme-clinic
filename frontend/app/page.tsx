'use client';
import { useState, useCallback, useEffect } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import SearchForm, { SearchParams } from '@/components/SearchForm';
import ClinicCard from '@/components/ClinicCard';
import AssistantPanel from '@/components/AssistantPanel';
import BookingForm from '@/components/BookingForm';
import { LoadingCards, EmptyState, ErrorState } from '@/components/LoadingState';
import { fetchClinics } from '@/lib/api';
import { Clinic, Pagination } from '@/types';

export default function Home() {
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);
  const [selectedClinic, setSelectedClinic] = useState<Clinic | null>(null);
  const [lastQuery, setLastQuery] = useState<SearchParams>({ location: '', service: '' });
  const [recentBookingRef, setRecentBookingRef] = useState<string | null>(null);

  useEffect(() => {
    try {
      const ref = localStorage.getItem('nearme_last_booking_ref');
      if (ref && /^NMC-[0-9A-F]{4}-[0-9A-F]{4}$/i.test(ref)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setRecentBookingRef(ref);
      }
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const loadClinics = useCallback(async (params: SearchParams) => {
    setLoading(true);
    setError('');
    setSearched(true);
    setLastQuery(params);
    try {
      const res = await fetchClinics({
        location: params.location,
        service: params.service,
        lat: params.lat,
        lng: params.lng,
        page: 1,
        limit: 12,
      });
      setClinics(res.data.clinics);
      setPagination(res.data.pagination);
    } catch {
      setError('Could not connect to the backend server. Please verify the Express backend is running on port 5000.');
      setClinics([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load to show available clinics
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadClinics({ location: '', service: '' });
  }, [loadClinics]);

  const handleLoadMore = async () => {
    if (!pagination || pagination.page >= pagination.totalPages) return;
    setLoading(true);
    try {
      const res = await fetchClinics({
        location: lastQuery.location,
        service: lastQuery.service,
        lat: lastQuery.lat,
        lng: lastQuery.lng,
        page: pagination.page + 1,
        limit: 12,
      });
      setClinics(c => [...c, ...res.data.clinics]);
      setPagination(res.data.pagination);
    } catch {
      setError('Could not load more clinics.');
    } finally {
      setLoading(false);
    }
  };

  const isGpsSearch = lastQuery.lat !== undefined && lastQuery.lng !== undefined;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      <div>
        <Header />

        {/* Hero Section */}
        <section className="bg-[#0A1F44] text-white py-14 px-4 sm:px-6">
          <div className="max-w-4xl mx-auto text-center">
            <span className="inline-block px-3 py-1 bg-white/10 text-[#00C2A8] text-xs font-semibold rounded-full mb-3 uppercase tracking-wider">
              Verified Healthcare Discovery
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold mb-4 tracking-tight">
              Find the Right <span className="text-[#00C2A8]">Clinic</span> Near You
            </h1>
            <p className="text-slate-300 text-base sm:text-lg mb-8 max-w-2xl mx-auto font-normal">
              Search verified clinics by GPS location or area, or ask our AI assistant for grounded recommendations.
            </p>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 shadow-xl max-w-3xl mx-auto">
              <SearchForm onSearch={loadClinics} loading={loading} />
            </div>
            {recentBookingRef && (
              <div className="mt-4 text-xs text-slate-300">
                <span>Recent appointment request: </span>
                <Link
                  href={`/track?ref=${encodeURIComponent(recentBookingRef)}`}
                  className="font-mono text-[#00C2A8] underline hover:text-white ml-1 font-semibold"
                >
                  {recentBookingRef} (Track Live Status →)
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* Main Content Area */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">

            {/* Clinic Results Column */}
            <section className="xl:col-span-2">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-xl font-bold text-[#0A1F44]">
                  {pagination?.total !== undefined ? `${pagination.total} Clinics Available` : 'Clinics'}
                </h2>
                {searched && (lastQuery.location || lastQuery.service || isGpsSearch) && (
                  <span className="text-xs text-slate-500 bg-white px-3 py-1 rounded-full border border-slate-200">
                    Filtered by: {[
                      isGpsSearch ? 'GPS Coordinates (within 50 km)' : lastQuery.location,
                      lastQuery.service,
                    ].filter(Boolean).join(' • ')}
                  </span>
                )}
              </div>

              {loading && clinics.length === 0 && <LoadingCards />}

              {error && (
                <ErrorState message={error} onRetry={() => loadClinics(lastQuery)} />
              )}

              {!error && !loading && clinics.length === 0 && (
                <EmptyState
                  message={
                    isGpsSearch
                      ? 'No clinics found within 50 km of your current GPS location. Note: NearMe Clinic currently indexes verified clinics in Pune and Mumbai. Try searching manually by city name (e.g., "Pune" or "Mumbai").'
                      : 'No clinics found matching your search. Try adjusting your search terms.'
                  }
                />
              )}

              {clinics.length > 0 && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {clinics.map(clinic => (
                      <ClinicCard
                        key={clinic._id}
                        clinic={clinic}
                        onSelect={setSelectedClinic}
                        isSelected={selectedClinic?._id === clinic._id}
                      />
                    ))}
                  </div>

                  {pagination && pagination.page < pagination.totalPages && (
                    <div className="mt-8 text-center">
                      <button
                        type="button"
                        onClick={handleLoadMore}
                        className="btn-secondary"
                        disabled={loading}
                      >
                        {loading ? 'Loading…' : 'Load More Clinics'}
                      </button>
                    </div>
                  )}
                </>
              )}
            </section>

            {/* AI Assistant Column */}
            <aside className="xl:col-span-1" id="assistant">
              <div className="sticky top-20">
                <h2 className="text-lg font-bold text-[#0A1F44] mb-3">AI Assistant</h2>
                <AssistantPanel onSelectClinic={setSelectedClinic} />
              </div>
            </aside>
          </div>
        </main>
      </div>

      {/* Booking Modal */}
      {selectedClinic && (
        <BookingForm
          clinic={selectedClinic}
          onClose={() => setSelectedClinic(null)}
        />
      )}

      {/* Footer */}
      <footer className="bg-[#0A1F44] text-white/60 text-center text-sm py-8 mt-16 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4">
          <p className="font-medium text-white/80">NearMe Clinic — Transparent Clinic Discovery & Booking</p>
          <p className="text-xs mt-1 text-white/40">
            Booking requests submitted through this platform require confirmation from the clinic. In medical emergencies, please call local emergency services immediately.
          </p>
        </div>
      </footer>
    </div>
  );
}
