import React, { useState } from 'react';
import { DESTINATIONS, PACKAGES } from '../data/travelData';
import InteractiveDotsCanvas from './InteractiveDotsCanvas';
import { 
  ArrowUpRight, 
  GraduationCap, 
  Globe, 
  MessageCircle,
  SlidersHorizontal,
  Search,
  X
} from 'lucide-react';

const PACKAGE_CATEGORY_TABS = [
  {
    id: 'all',
    label: 'Famous Packages',
    destIds: [
      'manali', 'kerala', 'spiti', 'ladakh',
      'kashmir', 'goa',
      'ooty', 'darjeeling', 'rishikesh', 'varanasi', 'shimla', 'konkan'
    ]
  },
  {
    id: 'north',
    label: 'North India',
    destIds: ['manali', 'spiti', 'kashmir', 'ladakh', 'shimla', 'rishikesh', 'varanasi']
  },
  {
    id: 'west-central',
    label: 'West & Central',
    destIds: ['goa', 'udaipur', 'konkan', 'pachmarhi']
  },
  {
    id: 'south',
    label: 'South India',
    destIds: ['kerala', 'coorg', 'ooty']
  },
  {
    id: 'east-northeast',
    label: 'East & Northeast',
    destIds: ['meghalaya', 'darjeeling']
  }
];

