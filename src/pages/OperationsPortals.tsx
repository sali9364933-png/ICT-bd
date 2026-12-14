import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileText,
  FolderKanban,
  Scale,
  Search,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { PortalPhoto } from '../components/PortalPhoto';
import { IctProject, NewsCategory } from '../types/portal';

export function ProjectsPage() {
  const { language, projects } = usePortal();
  const bn = language === 'bn';
  const [statusFilter, setStatusFilter] = useState<'all' | 'ongoing' | 'completed' | 'planned'>('all');
  const [selectedProj, setSelectedProj] = useState<IctProject | null>(null);

  useEffect(() => {
    if (!selectedProj) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProj(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProj]);

  const statusLabels: Record<typeof statusFilter, { bn: string; en: string }> = {
    all: { bn: 'সকল', en: 'All' },
    ongoing: { bn: 'চলমান', en: 'Ongoing' },
    completed: { bn: 'সম্পন্ন', en: 'Completed' },
    planned: { bn: 'পরিকল্পিত', en: 'Planned' },
  };

  const visible = projects.filter(
    (p) => p.isPublished && (statusFilter === 'all' || p.status === statusFilter)
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-[#006A4E] dark:text-emerald-400">
            {bn ? 'প্রকল্প ব্যবস্থাপনা ও পর্যবেক্ষণ' : 'Project Monitoring System'}
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold text-[#102A43] dark:text-white mt-1">
            {bn ? 'জাতীয় ICT প্রকল্প ও কার্যক্রম' : 'ICT Projects & Activities'}
          </h1>
        </div>

        <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
          {(['all', 'ongoing', 'completed', 'planned'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                statusFilter === st
                  ? 'bg-white dark:bg-slate-950 text-[#006A4E] dark:text-emerald-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {bn ? statusLabels[st].bn : statusLabels[st].en}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {visible.map((proj) => (
          <div
            key={proj.id}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>{bn ? proj.organizationBn : proj.organizationEn}</span>
                <span className="uppercase font-semibold text-[#006A4E] dark:text-emerald-400">
                  {proj.status}
                </span>
              </div>
              <h2 className="text-lg font-bold text-[#102A43] dark:text-white">
                {bn ? proj.titleBn : proj.titleEn}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {bn ? proj.descriptionBn : proj.descriptionEn}
              </p>
              <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-slate-100 dark:border-slate-800">
                <div>
                  <span className="text-slate-500">{bn ? 'মেয়াদ:' : 'Timeline:'}</span>{' '}
                  <span className="font-mono-tabular font-medium">{proj.startDate} – {proj.completionDate}</span>
                </div>
                <div>
                  <span className="text-slate-500">{bn ? 'বাজেট:' : 'Budget:'}</span>{' '}
                  <span className="font-mono-tabular font-medium">{proj.budgetLabel}</span>
                </div>
                <div>
                  <span className="text-slate-500">{bn ? 'প্রকল্প পরিচালক:' : 'Director Desk:'}</span>{' '}
                  <span className="font-medium">{proj.directorLabel}</span>
                </div>
                <div>
                  <span className="text-slate-500">{bn ? 'অঞ্চল:' : 'District:'}</span>{' '}
                  <span className="font-medium">{proj.district}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <div className="flex justify-between text-xs tabular-nums">
                <span className="text-slate-500">{bn ? 'বাস্তবায়ন অগ্রগতি' : 'Execution Progress'}</span>
                <span className="font-bold text-[#102A43] dark:text-white">{proj.progress}%</span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-[#006A4E] rounded-full" style={{ width: `${proj.progress}%` }} />
              </div>
              <button
                type="button"
                onClick={() => setSelectedProj(proj)}
                className="text-xs font-semibold text-[#006A4E] dark:text-emerald-400 hover:underline pt-1 inline-flex items-center gap-1"
              >
                <FolderKanban className="w-3.5 h-3.5" />
                <span>{bn ? 'প্রকল্প বিবরণ দেখুন' : 'Inspect Project Record'}</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {selectedProj && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setSelectedProj(null)}>
          <div className="bg-white dark:bg-slate-900 max-w-lg w-full rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="text-xs text-[#006A4E] font-semibold uppercase">{selectedProj.status} · {selectedProj.district}</div>
            <h3 className="text-xl font-bold text-[#102A43] dark:text-white">
              {bn ? selectedProj.titleBn : selectedProj.titleEn}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {bn ? selectedProj.descriptionBn : selectedProj.descriptionEn}
            </p>
            <div className="text-xs text-slate-500 space-y-1 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div>{bn ? 'বাস্তবায়নকারী:' : 'Organization:'} {bn ? selectedProj.organizationBn : selectedProj.organizationEn}</div>
              <div>{bn ? 'প্রদর্শনী বাজেট:' : 'Budget Label:'} {selectedProj.budgetLabel}</div>
              <div>{bn ? 'নোট: প্রকল্প তথ্য অ্যাডমিন প্যানেল থেকে হালনাগাদযোগ্য।' : 'Note: Managed live via Project Manager role in Admin Center.'}</div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedProj(null)}
              className="px-4 py-2 bg-[#006A4E] text-white text-xs font-semibold rounded-lg"
            >
              {bn ? 'বন্ধ করুন' : 'Close'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function NewsPoliciesPage({ mode }: { mode: 'news' | 'policies' }) {
  const { language, news, documents } = usePortal();
  const bn = language === 'bn';
  const [category, setCategory] = useState<'all' | NewsCategory>(mode === 'policies' ? 'policy' : 'all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 6;

  useEffect(() => {
    setCategory(mode === 'policies' ? 'policy' : 'all');
    setPage(1);
  }, [mode]);

  const categoryLabels: Record<'all' | NewsCategory, { bn: string; en: string }> = {
    all: { bn: 'সকল', en: 'All' },
    news: { bn: 'সংবাদ', en: 'News' },
    notice: { bn: 'বিজ্ঞপ্তি', en: 'Notices' },
    order: { bn: 'আদেশ/প্রজ্ঞাপন', en: 'Orders' },
    recruitment: { bn: 'নিয়োগ', en: 'Recruitment' },
    tender: { bn: 'দরপত্র', en: 'Tenders' },
    press: { bn: 'প্রেস বিজ্ঞপ্তি', en: 'Press' },
    event: { bn: 'ইভেন্ট', en: 'Events' },
    policy: { bn: 'নীতিমালা', en: 'Policies' },
    publication: { bn: 'প্রকাশনা', en: 'Publications' },
  };

  const filtered = news.filter((item) => {
    if (!item.isPublished) return false;
    if (mode === 'policies' && !['policy', 'publication', 'order'].includes(item.category)) return false;
    if (category !== 'all' && item.category !== category) return false;
    if (search.trim()) {
      const hay = `${item.titleBn} ${item.titleEn} ${item.summaryBn} ${item.summaryEn} ${item.referenceCode || ''}`.toLowerCase();
      if (!hay.includes(search.toLowerCase())) return false;
    }
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const downloadNoticeSummary = (title: string, body: string, ref?: string) => {
    const blob = new Blob([`${title}\nRef: ${ref || 'REF'}\n\n${body}\n\n(Prototype Publication)`], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${ref || 'publication'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-[#006A4E] dark:text-emerald-400">
            {mode === 'policies'
              ? bn ? 'আইন, নীতিমালা ও প্রকাশনা কেন্দ্র' : 'Policies, Guidelines & Download Center'
              : bn ? 'সংবাদ, বিজ্ঞপ্তি, দরপত্র ও নিয়োগ' : 'News, Official Notices, Tenders & Events'}
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold text-[#102A43] dark:text-white mt-1">
            {mode === 'policies'
              ? bn ? 'নীতিমালা ও প্রকাশনা আর্কাইভ' : 'Policies & Publications'
              : bn ? 'সংবাদ ও বিজ্ঞপ্তি কেন্দ্র' : 'News & Notices Center'}
          </h1>
        </div>
        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={bn ? 'শিরোনাম বা স্মারক নম্বর...' : 'Search title or reference...'}
            className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7FAF8] dark:bg-slate-950"
          />
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-1.5">
        {(mode === 'policies'
          ? (['all', 'policy', 'publication', 'order'] as const)
          : (['all', 'news', 'notice', 'order', 'recruitment', 'tender', 'press', 'event'] as const)
        ).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => {
              setCategory(c);
              setPage(1);
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border ${
              category === c
                ? 'bg-[#006A4E] text-white border-[#006A4E]'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            {bn ? categoryLabels[c].bn : categoryLabels[c].en}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="space-y-4">
        {paged.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm text-slate-500">
            {bn ? 'কোনো বিজ্ঞপ্তি বা প্রকাশনা পাওয়া যায়নি।' : 'No matching notices or publications found.'}
          </div>
        ) : (
          paged.map((item) => (
            <div
              key={item.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-start gap-4 flex-1 min-w-0">
                {item.imageUrl && (
                  <div className="w-full sm:w-44 h-36 sm:h-28 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
                    <PortalPhoto
                      src={item.imageUrl}
                      alt={bn ? item.titleBn : item.titleEn}
                      fallbackTitle={bn ? item.titleBn : item.titleEn}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                )}
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="uppercase font-semibold text-[#006A4E] dark:text-emerald-400">
                      {item.category}
                    </span>
                    <span>·</span>
                    <span className="tabular-nums">{item.publishDate}</span>
                    {item.referenceCode && (
                      <>
                        <span>·</span>
                        <span className="font-mono-tabular">{item.referenceCode}</span>
                      </>
                    )}
                  </div>
                  <h2 className="text-base sm:text-lg font-bold text-[#102A43] dark:text-white">
                    {bn ? item.titleBn : item.titleEn}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {bn ? item.summaryBn : item.summaryEn}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  downloadNoticeSummary(
                    bn ? item.titleBn : item.titleEn,
                    bn ? item.summaryBn : item.summaryEn,
                    item.referenceCode
                  )
                }
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-[#DCEFE5] dark:hover:bg-emerald-950 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 shrink-0 self-start sm:self-center"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{bn ? 'ডাউনলোড' : 'Download'}</span>
              </button>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPage(p)}
              className={`w-8 h-8 rounded-lg text-xs font-semibold ${
                page === p
                  ? 'bg-[#006A4E] text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {/* Download Center */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#102A43] dark:text-white flex items-center gap-2">
          <FileText className="w-5 h-5 text-[#006A4E]" />
          <span>{bn ? 'ডাউনলোড সেন্টার (নথি ভান্ডার)' : 'Document Download Center'}</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {documents.filter((d) => d.isPublic).map((d) => (
            <div key={d.id} className="p-4 rounded-xl bg-[#F7FAF8] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-3">
              <div>
                <div className="text-xs text-slate-500">
                  {d.category} · {d.fileType} {d.fileSizeLabel ? `(${d.fileSizeLabel})` : ''}
                </div>
                <div className="text-sm font-semibold text-[#102A43] dark:text-white mt-1">
                  {bn ? d.titleBn : d.titleEn}
                </div>
                {d.summary && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">{d.summary}</p>
                )}
              </div>
              {d.fileUrl ? (
                <a
                  href={d.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download={d.storedFileName || d.titleEn}
                  className="text-xs font-semibold text-[#006A4E] dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{bn ? 'ফাইল ডাউনলোড করুন' : 'Download File'}</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => downloadNoticeSummary(bn ? d.titleBn : d.titleEn, d.summary || '', d.id)}
                  className="text-xs font-semibold text-[#006A4E] dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{bn ? 'নমুনা নথি ডাউনলোড' : 'Download Sample Brief'}</span>
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TransparencyPage() {
  const { language, navigate } = usePortal();
  const bn = language === 'bn';

  const pillars = [
    {
      titleBn: 'নাগরিক সনদ (Citizen Charter)',
      titleEn: 'Citizen Charter',
      descBn: 'সেবা প্রদানের নির্ধারিত সময়সীমা, প্রয়োজনীয় কাগজপত্র এবং সেবামূল্য সংক্রান্ত অঙ্গীকার।',
      descEn: 'Service delivery timelines, documentation standards, and public accountability pledges.',
      action: () => navigate('services', { serviceId: 'srv-public-info' }),
      btnBn: 'সনদ দেখুন',
      btnEn: 'View Charter',
    },
    {
      titleBn: 'তথ্য অধিকার (Right to Information - RTI)',
      titleEn: 'Right to Information (RTI)',
      descBn: 'তথ্য অধিকার আইন অনুযায়ী প্রকাশযোগ্য তথ্য প্রাপ্তির অনলাইন অনুরোধ কর্মপ্রবাহ।',
      descEn: 'Online RTI request workflow with tracking code for disclosable public disclosures.',
      action: () => navigate('services', { serviceId: 'srv-rti' }),
      btnBn: 'RTI আবেদন করুন',
      btnEn: 'Submit RTI Request',
    },
    {
      titleBn: 'অভিযোগ প্রতিকার ব্যবস্থা (GRS)',
      titleEn: 'Grievance Redress System (GRS)',
      descBn: 'ডিজিটাল সেবা বা প্রকল্প সংক্রান্ত নাগরিক অভিযোগ দাখিল ও নিষ্পত্তি পর্যবেক্ষণ।',
      descEn: 'Structured grievance submission and status tracking workflow.',
      action: () => navigate('services', { serviceId: 'srv-complaint' }),
      btnBn: 'অভিযোগ দাখিল করুন',
      btnEn: 'Submit Grievance',
    },
    {
      titleBn: 'জাতীয় শুদ্ধাচার কৌশল (NIS) ও বার্ষিক কর্মসম্পাদন চুক্তি (APA)',
      titleEn: 'National Integrity Strategy (NIS) & APA',
      descBn: 'নৈতিক মানদণ্ড, স্বচ্ছতা প্রতিবেদন এবং বার্ষিক লক্ষ্যমাত্রা পর্যালোচনা কাঠামো।',
      descEn: 'Institutional integrity frameworks and Annual Performance Agreement target monitoring.',
      action: () => navigate('policies'),
      btnBn: 'প্রকাশনা দেখুন',
      btnEn: 'View Disclosures',
    },
    {
      titleBn: 'বার্ষিক বাজেট, ক্রয় পরিকল্পনা ও অডিট প্রতিবেদন (নমুনা)',
      titleEn: 'Annual Budget, Procurement Plan & Audit Reports',
      descBn: 'উন্মুক্ত ক্রয় পরিকল্পনা, নিরীক্ষা সারসংক্ষেপ এবং বাজেট স্বচ্ছতা ডকুমেন্ট কাঠামো।',
      descEn: 'Sample templates for annual procurement schedules, budget breakdowns, and audit summaries.',
      action: () => navigate('policies'),
      btnBn: 'নথি দেখুন',
      btnEn: 'Browse Reports',
    },
    {
      titleBn: 'আইন, বিধিমালা ও প্রকল্প মূল্যায়ন প্রতিবেদন',
      titleEn: 'Laws, Regulations & Project Monitoring Reports',
      descBn: 'সাইবার নিরাপত্তা, ডিজিটাল স্বাক্ষর ও প্রকল্প বাস্তবায়ন অগ্রগতির সারসংক্ষেপ।',
      descEn: 'Regulatory references and ongoing project monitoring summaries.',
      action: () => navigate('projects'),
      btnBn: 'প্রকল্প পর্যবেক্ষণ',
      btnEn: 'Monitor Projects',
    },
  ];

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-2">
        <div className="text-xs font-semibold text-[#006A4E] dark:text-emerald-400 flex items-center gap-1.5">
          <Scale className="w-4 h-4" />
          <span>{bn ? 'উন্মুক্ত শাসন ও জবাবদিহিতা কাঠামো' : 'Open Governance & Accountability'}</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-bold text-[#102A43] dark:text-white">
          {bn ? 'স্বচ্ছতা ও জবাবদিহিতা পোর্টাল' : 'Transparency & Accountability'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-3xl">
          {bn
            ? 'নাগরিক সনদ, তথ্য অধিকার (RTI), অভিযোগ প্রতিকার (GRS), শুদ্ধাচার কৌশল, APA এবং উন্মুক্ত প্রতিবেদনসমূহ।'
            : 'Access Citizen Charter, Right to Information (RTI), Grievance Redress (GRS), NIS, APA, budget disclosures, and audit frameworks.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {pillars.map((p, idx) => (
          <div key={idx} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <ShieldCheck className="w-5 h-5 text-[#006A4E]" />
              <h2 className="text-lg font-bold text-[#102A43] dark:text-white">
                {bn ? p.titleBn : p.titleEn}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {bn ? p.descBn : p.descEn}
              </p>
            </div>
            <button
              type="button"
              onClick={p.action}
              className="text-xs font-semibold text-[#006A4E] dark:text-emerald-400 hover:underline text-left"
            >
              {bn ? p.btnBn : p.btnEn} →
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ContactPage() {
  const { language, settings } = usePortal();
  const bn = language === 'bn';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!name.trim()) {
      setFormError(bn ? 'অনুগ্রহ করে আপনার নাম লিখুন।' : 'Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError(bn ? 'অনুগ্রহ করে একটি সঠিক ইমেইল ঠিকানা লিখুন।' : 'Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setFormError(
        bn ? 'বার্তা কমপক্ষে ১০ অক্ষরের হতে হবে।' : 'Message must be at least 10 characters long.'
      );
      return;
    }
    setSent(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-5 min-w-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#102A43] dark:text-white">
          {bn ? 'যোগাযোগ ও প্রোটোটাইপ প্রশাসন' : 'Contact & Prototype Administration'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {bn ? settings.developerDescriptionBn : settings.developerDescriptionEn}
        </p>
        <div className="space-y-3 text-sm pt-3 border-t border-slate-100 dark:border-slate-800">
          <div>
            <div className="text-xs text-slate-500">{bn ? 'নির্মাতা ও এজেন্সি' : 'Developer & Agency'}</div>
            <div className="font-semibold text-[#102A43] dark:text-white">
              {settings.developerName} · {settings.agencyName}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">{bn ? 'যোগাযোগ ইমেইল' : 'Contact Email'}</div>
            <div className="font-semibold text-[#006A4E] dark:text-emerald-400">{settings.contactEmail}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">{bn ? 'ঠিকানা রেফারেন্স' : 'Address Reference'}</div>
            <div className="text-slate-700 dark:text-slate-200">
              {bn ? settings.contactAddressBn : settings.contactAddressEn}
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-7 min-w-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8">
        <h2 className="text-xl font-bold text-[#102A43] dark:text-white mb-4">
          {bn ? 'প্রশাসনের নিকট বার্তা পাঠান' : 'Send an Inquiry to Portal Administration'}
        </h2>
        {sent ? (
          <div className="p-5 rounded-xl bg-[#DCEFE5]/60 dark:bg-emerald-950/50 border border-[#006A4E] flex items-center gap-3 text-sm text-[#102A43] dark:text-white">
            <CheckCircle2 className="w-5 h-5 text-[#006A4E]" />
            <span>
              {bn
                ? 'আপনার বার্তা প্রোটোটাইপে গৃহীত হয়েছে। ধন্যবাদ!'
                : 'Your inquiry has been recorded in this prototype session. Thank you!'}
            </span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {formError && (
              <div className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-3 py-2 text-xs text-red-700 dark:text-red-300">
                {formError}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium block mb-1">{bn ? 'আপনার নাম *' : 'Your Name *'}</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="text-xs font-medium block mb-1">{bn ? 'ইমেইল *' : 'Email *'}</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium block mb-1">{bn ? 'বার্তা *' : 'Message *'}</label>
              <textarea
                rows={4}
                required
                minLength={10}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#006A4E] hover:bg-[#00553E] text-white text-sm font-semibold rounded-xl inline-flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>{bn ? 'বার্তা পাঠান' : 'Send Message'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
