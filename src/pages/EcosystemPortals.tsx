import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  Code2,
  Download,
  Globe,
  GraduationCap,
  MapPin,
  Rocket,
  Search,
  Users,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { DISTRICT_ICT_HUBS } from '../data/seedData';

export function EducationPage() {
  const { language, trainingPrograms, navigate, documents } = usePortal();
  const bn = language === 'bn';
  const [filter, setFilter] = useState<'all' | 'course' | 'scholarship' | 'fellowship' | 'internship' | 'hackathon'>('all');

  const filtered = trainingPrograms.filter(
    (t) => t.isPublished && (filter === 'all' || t.type === filter)
  );

  const filterLabels: Record<typeof filter, { bn: string; en: string }> = {
    all: { bn: 'সকল', en: 'All' },
    course: { bn: 'কোর্স', en: 'Course' },
    scholarship: { bn: 'বৃত্তি', en: 'Scholarship' },
    fellowship: { bn: 'ফেলোশিপ', en: 'Fellowship' },
    internship: { bn: 'ইন্টার্নশিপ', en: 'Internship' },
    hackathon: { bn: 'হ্যাকাথন', en: 'Hackathon' },
  };

  const downloadSampleGuide = (title: string, summary: string, id: string) => {
    const blob = new Blob([`${title}\nRef: ${id}\n\n${summary || title}`], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${id || 'guide'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const learningTracks = [
    {
      icon: Code2,
      titleBn: 'প্রোগ্রামিং ও ফুল-স্ট্যাক ওয়েব ফাউন্ডেশন',
      titleEn: 'Programming & Full-Stack Web Track',
      descBn: 'HTML, TypeScript, React এবং ডেটাবেজ ভিত্তি—ফ্রি গাইড ও প্রজেক্ট অনুশীলন।',
      descEn: 'Structured self-paced modules covering TypeScript, modern web APIs, and database design.',
    },
    {
      icon: BookOpen,
      titleBn: 'কৃত্রিম বুদ্ধিমত্তা (AI) ও বাংলা ডেটা সায়েন্স',
      titleEn: 'Artificial Intelligence & Bangla NLP',
      descBn: 'পাইথন, মেশিন লার্নিং এবং বাংলা ভাষাভিত্তিক এআই মডেল পরিচিতি।',
      descEn: 'Applied Python, machine learning pipelines, and Bangla language technology tutorials.',
    },
    {
      icon: Globe,
      titleBn: 'ফ্রিল্যান্সিং ও রিমোট ক্যারিয়ার প্রস্তুতি',
      titleEn: 'Freelancing & Global Remote Readiness',
      descBn: 'প্রজেক্ট পোর্টফোলিও, ইউআই/ইউএক্স ডিজাইন, ক্লায়েন্ট যোগাযোগ ও আন্তর্জাতিক মানদণ্ড।',
      descEn: 'Portfolio engineering, UI/UX standards, technical communication, and remote delivery.',
    },
  ];

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10 space-y-12">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <div className="text-xs font-semibold text-[#006A4E] dark:text-emerald-400">
            {bn ? 'শিক্ষার্থী, তরুণ ও গবেষক পোর্টাল' : 'Education, Youth & Research Portal'}
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold text-[#102A43] dark:text-white">
            {bn ? 'শিক্ষা, প্রশিক্ষণ, বৃত্তি ও হ্যাকাথন' : 'Education, Training & Youth Opportunities'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {bn
              ? 'ফ্রি আইসিটি টিউটোরিয়াল, এআই শেখার রিসোর্স, বৃত্তি, ফেলোশিপ, ইন্টার্নশিপ ও জাতীয় হ্যাকাথন।'
              : 'Free programming & AI learning tracks, merit scholarships, research fellowships, internships, and civic hackathons.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('services', { serviceId: 'srv-training-reg' })}
          className="px-5 py-2.5 bg-[#006A4E] text-white text-sm font-semibold rounded-xl hover:bg-[#00553E] max-w-full self-start lg:self-auto shrink-0 inline-flex items-center gap-2"
        >
          <span>{bn ? 'প্রশিক্ষণে নিবন্ধন করুন' : 'Register for Training'}</span>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </button>
      </div>

      {/* Free Learning Tracks */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {learningTracks.map((tr, i) => {
          const Icon = tr.icon;
          return (
            <div key={i} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#DCEFE5] dark:bg-emerald-950 text-[#006A4E] dark:text-emerald-300 flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold text-[#102A43] dark:text-white">
                {bn ? tr.titleBn : tr.titleEn}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {bn ? tr.descBn : tr.descEn}
              </p>
            </div>
          );
        })}
      </section>

      {/* Programs Directory */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-2xl font-bold text-[#102A43] dark:text-white">
            {bn ? 'চলমান প্রোগ্রাম, বৃত্তি ও হ্যাকাথন' : 'Training, Scholarships & Hackathons'}
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'course', 'scholarship', 'fellowship', 'internship', 'hackathon'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                  filter === f
                    ? 'bg-[#006A4E] text-white border-[#006A4E]'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {bn ? filterLabels[f].bn : filterLabels[f].en}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((prog) => (
            <div
              key={prog.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="uppercase font-semibold text-[#006A4E] dark:text-emerald-400">
                    {prog.type}
                  </span>
                  <span className="tabular-nums">{prog.duration}</span>
                </div>
                <h3 className="text-base font-bold text-[#102A43] dark:text-white">
                  {bn ? prog.titleBn : prog.titleEn}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {bn ? prog.descriptionBn : prog.descriptionEn}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-500 tabular-nums">
                  {bn ? 'শেষ তারিখ:' : 'Deadline:'} {prog.deadline}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    navigate('services', {
                      serviceId:
                        prog.type === 'scholarship'
                          ? 'srv-scholarship'
                          : prog.type === 'fellowship'
                            ? 'srv-fellowship'
                            : 'srv-training-reg',
                    })
                  }
                  className="font-semibold text-[#006A4E] dark:text-emerald-400 hover:underline"
                >
                  {bn ? 'আবেদন করুন →' : 'Apply →'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Downloadable Educational Guides */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#102A43] dark:text-white">
          {bn ? 'ডাউনলোডযোগ্য শিক্ষামূলক ও নীতিমালা নথি' : 'Downloadable Guides & Reference Packs'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {documents.filter((d) => d.isPublic).map((docItem) => (
            <div key={docItem.id} className="p-4 rounded-xl bg-[#F7FAF8] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3">
              <div>
                <div className="text-xs text-slate-500">{docItem.fileType} · {docItem.fileSizeLabel}</div>
                <div className="text-sm font-semibold text-[#102A43] dark:text-white mt-0.5">
                  {bn ? docItem.titleBn : docItem.titleEn}
                </div>
              </div>
              {docItem.fileUrl ? (
                <a
                  href={docItem.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download={docItem.storedFileName || docItem.titleEn}
                  aria-label={bn ? 'ডাউনলোড করুন' : 'Download'}
                  className="p-1.5 rounded-lg hover:bg-[#DCEFE5] dark:hover:bg-emerald-950 text-[#006A4E] shrink-0"
                >
                  <Download className="w-4 h-4" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    downloadSampleGuide(
                      bn ? docItem.titleBn : docItem.titleEn,
                      docItem.summary || '',
                      docItem.id
                    )
                  }
                  aria-label={bn ? 'ডাউনলোড করুন' : 'Download'}
                  className="p-1.5 rounded-lg hover:bg-[#DCEFE5] dark:hover:bg-emerald-950 text-[#006A4E] shrink-0"
                >
                  <Download className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function StartupPage() {
  const { language, startups, navigate } = usePortal();
  const bn = language === 'bn';
  const [search, setSearch] = useState('');

  const filtered = startups.filter(
    (s) =>
      s.isPublished &&
      `${s.name} ${s.sectorBn} ${s.sectorEn} ${s.district}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <div className="text-xs font-semibold text-[#006A4E] dark:text-emerald-400">
            {bn ? 'উদ্যোক্তা ও উদ্ভাবন ইকোসিস্টেম' : 'Startup & Innovation Ecosystem'}
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold text-[#102A43] dark:text-white">
            {bn ? 'স্টার্টআপ, ইনকিউবেশন ও উদ্ভাবন পোর্টাল' : 'Startup & Innovation Portal'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {bn
              ? 'উদ্ভাবন অনুদান, ইনকিউবেশন ল্যাব, মেন্টরশিপ, বিনিয়োগকারী সংযোগ ও বাংলাদেশের স্টার্টআপ ডিরেক্টরি।'
              : 'Innovation funding, regional incubation programs, mentorship, investor readiness, and the startup showcase directory.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('services', { serviceId: 'srv-startup-support' })}
          className="px-5 py-2.5 bg-[#006A4E] text-white text-sm font-semibold rounded-xl hover:bg-[#00553E] max-w-full self-start lg:self-auto shrink-0 inline-flex items-center gap-2"
        >
          <Rocket className="w-4 h-4 shrink-0" />
          <span>{bn ? 'স্টার্টআপ সহায়তার আবেদন' : 'Apply for Startup Support'}</span>
        </button>
      </div>

      {/* Ecosystem Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            icon: Award,
            titleBn: 'উদ্ভাবন তহবিল ও সিড সাপোর্ট',
            titleEn: 'Innovation Grants & Seed Support',
            descBn: 'প্রাথমিক MVP নির্মাণের জন্য প্রদর্শনী অনুদান ও প্রোটোটাইপ সহায়তা কর্মপ্রবাহ।',
            descEn: 'Structured grant workflow supporting prototype validation and early commercialization.',
          },
          {
            icon: Users,
            titleBn: 'আঞ্চলিক ইনকিউবেশন ও মেন্টরশিপ',
            titleEn: 'Regional Incubation & Mentorship',
            descBn: 'হাই-টেক পার্ক ও বিশ্ববিদ্যালয়ে কো-ওয়ার্কিং স্পেস, প্রযুক্তি ও ব্যবসা পরামর্শ।',
            descEn: 'Co-working hubs at Hi-Tech Parks and university business incubators.',
          },
          {
            icon: GraduationCap,
            titleBn: 'বিনিয়োগকারী ও বাজার সংযোগ',
            titleEn: 'Investor Readiness & Market Access',
            descBn: 'দেশি-বিদেশি ভেঞ্চার ক্যাপিটাল ও কর্পোরেট অংশীদারদের সাথে পিচ প্রদর্শনী।',
            descEn: 'Connecting vetted startups with angel networks, venture funds, and enterprise buyers.',
          },
        ].map((p, i) => {
          const Icon = p.icon;
          return (
            <div key={i} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
              <Icon className="w-6 h-6 text-[#006A4E]" />
              <h2 className="text-lg font-bold text-[#102A43] dark:text-white">
                {bn ? p.titleBn : p.titleEn}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {bn ? p.descBn : p.descEn}
              </p>
            </div>
          );
        })}
      </div>

      {/* Startup Directory */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-2xl font-bold text-[#102A43] dark:text-white">
            {bn ? 'স্টার্টআপ ডিরেক্টরি' : 'Startup Showcase Directory'}
          </h2>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={bn ? 'খাত বা জেলা দিয়ে খুঁজুন...' : 'Filter by sector or district...'}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((st) => (
            <div key={st.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-[#006A4E] dark:text-emerald-400">
                  {bn ? st.sectorBn : st.sectorEn}
                </span>
                <span>{st.stage} · {st.district}</span>
              </div>
              <h3 className="text-lg font-bold text-[#102A43] dark:text-white">{st.name}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {bn ? st.descriptionBn : st.descriptionEn}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function IndustryPage() {
  const { language, navigate } = usePortal();
  const bn = language === 'bn';

  const demoCompanies = [
    { name: 'Bengal Cloud Systems', domain: 'Enterprise SaaS & FinTech', city: 'Dhaka', focus: 'Export & GovTech' },
    { name: 'Padma Embedded Labs', domain: 'IoT & Smart Metering', city: 'Gazipur (Kaliakoir)', focus: 'Hardware & Firmware' },
    { name: 'Jashore BPO Connect', domain: 'BPO & Data Operations', city: 'Jashore STP', focus: 'Outsourcing' },
    { name: 'Chattogram Maritime Tech', domain: 'Logistics Software', city: 'Chattogram', focus: 'Port Automation' },
  ];

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <div className="text-xs font-semibold text-[#006A4E] dark:text-emerald-400">
            {bn ? 'সফটওয়্যার, বিপিও ও হাই-টেক পার্ক' : 'Software Industry, BPO & Tech Parks'}
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold text-[#102A43] dark:text-white">
            {bn ? 'ICT শিল্প ও বিনিয়োগ পোর্টাল' : 'ICT Industry & Investment Portal'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {bn
              ? 'দেশীয় সফটওয়্যার ও আউটসোর্সিং শিল্প, হাই-টেক পার্ক ডিরেক্টরি, বিনিয়োগ সুবিধা ও রপ্তানি সহায়তা তথ্য।'
              : 'IT company showcase, software & BPO outsourcing resources, Hi-Tech Park directory, and investor facilitation.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('services', { serviceId: 'srv-hitech-park' })}
          className="px-5 py-2.5 bg-[#006A4E] text-white text-sm font-semibold rounded-xl hover:bg-[#00553E] max-w-full self-start lg:self-auto shrink-0"
        >
          {bn ? 'হাই-টেক পার্ক সেবা তথ্য' : 'Hi-Tech Park Services'}
        </button>
      </div>

      {/* Technology Park Directory */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-[#102A43] dark:text-white">
          {bn ? 'প্রযুক্তি পার্ক ও ইনকিউবেশন ডিরেক্টরি' : 'Technology Park Directory'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {DISTRICT_ICT_HUBS.filter((h) => h.isVerifiedPark).map((hub) => (
            <div key={hub.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2">
              <div className="flex items-center gap-1.5 text-xs text-[#006A4E] dark:text-emerald-400 font-semibold">
                <MapPin className="w-3.5 h-3.5" />
                <span>{bn ? hub.divisionBn : hub.divisionEn}</span>
              </div>
              <h3 className="text-base font-bold text-[#102A43] dark:text-white">
                {bn ? hub.districtBn : hub.districtEn}
              </h3>
              <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                {(bn ? hub.hiTechParksBn : hub.hiTechParksEn).map((p) => (
                  <li key={p}>· {p}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* IT Company Directory */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-[#102A43] dark:text-white flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[#006A4E]" />
            <span>{bn ? 'আইটি কোম্পানি ডিরেক্টরি' : 'IT & BPO Company Directory'}</span>
          </h2>
          <span className="text-xs text-slate-500">{bn ? 'নমুনা তালিকা' : 'Sample Directory'}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
              <tr>
                <th className="py-2.5 pr-4">{bn ? 'প্রতিষ্ঠান' : 'Company'}</th>
                <th className="py-2.5 pr-4">{bn ? 'কার্যক্রম খাত' : 'Sector'}</th>
                <th className="py-2.5 pr-4">{bn ? 'অবস্থান' : 'Location'}</th>
                <th className="py-2.5">{bn ? 'বিশেষত্ব' : 'Focus'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {demoCompanies.map((c) => (
                <tr key={c.name} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-3 pr-4 font-semibold text-[#102A43] dark:text-white">{c.name}</td>
                  <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">{c.domain}</td>
                  <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">{c.city}</td>
                  <td className="py-3 text-[#006A4E] dark:text-emerald-400 font-medium">{c.focus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
