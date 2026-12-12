import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { X, ArrowRight, Clock, CheckCircle2, ChevronLeft, ShieldCheck } from 'lucide-react';
import { PACKAGES } from '../data/travelData';

function formatDaysNights(durationText) {
  const raw = String(durationText || '').trim();
  if (!raw) return 'Custom';
  if (/^\d+\s*D\s*\/\s*\d+\s*N$/i.test(raw)) {
    return raw.toUpperCase().replace(/\s+/g, ' ');
  }
  const dnMatch = raw.match(/(\d+)\s*Days?\s*\/\s*(\d+)\s*Nights?/i);
  if (dnMatch) {
    return `${dnMatch[1]}D / ${dnMatch[2]}N`;
  }
  const daysOnly = raw.match(/(\d+)\s*Days?/i);
  if (daysOnly) {
    const d = Number(daysOnly[1]);
    return d > 1 ? `${d}D / ${d - 1}N` : `${d}D`;
  }
  return raw;
}

export default function DestinationModal({
  destination,
  initialScrollTop = 0,
  onClose,
  onSelectPackage,
  onOpenPlanner,
}) {
  const scrollContainerRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useLayoutEffect(() => {
    const el = scrollContainerRef.current;
    if (!el || !initialScrollTop) return;
    el.scrollTop = initialScrollTop;
    const rafId = window.requestAnimationFrame(() => {
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = initialScrollTop;
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [destination?.id, initialScrollTop]);

  if (!destination) return null;

  const handleOpenPackage = (pkg) => {
    const currentScroll = scrollContainerRef.current ? scrollContainerRef.current.scrollTop : 0;
    onSelectPackage(pkg, currentScroll);
  };

  // Find all packages for this destination
  const allDestPackages = PACKAGES.filter(p => p.destinationId === destination.id);
  const filteredPackages = allDestPackages;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex justify-center items-center sm:p-6">
      <div className="relative w-full h-full sm:h-auto sm:max-h-[92vh] max-w-7xl xl:max-w-[1360px] bg-white sm:rounded-3xl shadow-2xl overflow-hidden text-[#0F172A] sm:border border-slate-200 flex flex-col">
        
        {/* Fixed Header Bar (Sits cleanly above scrollable content with zero overlap) */}
        <div className="shrink-0 z-30 flex items-center justify-between px-4 sm:px-10 py-3.5 bg-white border-b border-slate-200/80">
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600 hover:text-slate-900 transition-colors cursor-pointer group"
          >
            <ChevronLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            <span>Back to All Places</span>
          </button>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 hover:text-slate-950 flex items-center justify-center transition-all cursor-pointer shadow-xs"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div ref={scrollContainerRef} className="flex-1 overflow-y-auto">
        {/* Header Section */}
        <div className="px-4 sm:px-10 pt-5 pb-4">
          <div className="text-xs sm:text-sm font-extrabold tracking-widest text-sky-500 uppercase mb-1">
            {allDestPackages.length > 0
              ? `${allDestPackages.length} ${allDestPackages.length === 1 ? 'TRIP' : 'TRIPS'} AVAILABLE`
              : 'NEW DESTINATION SLOT • CUSTOM PACKAGES AVAILABLE'}
          </div>
          
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#0F172A] tracking-tight font-sans">
            {destination.name} Trips
          </h2>
        </div>

        {/* Trips Cards Grid - Centered across all destinations and counts */}
        <div className="px-6 sm:px-10 pb-10">
          <div className="flex flex-wrap justify-center gap-5 sm:gap-6">
            {filteredPackages.map((pkg) => {
              const priceFormatted = pkg.startingPriceINR.toLocaleString('en-IN');
              const origPriceFormatted = pkg.originalPriceINR
                ? pkg.originalPriceINR.toLocaleString('en-IN')
                : (Math.round((pkg.startingPriceINR * 1.15) / 100) * 100).toLocaleString('en-IN');

              return (
                <div
                  key={pkg.id}
                  className="w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] max-w-[390px] group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
                >
                  {/* Card Image Section */}
                  <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-slate-100">
                    <img
                      src={pkg.image}
                      alt={pkg.name}
                      decoding="async"
                      sizes="(max-width: 640px) 100vw, 390px"
                      className="w-full h-full object-cover object-center"
                      onError={(e) => {
                        if (pkg.destinationId === 'meghalaya') {
                          e.currentTarget.src = '/meghalaya.jpg';
                        } else if (pkg.destinationId === 'spiti') {
                          e.currentTarget.src = '/spiti-valley-new.jpg';
                        }
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/15 pointer-events-none"></div>

                    {/* Top Left Badge (e.g., Group departures) */}
                    {pkg.badge && (
                      <div className="absolute top-3 left-3 z-10">
                        <span className="text-[11px] font-semibold tracking-wide bg-black/60 backdrop-blur-md text-white px-3 py-1 rounded-md border border-white/10">
                          {pkg.badge}
                        </span>
                      </div>
                    )}

                    {/* Bottom Left Duration Badge (XD / YN format) */}
                    <div className="absolute bottom-3 left-3 z-10">
                      <span className="text-xs font-bold text-white bg-black/75 backdrop-blur-md px-3 py-1 rounded-md flex items-center gap-1.5 border border-white/10 tabular-nums">
                        <Clock className="w-3.5 h-3.5 text-white" />
                        <span>{formatDaysNights(pkg.duration)}</span>
                      </span>
                    </div>
                  </div>

                  {/* Card Content Section */}
                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                    <div>
                      {/* Filter Tag Pills */}
                      {pkg.tags && !pkg.hideTagsOnCard && (
                        <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
                          {pkg.tags.map((tag, tIdx) => (
                            <span
                              key={tIdx}
                              className="bg-sky-50 text-sky-800 text-[11px] font-medium px-2.5 py-0.5 rounded-md border border-sky-100"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Title */}
                      <h3
                        onClick={() => handleOpenPackage(pkg)}
                        className="font-sans text-xl sm:text-2xl font-bold text-[#0F172A] hover:text-sky-600 transition-colors leading-snug cursor-pointer line-clamp-1"
                      >
                        {pkg.name}
                      </h3>
                    </div>

                    {/* Price & Action Buttons */}
                    <div className="pt-4 mt-4 border-t border-slate-100 space-y-3">
                      <div className="flex items-baseline justify-between">
                        <div>
                          <span className="text-[10px] uppercase tracking-wider text-slate-400 font-medium block">
                            Starting from
                          </span>
                          <div className="flex items-baseline gap-2">
                            <span className="font-sans text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
                              ₹{priceFormatted}
                            </span>
                            <span className="text-slate-400 text-xs line-through">₹{origPriceFormatted}</span>
                          </div>
                        </div>
                        <span className="text-[11px] text-slate-500 font-medium">per person</span>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {/* Enquire Button - Directly opens WhatsApp to 8446345207 */}
                        <a
                          href={`https://wa.me/918446345207?text=${encodeURIComponent(`Hello Aura Trills, I would like to enquire about ${pkg.name} (${pkg.duration}).`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="py-2.5 px-2 rounded-xl border border-slate-300 hover:border-slate-400 hover:bg-slate-50 text-slate-800 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap flex items-center justify-center text-center shadow-sm"
                        >
                          Enquire
                        </a>

                        {/* View Itinerary Button (Refined Luxury Light Sky Blue) */}
                        <button
                          onClick={() => handleOpenPackage(pkg)}
                          className="py-2.5 px-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md hover:shadow-sky-500/25 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap text-center"
                        >
                          <span>View Itinerary</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {allDestPackages.length === 0 ? (
            <div className="max-w-2xl mx-auto my-4 bg-slate-50 rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
              <div className={`grid grid-cols-1 ${destination.image ? 'sm:grid-cols-12' : ''} items-center`}>
                {destination.image && (
                  <div className="sm:col-span-5 h-52 sm:h-full min-h-[220px] bg-slate-200">
                    <img
                      src={destination.image}
                      alt={destination.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className={`${destination.image ? 'sm:col-span-7' : ''} p-6 sm:p-8 text-left space-y-3`}>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full border border-emerald-200">
                    Packages Updating Soon • Family, Group &amp; Student Trips
                  </span>
                  <h3 className="font-sans text-xl sm:text-2xl font-bold text-[#0F172A]">
                    {destination.name} Custom Trips & Fixed Batches
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {destination.description || `Pre-vetted itineraries and fixed departure details for ${destination.name} are being added soon. Meanwhile, enquire directly to customize a trip through our audited partner agencies!`}
                  </p>
                  <div className="pt-2 flex flex-wrap gap-2.5">
                    <a
                      href={`https://wa.me/918446345207?text=${encodeURIComponent(`Hello Aura Trills! I want to enquire about ${destination.name} packages for family, group, or student travel.`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-sm"
                    >
                      Enquire on WhatsApp
                    </a>
                    <button
                      onClick={() => onOpenPlanner && onOpenPlanner(destination.name)}
                      className="px-4 py-2.5 rounded-xl bg-[#0F172A] hover:bg-sky-600 text-white font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
                    >
                      Customize Trip →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
        </div>

      </div>
    </div>
  );
}
