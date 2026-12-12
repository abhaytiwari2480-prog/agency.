import React, { useState, useEffect } from 'react';

const HERO_SCENES = [
  {
    id: 'manali',
    title: 'Manali',
    tag: 'Manali',
    image: '/hero-manali-new.jpg',
    mobileBackdrop: '/hero-manali-mountains-4k.jpg',
    caption: 'Majestic snow-capped Himalayan peaks and evergreen pine forests of Manali under bright azure skies'
  },
  {
    id: 'kedarnath-peaks',
    title: 'Kedarnath',
    tag: 'Kedarnath',
    image: '/hero-kedarnath-new.jpg',
    mobileBackdrop: '/memories-himalayan-snow-pass.jpg',
    caption: 'Sacred Kedarnath Temple nestled before towering snow-draped Himalayan summits under crisp morning light'
  },
  {
    id: 'kerala',
    title: 'Kerala',
    tag: 'Kerala',
    image: '/hero-kerala-new.jpg',
    mobileBackdrop: '/hero-green-hill-standing.jpg',
    caption: 'Lush aerial coconut palm groves and tranquil emerald backwaters of God’s Own Country'
  }
];

export default function Hero({ onExploreJourneys }) {
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const loaded = true;

  // Quietly warm browser cache for scenes 2 & 3 (plus mobile scenic backdrops) after initial paint
  useEffect(() => {
    const preloadTimer = setTimeout(() => {
      HERO_SCENES.forEach((scene, idx) => {
        if (idx > 0) {
          const img = new window.Image();
          img.src = scene.image;
        }
        if (scene.mobileBackdrop) {
          const bg = new window.Image();
          bg.src = scene.mobileBackdrop;
        }
      });
    }, 300);
    return () => clearTimeout(preloadTimer);
  }, []);

  // Automatically slide hero scenes every 5.5 seconds (resets cleanly on manual tap)
  useEffect(() => {
    const slideTimer = setTimeout(() => {
      setActiveSceneIndex((prev) => (prev + 1) % HERO_SCENES.length);
    }, 5500);
    return () => clearTimeout(slideTimer);
  }, [activeSceneIndex]);

  const currentScene = HERO_SCENES[activeSceneIndex];

  return (
    <div id="hero" className="bg-[#F7F9FB]">
      {/* Full-Width Tall Majestic Hero Showcase — Crisp HD Vistas matching 16:9 proportions */}
      <section className="relative w-full min-h-[415px] sm:h-[68vh] sm:min-h-[480px] lg:h-[76vh] lg:max-h-[680px] flex flex-col justify-center overflow-hidden text-white">
        {/* Crisp Full-HD Background Images: Complementary Scenic Backdrop on Mobile, Full Hero Photo on Desktop */}
        <div className="absolute inset-0 z-0 overflow-hidden bg-slate-800">
          {/* Mobile Complementary Atmospheric Backdrop (distinct from foreground card) */}
          {HERO_SCENES.map((scene, idx) => (
            <img
              key={`mob-bg-${scene.id}`}
              src={scene.mobileBackdrop || scene.image}
              alt=""
              loading={idx === 0 ? 'eager' : 'lazy'}
              decoding="async"
              sizes="100vw"
              className={`lg:hidden absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700 ease-out ${
                activeSceneIndex === idx
                  ? 'opacity-100 z-10'
                  : 'opacity-0 z-0 pointer-events-none'
              }`}
            />
          ))}

          {/* Desktop Background Images */}
          {HERO_SCENES.map((scene, idx) => (
            <img
              key={scene.id}
              src={scene.image}
              alt={scene.caption}
              loading={idx === 0 ? 'eager' : 'lazy'}
              decoding={idx === 0 ? 'sync' : 'async'}
              sizes="100vw"
              fetchPriority={idx === 0 ? 'high' : 'low'}
              className={`hidden lg:block absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700 ease-out ${
                activeSceneIndex === idx
                  ? 'opacity-100 z-10'
                  : 'opacity-0 z-0 pointer-events-none'
              }`}
            />
          ))}

          {/* Mobile subtle ambient scrim so floating showcase frame stands out sharply */}
          <div className="lg:hidden absolute inset-0 bg-slate-950/35 z-10 pointer-events-none"></div>

          {/* Minimal edge-only scrims so the HD photography stays vibrant, sharp, and natural */}
          <div className="hidden lg:block absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-slate-950/20 via-transparent to-transparent z-10 pointer-events-none"></div>
          <div className="hidden lg:block absolute inset-y-0 left-0 w-4/5 md:w-1/2 bg-gradient-to-r from-slate-950/40 via-slate-950/12 to-transparent z-10 pointer-events-none"></div>
          <div className="hidden lg:block absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent z-10 pointer-events-none"></div>
        </div>

        {/* Hero Main Content with Cool Clean Typography & Scene Selector */}
        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 pt-20 pb-6 sm:pt-24 sm:pb-10 w-full">
          {/* MOBILE VIEW: Taller High-Quality Framed Showcase Card (Distinct Scenic Backdrop Behind) */}
          <div className="lg:hidden space-y-3.5">
            <div className="relative w-full h-[270px] sm:h-[310px] max-w-md mx-auto rounded-2xl overflow-hidden shadow-[0_18px_45px_rgba(0,0,0,0.45)] border border-white/25 bg-slate-900">
              {HERO_SCENES.map((scene, idx) => (
                <img
                  key={`mobile-${scene.id}`}
                  src={scene.image}
                  alt={scene.caption}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  decoding={idx === 0 ? 'sync' : 'async'}
                  className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700 ease-out ${
                    activeSceneIndex === idx
                      ? 'opacity-100 z-10'
                      : 'opacity-0 z-0 pointer-events-none'
                  }`}
                />
              ))}
              <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent z-20 pointer-events-none" />
              <div className="absolute bottom-3.5 left-4 right-4 z-30 flex items-end justify-between gap-2">
                <h1 className="font-sans text-xl font-bold uppercase tracking-wide text-white drop-shadow-sm leading-none">
                  {currentScene.title}
                </h1>
                <div className="flex items-center gap-1.5">
                  {HERO_SCENES.map((scene, idx) => (
                    <button
                      key={`dot-${scene.id}`}
                      type="button"
                      onClick={() => setActiveSceneIndex(idx)}
                      aria-label={`View ${scene.title}`}
                      className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                        activeSceneIndex === idx ? 'w-5 bg-white' : 'w-1.5 bg-white/55 hover:bg-white/80'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Clean Scene Switcher Pills Below Card */}
            <div className="flex items-center justify-center gap-2">
              {HERO_SCENES.map((scene, idx) => (
                <button
                  key={`pill-${scene.id}`}
                  type="button"
                  onClick={() => setActiveSceneIndex(idx)}
                  className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold tracking-wider uppercase transition-all duration-300 cursor-pointer ${
                    activeSceneIndex === idx
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'bg-slate-950/45 text-white/90 border border-white/25 backdrop-blur-sm'
                  }`}
                >
                  {scene.tag}
                </button>
              ))}
            </div>
          </div>

          {/* DESKTOP VIEW: Original Tall Full-HD Hero Layout + Preview Cards */}
          <div className="hidden lg:grid grid-cols-12 gap-6 items-center">
            {/* LEFT: Clean, Crisp Headline & Scene Switcher */}
            <div className="col-span-6">
              <div
                className={`relative inline-block transition-all duration-1000 ${
                  loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
                }`}
                style={{ transitionDelay: '220ms' }}
              >
                <div className="font-sans text-6xl xl:text-7xl font-bold tracking-tight leading-[1.06] text-white drop-shadow-[0_2px_18px_rgba(15,23,42,0.55)]">
                  {currentScene.title}
                </div>

                {/* Scene Filter Pills */}
                <div className="flex flex-wrap items-center gap-2 mt-4 mb-1">
                  {HERO_SCENES.map((scene, idx) => (
                    <button
                      key={scene.id}
                      onClick={() => setActiveSceneIndex(idx)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase transition-all duration-300 cursor-pointer ${
                        activeSceneIndex === idx
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'bg-slate-950/35 text-white/90 hover:text-white hover:bg-slate-950/55 border border-white/25 backdrop-blur-sm'
                      }`}
                    >
                      {scene.tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* RIGHT: Cool Floating HD Preview Cards (Manali, Kedarnath, Kerala) */}
            <div className="col-span-6 flex justify-end items-center gap-3">
              {HERO_SCENES.map((scene, idx) => (
                <div
                  key={scene.id}
                  onClick={() => setActiveSceneIndex(idx)}
                  className={`group relative rounded-2xl overflow-hidden cursor-pointer transition-all duration-500 shadow-2xl ${
                    activeSceneIndex === idx
                      ? 'w-28 xl:w-32 h-52 xl:h-56 scale-105 z-20 opacity-100'
                      : 'w-22 xl:w-24 h-42 xl:h-46 opacity-80 hover:opacity-100 hover:scale-100 z-10'
                  }`}
                >
                  <img
                    src={scene.image}
                    alt={scene.title}
                    loading="eager"
                    decoding="async"
                    className="w-full h-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent"></div>
                  <div className="absolute bottom-2.5 left-2.5 right-2.5 text-left">
                    <div className="text-[10px] uppercase tracking-wider text-white font-semibold line-clamp-1">
                      {scene.tag}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}