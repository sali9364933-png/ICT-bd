import React, { useState } from 'react';
import { Building2, Mail, MapPin, Phone } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { PortalPhoto } from '../components/PortalPhoto';
import { OFFICIAL_ACTIVITY_PHOTOS } from '../data/galleryData';
import { LEADERSHIP_PROFILES } from '../data/leadershipData';

export function AboutPage() {
  const { language, settings } = usePortal();
  const bn = language === 'bn';
  const [tab, setTab] = useState<'overview' | 'structure' | 'departments' | 'directory'>('overview');

  const agencies = [
    {
      abbr: 'BCC',
      nameBn: 'বাংলাদেশ কম্পিউটার কাউন্সিল (BCC)',
      nameEn: 'Bangladesh Computer Council (BCC)',
      descBn: 'জাতীয় ডেটা সেন্টার, ব্যাকবোন নেটওয়ার্ক, সাইবার নিরাপত্তা (BGD e-GOV CIRT) এবং প্রশিক্ষণ কার্যক্রম পরিচালনা করে।',
      descEn: 'Operates national data center infrastructure, government backbone connectivity, BGD e-GOV CIRT, and technical skills labs.',
    },
    {
      abbr: 'DoICT',
      nameBn: 'তথ্য ও যোগাযোগ প্রযুক্তি অধিদপ্তর (DoICT)',
      nameEn: 'Department of Information and Communication Technology (DoICT)',
      descBn: 'জেলা ও উপজেলা পর্যায়ে ডিজিটাল সেবা, শেখ রাসেল ডিজিটাল ল্যাব এবং মাঠ পর্যায়ের আইসিটি সমন্বয় করে।',
      descEn: 'Coordinates district and upazila ICT field offices, educational computing labs, and regional e-governance delivery.',
    },
    {
      abbr: 'BHTPA',
      nameBn: 'বাংলাদেশ হাই-টেক পার্ক কর্তৃপক্ষ (BHTPA)',
      nameEn: 'Bangladesh Hi-Tech Park Authority (BHTPA)',
      descBn: 'হাই-টেক পার্ক, সফটওয়্যার টেকনোলজি পার্ক ও ইনকিউবেশন সেন্টার প্রতিষ্ঠা ও বিনিয়োগ সুবিধা প্রদান করে।',
      descEn: 'Develops and operates Hi-Tech Parks, Software Technology Parks, and IT business incubators nationwide.',
    },
    {
      abbr: 'CCA',
      nameBn: 'কন্ট্রোলার অব সার্টিফাইং অথরিটিজ (CCA)',
      nameEn: 'Controller of Certifying Authorities (CCA)',
      descBn: 'ডিজিটাল স্বাক্ষর (Digital Signature) ও পাবলিক কী ইনফ্রাস্ট্রাকচার (PKI) নিয়ন্ত্রণ ও তদারকি করে।',
      descEn: 'Regulates digital signatures, electronic authentication, and Public Key Infrastructure (PKI) standards.',
    },
  ];

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10 space-y-10">
      {/* Page Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <div className="text-xs font-semibold text-[#006A4E] dark:text-emerald-400">
            {bn ? 'প্রাতিষ্ঠানিক পরিচিতি · প্রোটোটাইপ তথ্য কাঠামো' : 'Institutional Reference · Prototype Overview'}
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold text-[#102A43] dark:text-white">
            {bn ? 'তথ্য ও যোগাযোগ প্রযুক্তি বিভাগ পরিচিতি' : 'About ICT Division Bangladesh'}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {bn
              ? 'দেশের ডিজিটাল সেবা, তথ্যপ্রযুক্তি অবকাঠামো, মানবসম্পদ ও উদ্ভাবন নীতিমালা সমন্বয়কারী প্রশাসনিক কাঠামোর প্রদর্শনী উপস্থাপনা।'
              : 'An architectural demonstration of the institutional mandate, organizational wings, attached agencies, and contact directory.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl shrink-0">
          {[
            { id: 'overview', bn: 'পরিচিতি ও রূপকল্প', en: 'Vision & Mandate' },
            { id: 'structure', bn: 'সাংগঠনিক কাঠামো', en: 'Structure & Leadership' },
            { id: 'departments', bn: 'অধীনস্থ সংস্থা', en: 'Attached Agencies' },
            { id: 'directory', bn: 'যোগাযোগ ডিরেক্টরি', en: 'Contact Directory' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                tab === t.id
                  ? 'bg-white dark:bg-slate-950 text-[#006A4E] dark:text-emerald-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              {bn ? t.bn : t.en}
            </button>
          ))}
        </div>
      </div>

      {tab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 min-w-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="text-xl font-bold text-[#102A43] dark:text-white mb-2">
                  {bn ? 'পটভূমি ও ইতিহাস' : 'Introduction & Background'}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {bn
                    ? 'বাংলাদেশে ডিজিটাল শাসনব্যবস্থা, সফটওয়্যার শিল্প ও নাগরিক ই-সেবা সম্প্রসারণের লক্ষ্যে তথ্য ও যোগাযোগ প্রযুক্তি বিভাগ স্বতন্ত্র বিভাগ হিসেবে কার্যক্রম পরিচালনা করে আসছে। এই প্রোটোটাইপে বিভাগটির প্রধান দায়িত্ব, সেবা ও প্রকল্পগুলো একত্রে উপস্থাপন করা হয়েছে।'
                    : 'To accelerate e-governance, software exports, digital literacy, and national connectivity, the ICT Division serves as the central policy and implementation hub. This prototype demonstrates how citizens and businesses interact with these pillars in one gateway.'}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="p-4 rounded-xl bg-[#F7FAF8] dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <h3 className="text-sm font-bold text-[#006A4E] dark:text-emerald-400 mb-1">
                    {bn ? 'রূপকল্প (Vision)' : 'Vision'}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {bn
                      ? 'উদ্ভাবন, স্বচ্ছতা ও প্রযুক্তির মাধ্যমে অন্তর্ভুক্তিমূলক জ্ঞানভিত্তিক ডিজিটাল বাংলাদেশ গঠন।'
                      : 'An inclusive, transparent, knowledge-driven digital society accessible to every citizen.'}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#F7FAF8] dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <h3 className="text-sm font-bold text-[#006A4E] dark:text-emerald-400 mb-1">
                    {bn ? 'অভিলক্ষ্য (Mission)' : 'Mission'}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {bn
                      ? 'সুরক্ষিত ডিজিটাল অবকাঠামো, তরুণ দক্ষতা উন্নয়ন, স্টার্টআপ ও আইটি রপ্তানি সম্প্রসারণ।'
                      : 'Expanding resilient infrastructure, youth tech training, startup incubation, and software exports.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 min-w-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
              <h2 className="text-xl font-bold text-[#102A43] dark:text-white">
                {bn ? 'মূল দায়িত্বসমূহ' : 'Main Responsibilities'}
              </h2>
              <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
                {[
                  {
                    bn: 'জাতীয় আইসিটি নীতিমালা, আইন ও ডিজিটাল মানদণ্ড প্রণয়ন।',
                    en: 'Formulating national ICT policies, frameworks, and interoperability standards.',
                  },
                  {
                    bn: 'সকল সরকারি দপ্তরের জন্য ই-গভর্ন্যান্স ও নিরাপদ ডেটা সেন্টার সেবা।',
                    en: 'Providing sovereign data center infrastructure and e-governance services.',
                  },
                  {
                    bn: 'হাই-টেক পার্ক ও সফটওয়্যার টেকনোলজি পার্ক স্থাপন ও বিনিয়োগ সহায়তা।',
                    en: 'Developing Hi-Tech Parks and facilitating domestic & foreign ICT investment.',
                  },
                  {
                    bn: 'যুব প্রশিক্ষণ, বৃত্তি, ফেলোশিপ ও গবেষণা অনুদান প্রদান।',
                    en: 'Delivering youth training, scholarships, fellowships, and R&D innovation grants.',
                  },
                  {
                    bn: 'সাইবার নিরাপত্তা সক্ষমতা ও ডিজিটাল স্বাক্ষর (PKI) তদারকি।',
                    en: 'Strengthening national cyber resilience and digital signature trust.',
                  },
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="font-mono-tabular text-xs font-bold text-[#006A4E] mt-0.5">
                      0{i + 1}.
                    </span>
                    <span>{bn ? item.bn : item.en}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Highlighted Official Engagements Gallery */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5">
            <div>
              <div className="text-xs font-semibold text-[#006A4E] dark:text-emerald-400">
                {bn ? 'রাষ্ট্রীয় ও আন্তর্জাতিক কার্যক্রম' : 'Official & International Engagements'}
              </div>
              <h2 className="text-xl font-bold text-[#102A43] dark:text-white mt-1">
                {bn ? 'প্রাতিষ্ঠানিক কার্যক্রম ও সৌজন্য সাক্ষাতের আলোকচিত্র' : 'Highlights of ICT Division Activities'}
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {OFFICIAL_ACTIVITY_PHOTOS.slice(0, 4)
                .filter((_, idx) => idx !== 2)
                .map((photo) => (
                  <div
                    key={photo.id}
                    className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-[#F7FAF8] dark:bg-slate-950 flex flex-col"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                      <PortalPhoto
                        src={photo.imageUrl}
                        alt={bn ? photo.titleBn : photo.titleEn}
                        fallbackTitle={bn ? photo.titleBn : photo.titleEn}
                        className={`w-full h-full object-cover ${photo.objectPositionClass}`}
                      />
                    </div>
                    <div className="p-4 space-y-1">
                      <div className="text-[11px] font-medium text-[#006A4E] dark:text-emerald-400">
                        {bn ? photo.categoryBn : photo.categoryEn} · {photo.dateLabel}
                      </div>
                      <h3 className="text-sm font-bold text-[#102A43] dark:text-white leading-snug">
                        {bn ? photo.titleBn : photo.titleEn}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                        {bn ? photo.captionBn : photo.captionEn}
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'structure' && (
        <div className="space-y-6">
          <div className="bg-[#F7FAF8] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 text-xs text-slate-700 dark:text-slate-300">
            {bn
              ? 'তথ্যসূত্র: প্রকাশিত সরকারি ও জনসাধারণের জন্য উন্মুক্ত তথ্যের ভিত্তিতে মন্ত্রণালয় ও আইসিটি বিভাগের নেতৃত্বের পরিচিতি এই স্বতন্ত্র প্রোটোটাইপে প্রদর্শিত হয়েছে।'
              : 'Reference Note: Leadership profiles are compiled from publicly available official sources for presentation within this independent prototype.'}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {LEADERSHIP_PROFILES.map((leader) => (
              <article
                key={leader.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/4.2] w-full bg-white overflow-hidden border-b border-slate-200 dark:border-slate-800">
                  <PortalPhoto
                    src={leader.photoUrl}
                    alt={bn ? `${leader.nameBn} — ${leader.designationBn}` : `${leader.nameEn} — ${leader.designationEn}`}
                    fallbackTitle={bn ? leader.nameBn : leader.nameEn}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="p-6 space-y-3 flex-1 flex flex-col">
                  <div className="text-xs font-semibold text-[#006A4E] dark:text-emerald-400">
                    <span className="font-mono-tabular">{leader.order}</span> ·{' '}
                    {bn ? leader.designationBn : leader.designationEn}
                  </div>
                  <h3 className="text-lg font-bold text-[#102A43] dark:text-white leading-snug">
                    {bn ? leader.nameBn : leader.nameEn}
                  </h3>
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {bn ? leader.ministryBn : leader.ministryEn}
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {bn ? leader.bioBn : leader.bioEn}
                  </p>
                  <ul className="pt-3 mt-auto border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                    {(bn ? leader.highlightsBn : leader.highlightsEn).map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-[#006A4E] dark:text-emerald-400 font-bold">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {tab === 'departments' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {agencies.map((ag) => (
            <div
              key={ag.abbr}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono-tabular font-bold text-[#006A4E] dark:text-emerald-400">
                  {ag.abbr}
                </span>
                <Building2 className="w-4 h-4 text-slate-400" />
              </div>
              <h3 className="text-lg font-bold text-[#102A43] dark:text-white">
                {bn ? ag.nameBn : ag.nameEn}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {bn ? ag.descBn : ag.descEn}
              </p>
            </div>
          ))}
        </div>
      )}

      {tab === 'directory' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5">
          <h2 className="text-xl font-bold text-[#102A43] dark:text-white">
            {bn ? 'প্রদর্শনী যোগাযোগ ডিরেক্টরি' : 'Prototype Contact Directory'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
            <div className="p-4 rounded-xl bg-[#F7FAF8] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
              <div className="flex items-center gap-2 font-semibold text-[#102A43] dark:text-white">
                <MapPin className="w-4 h-4 text-[#006A4E]" />
                <span>{bn ? 'প্রদর্শনী ঠিকানা রেফারেন্স' : 'Reference Address'}</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {bn ? settings.contactAddressBn : settings.contactAddressEn}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F7FAF8] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
              <div className="flex items-center gap-2 font-semibold text-[#102A43] dark:text-white">
                <Mail className="w-4 h-4 text-[#006A4E]" />
                <span>{bn ? 'প্রোটোটাইপ ইমেইল' : 'Prototype Support Email'}</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">{settings.contactEmail}</p>
            </div>
            <div className="p-4 rounded-xl bg-[#F7FAF8] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
              <div className="flex items-center gap-2 font-semibold text-[#102A43] dark:text-white">
                <Phone className="w-4 h-4 text-[#006A4E]" />
                <span>{bn ? 'হেল্পডেস্ক' : 'Helpdesk'}</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">{settings.contactPhone}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
