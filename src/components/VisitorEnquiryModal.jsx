import React, { useState, useEffect } from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import { AGENCY_NAME } from '../data/travelData';
import { saveVisitorEnquiry } from '../lib/supabase';
import { sanitizeDigits, isValidTenDigitPhone, PHONE_ERROR_MESSAGE } from '../lib/validation';

export default function VisitorEnquiryModal({ isOpen, onClose }) {
  const [name, setName] = useState('');
  const [destination, setDestination] = useState('');
  const [peopleCount, setPeopleCount] = useState('');
  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [submittedInfo, setSubmittedInfo] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setName('');
      setDestination('');
      setPeopleCount('');
      setPhone('');
      setPhoneError('');
      setSubmittedInfo(null);
      setSubmitted(false);
      setSubmitting(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !destination.trim() || !peopleCount || submitting) return;
    if (!isValidTenDigitPhone(phone)) {
      setPhoneError(PHONE_ERROR_MESSAGE);
      return;
    }
    setPhoneError('');
    setSubmitting(true);

    const cleanName = name.trim();
    const cleanDest = destination.trim();
    const cleanPhone = phone.trim();
    const cleanPeople = peopleCount;

    try {
      sessionStorage.setItem('aura_enquiry_dismissed', '1');
    } catch {
      // ignore storage errors in private browsing
    }

    await saveVisitorEnquiry({
      name: cleanName,
      destination: cleanDest,
      peopleCount: cleanPeople,
      phone: cleanPhone
    });

    setSubmittedInfo({ destination: cleanDest, peopleCount: cleanPeople, phone: cleanPhone });
    setName('');
    setDestination('');
    setPeopleCount('');
    setPhone('');
    setSubmitting(false);
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setSubmittedInfo(null);
      onClose();
    }, 2400);
  };

  const handleDismiss = () => {
    try {
      sessionStorage.setItem('aura_enquiry_dismissed', '1');
    } catch {
      // ignore
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in overflow-y-auto"
      onClick={handleDismiss}
    >
      <div
        className="relative w-full max-w-md bg-white rounded-2xl border border-slate-200/90 shadow-2xl overflow-hidden text-slate-800 p-6 sm:p-7 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={handleDismiss}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        {!submitted ? (
          <div>
            <div className="mb-5 text-left pr-6">
              <span className="text-[11px] uppercase tracking-[0.18em] text-sky-600 font-semibold block mb-1">
                {AGENCY_NAME}
              </span>
              <h3 className="font-sans text-xl font-bold text-slate-900 tracking-tight leading-snug">
                Plan Your Next Trip
              </h3>
              <p className="text-xs sm:text-[13px] text-slate-500 mt-1 font-normal leading-relaxed">
                Share your quick trip details & get verified prices for families, friends, couples & students.
              </p>
            </div>

            <form onSubmit={handleSubmit} autoComplete="off" className="space-y-3.5 text-left">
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
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 focus:outline-none transition-all font-normal"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Destination
                </label>
                <input
                  type="text"
                  required
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Where do you want to go? (e.g. Manali, Spiti)"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 focus:outline-none transition-all font-normal"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  No. of people
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  value={peopleCount}
                  onChange={(e) => setPeopleCount(sanitizeDigits(e.target.value))}
                  placeholder="e.g. 4"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 focus:outline-none transition-all font-normal"
                />
              </div>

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
                    value={phone}
                    onChange={(e) => {
                      const clean = sanitizeDigits(e.target.value).slice(0, 12);
                      setPhone(clean);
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

              <button
                type="submit"
                disabled={submitting}
                className="w-full mt-2 py-3 bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white font-semibold text-sm rounded-xl transition-all shadow-sm cursor-pointer"
              >
                {submitting ? 'Submitting...' : 'Continue'}
              </button>
            </form>
          </div>
        ) : (
          <div className="text-center py-6 space-y-2.5">
            <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="font-sans text-xl font-bold text-slate-800">Thank You!</h4>
            <p className="text-xs sm:text-sm text-slate-500 max-w-xs mx-auto leading-relaxed">
              We’ve sent your request for <strong className="text-slate-700">{submittedInfo?.destination}</strong> ({submittedInfo?.peopleCount} {Number(submittedInfo?.peopleCount) === 1 ? 'person' : 'people'}). Our team will reach out on <strong className="text-slate-700">{submittedInfo?.phone}</strong> shortly.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
