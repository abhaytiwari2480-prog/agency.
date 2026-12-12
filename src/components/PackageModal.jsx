import React, { useState, useEffect, useMemo } from 'react';
import { savePackageBooking } from '../lib/supabase';
import { sanitizeDigits, isValidTenDigitPhone, PHONE_ERROR_MESSAGE } from '../lib/validation';
import {
  X,
  Clock,
  Star,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  ArrowRight,
  Download,
  MapPin,
  Calendar,
  Users,
  Phone,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  AlertTriangle,
  Compass,
  Sparkles,
  Check,
  Utensils,
  Hotel,
  Bus,
  MessageCircle,
  Send,
  Info,
  HelpCircle,
  Lightbulb
} from 'lucide-react';
import { AGENCY_NAME } from '../data/travelData';

function normalizeCancellationPolicyItem(item) {
  if (item && typeof item === 'object') {
    return {
      timing: item.timing || '',
      note: item.note || '',
      refund: item.refund || 'Policy',
    };
  }
  const text = String(item || '').trim();
  const colonIdx = text.indexOf(':');
  const timing = colonIdx > -1 ? text.slice(0, colonIdx).trim() : 'Cancellation Window';
  const rest = colonIdx > -1 ? text.slice(colonIdx + 1).trim() : text;

  let refund = 'See Note';
  let note = rest;

  if (/^full refund\s*\((.+)\)$/i.test(rest)) {
    const match = rest.match(/^full refund\s*\((.+)\)$/i);
    refund = 'Full Refund';
    note = match[1].trim();
  } else if (/full refund/i.test(rest)) {
    refund = 'Full Refund';
  } else if (/\b(\d+)\s*%/i.test(rest)) {
    const match = rest.match(/\b(\d+)\s*%/i);
    refund = `${match[1]}% Refund`;
  } else if (/no\s*refund/i.test(rest)) {
    refund = 'No Refund';
    note = /^no\s*refund$/i.test(rest)
      ? 'Non-refundable due to advance hotel & transport blocking'
      : rest;
  }

  return { timing, note, refund };
}

