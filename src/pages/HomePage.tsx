import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  ChevronLeft,
  ChevronRight,
  FileText,
  GraduationCap,
  HelpCircle,
  Lightbulb,
  Maximize2,
  MessageSquareWarning,
  Rocket,
  Sparkles,
  X,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { BangladeshMap } from '../components/BangladeshMap';
import { PortalPhoto } from '../components/PortalPhoto';
import { OFFICIAL_ACTIVITY_PHOTOS } from '../data/galleryData';
import { LEADERSHIP_PROFILES } from '../data/leadershipData';

export function HomePage() {
  const {
    language,
    navigate,
    services,
    projects,
    news,
    startups,
    trainingPrograms,
    setAiOpen,
    settings,
  } = usePortal();

  const bn = language === 'bn';
  const [newsTab, setNewsTab] = useState<'all' | 'notice' | 'news' | 'recruitment' | 'tender'>('all');
  const [galleryFilter, setGalleryFilter] = useState<'all' | 'state_policy' | 'seminar' | 'diplomacy' | 'press'>('all');
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null);

  const publishedServices = useMemo(() => services.filter((s) => s.isPublished), [services]);
  const publishedProjects = useMemo(() => projects.filter((p) => p.isPublished), [projects]);
  const publishedStartups = useMemo(() => startups.filter((s) => s.isPublished), [startups]);
  const publishedTraining = useMemo(() => trainingPrograms.filter((t) => t.isPublished), [trainingPrograms]);

  const quickServices = [
    { id: 'srv-innovation-fund', icon: Lightbulb, titleBn: 'উদ্ভাবন অনুদান', titleEn: 'Innovation Fund', metaBn: 'গবেষণা ও প্রোটোটাইপ', metaEn: 'R&D & Prototypes' },
    { id: 'srv-scholarship', icon: GraduationCap, titleBn: 'বৃত্তি আবেদন', titleEn: 'Scholarship', metaBn: 'উচ্চশিক্ষা সহায়তা', metaEn: 'Merit Support' },
    { id: 'srv-fellowship', icon: Award, titleBn: 'ফেলোশিপ', titleEn: 'Fellowship', metaBn: 'এমফিল / পিএইচডি', metaEn: 'Research Fellows' },
    { id: 'srv-training-reg', icon: BookOpen, titleBn: 'প্রশিক্ষণ নিবন্ধন', titleEn: 'Training Registration', metaBn: 'দক্ষতা ও এআই', metaEn: 'Skills & AI' },
    { id: 'srv-startup-support', icon: Rocket, titleBn: 'স্টার্টআপ সহায়তা', titleEn: 'Startup Support', metaBn: 'ইনকিউবেশন ও মেন্টর', metaEn: 'Incubation Hub' },
    { id: 'srv-recruitment', icon: Briefcase, titleBn: 'নিয়োগ তথ্য', titleEn: 'Job Opportunities', metaBn: 'নমুনা বিজ্ঞপ্তি', metaEn: 'Career Circulars' },
    { id: 'srv-complaint', icon: MessageSquareWarning, titleBn: 'অভিযোগ দাখিল', titleEn: 'Complaint Submission', metaBn: 'জিআরএস প্রদর্শনী', metaEn: 'GRS Workflow' },
    { id: 'srv-rti', icon: HelpCircle, titleBn: 'তথ্য অনুরোধ (RTI)', titleEn: 'Information Request', metaBn: 'তথ্য অধিকার', metaEn: 'Right to Info' },
  ];

  const filteredNews = news
    .filter((n) => n.isPublished && (newsTab === 'all' || n.category === newsTab))
    .slice(0, 6);

  const filteredPhotos = useMemo(() => {
    return OFFICIAL_ACTIVITY_PHOTOS.filter((item) => {
      if (galleryFilter === 'all') return true;
      if (galleryFilter === 'state_policy') return item.category === 'state' || item.category === 'policy';
      if (galleryFilter === 'seminar') return item.category === 'seminar';
      if (galleryFilter === 'diplomacy') return item.category === 'bilateral' || item.category === 'summit';
      return item.category === 'press';
    });
  }, [galleryFilter]);

  useEffect(() => {
    if (activePhotoIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActivePhotoIndex(null);
      } else if (e.key === 'ArrowRight') {
        setActivePhotoIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredPhotos.length
        );
      } else if (e.key === 'ArrowLeft') {
        setActivePhotoIndex((prev) =>
          prev === null ? null : (prev - 1 + filteredPhotos.length) % filteredPhotos.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activePhotoIndex, filteredPhotos.length]);

  const activePhoto = activePhotoIndex !== null ? filteredPhotos[activePhotoIndex] ?? null : null;

  return (
    <div className="space-y-20 pb-10">
      {/* A. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#102A43] via-[#0B3B34] to-[#006A4E] text-white border-b border-white/10">
        {/* Animated Digital Network SVG Backdrop */}
        <svg
          className="absolute inset-0 w-full h-full opacity-25 pointer-events-none"
          viewBox="0 0 1200 560"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="nodeGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F4C542" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#F4C542" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g stroke="#DCEFE5" strokeWidth="1" strokeOpacity="0.35" fill="none">
            <path d="M80,120 L280,190 L480,110 L710,210 L960,130 L1140,240" />
            <path d="M120,420 L340,310 L560,390 L790,290 L1030,410" />
            <path d="M280,190 L340,310 M480,110 L560,390 M710,210 L790,290 M960,130 L1030,410" />
          </g>
          {[
            [280, 190],
            [480, 110],
            [710, 210],
            [960, 130],
            [340, 310],
            [560, 390],
            [790, 290],
          ].map(([cx, cy], idx) => (
            <g key={idx}>
              <circle cx={cx} cy={cy} r="16" fill="url(#nodeGlow)" />
              <circle cx={cx} cy={cy} r="3.5" fill="#F4C542" />
            </g>
          ))}
        </svg>

        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-7 min-w-0 flex flex-col justify-center space-y-6">
            <div className="text-xs font-medium text-[#DCEFE5] tracking-wide">
              {bn
                ? 'তথ্য ও যোগাযোগ প্রযুক্তি ও নাগরিক ডিজিটাল সেবা'
                : 'Information & Communication Technology · Digital Public Services'}
            </div>

            <h1
              className="font-bold tracking-tight text-white leading-[1.16]"
              style={{ fontSize: 'clamp(1.75rem, 3.8vw, 3.5rem)', textWrap: 'balance' }}
            >
              {bn
                ? 'প্রযুক্তিনির্ভর বাংলাদেশের সমন্বিত ন্যাশনাল ICT ডিজিটাল গেটওয়ে'
                : 'Technology-Driven Bangladesh: Unified National ICT Digital Gateway'}
            </h1>

            <p className="text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed">
              {bn
                ? 'নাগরিক সেবা, শিক্ষার্থী ও তরুণ প্রশিক্ষণ, স্টার্টআপ সহায়তা, আইটি শিল্প, প্রকল্প পর্যবেক্ষণ এবং এআই-চালিত সহায়তা—সবকিছু এক সমন্বিত ডিজিটাল প্ল্যাটফর্মে।'
                : 'Connecting citizens, students, freelancers, startups, software companies, and researchers with unified e-services, regional ICT maps, project tracking, and Gemini AI guidance.'}
            </p>

            <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-2">
              <button
                type="button"
                onClick={() => navigate('services')}
                className="px-5 sm:px-6 py-3 bg-[#F4C542] hover:bg-[#e5b632] text-[#102A43] font-bold text-sm rounded-xl transition-colors inline-flex items-center justify-center gap-2 max-w-full"
              >
                <span>{bn ? 'ডিজিটাল সেবা দেখুন' : 'Explore Digital Services'}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
              <button
                type="button"
                onClick={() => navigate('projects')}
                className="px-5 sm:px-6 py-3 bg-white/10 hover:bg-white/20 text-white border border-white/25 font-semibold text-sm rounded-xl transition-colors max-w-full"
              >
                {bn ? 'ICT উদ্যোগসমূহ' : 'Explore ICT Initiatives'}
              </button>
              <button
                type="button"
                onClick={() => setAiOpen(true)}
                className="px-5 py-3 bg-[#006A4E] hover:bg-[#00563F] text-white border border-white/20 font-semibold text-sm rounded-xl transition-colors inline-flex items-center justify-center gap-2 max-w-full"
              >
                <Sparkles className="w-4 h-4 text-[#F4C542] shrink-0" />
                <span>{bn ? 'ICT AI সহায়ক খুলুন' : 'Ask ICT AI Assistant'}</span>
              </button>
            </div>
          </div>

          {/* Interactive 3D-Layered Technology Showcase Card */}
          <div className="lg:col-span-5 min-w-0 flex items-center">
            <div className="w-full bg-[#092836]/90 border border-white/20 rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/15">
                <div className="flex items-center gap-3">
                  <img
                    src="/assets/aistudio/IMG_c172168c-bbd2-48da-b9b0-da804254544c_48cf986b.png"
                    alt="Bangladesh Emblem Reference"
                    className="w-12 h-12 object-contain bg-white rounded-xl p-1"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <div className="text-sm font-bold text-white">
                      {bn ? 'ন্যাশনাল ICT ডিজিটাল গেটওয়ে' : 'National ICT Digital Gateway'}
                    </div>
                    <div className="text-xs text-[#DCEFE5]">
                      {bn ? 'বাংলাদেশ ডিজিটাল সেবা কাঠামো' : 'Digital Public Service Architecture'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-left">
                <div className="p-3.5 rounded-xl bg-white/10 border border-white/10">
                  <div className="text-xs text-[#DCEFE5]">{bn ? 'মোট ই-সেবা' : 'Digital Services'}</div>
                  <div className="text-2xl font-bold tabular-nums mt-1">{publishedServices.length}</div>
                  <div className="text-[11px] text-slate-300 mt-0.5">{bn ? 'সক্রিয় কর্মপ্রবাহ' : 'Portal Workflows'}</div>
                </div>
                <div className="p-3.5 rounded-xl bg-white/10 border border-white/10">
                  <div className="text-xs text-[#DCEFE5]">{bn ? 'বিভাগীয় হাব' : 'Division Hubs'}</div>
                  <div className="text-2xl font-bold tabular-nums mt-1">8</div>
                  <div className="text-[11px] text-slate-300 mt-0.5">{bn ? 'ইন্টারেক্টিভ মানচিত্র' : 'Mapped Regions'}</div>
                </div>
                <div className="p-3.5 rounded-xl bg-white/10 border border-white/10">
                  <div className="text-xs text-[#DCEFE5]">{bn ? 'ICT প্রকল্পসমূহ' : 'Tracked Projects'}</div>
                  <div className="text-2xl font-bold tabular-nums mt-1">{publishedProjects.length}</div>
                  <div className="text-[11px] text-slate-300 mt-0.5">{bn ? 'চলমান ও সম্পন্ন' : 'Active Registry'}</div>
                </div>
                <div className="p-3.5 rounded-xl bg-white/10 border border-white/10">
                  <div className="text-xs text-[#DCEFE5]">{bn ? 'AI সহায়তা' : 'AI Support'}</div>
                  <div className="text-2xl font-bold mt-1">BN / EN</div>
                  <div className="text-[11px] text-slate-300 mt-0.5">{bn ? 'সর্ববিষয়ক সহায়ক' : 'Smart Assistant'}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* B. QUICK ACCESS SERVICES */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="text-xs font-semibold text-[#006A4E] dark:text-emerald-400 mb-1">
              {bn ? 'দ্রুত নাগরিক ও প্রযুক্তি সেবা' : 'Quick Access E-Services'}
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#102A43] dark:text-white">
              {bn ? 'প্রয়োজনীয় ডিজিটাল সেবাসমূহ' : 'Essential Digital Services'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('services')}
            className="text-sm font-semibold text-[#006A4E] dark:text-emerald-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap"
          >
            <span>
              {bn ? `সকল ${publishedServices.length}টি সেবা দেখুন` : `View all ${publishedServices.length} services`}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {quickServices.map((srv) => {
            const Icon = srv.icon;
            return (
              <button
                key={srv.id}
                type="button"
                onClick={() => navigate('services', { serviceId: srv.id })}
                className="group text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#006A4E] dark:hover:border-emerald-500 rounded-2xl p-6 transition-colors flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#DCEFE5] dark:bg-emerald-950 text-[#006A4E] dark:text-emerald-300 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#006A4E] dark:group-hover:text-emerald-400 transition-colors" />
                </div>
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                    {bn ? srv.metaBn : srv.metaEn}
                  </div>
                  <h3 className="text-base font-bold text-[#102A43] dark:text-white group-hover:text-[#006A4E] dark:group-hover:text-emerald-400 transition-colors">
                    {bn ? srv.titleBn : srv.titleEn}
                  </h3>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* C. ABOUT ICT DIVISION PREVIEW */}
      <section className="bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800 py-16">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 min-w-0 space-y-4">
            <div className="text-xs font-semibold text-[#006A4E] dark:text-emerald-400">
              {bn ? 'প্রাতিষ্ঠানিক পরিচিতি ও রূপকল্প' : 'Institutional Overview & Mandate'}
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#102A43] dark:text-white">
              {bn ? 'তথ্য ও যোগাযোগ প্রযুক্তি বিভাগ — পরিচিতি' : 'About ICT Division Bangladesh'}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {bn
                ? 'তথ্য ও যোগাযোগ প্রযুক্তি বিভাগ দেশের ডিজিটাল অবকাঠামো উন্নয়ন, ই-গভর্ন্যান্স, দক্ষ মানবসম্পদ তৈরি, সাইবার নিরাপত্তা ও প্রযুক্তি-ভিত্তিক উদ্ভাবন ইকোসিস্টেম সমন্বয় করে। এই প্রোটোটাইপটি সেই সমন্বিত নাগরিক অভিজ্ঞতার একটি প্রদর্শনী মডেল।'
                : 'The Information and Communication Technology (ICT) Division coordinates digital government architecture, national connectivity, skills development, cybersecurity, and startup ecosystems. This prototype models a unified citizen-centric gateway.'}
            </p>
            <button
              type="button"
              onClick={() => navigate('about')}
              className="px-5 py-2.5 bg-[#102A43] dark:bg-emerald-700 text-white text-sm font-semibold rounded-xl hover:opacity-95 transition-opacity inline-flex items-center gap-2"
            >
              <span>{bn ? 'বিস্তারিত পরিচিতি ও দপ্তরসমূহ' : 'Explore Division & Agencies'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="lg:col-span-7 min-w-0 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {[
              {
                num: '01',
                titleBn: 'রূপকল্প ও অভিলক্ষ্য',
                titleEn: 'Vision & Mission',
                descBn: 'অন্তর্ভুক্তিমূলক, নিরাপদ ও উদ্ভাবনী ডিজিটাল সেবা সবার দোরগোড়ায় পৌঁছে দেওয়া।',
                descEn: 'Delivering inclusive, resilient, and citizen-friendly digital infrastructure nationwide.',
              },
              {
                num: '02',
                titleBn: 'প্রধান দায়িত্বসমূহ',
                titleEn: 'Core Responsibilities',
                descBn: 'জাতীয় আইসিটি নীতিমালা প্রণয়ন, ডেটা সেন্টার, ই-সেবা মানদণ্ড ও গবেষণা সহায়তা।',
                descEn: 'National ICT policy framing, interoperable e-governance standards, and R&D funding.',
              },
              {
                num: '03',
                titleBn: 'গুরুত্বপূর্ণ উদ্যোগ',
                titleEn: 'Key National Initiatives',
                descBn: 'হাই-টেক পার্ক, স্কুল ডিজিটাল ল্যাব, সাইবার ইনসিডেন্ট রেসপন্স ও স্টার্টআপ ফান্ড।',
                descEn: 'Hi-Tech Parks, educational computing labs, CIRT cybersecurity, and startup support.',
              },
              {
                num: '04',
                titleBn: 'অধীনস্থ সংস্থা ও দপ্তর',
                titleEn: 'Attached Departments',
                descBn: 'BCC, DoICT, BHTPA এবং CCA-এর সমন্বয়ে প্রযুক্তিগত সেবা বাস্তবায়ন।',
                descEn: 'Coordinated execution via BCC, DoICT, BHTPA, and CCA.',
              },
            ].map((item) => (
              <div
                key={item.num}
                className="p-6 rounded-2xl bg-[#F7FAF8] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2"
              >
                <div className="text-xs font-mono-tabular font-semibold text-[#006A4E] dark:text-emerald-400">
                  {item.num}.
                </div>
                <h3 className="text-base font-bold text-[#102A43] dark:text-white">
                  {bn ? item.titleBn : item.titleEn}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {bn ? item.descBn : item.descEn}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Leadership Profiles Showcase */}
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 mt-12 pt-10 border-t border-slate-200 dark:border-slate-800 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-semibold text-[#006A4E] dark:text-emerald-400">
                {bn ? 'মন্ত্রণালয় ও বিভাগের শীর্ষ নেতৃত্ব' : 'Ministry & Division Leadership'}
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-[#102A43] dark:text-white mt-1">
                {bn ? 'দায়িত্বপ্রাপ্ত নেতৃত্ব ও সংক্ষিপ্ত পরিচিতি' : 'Leadership & Executive Profiles'}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => navigate('about')}
              className="text-sm font-semibold text-[#006A4E] dark:text-emerald-400 hover:underline inline-flex items-center gap-1 self-start sm:self-auto"
            >
              <span>{bn ? 'পূর্ণাঙ্গ পরিচিতি ও কাঠামো দেখুন' : 'View Full Leadership & Structure'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {LEADERSHIP_PROFILES.map((leader) => (
              <article
                key={leader.id}
                className="rounded-2xl overflow-hidden bg-[#F7FAF8] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col"
              >
                <div className="aspect-[4/4.2] w-full bg-white overflow-hidden border-b border-slate-200 dark:border-slate-800">
                  <PortalPhoto
                    src={leader.photoUrl}
                    alt={bn ? `${leader.nameBn} — ${leader.designationBn}` : `${leader.nameEn} — ${leader.designationEn}`}
                    fallbackTitle={bn ? leader.nameBn : leader.nameEn}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="p-6 space-y-2.5 flex-1 flex flex-col">
                  <div className="text-xs font-semibold text-[#006A4E] dark:text-emerald-400">
                    <span className="font-mono-tabular">{leader.order}</span> ·{' '}
                    {bn ? leader.designationBn : leader.designationEn}
                  </div>
                  <h4 className="text-lg font-bold text-[#102A43] dark:text-white leading-snug">
                    {bn ? leader.nameBn : leader.nameEn}
                  </h4>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 leading-relaxed">
                    {bn ? leader.ministryBn : leader.ministryEn}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
                    {bn ? leader.bioBn : leader.bioEn}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* D. BANGLADESH ICT DEVELOPMENT MAP */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6">
        <BangladeshMap />
      </section>

      {/* F. MAJOR PROJECTS + G. LATEST NEWS & NOTICES */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Major Projects */}
        <div className="lg:col-span-6 min-w-0 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-2xl font-bold text-[#102A43] dark:text-white">
              {bn ? 'প্রধান ICT প্রকল্পসমূহ' : 'Major ICT Projects'}
            </h2>
            <button
              type="button"
              onClick={() => navigate('projects')}
              className="text-xs font-semibold text-[#006A4E] dark:text-emerald-400 hover:underline whitespace-nowrap"
            >
              {bn ? 'সকল প্রকল্প →' : 'All Projects →'}
            </button>
          </div>
          <div className="space-y-4">
            {publishedProjects.slice(0, 4).map((proj) => (
              <div
                key={proj.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <span>{bn ? proj.organizationBn : proj.organizationEn}</span>
                  <span className="font-semibold text-[#006A4E] dark:text-emerald-400 uppercase">
                    {proj.status}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[#102A43] dark:text-white">
                  {bn ? proj.titleBn : proj.titleEn}
                </h3>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                    <span>{bn ? 'অগ্রগতি' : 'Progress'}</span>
                    <span className="font-semibold">{proj.progress}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#006A4E] rounded-full transition-all"
                      style={{ width: `${proj.progress}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Latest News & Notices */}
        <div className="lg:col-span-6 min-w-0 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-2xl font-bold text-[#102A43] dark:text-white">
              {bn ? 'সর্বশেষ সংবাদ ও বিজ্ঞপ্তি' : 'Latest News & Notices'}
            </h2>
            <button
              type="button"
              onClick={() => navigate('news')}
              className="text-xs font-semibold text-[#006A4E] dark:text-emerald-400 hover:underline whitespace-nowrap"
            >
              {bn ? 'সংবাদ কেন্দ্র →' : 'News Center →'}
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
            {[
              { id: 'all', bn: 'সকল', en: 'All' },
              { id: 'notice', bn: 'বিজ্ঞপ্তি', en: 'Notices' },
              { id: 'news', bn: 'সংবাদ', en: 'News' },
              { id: 'recruitment', bn: 'নিয়োগ', en: 'Recruitment' },
              { id: 'tender', bn: 'দরপত্র', en: 'Tenders' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setNewsTab(t.id as typeof newsTab)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  newsTab === t.id
                    ? 'bg-white dark:bg-slate-800 text-[#006A4E] dark:text-emerald-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                {bn ? t.bn : t.en}
              </button>
            ))}
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800">
            {filteredNews.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate('news')}
                className="w-full text-left p-4 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors flex items-start justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="uppercase font-medium text-[#006A4E] dark:text-emerald-400">
                      {item.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{item.publishDate}</span>
                    {item.referenceCode && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular truncate">{item.referenceCode}</span>
                      </>
                    )}
                  </div>
                  <h3 className="text-sm font-semibold text-[#102A43] dark:text-white line-clamp-2">
                    {bn ? item.titleBn : item.titleEn}
                  </h3>
                </div>
                <FileText className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* H, I, J: STARTUP, STUDENT & YOUTH, ICT INDUSTRY */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Startup & Innovation */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <Rocket className="w-6 h-6 text-[#006A4E] dark:text-emerald-400" />
            <h3 className="text-xl font-bold text-[#102A43] dark:text-white">
              {bn ? 'স্টার্টআপ ও উদ্ভাবন' : 'Startup & Innovation'}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {bn
                ? 'ইনকিউবেশন, মেন্টরশিপ, উদ্ভাবনী অনুদান এবং দেশীয় স্টার্টআপ ডিরেক্টরি।'
                : 'Incubation tracks, venture mentorship, innovation grants, and the regional startup directory.'}
            </p>
            <div className="pt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              {publishedStartups.slice(0, 3).map((st) => (
                <div key={st.id} className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-1">
                  <span className="font-medium text-slate-800 dark:text-slate-200">{st.name}</span>
                  <span>{st.district} · {st.stage}</span>
                </div>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('startup')}
            className="text-sm font-semibold text-[#006A4E] dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
          >
            <span>{bn ? 'স্টার্টআপ পোর্টালে যান' : 'Open Startup Portal'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Student & Youth Corner */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <GraduationCap className="w-6 h-6 text-[#006A4E] dark:text-emerald-400" />
            <h3 className="text-xl font-bold text-[#102A43] dark:text-white">
              {bn ? 'শিক্ষার্থী ও যুব কর্নার' : 'Student & Youth Corner'}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {bn
                ? 'ফ্রি এআই ও প্রোগ্রামিং শিক্ষা, বৃত্তি, ফেলোশিপ, ফ্রিল্যান্সিং ও হ্যাকাথন।'
                : 'Free AI & coding tracks, scholarships, fellowships, freelancing careers, and hackathons.'}
            </p>
            <div className="pt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              {publishedTraining.slice(0, 3).map((tr) => (
                <div key={tr.id} className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-1 gap-2">
                  <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                    {bn ? tr.titleBn : tr.titleEn}
                  </span>
                  <span className="shrink-0 uppercase">{tr.type}</span>
                </div>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('education')}
            className="text-sm font-semibold text-[#006A4E] dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
          >
            <span>{bn ? 'শিক্ষা ও প্রশিক্ষণ দেখুন' : 'Open Education Portal'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* ICT Industry Section */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <Building2 className="w-6 h-6 text-[#006A4E] dark:text-emerald-400" />
            <h3 className="text-xl font-bold text-[#102A43] dark:text-white">
              {bn ? 'ICT শিল্প ও হাই-টেক পার্ক' : 'ICT Industry & Tech Parks'}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {bn
                ? 'সফটওয়্যার কোম্পানি ডিরেক্টরি, বিপিও, রপ্তানি সহায়তা এবং বিনিয়োগ সুবিধা।'
                : 'Software company directory, BPO & outsourcing resources, investor guides, and Hi-Tech Park spaces.'}
            </p>
            <div className="pt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              <div className="flex justify-between border-b border-slate-100 dark:border-slate-800 pb-1">
                <span className="font-medium text-slate-800 dark:text-slate-200">Kaliakoir Hi-Tech City</span>
                <span>Gazipur</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 dark:border-slate-800 pb-1">
                <span className="font-medium text-slate-800 dark:text-slate-200">Jashore STP</span>
                <span>Jashore</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 dark:border-slate-800 pb-1">
                <span className="font-medium text-slate-800 dark:text-slate-200">Rajshahi Hi-Tech Park</span>
                <span>Rajshahi</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('industry')}
            className="text-sm font-semibold text-[#006A4E] dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
          >
            <span>{bn ? 'ইন্ডাস্ট্রি পোর্টালে যান' : 'Open Industry Portal'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* K. PHOTO & ACTIVITY GALLERY */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-[#006A4E] dark:text-emerald-400 mb-1">
              {bn ? 'কার্যক্রম ও আলোকচিত্র আর্কাইভ' : 'Official Activities & Photo Archive'}
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#102A43] dark:text-white">
              {bn ? 'ফটো গ্যালারি ও রাষ্ট্রীয় কার্যক্রম' : 'Photo Gallery & Key Engagements'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
              {bn
                ? 'বঙ্গভবন সৌজন্য সাক্ষাৎ, সাইবার নিরাপত্তা সেমিনার, আন্তর্জাতিক দ্বিপাক্ষিক বৈঠক ও সংবাদ ব্রিফিংয়ের স্থিরচিত্র'
                : 'Highlights from Bangabhaban courtesy calls, national cybersecurity seminars, international bilateral meetings, and briefings'}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 self-start lg:self-auto">
            {[
              { id: 'all', bn: `সকল (${OFFICIAL_ACTIVITY_PHOTOS.length})`, en: `All (${OFFICIAL_ACTIVITY_PHOTOS.length})` },
              { id: 'state_policy', bn: 'রাষ্ট্রীয় ও নীতি', en: 'State & Policy' },
              { id: 'seminar', bn: 'সেমিনার', en: 'Seminars' },
              { id: 'diplomacy', bn: 'দ্বিপাক্ষিক ও সম্মেলন', en: 'Bilateral & Summits' },
              { id: 'press', bn: 'ব্রিফিং', en: 'Press' },
            ].map((tabItem) => (
              <button
                key={tabItem.id}
                type="button"
                onClick={() => {
                  setGalleryFilter(tabItem.id as typeof galleryFilter);
                  setActivePhotoIndex(null);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  galleryFilter === tabItem.id
                    ? 'bg-white dark:bg-slate-800 text-[#006A4E] dark:text-emerald-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {bn ? tabItem.bn : tabItem.en}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPhotos.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setActivePhotoIndex(index)}
              className="group text-left rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#006A4E] dark:hover:border-emerald-500 transition-colors flex flex-col"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-800 relative">
                <PortalPhoto
                  src={photo.imageUrl}
                  alt={bn ? photo.titleBn : photo.titleEn}
                  fallbackTitle={bn ? photo.titleBn : photo.titleEn}
                  className={`w-full h-full object-cover ${photo.objectPositionClass} group-hover:scale-[1.03] transition-transform duration-300`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-end p-3">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/70 text-white text-[11px] font-medium">
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>{bn ? 'বড় করে দেখুন' : 'View Photo'}</span>
                  </span>
                </div>
              </div>
              <div className="p-5 space-y-2 flex-1 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-[#006A4E] dark:text-emerald-400">
                      {bn ? photo.categoryBn : photo.categoryEn}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{photo.dateLabel}</span>
                  </div>
                  <h3 className="text-base font-bold text-[#102A43] dark:text-white leading-snug group-hover:text-[#006A4E] dark:group-hover:text-emerald-400 transition-colors">
                    {bn ? photo.titleBn : photo.titleEn}
                  </h3>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2 pt-1">
                  {bn ? photo.captionBn : photo.captionEn}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {activePhoto && activePhotoIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setActivePhotoIndex(null)}
          role="dialog"
          aria-modal="true"
          aria-label={bn ? activePhoto.titleBn : activePhoto.titleEn}
        >
          <div
            className="bg-white dark:bg-slate-900 max-w-4xl w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-[#006A4E] dark:text-emerald-400">
                  {bn ? activePhoto.categoryBn : activePhoto.categoryEn}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{activePhoto.dateLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {activePhotoIndex + 1} / {filteredPhotos.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActivePhotoIndex(null)}
                aria-label={bn ? 'বন্ধ করুন' : 'Close'}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative bg-slate-950 flex items-center justify-center max-h-[68vh] min-h-[260px]">
              <PortalPhoto
                src={activePhoto.imageUrl}
                alt={bn ? activePhoto.titleBn : activePhoto.titleEn}
                fallbackTitle={bn ? activePhoto.titleBn : activePhoto.titleEn}
                className="w-full max-h-[68vh] object-contain"
              />
              {filteredPhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActivePhotoIndex(
                        (activePhotoIndex - 1 + filteredPhotos.length) % filteredPhotos.length
                      )
                    }
                    aria-label={bn ? 'আগের ছবি' : 'Previous photo'}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/65 hover:bg-black/85 text-white flex items-center justify-center transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActivePhotoIndex((activePhotoIndex + 1) % filteredPhotos.length)
                    }
                    aria-label={bn ? 'পরের ছবি' : 'Next photo'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/65 hover:bg-black/85 text-white flex items-center justify-center transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            <div className="p-5 sm:p-6 space-y-2">
              <h3 className="text-lg sm:text-xl font-bold text-[#102A43] dark:text-white">
                {bn ? activePhoto.titleBn : activePhoto.titleEn}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {bn ? activePhoto.captionBn : activePhoto.captionEn}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
