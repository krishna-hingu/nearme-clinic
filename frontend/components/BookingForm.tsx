'use client';
import { useState } from 'react';
import { Clinic, BookingResponse } from '@/types';
import { postBooking } from '@/lib/api';

interface Props {
  clinic: Clinic;
  onClose: () => void;
}

type FormState = { patientName: string; phone: string; service: string; appointmentDate: string; notes: string };
type Step = 'form' | 'review' | 'success';

export default function BookingForm({ clinic, onClose }: Props) {
  const [step, setStep] = useState<Step>('form');
  const [form, setForm] = useState<FormState>({
    patientName: '',
    phone: '',
    service: clinic.services[0] || '',
    appointmentDate: '',
    notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [booking, setBooking] = useState<BookingResponse | null>(null);

  const today = new Date().toISOString().split('T')[0];

  const validate = (): string => {
    if (!form.patientName.trim() || form.patientName.length < 2) return 'Full name is required (min 2 chars)';
    if (form.phone.length < 7) return 'Enter a valid phone number';
    if (!form.service) return 'Please select a service';
    if (!form.appointmentDate) return 'Please select an appointment date';
    if (form.appointmentDate < today) return 'Appointment date cannot be in the past';
    return '';
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleReview = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }
    setStep('review');
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      const result: BookingResponse = await postBooking({ clinicId: clinic._id, ...form });
      setBooking(result);
      if (typeof window !== 'undefined' && result.data?.bookingReference) {
        try {
          localStorage.setItem('nearme_last_booking_ref', result.data.bookingReference);
        } catch {
          // Ignore storage restrictions
        }
      }
      setStep('success');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Booking failed. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Book appointment"
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-2xl z-10">
          <div>
            <h2 className="text-lg font-bold text-[#0A1F44]">
              {step === 'success' ? 'Booking Requested!' : 'Book Appointment'}
            </h2>
            <p className="text-sm text-gray-500">{clinic.name}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Close booking form"
          >
            ✕
          </button>
        </div>

        <div className="p-6">
          {step === 'form' && (
            <form onSubmit={handleReview} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="patientName">
                  Full Name *
                </label>
                <input
                  id="patientName"
                  name="patientName"
                  className="input"
                  value={form.patientName}
                  onChange={handleChange}
                  required
                  minLength={2}
                  maxLength={100}
                  placeholder="e.g. Rahul Sharma"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="phone">
                  Phone Number *
                </label>
                <input
                  id="phone"
                  name="phone"
                  className="input"
                  value={form.phone}
                  onChange={handleChange}
                  required
                  placeholder="+91 98765 43210"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="service">
                  Service *
                </label>
                <select
                  id="service"
                  name="service"
                  className="input"
                  value={form.service}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select a service</option>
                  {clinic.services.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="appointmentDate">
                  Preferred Date *
                </label>
                <input
                  id="appointmentDate"
                  name="appointmentDate"
                  type="date"
                  className="input"
                  value={form.appointmentDate}
                  onChange={handleChange}
                  min={today}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="notes">
                  Notes (optional)
                </label>
                <textarea
                  id="notes"
                  name="notes"
                  className="input resize-none"
                  rows={2}
                  value={form.notes}
                  onChange={handleChange}
                  maxLength={500}
                  placeholder="Any specific symptoms or requests..."
                />
              </div>
              {error && <p className="text-red-600 text-sm bg-red-50 p-3 rounded-lg border border-red-200">{error}</p>}
              <button type="submit" className="btn-primary w-full">
                Review Booking Details
              </button>
            </form>
          )}

          {step === 'review' && (
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-xl p-4 space-y-3 border border-gray-100">
                <h3 className="font-semibold text-[#0A1F44]">Review Your Request</h3>
                {([
                  ['Clinic', clinic.name],
                  ['Patient', form.patientName],
                  ['Phone', form.phone],
                  ['Service', form.service],
                  ['Date', form.appointmentDate],
                  ...(form.notes ? [['Notes', form.notes]] : []),
                ] as [string, string][]).map(([label, value]) => (
                  <div key={label} className="flex justify-between text-sm py-1 border-b border-gray-100 last:border-b-0">
                    <span className="text-gray-500">{label}</span>
                    <span className="font-medium text-gray-800 text-right max-w-xs">{value}</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 p-3 rounded-lg leading-relaxed">
                ⚠️ This submits a booking <strong>request</strong>. NearMe Clinic records your request and forwards it to the clinic, who will confirm availability with you.
              </p>
              {error && <p className="text-red-600 text-sm bg-red-50 p-3 rounded-lg border border-red-200">{error}</p>}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep('form')}
                  className="btn-secondary flex-1"
                  disabled={loading}
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="btn-primary flex-1"
                  disabled={loading}
                >
                  {loading ? 'Submitting…' : 'Submit Request'}
                </button>
              </div>
            </div>
          )}

          {step === 'success' && booking && (
            <div className="space-y-4 text-center">
              <div className="text-5xl">✅</div>
              <div>
                <h3 className="text-xl font-bold text-[#0A1F44] mb-1">Request Submitted!</h3>
                <p className="text-gray-500 text-sm">The clinic has received your appointment request.</p>
              </div>
              <div className="bg-[#E0FAF7] border border-[#B3F3EC] rounded-xl p-4 text-left space-y-2 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">Booking Ref:</span>
                  <span className="font-mono font-semibold text-[#00A891] tracking-wide">{booking.data.bookingReference}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Status:</span>
                  <span className="font-semibold text-[#00A891] capitalize">{booking.data.status}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Clinic:</span>
                  <span className="font-medium text-slate-800">{booking.data.clinicName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Service:</span>
                  <span className="font-medium text-slate-800">{booking.data.service}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Date:</span>
                  <span className="font-medium text-slate-800">{booking.data.appointmentDate}</span>
                </div>
              </div>
              <p className="text-xs text-gray-500 bg-gray-50 border border-gray-200 rounded-lg p-3">
                Save your booking reference <strong>{booking.data.bookingReference}</strong> — you&apos;ll need it to track your appointment status.
              </p>
              <div className="flex flex-col gap-2">
                <a
                  href={`/track?ref=${encodeURIComponent(booking.data.bookingReference)}`}
                  className="btn-primary w-full text-center"
                >
                  Track Your Appointment →
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-secondary w-full"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