export default function PackageModal({ packageItem, onClose, onBack, onOpenPlanner, onDownloadPackage }) {
  // Key state hooks
  const [selectedCityId, setSelectedCityId] = useState('');
  const [selectedSharingId, setSelectedSharingId] = useState('quad');
  const [selectedGuests, setSelectedGuests] = useState(1);
  const [pickupPoint, setPickupPoint] = useState('');
  const [dropPoint, setDropPoint] = useState('');
  const [isReadMore, setIsReadMore] = useState(false);
  const [expandedDays, setExpandedDays] = useState({ 0: true, 1: true });
  const [allExpanded, setAllExpanded] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [bookingName, setBookingName] = useState('');
  const [bookingPhone, setBookingPhone] = useState('');
  const [bookingEmail, setBookingEmail] = useState('');
  const [bookingPhoneError, setBookingPhoneError] = useState('');
  const [bookingSubmitted, setBookingSubmitted] = useState(false);

  const openBookingModal = () => {
    setBookingName('');
    setBookingPhone('');
    setBookingEmail('');
    setBookingPhoneError('');
    setBookingSubmitted(false);
    setIsBookingModalOpen(true);
  };

  // Close modal on Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (isBookingModalOpen) {
          setIsBookingModalOpen(false);
          return;
        }
        (onBack || onClose)();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isBookingModalOpen, onBack, onClose]);

  // Comprehensive data preparation with intelligent fallbacks
  const data = useMemo(() => {
    if (!packageItem) return null;

    // Departure hubs with city thumbnails and duration pills
    const departureHubs = packageItem.departureHubs || [
      {
        id: 'delhi',
        city: 'Delhi',
        days: packageItem.duration || '8 Days / 7 Nights',
        daysShort: '8 Days',
        priceINR: packageItem.startingPriceINR,
        originalPriceINR: packageItem.originalPriceINR || Math.round((packageItem.startingPriceINR * 1.15) / 100) * 100,
        image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1200&q=90',
        pickup: 'Majnu Ka Tila / Kashmere Gate (08:30 PM)',
        drop: 'Kashmere Gate ISBT (08:00 AM)'
      },
      {
        id: 'chandigarh',
        city: 'Chandigarh',
        days: '7 Days / 6 Nights',
        daysShort: '7 Days',
        priceINR: Math.max(9999, packageItem.startingPriceINR - 1000),
        originalPriceINR: Math.round((packageItem.startingPriceINR * 1.1) / 100) * 100,
        image: 'https://images.unsplash.com/photo-1597042034823-380d55e82b75?auto=format&fit=crop&w=1200&q=90',
        pickup: 'Tribune Chowk / Zirakpur (01:00 AM)',
        drop: 'Tribune Chowk (06:00 AM)'
      },
      {
        id: 'mumbai',
        city: 'Mumbai',
        days: '8 Days / 7 Nights',
        daysShort: '8 Days',
        priceINR: packageItem.startingPriceINR + 5000,
        originalPriceINR: Math.round(((packageItem.startingPriceINR + 5000) * 1.15) / 100) * 100,
        image: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=90',
        pickup: 'CSMT / Airport connection to Delhi Hub',
        drop: 'Mumbai'
      },
      {
        id: 'bangalore',
        city: 'Bangalore',
        days: '8 Days / 7 Nights',
        daysShort: '8 Days',
        priceINR: packageItem.startingPriceINR + 6000,
        originalPriceINR: Math.round(((packageItem.startingPriceINR + 6000) * 1.15) / 100) * 100,
        image: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=1200&q=90',
        pickup: 'Kempegowda Airport to Delhi Hub',
        drop: 'Bangalore'
      }
    ];

    // Sharing pricing tiers matching Image 1
    const sharingOptions = packageItem.sharingOptions || [
      { id: 'quad', type: 'Quad Sharing', subtitle: '4 Persons / Room', priceDiffINR: 0, tag: 'Most Popular' },
      { id: 'triple', type: 'Triple Sharing', subtitle: '3 Persons / Room', priceDiffINR: 1000, tag: 'Recommended' },
      { id: 'double', type: 'Double Sharing', subtitle: '2 Persons (Couple / Duo)', priceDiffINR: 2000, tag: 'Private Room' }
    ];

    // Batch months
    const batchMonths = packageItem.batchMonths || [
      {
        month: 'OCTOBER',
        batches: [
          { date: '31-Oct To 07-Nov', status: 'Available (4 spots left)', urgent: true },
          { date: '12 Oct - 19 Oct', status: 'Available', urgent: false },
          { date: '19 Oct - 26 Oct', status: 'Filling Fast', urgent: true }
        ]
      },
      {
        month: 'NOVEMBER',
        batches: [
          { date: '07-Nov To 14-Nov', status: 'Available (6 spots left)', urgent: false },
          { date: '14-Nov To 21-Nov', status: 'Filling Fast', urgent: true },
          { date: '21-Nov To 28-Nov', status: 'Available', urgent: false }
        ]
      },
      {
        month: 'DECEMBER',
        batches: [
          { date: '05-Dec To 12-Dec', status: 'Winter White (Available)', urgent: false },
          { date: '21-Dec To 28-Dec', status: 'Christmas Special (Filling Fast)', urgent: true },
          { date: '28-Dec To 04-Jan', status: 'New Year Special (Almost Full)', urgent: true }
        ]
      }
    ];

    // Route breadcrumb
    const route = packageItem.route || [
      'Delhi',
      'Shimla',
      packageItem.destination,
      'Alpine Sanctuary',
      'Delhi'
    ];

    // Exclusions
    const exclusions = packageItem.exclusions || [
      '5% GST applicable on final invoice checkout',
      'Lunches and personal café / restaurant orders during road transit',
      'Monument entrance donations, camera passes, or heritage activity tickets',
      'Room heater charges at high-altitude hotels/homestays (payable directly if requested)',
      'Any extra transport costs or 4x4 charges incurred due to severe weather, snowfall, or road blockages',
      'Emergency medical evacuations, hospital expenses, or personal travel insurance',
      'Tips to chauffeurs, porters, or local guides and personal shopping expenses'
    ];

    // Cancellation policy
    const rawCancellationPolicy = packageItem.cancellationPolicy || [
      { timing: 'More than 30 Days before departure', refund: '90% Refund', note: 'Or 100% Aura Trills Expedition Voucher valid for 12 months' },
      { timing: '21 to 30 Days before departure', refund: '75% Refund', note: 'Direct refund to source payment method within 5-7 working days' },
      { timing: '11 to 20 Days before departure', refund: '50% Refund', note: 'Standard processing deduction applies' },
      { timing: '0 to 10 Days before departure', refund: 'Non-refundable', note: 'Due to advance fleet and high-camp blocking' }
    ];
    const cancellationPolicy = rawCancellationPolicy.map(normalizeCancellationPolicyItem);

    // Important notes
    const importantNotes = packageItem.importantNotes || [
      'Altitude & Acclimatization: High-altitude regions require proper hydration, gradual acclimatization, and warm layered clothing.',
      'Weather & Mountain Passes: High mountain passes are subject to safety clearances by the Border Roads Organisation (BRO). Route adjustments may be made for guest safety.',
      'Mobile Connectivity: BSNL and Jio postpaid SIM cards work best in mountain sectors; remote valleys may experience intermittent signal.',
      'Identity Proof: Valid Government Photo ID (Aadhaar / Voter ID / Passport) is strictly mandatory for Inner Line permit verification.'
    ];

    return {
      packageTotalINR: packageItem.packageTotalINR,
      originalPackageTotalINR: packageItem.originalPackageTotalINR,
      departureHubs,
      sharingOptions,
      batchMonths,
      route,
      exclusions,
      cancellationPolicy,
      importantNotes
    };
  }, [packageItem]);

  // Initialize selectedCity & sharing options once data is loaded
  useEffect(() => {
    if (data && data.departureHubs && data.departureHubs.length > 0) {
      setSelectedCityId(data.departureHubs[0].id);
      setPickupPoint(data.departureHubs[0].pickup);
      setDropPoint(data.departureHubs[0].drop);
    }
    if (data && data.sharingOptions && data.sharingOptions.length > 0) {
      setSelectedSharingId(data.sharingOptions[0].id);
    }
  }, [packageItem, data]);

  if (!packageItem || !data) return null;

  // Active City
  const activeCity = data.departureHubs.find((h) => h.id === selectedCityId) || data.departureHubs[0];

  // Active Sharing Tier
  const activeSharing = data.sharingOptions.find((s) => s.id === selectedSharingId) || data.sharingOptions[0];

  // Price calculations
  const perPersonPrice = activeSharing?.priceExactINR || ((activeCity.priceINR || packageItem.startingPriceINR) + (activeSharing?.priceDiffINR || 0));
  const perPersonOriginalPrice = Math.round(perPersonPrice * 1.18 / 100) * 100;
  const totalPrice = perPersonPrice * selectedGuests;

  // Toggle individual day
  const toggleDay = (idx) => {
    setExpandedDays((prev) => ({
      ...prev,
      [idx]: !prev[idx]
    }));
  };

  // Toggle all days
  const handleToggleAllDays = () => {
    const itin = packageItem.itinerary || packageItem.itineraryDays || [];
    if (allExpanded) {
      setExpandedDays({});
      setAllExpanded(false);
    } else {
      const all = {};
      itin.forEach((_, idx) => {
        all[idx] = true;
      });
      setExpandedDays(all);
      setAllExpanded(true);
    }
  };

  // Handle Hub selection
  const handleSelectCity = (hub) => {
    setSelectedCityId(hub.id);
    setPickupPoint(hub.pickup);
    setDropPoint(hub.drop);
  };

  // Handle WhatsApp direct booking
  const handleWhatsAppInquiry = () => {
    const text = encodeURIComponent(
      `Hello Aura Trills! I want to talk with you regarding the *${packageItem.name}* package.\n\n` +
      `• *Departure City*: ${activeCity.city} (${activeCity.daysShort || activeCity.days})\n` +
      `• *Sharing Tier*: ${activeSharing.type}\n` +
      `• *Number of People*: ${selectedGuests} Guest(s)\n` +
      `• *Estimated Price*: ₹${totalPrice.toLocaleString('en-IN')}\n` +
      `• *Pickup Point*: ${pickupPoint}\n` +
      `• *Dropping Point*: ${dropPoint}\n\n` +
      `Please confirm slot availability and next steps.`
    );
    window.open(`https://wa.me/918446345207?text=${text}`, '_blank');
  };

  // Handle booking form submission (saves cleanly to Supabase + Google Sheet without WhatsApp redirect)
  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!isValidTenDigitPhone(bookingPhone)) {
      setBookingPhoneError(PHONE_ERROR_MESSAGE);
      return;
    }
    setBookingPhoneError('');

    const cleanName = bookingName.trim();
    const cleanPhone = bookingPhone.trim();
    const cleanEmail = bookingEmail.trim();

    await savePackageBooking({
      packageId: packageItem.id,
      packageName: packageItem.name,
      destination: packageItem.destination,
      departureCity: activeCity?.city,
      sharingTier: activeSharing?.type,
      guests: selectedGuests,
      pickupPoint,
      dropPoint,
      estimatedTotalInr: totalPrice,
      bookingName: cleanName,
      bookingPhone: cleanPhone,
      bookingEmail: cleanEmail
    });
    setBookingName('');
    setBookingPhone('');
    setBookingEmail('');
    setBookingSubmitted(true);
  };

  return (
    <>
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex justify-center items-center sm:p-4 md:p-6">
      <div className="relative w-full h-full sm:h-auto sm:max-h-[92vh] max-w-7xl bg-white text-slate-900 sm:rounded-3xl shadow-2xl overflow-hidden sm:border border-slate-200 flex flex-col">
        {/* Fixed Top Header Bar (Cleanly above content, never floats over showcase image) */}
        <div className="shrink-0 z-30 flex items-center justify-between px-4 sm:px-8 py-3 bg-white border-b border-slate-200/80">
          <button
            type="button"
            onClick={onBack || onClose}
            className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600 hover:text-slate-900 transition-colors cursor-pointer group"
          >
            <ChevronLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            <span>{onBack ? 'Back to Packages' : 'Back'}</span>
          </button>

          <button
            type="button"
            onClick={onBack || onClose}
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 hover:text-slate-950 flex items-center justify-center transition-all cursor-pointer shadow-xs"
            aria-label="Close package details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content Region */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 md:p-10 space-y-6">

          {/* =======================================================================
              TOP HEADER (Matching Image 1: Pin + Destination in red/orange, Title)
              ======================================================================= */}
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#E11D48] mb-1.5">
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#E11D48]" />
                <span>{packageItem.destination}</span>
              </span>
              {packageItem.difficulty && (
                <>
                  <span className="text-slate-300 font-normal">•</span>
                  <span className="text-slate-600 font-semibold normal-case tracking-normal">Difficulty: {packageItem.difficulty}</span>
                </>
              )}
              {packageItem.groupSize && (
                <>
                  <span className="text-slate-300 font-normal">•</span>
                  <span className="text-slate-600 font-semibold normal-case tracking-normal">Group Size: {packageItem.groupSize}</span>
                </>
              )}
            </div>
            <h1 className="font-sans text-lg sm:text-xl md:text-2xl font-bold text-slate-950 tracking-tight leading-snug">
              {packageItem.name}
            </h1>
          </div>

          {/* =======================================================================
              2-COLUMN GRID (Matching Image 1: LEFT = Itinerary & Content, RIGHT = Billing Card)
              ======================================================================= */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

            {/* ---------------------------------------------------------------------
                LEFT COLUMN: Image, Trip Overview, Join Us From, Day-wise Itinerary,
                Inclusions, Exclusions, Cancellation Policy, Important Notes
                --------------------------------------------------------------------- */}
            <div className="lg:col-span-7 xl:col-span-8 space-y-7">

              {/* 1. Clean Showcase Photo (Zero text overlay clutter) */}
              <div className="relative rounded-2xl overflow-hidden shadow-lg h-72 sm:h-96 md:h-[440px] bg-slate-950">
                <img
                  src={packageItem.image}
                  alt={packageItem.name}
                  decoding="sync"
                  sizes="(max-width: 1024px) 100vw, 800px"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent"></div>
              </div>

              {/* Clean Professional Route Strip Below Photo */}
              {packageItem.route && (
                <div className="bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-[13px] font-sans font-medium text-slate-700 tracking-tight">
                  <Compass className="w-4 h-4 text-sky-600 shrink-0 mr-0.5" />
                  <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-400 mr-1">Route:</span>
                  {packageItem.route.map((stop, idx) => (
                    <React.Fragment key={idx}>
                      <span className="text-slate-800">{stop}</span>
                      {idx < packageItem.route.length - 1 && (
                        <span className="text-sky-500 font-semibold">→</span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              )}

              {/* 2. Trip Overview Card (Matching Image 2) */}
              <div className="bg-white rounded-2xl p-5 sm:p-7 border border-slate-200/90 shadow-sm">
                <h3 className="font-sans text-lg sm:text-xl font-bold text-slate-900 tracking-tight mb-2.5">
                  Trip Overview
                </h3>
                <p className="text-slate-700 text-[13.5px] sm:text-[15px] font-normal leading-relaxed">
                  {packageItem.shortDescription}
                </p>
                {isReadMore && (
                  <p className="mt-3 text-slate-700 text-[13.5px] sm:text-[15px] font-normal leading-relaxed animate-fade-in">
                    {packageItem.overviewExpanded ||
                      `A winter journey to Spiti Valley, also known as Cold Desert, uncovers a pure Wonderland nestled in the heart of the Himalayas. Snow blankets the rugged terrain, transforming the landscape into a tranquil expanse of white. Despite the biting cold, this season provides dauntless travelers a chance to experience Spiti in its most raw and authentic form, away from the summer crowds.`}
                  </p>
                )}
                <button
                  onClick={() => setIsReadMore(!isReadMore)}
                  className="mt-3 text-xs uppercase tracking-[0.16em] font-bold text-[#E11D48] hover:text-[#BE123C] transition-colors inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>{isReadMore ? '– Read Less' : '+ Read More'}</span>
                </button>
              </div>

              {/* Day-wise Itinerary Accordions (Clean & crisp mobile typography) */}
              <div>
                <div className="flex items-center justify-between mb-3.5">
                  <h3 className="font-sans text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                    Day-wise itinerary
                  </h3>
                  <button
                    onClick={handleToggleAllDays}
                    className="text-xs sm:text-[13px] font-bold text-[#E11D48] hover:text-[#BE123C] transition-colors cursor-pointer"
                  >
                    {allExpanded ? 'Collapse All' : 'View All'}
                  </button>
                </div>

                <div className="space-y-3">
                  {(packageItem.itinerary || packageItem.itineraryDays || []).map((item, idx) => {
                    const isOpen = !!expandedDays[idx];
                    const dayNum = String(idx + 1).padStart(2, '0');

                    return (
                      <div
                        key={idx}
                        className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
                          isOpen
                            ? 'bg-white border-[#E11D48]/60 shadow-md ring-1 ring-[#E11D48]/20'
                            : 'bg-white border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {/* Day Card Header */}
                        <div
                          onClick={() => toggleDay(idx)}
                          className="p-4 sm:p-5 flex items-center justify-between cursor-pointer select-none"
                        >
                          <div className="flex items-center gap-3.5">
                            {/* Distinctive modern numbered badge (DAY + 01) */}
                            <div className="flex flex-col items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-sm shrink-0 border border-blue-400/30">
                              <span className="text-[8px] uppercase tracking-widest font-bold leading-none text-sky-200">DAY</span>
                              <span className="font-sans text-base sm:text-lg font-extrabold leading-none mt-1 tabular-nums">{dayNum}</span>
                            </div>
                            <div>
                              <h4 className="font-sans font-bold text-[15px] sm:text-base text-slate-900 leading-snug">
                                {item.title}
                              </h4>
                              {item.meals && (
                                <div className="text-xs text-slate-500 mt-0.5 font-medium">
                                  Meals: {item.meals}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="text-orange-500 shrink-0 ml-2">
                            {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                          </div>
                        </div>

                        {/* Expanded Day Details (Clean readable phone spacing) */}
                        {isOpen && (
                          <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-1 border-t border-slate-100 text-slate-700 text-[13.5px] sm:text-sm font-normal leading-[1.65] animate-fade-in space-y-3.5">
                            {/* Description with Clean Bullets */}
                            <div className="space-y-2.5 pt-2.5">
                              {item.description.split('. ').map((sentence, sIdx) => {
                                const clean = sentence.trim();
                                if (!clean) return null;
                                return (
                                  <div key={sIdx} className="flex items-start gap-2.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-slate-600 shrink-0 mt-[8px]"></span>
                                    <span>{clean.endsWith('.') ? clean : `${clean}.`}</span>
                                  </div>
                                );
                              })}
                            </div>

                            {/* Bottom Activity Metadata Pills (Image 3) */}
                            <div className="pt-2 flex flex-wrap items-center gap-2.5">
                              <span className="inline-flex items-center gap-1.5 text-xs bg-slate-100 text-slate-800 border border-slate-200 px-3 py-1.5 rounded-xl font-medium">
                                <Utensils className="w-3.5 h-3.5 text-slate-600" />
                                <span>Meals: {item.meals || 'Dinner'}</span>
                              </span>
                              <span className="inline-flex items-center gap-1.5 text-xs bg-slate-100 text-slate-800 border border-slate-200 px-3 py-1.5 rounded-xl font-medium">
                                <Hotel className="w-3.5 h-3.5 text-slate-600" />
                                <span>Stay: {item.stay || 'Hotel / Camp'}</span>
                              </span>
                              {item.transit && (
                                <span className="inline-flex items-center gap-1.5 text-xs bg-slate-100 text-slate-800 border border-slate-200 px-3 py-1.5 rounded-xl font-medium">
                                  <Bus className="w-3.5 h-3.5 text-slate-600" />
                                  <span>{item.transit}</span>
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 5. Inclusions Box (Soft emerald) */}
              <div className="bg-emerald-50/70 border border-emerald-200/90 rounded-2xl p-5 sm:p-7 shadow-sm">
                <div className="flex items-center gap-2.5 mb-3.5">
                  <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-sm">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-sans text-lg sm:text-xl font-bold text-emerald-950 tracking-tight">
                      Inclusions
                    </h3>
                    <p className="text-xs text-emerald-800 font-medium">Covered in your expedition package</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1.5">
                  {packageItem.inclusions.map((inc, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-[13.5px] sm:text-sm text-emerald-950 leading-relaxed font-normal">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-[3px] stroke-[2.5]" />
                      <span>{inc}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 6. Exclusions Box (Soft rose) */}
              <div className="bg-rose-50/70 border border-rose-200/90 rounded-2xl p-5 sm:p-7 shadow-sm">
                <div className="flex items-center gap-2.5 mb-3.5">
                  <div className="w-8 h-8 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-sm">
                    <XCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-sans text-lg sm:text-xl font-bold text-rose-950 tracking-tight">
                      Exclusions
                    </h3>
                    <p className="text-xs text-rose-800 font-medium">Not covered in your expedition package</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1.5">
                  {data.exclusions.map((exc, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-[13.5px] sm:text-sm text-rose-950 leading-relaxed font-normal">
                      <X className="w-4 h-4 text-rose-600 shrink-0 mt-[3px] stroke-[2.5]" />
                      <span>{exc}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 7. Cancellation Policy Box (Light Blue Card - No Dark Blue) */}
              <div className="bg-[#F0F7FF] border border-sky-200 rounded-2xl p-5 sm:p-7 shadow-sm text-slate-900">
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 border border-blue-300 flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-sans text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                      Cancellation Policy
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">Clear and transparent refund rules</p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {data.cancellationPolicy.map((item, i) => (
                    <div
                      key={i}
                      className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 sm:p-4 rounded-xl bg-white border border-sky-200/80 gap-2 shadow-xs"
                    >
                      <div>
                        <div className="text-sm font-bold text-slate-900">{item.timing}</div>
                        <div className="text-[13px] sm:text-xs text-slate-600 leading-relaxed mt-0.5">{item.note}</div>
                      </div>
                      <span className="text-xs uppercase tracking-wider font-extrabold px-3 py-1 rounded-full bg-sky-100 text-blue-800 border border-sky-300 shrink-0 text-center self-start sm:self-center">
                        {item.refund}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 8. Important Notes Box (Soft amber) */}
              <div className="bg-amber-50/85 border border-amber-200/90 rounded-2xl p-5 sm:p-7 shadow-sm text-slate-800">
                <div className="flex items-center gap-2.5 mb-3.5">
                  <div className="w-8 h-8 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-sm">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-sans text-lg sm:text-xl font-bold text-amber-950 tracking-tight">
                      Important Expedition Notes
                    </h3>
                    <p className="text-xs text-amber-800 font-medium">Please review before reserving your spot</p>
                  </div>
                </div>

                <ul className="space-y-2.5 pt-1 text-[13.5px] sm:text-sm text-amber-950 leading-relaxed">
                  {data.importantNotes.map((note, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-600 shrink-0 mt-[8px]"></span>
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 9. Adventure Activities During Trip */}
              {packageItem.adventureActivities && packageItem.adventureActivities.length > 0 && (
                <div className="bg-sky-50/70 border border-sky-200/90 rounded-2xl p-6 sm:p-7 shadow-sm">
                  <div className="flex items-center gap-2.5 mb-4">
                    <div className="w-8 h-8 rounded-full bg-sky-500 text-white flex items-center justify-center shadow-sm">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-serif text-xl sm:text-2xl font-bold text-sky-950">
                        Adventure Activities During the Trip
                      </h3>
                      <p className="text-xs text-sky-800 font-medium">Exciting watersports, nightlife, and tropical adventures</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                    {packageItem.adventureActivities.map((act, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-sky-950 leading-relaxed bg-white/80 p-2.5 rounded-xl border border-sky-100 shadow-2xs">
                        <span className="w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0 mt-2"></span>
                        <span>{act}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 10. Travel Tips & Guidelines */}
              {packageItem.travelTips && packageItem.travelTips.length > 0 && (
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-7 shadow-sm">
                  <div className="flex items-center gap-2.5 mb-4">
                    <div className="w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center shadow-sm">
                      <Lightbulb className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-serif text-xl sm:text-2xl font-bold text-slate-900">
                        Travel Tips for {packageItem.cleanPlaceName || packageItem.destination}
                      </h3>
                      <p className="text-xs text-slate-500 font-medium">Essential travel guidelines for a smooth holiday</p>
                    </div>
                  </div>

                  <div className="space-y-2 pt-1">
                    {packageItem.travelTips.map((tip, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed bg-white p-3 rounded-xl border border-slate-200/80 shadow-2xs">
                        <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <span>{tip}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 11. Frequently Asked Questions */}
              {packageItem.faqs && packageItem.faqs.length > 0 && (
                <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 shadow-sm">
                  <div className="flex items-center gap-2.5 mb-5">
                    <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 border border-blue-200 flex items-center justify-center">
                      <HelpCircle className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-serif text-xl sm:text-2xl font-bold text-slate-900">
                        Frequently Asked Questions
                      </h3>
                      <p className="text-xs text-slate-500 font-medium">Clear answers for your upcoming holiday</p>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {packageItem.faqs.map((faq, idx) => {
                      const isFaqOpen = openFaq === idx;
                      return (
                        <div
                          key={idx}
                          className={`rounded-xl border transition-all duration-200 overflow-hidden ${
                            isFaqOpen
                              ? 'bg-slate-50 border-sky-300 ring-1 ring-sky-200'
                              : 'bg-white border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setOpenFaq(isFaqOpen ? null : idx)}
                            className="w-full p-4 text-left flex items-center justify-between gap-3 cursor-pointer select-none"
                          >
                            <span className="font-bold text-xs sm:text-sm text-slate-900">
                              {faq.question}
                            </span>
                            <span className="text-slate-400 shrink-0">
                              {isFaqOpen ? <ChevronUp className="w-4 h-4 text-sky-600" /> : <ChevronDown className="w-4 h-4" />}
                            </span>
                          </button>
                          {isFaqOpen && (
                            <div className="px-4 pb-4 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 animate-fade-in">
                              {faq.answer}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

            </div>

            {/* ---------------------------------------------------------------------
                RIGHT COLUMN: STICKY BILLING CARD (Matching Image 1 & Image 4 & 5)
                --------------------------------------------------------------------- */}
            <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-4">
              {data.packageTotalINR ? (
                /* Customized Package Total Card (Matching Goa Reference Image) */
                <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden p-6 sm:p-7 space-y-6">
                  <p className="text-sm font-semibold text-emerald-700 leading-relaxed">
                    Customize this trip — choose your package and group size, then send an enquiry.
                  </p>

                  <div className="border-t border-slate-200/80 pt-6">
                    <div className="flex items-start justify-between">
                      <span className="text-base font-semibold text-slate-700 pt-1">Starting from</span>
                      <div className="text-right">
                        <div className="font-sans text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight tabular-nums">
                          ₹ {data.packageTotalINR.toLocaleString('en-IN')}
                        </div>
                        <div className="text-sm text-slate-400 line-through font-medium">
                          ₹ {(data.originalPackageTotalINR || 23000).toLocaleString('en-IN')}
                        </div>
                        <div className="text-xs font-bold text-slate-700 mt-1">Package Total</div>
                        <div className="text-[11px] text-slate-400 font-medium">+ taxes</div>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={openBookingModal}
                    className="w-full py-4 bg-[#FF5C39] hover:bg-[#E04F2E] text-white font-bold text-base rounded-xl transition-all shadow-md shadow-orange-500/20 active:scale-[0.98] cursor-pointer"
                  >
                    Enquire Now
                  </button>

                  <div className="pt-2 border-t border-slate-100 space-y-2.5">
                    <button
                      onClick={handleWhatsAppInquiry}
                      className="w-full py-3 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[11px] sm:text-xs uppercase tracking-wider transition-all shadow-sm border border-slate-200 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <MessageCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="whitespace-nowrap">TALK TO AN EXPERT (+91-8446345207)</span>
                    </button>

                    <button
                      onClick={() => {
                        if (onDownloadPackage) onDownloadPackage(packageItem);
                      }}
                      className="w-full py-2.5 px-4 rounded-xl border border-slate-300 hover:border-blue-500 hover:bg-blue-50/70 text-slate-700 hover:text-blue-700 font-medium text-xs tracking-wider uppercase transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>DOWNLOAD ITINERARY (PDF)</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">

                {/* Dark Navy Card Header (Matching user uploaded image) */}
                <div className="bg-[#10192A] text-white p-5 sm:p-6 text-center rounded-t-2xl shadow-inner">
                  <div className="text-[11px] uppercase tracking-wider text-slate-400 font-bold mb-1">
                    Starting From
                  </div>
                  <div className="flex items-center justify-center gap-3">
                    <span className="font-sans text-3xl sm:text-4xl font-extrabold text-white tracking-tight tabular-nums">
                      ₹{perPersonPrice.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="text-[10px] uppercase tracking-widest text-slate-400 mt-1 font-semibold">
                    PER PERSON
                  </div>
                </div>

                {/* Billing Card Body (Matching Image 1 & 4) */}
                <div className="p-5 sm:p-6 space-y-5">

                  {/* Pricing Header with (i) Info Icon */}
                  <div className="flex items-center justify-between pb-1 border-b border-slate-100">
                    <h4 className="font-bold text-sm text-slate-900">Pricing</h4>
                    <Info className="w-4 h-4 text-orange-500 cursor-pointer" />
                  </div>

                  {/* Sharing Pricing Tiers Rows (Matching Image 1) */}
                  <div className="space-y-2">
                    {data.sharingOptions.map((tier) => {
                      const isSelected = tier.id === selectedSharingId;
                      const tierPrice = tier.priceExactINR || (activeCity.priceINR + tier.priceDiffINR);
                      const originalTierPrice = Math.round(tierPrice * 1.18 / 100) * 100;

                      return (
                        <div
                          key={tier.id}
                          onClick={() => setSelectedSharingId(tier.id)}
                          className={`p-3 rounded-xl border transition-all duration-200 cursor-pointer flex items-center justify-between ${
                            isSelected
                              ? 'bg-blue-50/80 border-blue-600 shadow-sm'
                              : 'bg-white border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                              isSelected ? 'border-blue-600 bg-blue-600' : 'border-slate-300'
                            }`}>
                              {isSelected && <span className="w-1.5 h-1.5 bg-white rounded-full"></span>}
                            </span>
                            <span className="text-xs font-bold text-slate-800">{tier.type}</span>
                          </div>

                          <div className="flex items-baseline gap-1.5 text-xs">
                            <span className="font-bold text-[#FF5C39]">
                              ₹{tierPrice.toLocaleString('en-IN')}/-
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Guests Counter & Total Calculation (Starting Point & Dropping Point removed as requested in Image 4) */}
                  <div className="pt-2 flex items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <div className="text-xs font-bold text-slate-800">
                      Guests:
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setSelectedGuests(Math.max(1, selectedGuests - 1))}
                        className="w-7 h-7 rounded-lg bg-white border border-slate-300 text-slate-700 font-bold flex items-center justify-center hover:bg-slate-100 cursor-pointer"
                      >
                        −
                      </button>
                      <span className="font-bold text-sm text-slate-900 w-4 text-center">
                        {selectedGuests}
                      </span>
                      <button
                        onClick={() => setSelectedGuests(selectedGuests + 1)}
                        className="w-7 h-7 rounded-lg bg-white border border-slate-300 text-slate-700 font-bold flex items-center justify-center hover:bg-slate-100 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-slate-500 font-medium">Estimated Total:</span>
                    <span className="font-sans text-xl font-extrabold text-slate-900 tabular-nums">
                      ₹{totalPrice.toLocaleString('en-IN')}
                    </span>
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-3 pt-2">
                    <button
                      onClick={openBookingModal}
                      className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white font-bold text-xs uppercase tracking-[0.18em] transition-all duration-300 shadow-xl hover:-translate-y-0.5 cursor-pointer flex items-center justify-center gap-2"
                    >
                      <span>Book Now</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    {/* STARTING POINT & DROPPING POINT (Matching user reference image) */}
                    <div className="space-y-2.5 pt-1">
                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-600 block mb-1">
                          STARTING POINT <span className="text-rose-500">*</span>
                        </label>
                        <div className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 flex items-center justify-between">
                          <span>{activeCity.city || packageItem.startingCity || 'Phuket'}</span>
                          <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                        </div>
                      </div>
                      <div>
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-600 block mb-1">
                          DROPPING POINT <span className="text-rose-500">*</span>
                        </label>
                        <div className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 flex items-center justify-between">
                          <span>{packageItem.droppingCity || activeCity.city || packageItem.startingCity || 'Phuket'}</span>
                          <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                        </div>
                      </div>
                    </div>

                    {/* Talk to an Expert: Single line without wrapping */}
                    <button
                      onClick={handleWhatsAppInquiry}
                      className="w-full py-3 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[11px] sm:text-xs uppercase tracking-wider transition-all shadow-sm border border-slate-200 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <MessageCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="whitespace-nowrap">TALK TO AN EXPERT (+91-8446345207)</span>
                    </button>

                    <button
                      onClick={() => {
                        if (onDownloadPackage) onDownloadPackage(packageItem);
                      }}
                      className="w-full py-2.5 px-4 rounded-xl border border-slate-300 hover:border-blue-500 hover:bg-blue-50/70 text-slate-700 hover:text-blue-700 font-semibold text-xs uppercase tracking-[0.14em] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Trip PDF</span>
                    </button>
                  </div>

                  <div className="pt-2 text-center text-xs text-slate-500">
                    <span>Can't find your dates? </span>
                    <button
                      onClick={() => {
                        onClose();
                        onOpenPlanner(packageItem.name);
                      }}
                      className="font-bold text-blue-600 hover:underline cursor-pointer"
                    >
                      Customize your trip →
                    </button>
                  </div>

                  <div className="text-[10px] text-slate-400 text-center leading-relaxed">
                    🔒 100% Verified Stays • 24/7 Road Captain Support
                  </div>

                </div>
              </div>
              )}
            </div>

          </div>

          {/* Bottom Back Button */}
          <div className="pt-6 pb-2 border-t border-slate-200 flex items-center justify-between">
            <button
              onClick={onBack || onClose}
              className="text-xs uppercase tracking-[0.18em] font-bold text-slate-600 hover:text-blue-600 transition-colors cursor-pointer flex items-center gap-2"
            >
              <span>{onBack ? '← Back to Packages' : '← Back to All Places'}</span>
            </button>
            <div className="text-xs text-slate-400">
              {AGENCY_NAME}
            </div>
          </div>
        </div>

        {/* MOBILE FIXED BOTTOM BAR (Pinned cleanly below scroll container, compact & legible) */}
        <div className="lg:hidden shrink-0 z-30 bg-white border-t border-slate-200 px-3.5 py-2.5 shadow-[0_-6px_20px_rgba(15,23,42,0.08)] flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="font-sans text-xl font-extrabold text-slate-900 leading-tight tabular-nums">
              ₹{perPersonPrice.toLocaleString('en-IN')}
            </div>
            <span className="text-[10px] text-slate-500 font-medium block leading-tight">per person</span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {onDownloadPackage && (
              <button
                type="button"
                onClick={() => onDownloadPackage(packageItem)}
                className="px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer"
                title="Download PDF"
              >
                <Download className="w-4 h-4 text-slate-700" />
                <span className="text-[10px] font-semibold leading-none">PDF</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleWhatsAppInquiry}
              className="px-2.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer"
              title="Enquiry on WhatsApp"
            >
              <MessageCircle className="w-4 h-4 text-emerald-600" />
              <span className="text-[10px] font-semibold leading-none">Enquiry</span>
            </button>

            <button
              type="button"
              onClick={openBookingModal}
              className="py-3 px-4 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>Book Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>

      {/* =========================================================================
          INSTANT BOOKING CONFIRMATION MODAL (Sibling outside animated wrapper so it centers cleanly in viewport)
          ========================================================================= */}
      {isBookingModalOpen && (
        <div className="fixed inset-0 z-[70] overflow-y-auto bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-8 border border-slate-200 shadow-2xl relative my-auto">
            <button
              onClick={() => {
                setIsBookingModalOpen(false);
                setBookingSubmitted(false);
              }}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {!bookingSubmitted ? (
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-blue-600 uppercase tracking-widest mb-1.5">
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  <span>RESERVE EXPEDITION SEAT</span>
                </div>
                <h3 className="font-serif text-2xl font-bold text-slate-900 mb-2">
                  Confirm Your Journey Reservation
                </h3>
                <p className="text-xs text-slate-600 mb-4">
                  Provide your traveler details. Our reservation desk will immediately reserve your seats and connect via WhatsApp.
                </p>

                {/* Booking Summary Box */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1.5 mb-5">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Expedition:</span>
                    <span className="font-bold text-slate-900 text-right">{packageItem.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Departure Location:</span>
                    <span className="font-bold text-slate-900">{activeCity.city} ({activeCity.daysShort || activeCity.days})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Sharing Tier:</span>
                    <span className="font-bold text-slate-900">{activeSharing.type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Guests:</span>
                    <span className="font-bold text-slate-900">{selectedGuests} Person(s)</span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 flex justify-between text-sm">
                    <span className="font-bold text-slate-700">Estimated Total:</span>
                    <span className="font-sans font-extrabold text-blue-700 tabular-nums">₹{totalPrice.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {/* Traveler Contact Form */}
                <form onSubmit={handleBookingSubmit} autoComplete="off" className="space-y-3.5">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">
                      Lead Traveler Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={bookingName}
                      onChange={(e) => setBookingName(e.target.value)}
                      placeholder="e.g. Abhay Sharma"
                      className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">
                      WhatsApp Mobile Number *
                    </label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      required
                      value={bookingPhone}
                      onChange={(e) => {
                        const clean = sanitizeDigits(e.target.value).slice(0, 12);
                        setBookingPhone(clean);
                        if (bookingPhoneError && clean.length >= 10) setBookingPhoneError('');
                      }}
                      placeholder="10-digit mobile number (e.g. 9876543210)"
                      className={`w-full p-3 rounded-xl bg-slate-50 border text-xs font-semibold text-slate-900 focus:outline-none ${
                        bookingPhoneError ? 'border-rose-500 focus:border-rose-500' : 'border-slate-200 focus:border-blue-500'
                      }`}
                    />
                    {bookingPhoneError && (
                      <p className="mt-1 text-[11px] font-medium text-rose-600">{bookingPhoneError}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">
                      Email Address (Optional)
                    </label>
                    <input
                      type="email"
                      value={bookingEmail}
                      onChange={(e) => setBookingEmail(e.target.value)}
                      placeholder="traveler@example.com"
                      className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs uppercase tracking-[0.18em] transition-all shadow-lg hover:shadow-xl cursor-pointer flex items-center justify-center gap-2 mt-4"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Confirm Booking</span>
                  </button>
                </form>
              </div>
            ) : (
              <div className="text-center py-6 space-y-4 animate-fade-in">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="font-serif text-2xl font-bold text-slate-900">
                  Booking Confirmed!
                </h3>
                <p className="text-sm text-slate-600 max-w-sm mx-auto leading-relaxed">
                  Our team will connect with you shortly.
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => {
                      setIsBookingModalOpen(false);
                      setBookingSubmitted(false);
                    }}
                    className="py-3 px-8 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer shadow-md"
                  >
                    <span>Done</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