export default function Packages({ onSelectDestination, onSelectPackage, onOpenPlanner }) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const getTripCount = (destId) => {
    return PACKAGES.filter(p => p.destinationId === destId).length;
  };

  const currentTab = PACKAGE_CATEGORY_TABS.find(t => t.id === activeCategory) || PACKAGE_CATEGORY_TABS[0];
  const trimmedQuery = searchQuery.trim().toLowerCase();

  // When searching, search across ALL destinations (including regional & niche ones like Coorg, Udaipur, etc.)
  // and place exact/prefix name matches first at the top.
  const filteredDestinations = trimmedQuery
    ? DESTINATIONS
        .map((dest) => {
          const name = dest.name.toLowerCase();
          const tagline = (dest.tagline || '').toLowerCase();
          const headline = (dest.headline || '').toLowerCase();
          const desc = (dest.description || '').toLowerCase();
          const country = (dest.country || '').toLowerCase();

          let score = 0;
          if (name === trimmedQuery) score = 5;
          else if (name.startsWith(trimmedQuery)) score = 4;
          else if (name.includes(trimmedQuery)) score = 3;
          else if (headline.includes(trimmedQuery) || tagline.includes(trimmedQuery)) score = 2;
          else if (desc.includes(trimmedQuery) || country.includes(trimmedQuery)) score = 1;

          return { dest, score };
        })
        .filter((item) => item.score > 0)
        .sort((a, b) => b.score - a.score)
        .map((item) => item.dest)
    : DESTINATIONS.filter(dest =>
        dest.region === 'india' && currentTab.destIds.includes(dest.id)
      ).sort((a, b) => currentTab.destIds.indexOf(a.id) - currentTab.destIds.indexOf(b.id));

  return (
    <section id="packages" className="pt-6 sm:pt-8 pb-12 sm:pb-16 bg-[#F9FAFB] text-[#111827] relative overflow-visible transition-colors duration-500">
      {/* Interactive Mouse-Reactive Animated Dots Canvas */}
      <InteractiveDotsCanvas />

      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 relative z-20">
        
        {/* Minimalist Unified Utility Bar — Soft Restrained Color Accents (Sage Emerald + Coastal Sky) */}
        <div className="mb-8 sm:mb-10 bg-white rounded-2xl border border-slate-200/85 shadow-[0_8px_28px_rgba(15,23,42,0.05)] grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200/75 overflow-hidden">
          
          {/* Action 1: Student Discount */}
          <a
            href={`https://wa.me/918446345207?text=${encodeURIComponent(
              'Hello Aura Trills! I want to know more about the Student Discount on your packages.'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group px-4 py-3.5 sm:px-6 sm:py-4 bg-emerald-50/35 hover:bg-emerald-50/75 transition-colors flex items-center justify-between gap-2.5 sm:gap-4"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-emerald-100/80 text-emerald-700 border border-emerald-200/60 flex items-center justify-center shrink-0 group-hover:bg-emerald-600 group-hover:text-white group-hover:border-emerald-600 transition-colors">
                <GraduationCap className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] sm:tracking-[0.14em] text-emerald-700 block">
                  College &amp; Student Exclusive
                </span>
                <h3 className="font-sans text-xs sm:text-sm font-semibold text-slate-900 tracking-tight leading-snug">
                  Get Extra Student Discount
                </h3>
              </div>
            </div>
            <span className="shrink-0 inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-medium tracking-wide shadow-2xs transition-colors whitespace-nowrap">
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </span>
          </a>

          {/* Action 2: Customize Any Package */}
          <button
            type="button"
            onClick={() => onOpenPlanner && onOpenPlanner()}
            className="group px-4 py-3.5 sm:px-6 sm:py-4 bg-sky-50/35 hover:bg-sky-50/75 transition-colors flex items-center justify-between gap-2.5 sm:gap-4 cursor-pointer text-left"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-sky-100/80 text-[#0369A1] border border-sky-200/60 flex items-center justify-center shrink-0 group-hover:bg-[#0369A1] group-hover:text-white group-hover:border-[#0369A1] transition-colors">
                <Globe className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] sm:tracking-[0.14em] text-[#0369A1] block">
                  India &amp; Worldwide
                </span>
                <h3 className="font-sans text-xs sm:text-sm font-semibold text-slate-900 tracking-tight leading-snug">
                  Customize Any Package
                </h3>
              </div>
            </div>
            <span className="shrink-0 inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 rounded-full bg-[#0F172A] group-hover:bg-[#0369A1] text-white text-[11px] font-medium tracking-wide shadow-2xs transition-colors whitespace-nowrap">
              <SlidersHorizontal className="w-3 h-3" />
              <span>Customize</span>
            </span>
          </button>

        </div>

        {/* Minimalist Editorial Header + Pill Search + Underline Tabs */}
        <div className="mb-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#0369A1] block mb-1">
                Curated Destinations
              </span>
              <h2 className="font-sans text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">
                Handpicked Packages Across India
              </h2>
            </div>

            {/* Clean Rounded Pill Search Input */}
            <div className="relative w-full md:w-72 lg:w-80 shrink-0">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Coorg, Udaipur, Ooty..."
                aria-label="Search destinations"
                className="w-full pl-9 pr-8 py-2 rounded-full bg-white border border-slate-200/90 focus:border-[#0369A1] focus:outline-none focus:ring-2 focus:ring-[#0369A1]/15 text-xs text-slate-800 placeholder-slate-400 shadow-2xs transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          <div className="border-b border-slate-200/80">
            <div className="flex items-center gap-6 sm:gap-8 overflow-x-auto no-scrollbar -mb-px">
              {PACKAGE_CATEGORY_TABS.map((tab) => {
                const isActive = !trimmedQuery && activeCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setSearchQuery('');
                      setActiveCategory(tab.id);
                    }}
                    className={`shrink-0 py-2.5 border-b-2 text-[13px] sm:text-sm tracking-tight transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                      isActive
                        ? 'border-[#0369A1] text-[#0369A1] font-extrabold'
                        : 'border-transparent text-slate-800 hover:text-slate-950 hover:border-slate-400 font-bold'
                    }`}
                  >
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {trimmedQuery && (
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>
                Showing top matches for <strong className="text-slate-900">"{searchQuery.trim()}"</strong> ({filteredDestinations.length})
              </span>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-slate-900 hover:underline font-medium cursor-pointer"
              >
                Reset
              </button>
            </div>
          )}
        </div>

        {/* Destination Photo Cards Grid: Calm 4:3 proportions — 2 cards/row on phone, 3 cards/row on laptop */}
        {filteredDestinations.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center">
            <p className="text-sm text-slate-600 mb-3">
              No destination folder found for "{searchQuery.trim()}". We can still arrange a custom trip here!
            </p>
            <button
              type="button"
              onClick={() => onOpenPlanner && onOpenPlanner(searchQuery.trim())}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Request Custom Trip
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-3 gap-3.5 sm:gap-5 lg:gap-6">
          {filteredDestinations.map((dest) => {
            const tripCount = getTripCount(dest.id);

            return (
              <div
                key={dest.id}
                onClick={() => onSelectDestination(dest)}
                className={`group relative rounded-xl sm:rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-0.5 aspect-[4/3] border ${
                  dest.image
                    ? 'shadow-[0_3px_14px_rgba(15,23,42,0.06)] hover:shadow-[0_12px_28px_rgba(15,23,42,0.1)] bg-slate-200 border-slate-200/70'
                    : 'shadow-[0_2px_10px_rgba(15,23,42,0.03)] hover:shadow-[0_10px_24px_rgba(15,23,42,0.07)] bg-[#F8FAFC] border-slate-200/90'
                }`}
              >
                {dest.image && (
                  <>
                    {/* Full-bleed Crisp Native-Resolution Photo */}
                    <img
                      src={dest.image}
                      alt={dest.name}
                      loading="lazy"
                      decoding="async"
                      sizes="(max-width: 640px) 50vw, 33vw"
                      className="w-full h-full object-cover object-center"
                      onError={(e) => {
                        if (dest.id === 'meghalaya') {
                          e.currentTarget.src = '/meghalaya.jpg';
                        } else if (dest.id === 'ladakh') {
                          e.currentTarget.src = '/ladakh.jpg';
                        } else if (dest.id === 'spiti') {
                          e.currentTarget.src = '/spiti-valley-new.jpg';
                        } else if (dest.id === 'kerala') {
                          e.currentTarget.src = '/kerala-new.jpg';
                        }
                      }}
                    />

                    {/* Soft Scrim for Text Legibility Without Darkening Photo */}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-950/15 to-transparent transition-opacity duration-300 group-hover:from-slate-950/75 pointer-events-none"></div>
                  </>
                )}

                {/* Top Right: Soft Frosted-Glass Pill (Easy on the Eyes) */}
                <div className="absolute top-2 right-2 sm:top-3 sm:right-3 z-10">
                  <span className={`text-[8.5px] sm:text-[10px] font-semibold tracking-wider uppercase px-2 sm:px-2.5 py-0.5 rounded-full border ${
                    dest.image
                      ? 'bg-white/85 backdrop-blur-md text-slate-700 border-white/60 shadow-2xs'
                      : 'bg-white text-slate-600 border-slate-200/90'
                  }`}>
                    {tripCount > 0
                      ? `${tripCount} ${tripCount === 1 ? 'Trip' : 'Trips'}`
                      : 'Custom'}
                  </span>
                </div>

                {/* Bottom Row: Clean Balanced Destination Name + Subtle Glass Arrow */}
                <div className="absolute bottom-0 left-0 right-0 p-2.5 sm:p-4 z-10 flex items-end justify-between gap-1.5 sm:gap-2">
                  <h3 className={`font-sans text-xs sm:text-base md:text-lg font-semibold uppercase tracking-wider leading-tight group-hover:translate-x-0.5 transition-transform ${
                    dest.image ? 'text-white/95 drop-shadow-sm' : 'text-slate-800'
                  }`}>
                    {dest.name}
                  </h3>

                  <div className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full border flex items-center justify-center shrink-0 transition-all ${
                    dest.image
                      ? 'bg-white/20 backdrop-blur-md border-white/30 text-white group-hover:bg-white/35'
                      : 'bg-slate-100 border-slate-200 text-slate-600 group-hover:bg-sky-50 group-hover:text-sky-600'
                  }`}>
                    <ArrowUpRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        )}
      </div>
    </section>
  );
}
