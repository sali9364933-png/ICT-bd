import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Building2, GraduationCap, MapPin, Rocket } from 'lucide-react';
import { DISTRICT_ICT_HUBS } from '../data/seedData';
import { usePortal } from '../context/PortalContext';

const Bangladesh3DScene = lazy(() =>
  import('./Bangladesh3DScene').then((m) => ({ default: m.Bangladesh3DScene }))
);

export function BangladeshMap() {
  const { language, navigate, theme } = usePortal();
  const bn = language === 'bn';
  const [selectedId, setSelectedId] = useState<string>('dhaka');
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [shouldMount3D, setShouldMount3D] = useState(false);
  const mapCardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = mapCardRef.current;
    if (!el || shouldMount3D) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldMount3D(true);
          obs.disconnect();
        }
      },
      { rootMargin: '250px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [shouldMount3D]);

  const selected = DISTRICT_ICT_HUBS.find((d) => d.id === selectedId) || DISTRICT_ICT_HUBS[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
      {/* Interactive 3D Scene / 2D Vector Map of Bangladesh */}
      <div
        ref={mapCardRef}
        className="lg:col-span-7 min-w-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-6 flex flex-col justify-between"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="min-w-0">
            <h3 className="text-lg font-bold text-[#102A43] dark:text-white">
              {bn ? 'বাংলাদেশ ICT উন্নয়ন মানচিত্র (৮ বিভাগ ও পার্ক হাব)' : 'Bangladesh ICT Development Map (8 Divisions & Tech Hubs)'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {bn
                ? '৩ডি গ্লোব, স্যাটেলাইট, পিসি, ল্যাপটপ, পতাকা ও নেটওয়ার্ক · জেলা নির্বাচন করুন'
                : '3D Globe, Satellite, PC, Laptop, Flag & Network · Select any hub marker'}
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('3d')}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                viewMode === '3d'
                  ? 'bg-[#006A4E] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#102A43] dark:hover:text-white'
              }`}
            >
              {bn ? '৩ডি অ্যানিমেশন' : '3D Scene'}
            </button>
            <button
              type="button"
              onClick={() => setViewMode('2d')}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                viewMode === '2d'
                  ? 'bg-[#006A4E] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#102A43] dark:hover:text-white'
              }`}
            >
              {bn ? '২ডি মানচিত্র' : '2D Map'}
            </button>
          </div>
        </div>

        {viewMode === '3d' ? (
          shouldMount3D ? (
            <Suspense
              fallback={
                <div className="w-full h-[320px] sm:h-[430px] rounded-xl border border-slate-200 dark:border-slate-800 bg-[#e9f3ee] dark:bg-[#071220] flex items-center justify-center text-xs text-slate-600 dark:text-slate-300">
                  {bn ? '৩ডি দৃশ্য প্রস্তুত হচ্ছে...' : 'Loading 3D scene...'}
                </div>
              }
            >
              <Bangladesh3DScene
                selectedId={selectedId}
                onSelectHub={setSelectedId}
                bn={bn}
                dark={theme === 'dark'}
              />
            </Suspense>
          ) : (
            <div className="w-full h-[320px] sm:h-[430px] rounded-xl border border-slate-200 dark:border-slate-800 bg-[#e9f3ee] dark:bg-[#071220] flex items-center justify-center text-xs text-slate-600 dark:text-slate-300">
              {bn ? '৩ডি মানচিত্র প্রস্তুত হচ্ছে...' : 'Preparing interactive 3D view...'}
            </div>
          )
        ) : (
        <div className="relative w-full aspect-[4/4.3] max-h-[460px] mx-auto select-none">
          <svg
            viewBox="0 0 100 105"
            className="w-full h-full drop-shadow-sm"
            role="img"
            aria-label={bn ? 'বাংলাদেশ আইসিটি মানচিত্র' : 'Bangladesh ICT Map'}
          >
            <defs>
              <linearGradient id="bdSurface" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#006A4E" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#006A4E" stopOpacity="0.34" />
              </linearGradient>
              <linearGradient id="bdExtrude" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#102A43" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#102A43" stopOpacity="0.08" />
              </linearGradient>
            </defs>

            {/* Subtle coordinate grid */}
            <g stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeWidth="0.25">
              {[20, 40, 60, 80].map((v) => (
                <React.Fragment key={v}>
                  <line x1={v} y1="4" x2={v} y2="100" />
                  <line x1="8" y1={v} x2="92" y2={v} />
                </React.Fragment>
              ))}
            </g>

            {/* 3D Extruded Depth Shadow Layer */}
            <path
              d="M28,9 L39,11 L43,21 L55,25 L70,28 L86,31 L83,42 L74,47 L73,57 L83,68 L88,88 L82,92 L76,77 L68,69 L60,79 L49,82 L37,80 L28,76 L27,61 L20,49 L17,36 L24,25 L23,14 Z"
              transform="translate(1.8, 2.4)"
              fill="url(#bdExtrude)"
            />

            {/* Main Bangladesh Silhouette */}
            <path
              d="M28,9 L39,11 L43,21 L55,25 L70,28 L86,31 L83,42 L74,47 L73,57 L83,68 L88,88 L82,92 L76,77 L68,69 L60,79 L49,82 L37,80 L28,76 L27,61 L20,49 L17,36 L24,25 L23,14 Z"
              fill="url(#bdSurface)"
              stroke="#006A4E"
              strokeWidth="0.7"
              strokeLinejoin="round"
            />

            {/* River Backbone Lines (Jamuna / Padma / Meghna stylized) */}
            <path
              d="M37,16 Q42,35 47,50 T59,74"
              fill="none"
              stroke="#006A4E"
              strokeOpacity="0.35"
              strokeWidth="0.6"
              strokeDasharray="1.4 1.2"
            />
            <path
              d="M23,41 Q38,48 48,54"
              fill="none"
              stroke="#006A4E"
              strokeOpacity="0.35"
              strokeWidth="0.6"
              strokeDasharray="1.4 1.2"
            />

            {/* Network connections from Dhaka Hub */}
            {DISTRICT_ICT_HUBS.filter((h) => h.id !== 'dhaka').map((hub) => (
              <line
                key={`net-${hub.id}`}
                x1={52}
                y1={50}
                x2={hub.x}
                y2={hub.y}
                stroke={selectedId === hub.id ? '#D62828' : '#006A4E'}
                strokeOpacity={selectedId === hub.id ? 0.65 : 0.22}
                strokeWidth={selectedId === hub.id ? 0.6 : 0.35}
                strokeDasharray="1.2 1.2"
              />
            ))}

            {/* Division & ICT Hub Pins */}
            {DISTRICT_ICT_HUBS.map((hub) => {
              const isSelected = hub.id === selectedId;
              return (
                <g
                  key={hub.id}
                  className="cursor-pointer"
                  onClick={() => setSelectedId(hub.id)}
                  role="button"
                  tabIndex={0}
                  aria-label={bn ? hub.divisionBn : hub.divisionEn}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') setSelectedId(hub.id);
                  }}
                >
                  {isSelected && (
                    <circle
                      cx={hub.x}
                      cy={hub.y}
                      r={4.8}
                      fill="#D62828"
                      fillOpacity="0.18"
                    />
                  )}
                  <circle
                    cx={hub.x}
                    cy={hub.y}
                    r={isSelected ? 2.6 : 2.0}
                    fill={isSelected ? '#D62828' : hub.isVerifiedPark ? '#006A4E' : '#102A43'}
                    stroke="#FFFFFF"
                    strokeWidth="0.7"
                  />
                  <text
                    x={hub.x}
                    y={hub.y - 3.6}
                    textAnchor="middle"
                    fontSize="2.8"
                    fontWeight={isSelected ? '700' : '600'}
                    className="fill-[#102A43] dark:fill-slate-100 pointer-events-none"
                  >
                    {bn ? hub.districtBn.split(' ')[0] : hub.districtEn.split(' ')[0]}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
        )}

        {/* Map Legend */}
        <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#006A4E]" />
            {bn ? 'যাচাইকৃত হাই-টেক পার্ক হাব' : 'Verified Hi-Tech Park Hub'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#102A43] dark:bg-slate-400" />
            {bn ? 'আঞ্চলিক প্রোটোটাইপ হাব' : 'Regional Prototype Hub'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#D62828]" />
            {bn ? 'নির্বাচিত অঞ্চল' : 'Selected Region'}
          </span>
        </div>
      </div>

      {/* Selected Division Details + Quick Selector */}
      <div className="lg:col-span-5 min-w-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-6 flex flex-col justify-between gap-6">
        <div>
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
            {bn ? 'বিভাগ / জেলা নির্বাচন করুন' : 'Select Division / District'}
          </div>
          <div className="flex flex-wrap gap-1.5 mb-6">
            {DISTRICT_ICT_HUBS.map((hub) => (
              <button
                key={hub.id}
                type="button"
                onClick={() => setSelectedId(hub.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  hub.id === selectedId
                    ? 'bg-[#006A4E] text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {bn ? hub.divisionBn.replace(' বিভাগ', '') : hub.divisionEn.replace(' Division', '')}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <MapPin className="w-3.5 h-3.5 text-[#D62828]" />
                <span>{bn ? selected.divisionBn : selected.divisionEn}</span>
                <span>·</span>
                <span>{selected.isVerifiedPark ? (bn ? 'যাচাইকৃত পার্ক তথ্য' : 'Verified Park Info') : (bn ? 'নমুনা তথ্য' : 'Sample Data')}</span>
              </div>
              <h4 className="text-xl font-bold text-[#102A43] dark:text-white mt-1">
                {bn ? selected.districtBn : selected.districtEn}
              </h4>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                {bn ? selected.initiativesBn : selected.initiativesEn}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[#006A4E]" />
                <span>{bn ? 'হাই-টেক ও সফটওয়্যার টেকনোলজি পার্ক' : 'Hi-Tech & Software Technology Parks'}</span>
              </div>
              <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-200">
                {(bn ? selected.hiTechParksBn : selected.hiTechParksEn).map((park) => (
                  <li key={park} className="flex items-start gap-2">
                    <span className="text-[#006A4E] font-bold">·</span>
                    <span>{park}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div>
                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <GraduationCap className="w-3.5 h-3.5 text-[#006A4E]" />
                  <span>{bn ? 'প্রশিক্ষণ কেন্দ্র' : 'Training Hubs'}</span>
                </div>
                <div className="text-2xl font-bold text-[#102A43] dark:text-white tabular-nums mt-1">
                  {selected.trainingCentersDemo}
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <Rocket className="w-3.5 h-3.5 text-[#006A4E]" />
                  <span>{bn ? 'স্টার্টআপ কার্যক্রম' : 'Active Startups'}</span>
                </div>
                <div className="text-2xl font-bold text-[#102A4E] dark:text-white tabular-nums mt-1">
                  {selected.startupsDemo}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {bn ? '*সংখ্যাসূচক মান প্রদর্শনী নমুনা হিসেবে চিহ্নিত' : '*Numeric counts are labeled demonstration data'}
          </span>
          <button
            type="button"
            onClick={() => navigate('industry')}
            className="text-xs font-semibold text-[#006A4E] dark:text-emerald-400 hover:underline whitespace-nowrap"
          >
            {bn ? 'পার্ক ডিরেক্টরি দেখুন →' : 'View Park Directory →'}
          </button>
        </div>
      </div>
    </div>
  );
}
