import React, { useState, useEffect } from 'react';
import { X, Download, CheckCircle2, ShieldCheck, MessageCircle } from 'lucide-react';
import { saveBrochureLead } from '../lib/supabase';
import { sanitizeDigits, isValidTenDigitPhone, PHONE_ERROR_MESSAGE } from '../lib/validation';

export default function DownloadBrochureModal({ packageItem, isOpen, onClose }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [peopleCount, setPeopleCount] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [submittedInfo, setSubmittedInfo] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setName('');
      setPhone('');
      setPeopleCount('');
      setPhoneError('');
      setSubmittedInfo(null);
      setSubmitted(false);
      setSubmitting(false);
    }
  }, [isOpen, packageItem?.id]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !packageItem) return null;

  const handleDownloadSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !peopleCount || submitting) return;
    if (!isValidTenDigitPhone(phone)) {
      setPhoneError(PHONE_ERROR_MESSAGE);
      return;
    }
    setPhoneError('');
    setSubmitting(true);

    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const cleanPeople = peopleCount;

    await saveBrochureLead({
      packageId: packageItem.id,
      packageName: packageItem.name,
      destination: packageItem.destination,
      guestName: cleanName,
      phone: cleanPhone,
      peopleCount: cleanPeople
    });

    setSubmittedInfo({ name: cleanName, phone: cleanPhone, peopleCount: cleanPeople });
    setName('');
    setPhone('');
    setPeopleCount('');
    setSubmitting(false);
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-[80] overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md bg-white rounded-3xl border border-slate-200/90 shadow-2xl overflow-hidden text-slate-900 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {!submitted ? (
          <div>
            {/* Dark Navy Header Banner (Aura Trills palette, Screenshot-2 compact format) */}
            <div className="relative bg-[#10192A] text-white px-6 pt-7 pb-6 text-center border-b-2 border-sky-500">
              <button
                onClick={onClose}
                className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="w-11 h-11 rounded-full bg-sky-500/20 border border-sky-400/30 text-sky-400 flex items-center justify-center mx-auto mb-3">
                <Download className="w-5 h-5" />
              </div>

              <h3 className="font-sans text-xl sm:text-2xl font-bold text-white tracking-tight leading-snug">
                Download Trip PDF
              </h3>
              <p className="text-xs sm:text-[13px] text-slate-300 mt-1 font-normal truncate px-2">
                {packageItem.name}
                {packageItem.duration ? ` • ${packageItem.duration}` : ''}
              </p>
            </div>

            {/* Clean White Form Body */}
            <form onSubmit={handleDownloadSubmit} autoComplete="off" className="p-5 sm:p-6 space-y-4">
              {/* Your Name */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-100 focus:outline-none transition-all font-normal"
                />
              </div>

              {/* Number of People (Digits Only) */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  No. of People
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  value={peopleCount}
                  onChange={(e) => setPeopleCount(sanitizeDigits(e.target.value))}
                  placeholder="e.g. 4"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-100 focus:outline-none transition-all font-normal"
                />
              </div>

              {/* WhatsApp Number (+91 Prefix Box + 10-Digit Input) */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  WhatsApp Number
                </label>
                <div
                  className={`flex items-center bg-slate-50 border rounded-xl overflow-hidden focus-within:bg-white focus-within:ring-2 transition-all ${
                    phoneError
                      ? 'border-rose-500 focus-within:border-rose-500 focus-within:ring-rose-100'
                      : 'border-slate-200 focus-within:border-sky-500 focus-within:ring-sky-100'
                  }`}
                >
                  <span className="px-3.5 py-2.5 text-sm font-medium text-slate-700 border-r border-slate-200 bg-slate-100/70 select-none">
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
                    placeholder="10-digit number"
                    className="w-full bg-transparent px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none font-normal"
                  />
                </div>
                {phoneError && (
                  <p className="mt-1 text-xs font-medium text-rose-600">{phoneError}</p>
                )}
              </div>

              {/* Submit Button — "Done" */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 disabled:opacity-60 text-white font-semibold text-sm rounded-xl transition-all shadow-md cursor-pointer flex items-center justify-center gap-2 mt-1"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{submitting ? 'Submitting...' : 'Done'}</span>
              </button>

              {/* Privacy Assurance */}
              <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500 pt-0.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Your data is safe. No spam, ever.</span>
              </div>
            </form>
          </div>
        ) : (
          /* SUCCESS CONFIRMATION */
          <div className="text-center p-6 sm:p-8 animate-fade-in space-y-4">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 mx-auto shadow-xs">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="text-[11px] uppercase tracking-[0.2em] text-emerald-700 font-bold">
              Request Confirmed
            </div>

            <h4 className="font-sans text-xl font-bold text-slate-900 leading-snug">
              Thank You, {submittedInfo?.name}!
            </h4>

            <p className="text-sm text-slate-600 leading-relaxed max-w-xs mx-auto">
              You will soon get your itinerary PDF for <strong className="text-slate-900">{packageItem.name}</strong> on WhatsApp <strong className="text-emerald-700">+91 {submittedInfo?.phone}</strong>.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
              <a
                href={`https://wa.me/918446345207?text=${encodeURIComponent(
                  `Hello Aura Trills! Please share the itinerary PDF for *${packageItem.name}* (${submittedInfo?.peopleCount} Person(s)).`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-5 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat on WhatsApp</span>
              </a>
              <button
                onClick={onClose}
                className="py-2.5 px-6 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
