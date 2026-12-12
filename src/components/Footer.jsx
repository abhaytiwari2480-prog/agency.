import React from 'react';
import { Phone, Mail, MessageCircle } from 'lucide-react';

export default function Footer({ onNavigate, onOpenPlanner }) {
  return (
    <footer className="bg-[#EEF6FD] text-[#0F172A] border-t border-sky-200 pt-10 sm:pt-14 pb-24 sm:pb-10 relative overflow-hidden transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-5 sm:px-12 space-y-8">
        {/* Top Brand Block */}
        <div className="space-y-3">
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 rounded-full border border-slate-200 overflow-hidden flex items-center justify-center bg-white shadow-sm p-1.5 shrink-0">
              <img
                src="/aura-trills-emblem.png"
                alt="Aura Trills Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex flex-col leading-none">
              <span
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                className="tracking-[0.12em] text-lg sm:text-xl font-bold uppercase text-[#070B14]"
              >
                AURA TRILLS
              </span>
              <span className="text-[8px] tracking-[0.24em] uppercase text-[#7A1E2E] font-bold mt-1">
                CURATED EXPEDITIONS
              </span>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 font-normal leading-relaxed max-w-md">
            Verified packages, Himalayan treks &amp; custom journeys across India.
          </p>
        </div>

        {/* Clean 2-Column Side-by-Side Links & Contact (Clean on both Phone & Desktop) */}
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-12 gap-6 sm:gap-10 pb-8 border-b border-sky-200/80">
          {/* Column 1: Explore */}
          <div className="md:col-span-5">
            <h4 className="text-[11px] uppercase tracking-[0.2em] text-slate-500 font-bold mb-3.5">
              EXPLORE
            </h4>
            <ul className="space-y-2.5 text-[13px] sm:text-sm text-slate-800 font-medium">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('packages')}
                  className="hover:text-sky-700 transition-colors cursor-pointer text-left"
                >
                  Famous Packages
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('treks-camping')}
                  className="hover:text-sky-700 transition-colors cursor-pointer text-left"
                >
                  Treks &amp; Camping
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('feedback')}
                  className="hover:text-sky-700 transition-colors cursor-pointer text-left"
                >
                  Traveler Reviews
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenPlanner}
                  className="hover:text-sky-700 transition-colors cursor-pointer text-left"
                >
                  Customize Trip
                </button>
              </li>
            </ul>
          </div>

          {/* Column 2: Contact */}
          <div className="md:col-span-7">
            <h4 className="text-[11px] uppercase tracking-[0.2em] text-slate-500 font-bold mb-3.5">
              CONTACT
            </h4>
            <ul className="space-y-2.5 text-[13px] sm:text-sm text-slate-800 font-medium">
              <li>
                <a
                  href="mailto:concierge@auratrills.com"
                  className="inline-flex items-center gap-2 hover:text-sky-700 transition-colors break-all"
                >
                  <Mail className="w-4 h-4 text-slate-500 shrink-0" />
                  <span>concierge@auratrills.com</span>
                </a>
              </li>
              <li>
                <a
                  href="tel:+918446345207"
                  className="inline-flex items-center gap-2 hover:text-sky-700 transition-colors tabular-nums"
                >
                  <Phone className="w-4 h-4 text-slate-500 shrink-0" />
                  <span>+91 84463 45207</span>
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/918446345207?text=${encodeURIComponent(
                    'Hello Aura Trills! I am exploring your website and want to plan a trip.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-emerald-700 hover:text-emerald-800 transition-colors font-semibold"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>WhatsApp Chat</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Clean Minimal Bottom Copyright */}
        <div className="text-center text-xs text-slate-500">
          © 2026 Aura Trills. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
