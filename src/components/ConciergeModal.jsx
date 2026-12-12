import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, Globe, MapPin } from 'lucide-react';
import { AGENCY_NAME } from '../data/travelData';
import { saveCustomTripRequest } from '../lib/supabase';
import { sanitizeDigits, isValidTenDigitPhone, PHONE_ERROR_MESSAGE } from '../lib/validation';

export default function ConciergeModal({ isOpen, onClose, initialDestination = '', mode = 'package' }) {
  const isTrekMode = mode === 'trek';
  const [tripScope, setTripScope] = useState('national');
  const [destination, setDestination] = useState('');
  const [dates, setDates] = useState('');
  const [groupSize, setGroupSize] = useState('');
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [submittedInfo, setSubmittedInfo] = useState(null);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDestination(typeof initialDestination === 'string' ? initialDestination : '');
      setDates('');
      setGroupSize('');
      setName('');
      setContact('');
      setPhoneError('');
      setSubmittedInfo(null);
      setSent(false);
      setSubmitting(false);
    }
  }, [isOpen, initialDestination, mode]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!isValidTenDigitPhone(contact)) {
      setPhoneError(PHONE_ERROR_MESSAGE);
      return;
    }
    setPhoneError('');
    setSubmitting(true);

    const destClean = destination.trim();
    const datesClean = dates.trim();
    const groupClean = groupSize.trim();
    const nameClean = name.trim();
    const contactClean = contact.trim();

    await saveCustomTripRequest({
      mode: isTrekMode ? 'trek' : 'package',
      tripScope: isTrekMode ? 'trek' : tripScope,
      destination: destClean,
      dates: datesClean,
      groupSize: groupClean,
      name: nameClean,
      contact: contactClean
    });

    setSubmittedInfo({ destination: destClean, contact: contactClean });
    setDestination('');
    setDates('');
    setGroupSize('');
    setName('');
    setContact('');
    setSubmitting(false);
    setSent(true);
    setTimeout(() => {
      setSent(false);
      setSubmittedInfo(null);
      onClose();
    }, 2600);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-lg bg-white rounded-3xl border border-slate-200/90 shadow-2xl overflow-hidden text-slate-900 p-6 sm:p-8 my-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center transition-all cursor-pointer shadow-xs"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {!sent ? (
          <div>
            <div className="text-[11px] uppercase tracking-[0.18em] text-sky-600 font-semibold mb-1">
              {isTrekMode ? 'Customize Treks & Camps' : 'Customize Packages'}
            </div>
            <h3 className="font-sans text-xl sm:text-2xl font-bold text-slate-900 mb-4 leading-snug tracking-tight">
              {isTrekMode ? 'Customize All Treks' : 'Customize Any National or International Package'}
            </h3>

            {/* National vs International Toggle (Package mode only) */}
            {!isTrekMode && (
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl mb-4">
                <button
                  type="button"
                  onClick={() => setTripScope('national')}
                  className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    tripScope === 'national'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5 text-sky-600" />
                  <span>National (India)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTripScope('international')}
                  className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    tripScope === 'international'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5 text-emerald-600" />
                  <span>International</span>
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit} autoComplete="off" className="space-y-3.5">
              {/* 1. Name */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 focus:outline-none font-normal transition-all"
                />
              </div>

              {/* 2. Destination */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  {isTrekMode
                    ? 'Trek / Campsite / Route'
                    : tripScope === 'national'
                    ? 'Destination'
                    : 'International Destination'}
                </label>
                <input
                  type="text"
                  required
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder={
                    isTrekMode
                      ? 'e.g. Hampta Pass, Kedarkantha, Chopta, Triund'
                      : tripScope === 'national'
                      ? 'e.g. Manali, Spiti, Ladakh, Coorg, Kerala'
                      : 'e.g. Bali, Vietnam, Dubai, Thailand, Europe'
                  }
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 focus:outline-none transition-all font-normal"
                />
              </div>

              {/* 3. Number of People & 4. Days of Travel */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Number of people
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    required
                    value={groupSize}
                    onChange={(e) => setGroupSize(sanitizeDigits(e.target.value))}
                    placeholder="e.g. 4"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 focus:outline-none font-normal transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Days of travel
                  </label>
                  <input
                    type="text"
                    required
                    value={dates}
                    onChange={(e) => setDates(e.target.value)}
                    placeholder="e.g. 5 Days"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 focus:outline-none font-normal transition-all"
                  />
                </div>
              </div>

              {/* 5. Mobile / WhatsApp Number */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Mobile number
                </label>
                <div
                  className={`flex items-center bg-white border rounded-xl overflow-hidden focus-within:ring-2 transition-all ${
                    phoneError
                      ? 'border-rose-500 focus-within:border-rose-500 focus-within:ring-rose-100'
                      : 'border-slate-200 focus-within:border-sky-500 focus-within:ring-sky-100'
                  }`}
                >
                  <span className="px-3.5 py-2.5 text-sm font-medium text-slate-700 border-r border-slate-200 bg-slate-50 select-none">
                    +91
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    required
                    value={contact}
                    onChange={(e) => {
                      const clean = sanitizeDigits(e.target.value).slice(0, 12);
                      setContact(clean);
                      if (phoneError && clean.length >= 10) setPhoneError('');
                    }}
                    placeholder="10-digit mobile number"
                    className="w-full bg-transparent px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none font-normal"
                  />
                </div>
                {phoneError && (
                  <p className="mt-1 text-xs font-medium text-rose-600">{phoneError}</p>
                )}
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 px-4 bg-[#0F172A] hover:bg-sky-600 disabled:opacity-60 text-white font-semibold text-sm rounded-xl transition-all shadow-md cursor-pointer"
                >
                  {submitting ? 'Submitting...' : 'Request Custom Package'}
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="text-center py-8 animate-fade-in space-y-3">
            <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 mx-auto mb-3 shadow-xs">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h4 className="font-sans text-2xl font-extrabold text-slate-900">Custom Request Sent!</h4>
            <p className="text-xs sm:text-sm text-slate-600 font-normal leading-relaxed max-w-sm mx-auto">
              Your custom {isTrekMode ? 'trek & camping' : tripScope} request for <strong className="text-slate-900">{submittedInfo?.destination || 'your trip'}</strong> has been sent. Our team will reach out on <strong className="text-slate-900">{submittedInfo?.contact}</strong> shortly!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
