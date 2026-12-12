import React from 'react';
import { DESTINATIONS, PACKAGES } from '../data/travelData';
import { Tent, ArrowUpRight } from 'lucide-react';

const TREK_CAMPING_IDS = [
  'hampta-pass',
  'kedarkantha',
  'chopta-tungnath',
  'triund',
  'valley-of-flowers',
  'kuari-pass-pangarchula',
  'brahmatal',
  'dayara-bugyal',
  'pangarchula',
  'bali-pass',
  'roopkund',
  'sar-pass'
];

export default function TreksAndCamping({ onSelectDestination }) {
  const trekDestinations = TREK_CAMPING_IDS
    .map((id) => DESTINATIONS.find((dest) => dest.id === id))
    .filter(Boolean);

  const getTripCount = (destId) => {
    return PACKAGES.filter((pkg) => pkg.destinationId === destId).length;
  };

  return (
    <section
      id="treks-camping"
      className="pt-6 pb-8 sm:pt-8 sm:pb-10 bg-white border-t border-slate-200/70 relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 relative z-10">
        {/* Section Header */}
        <div className="mb-5 pb-3 border-b border-slate-200/80">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400 mb-1.5">
              <Tent className="w-3.5 h-3.5 text-slate-500" />
              Himalayan Trails &amp; Camps
            </span>
            <h2 className="font-sans text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">
              Treks &amp; Camping
            </h2>
          </div>
        </div>

        {/* Treks & Camping Destination Cards Grid — Clean Blank Photo Slots Ready for Photos */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-3 gap-3.5 sm:gap-5 lg:gap-6">
          {trekDestinations.map((dest) => {
            const tripCount = getTripCount(dest.id);
            const hasImage = Boolean(dest.image);
            return (
              <div
                key={dest.id}
                onClick={() => onSelectDestination(dest)}
                className={`group relative rounded-xl sm:rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-0.5 aspect-[4/3] border ${
                  hasImage
                    ? 'bg-slate-200 border-slate-200/70 shadow-[0_3px_14px_rgba(15,23,42,0.06)] hover:shadow-[0_12px_28px_rgba(15,23,42,0.1)]'
                    : 'bg-[#F8FAFC] hover:bg-white border-slate-200/90 hover:border-sky-300/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] hover:shadow-[0_10px_24px_rgba(15,23,42,0.07)]'
                }`}
              >
                {hasImage && (
                  <>
                    <img
                      src={dest.image}
                      alt={dest.name}
                      className="w-full h-full object-cover object-center"
                      loading="lazy"
                      decoding="async"
                      sizes="(max-width: 640px) 50vw, 33vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-950/15 to-transparent transition-opacity duration-300 group-hover:from-slate-950/75 pointer-events-none"></div>
                  </>
                )}

                {/* Top Right Status Pill */}
                <div className="absolute top-2 right-2 sm:top-3 sm:right-3 z-10">
                  <span
                    className={`text-[8.5px] sm:text-[10px] font-semibold tracking-wider uppercase px-2 sm:px-2.5 py-0.5 rounded-full border ${
                      hasImage
                        ? 'bg-white/85 backdrop-blur-md text-slate-700 border-white/60 shadow-2xs'
                        : 'bg-white text-slate-600 border-slate-200/90'
                    }`}
                  >
                    {tripCount > 0
                      ? `${tripCount} ${tripCount === 1 ? 'Trip' : 'Trips'}`
                      : 'Custom'}
                  </span>
                </div>

                {/* Bottom Overlay Title + Arrow Icon */}
                <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4 z-10 flex items-end justify-between gap-2">
                  <h3
                    className={`font-sans text-xs sm:text-sm md:text-base font-semibold uppercase tracking-wider leading-snug group-hover:translate-x-0.5 transition-transform ${
                      hasImage ? 'text-white/95 drop-shadow-sm' : 'text-slate-800'
                    }`}
                  >
                    {dest.name}
                  </h3>

                  <div
                    className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full border flex items-center justify-center shrink-0 transition-all ${
                      hasImage
                        ? 'bg-white/20 backdrop-blur-md border-white/30 text-white group-hover:bg-white/35'
                        : 'bg-slate-100 border-slate-200 text-slate-600 group-hover:bg-sky-50 group-hover:border-sky-200 group-hover:text-sky-600'
                    }`}
                  >
                    <ArrowUpRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
