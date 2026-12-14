import React, { useEffect } from 'react';
import { CheckCircle2, Download, FileText, Printer, X } from 'lucide-react';
import { ServiceApplication } from '../types/portal';

export function buildOfficialApplicationText(app: ServiceApplication): string {
  const lines = [
    'গণপ্রজাতন্ত্রী বাংলাদেশ সরকার — অনলাইন ই-সেবা আবেদনপত্র (প্রদর্শনী প্রোটোটাইপ)',
    'GOVERNMENT OF THE PEOPLE’S REPUBLIC OF BANGLADESH — ONLINE APPLICATION FORM (PROTOTYPE)',
    '==================================================================================',
    `ট্র্যাকিং / স্মারক কোড (Tracking Code) : ${app.trackingCode}`,
    `আবেদনের তারিখ (Application Date)      : ${app.applicationDate || new Date().toISOString().slice(0, 10)}`,
    `বর্তমান অবস্থা (Status)               : ${app.status.toUpperCase()}`,
    `বরাবর (To / Receiving Authority)     : ${app.receivingAuthority || 'সচিব / মহাপরিচালক, তথ্য ও যোগাযোগ প্রযুক্তি বিভাগ'}`,
    `সেবা (E-Service)                      : ${app.serviceTitleBn} / ${app.serviceTitleEn}`,
    `বিষয় (Subject)                        : ${app.applicationSubject || app.serviceTitleBn}`,
    '----------------------------------------------------------------------------------',
    '১. আবেদনকারীর ব্যক্তিগত ও জাতীয় পরিচয় তথ্য (APPLICANT IDENTITY)',
    `   পূর্ণ নাম (বাংলা)        : ${app.applicantNameBn || app.applicantName}`,
    `   পূর্ণ নাম (ইংরেজি)      : ${app.applicantName}`,
    `   পিতার নাম               : ${app.fatherName || '-'}`,
    `   মাতার নাম               : ${app.motherName || '-'}`,
    `   জন্ম তারিখ              : ${app.dateOfBirth || '-'}`,
    `   লিঙ্গ / ধর্ম             : ${app.gender || '-'} / ${app.religion || '-'}`,
    `   জাতীয়তা / বৈবাহিক অবস্থা : ${app.nationality || 'Bangladeshi'} / ${app.maritalStatus || '-'}`,
    `   এনআইডি / জন্ম নিবন্ধন    : ${app.nidNumber || '-'}`,
    `   মোবাইল / বিকল্প নম্বর    : ${app.applicantPhone || '-'} / ${app.alternatePhone || '-'}`,
    `   ই-মেইল                  : ${app.applicantEmail || '-'}`,
    `   পেশা ও পদবি             : ${app.occupation || '-'} (${app.designation || '-'})`,
    `   আবেদনকারীর শ্রেণী/কোটা   : ${app.applicantCategory || '-'}`,
    `   ছবির ফাইল রেফারেন্স      : ${app.applicantPhotoName || '-'}`,
    '----------------------------------------------------------------------------------',
    '২. ঠিকানা সংক্রান্ত তথ্য (ADDRESS INFORMATION)',
    `   বর্তমান ঠিকানা           : ${app.presentAddress || '-'}`,
    `   ডাকঘর ও পোস্ট কোড       : ${app.postOffice || '-'} (${app.postalCode || '-'})`,
    `   উপজেলা/থানা, জেলা, বিভাগ : ${app.upazila || '-'}, ${app.district}, ${app.division || '-'}`,
    `   স্থায়ী ঠিকানা             : ${
      app.sameAsPresentAddress
        ? 'বর্তমান ঠিকানার অনুরূপ (Same as Present Address)'
        : `${app.permanentAddress || '-'}, ডাকঘর: ${app.permanentPostOffice || '-'} (${app.permanentPostalCode || '-'}), ${app.permanentUpazila || '-'}, ${app.permanentDistrict || '-'}, ${app.permanentDivision || '-'}`
    }`,
    '----------------------------------------------------------------------------------',
    '৩. প্রাতিষ্ঠানিক, শিক্ষাগত যোগ্যতা ও প্রস্তাবনার বিবরণ (ACADEMIC & PROPOSAL DETAILS)',
    `   প্রতিষ্ঠান / সংস্থা        : ${app.organization || 'ব্যক্তিগত (Individual)'}`,
    `   প্রতিষ্ঠান নিবন্ধন/আইডি    : ${app.orgRegNumber || '-'}`,
    `   সর্বোচ্চ শিক্ষাগত যোগ্যতা : ${app.educationQualification || '-'}`,
    `   বোর্ড / বিশ্ববিদ্যালয়      : ${app.institutionBoard || '-'}`,
    `   পাসের সন ও ফলাফল/জিপিএ   : ${app.passingYear || '-'}`,
    `   চাহিত অনুদান/সহায়তা      : ${app.requestedSupportDetail || '-'}`,
    `   আবেদনের বিস্তারিত বিবরণ   : ${app.summary}`,
    '----------------------------------------------------------------------------------',
    '৪. সরকারি ফি / ই-চালান তথ্য (FEE / CHALLAN DETAILS - IF APPLICABLE)',
    `   চালান / পে-অর্ডার নং     : ${app.challanNumber || 'প্রযোজ্য নয় / N/A'}`,
    `   চালানের তারিখ           : ${app.challanDate || '-'}`,
    `   ব্যাংক ও শাখার নাম       : ${app.bankBranch || '-'}`,
    `   জমাকৃত ফি (টাকা)        : ${app.feeAmount || '০/- (প্রদর্শনী প্রোটোটাইপ)'}`,
    '----------------------------------------------------------------------------------',
    '৫. সংযুক্ত কাগজপত্র (ENCLOSURES CHECKLIST & ATTACHMENT)',
    `   চেকলিস্ট                : ${
      app.enclosedDocs && app.enclosedDocs.length > 0 ? app.enclosedDocs.join(', ') : 'None listed'
    }`,
    `   প্রধান সংযুক্ত ফাইল      : ${app.attachmentName || 'None'}`,
    '----------------------------------------------------------------------------------',
    '৬. অঙ্গীকারনামা ও স্বাক্ষর (DECLARATION & SIGNATURE)',
    `   অঙ্গীকারনামা             : ${
      app.declarationAccepted
        ? 'আমি এতদ্বারা অঙ্গীকার করছি যে, উপরোক্ত সকল তথ্য সম্পূর্ণ সত্য ও নির্ভুল।'
        : 'Pending'
    }`,
    `   আবেদনকারীর স্বাক্ষর      : ${app.signatureName || app.applicantName}`,
    `   তারিখ                   : ${app.applicationDate || new Date().toISOString().slice(0, 10)}`,
  ];

  if (app.adminNotes || app.reviewedBy) {
    lines.push(
      '----------------------------------------------------------------------------------',
      'দাপ্তরিক মন্তব্য (OFFICIAL REVIEWER NOTES)',
      `   পর্যালোচক               : ${app.reviewedBy || '-'}`,
      `   মন্তব্য                 : ${app.adminNotes || '-'}`
    );
  }

  lines.push(
    '==================================================================================',
    'নোট: এটি SAFIX Digital Agency নির্মিত স্বতন্ত্র ডিজিটাল প্রোটোটাইপের প্রদর্শনী ফরম।',
    'সফিউল ইসলাম · SAFIX Digital Agency · স্বতন্ত্র ডিজিটাল প্রোটোটাইপ'
  );

  return lines.join('\n');
}

export function downloadOfficialApplicationSlip(app: ServiceApplication) {
  const content = buildOfficialApplicationText(app);
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${app.trackingCode}-official-application.txt`;
  link.click();
  URL.revokeObjectURL(url);
}

interface OfficialApplicationViewModalProps {
  application: ServiceApplication | null;
  bn: boolean;
  onClose: () => void;
}

export function OfficialApplicationViewModal({
  application,
  bn,
  onClose,
}: OfficialApplicationViewModalProps) {
  useEffect(() => {
    if (!application) return;
    document.body.classList.add('official-modal-open');
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.classList.remove('official-modal-open');
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [application, onClose]);

  if (!application) return null;

  const permanentSummary = application.sameAsPresentAddress
    ? bn
      ? 'বর্তমান ঠিকানার অনুরূপ'
      : 'Same as Present Address'
    : [
        application.permanentAddress,
        application.permanentPostOffice
          ? `${bn ? 'ডাকঘর' : 'P.O.'}: ${application.permanentPostOffice}${
              application.permanentPostalCode ? ` (${application.permanentPostalCode})` : ''
            }`
          : '',
        application.permanentUpazila,
        application.permanentDistrict,
        application.permanentDivision,
      ]
        .filter(Boolean)
        .join(', ') || '—';

  const presentSummary =
    [
      application.presentAddress,
      application.postOffice
        ? `${bn ? 'ডাকঘর' : 'P.O.'}: ${application.postOffice}${
            application.postalCode ? ` (${application.postalCode})` : ''
          }`
        : '',
      application.upazila,
      application.district,
      application.division,
    ]
      .filter(Boolean)
      .join(', ') || '—';

  const row = (labelBn: string, labelEn: string, value?: string | null) => (
    <div className="py-2 px-3 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:justify-between gap-1 text-xs">
      <span className="font-semibold text-slate-600 dark:text-slate-400">
        {bn ? labelBn : labelEn}
      </span>
      <span className="text-[#102A43] dark:text-slate-100 sm:text-right break-words max-w-md">
        {value && value.trim() ? value : '—'}
      </span>
    </div>
  );

  return (
    <div
      id="official-app-print-root"
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto print:static print:block print:bg-white print:p-0 print:overflow-visible"
    >
      <div className="w-full max-w-4xl bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col print:max-w-none print:max-h-none print:overflow-visible print:border-0 print:shadow-none print:rounded-none">
        {/* Top Action Bar (hidden when printing) */}
        <div className="px-5 py-3.5 bg-[#102A43] text-white flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-300" />
            <span className="text-sm font-bold">
              {bn ? 'সরকারি অফিসিয়াল আবেদনপত্রের পূর্ণাঙ্গ কপি' : 'Official Government Application Copy'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              {bn ? 'প্রিন্ট / PDF' : 'Print / PDF'}
            </button>
            <button
              type="button"
              onClick={() => downloadOfficialApplicationSlip(application)}
              className="px-3 py-1.5 rounded-lg bg-[#006A4E] hover:bg-[#00553e] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              {bn ? 'স্লিপ ডাউনলোড' : 'Download Copy'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Official Document Body */}
        <div className="p-5 sm:p-8 overflow-y-auto space-y-6 text-slate-800 dark:text-slate-200 print:overflow-visible print:p-2">
          {/* Official Header Box */}
          <div className="border-2 border-[#006A4E]/40 rounded-xl p-5 bg-[#F7FAF8] dark:bg-slate-950/60 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#006A4E] dark:text-emerald-400">
                  {bn
                    ? 'অনলাইন ই-সেবা আবেদন ফরম (প্রদর্শনী প্রোটোটাইপ)'
                    : 'Online E-Service Application Form (Prototype)'}
                </p>
                <h2 className="text-lg sm:text-xl font-bold text-[#102A43] dark:text-white">
                  {bn ? application.serviceTitleBn : application.serviceTitleEn}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {bn ? 'বরাবর:' : 'To:'}{' '}
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {application.receivingAuthority ||
                      (bn
                        ? 'সচিব / মহাপরিচালক, তথ্য ও যোগাযোগ প্রযুক্তি বিভাগ'
                        : 'Secretary / Director General, ICT Division')}
                  </span>
                </p>
              </div>
              <div className="flex flex-col sm:items-end gap-1.5 shrink-0">
                <div className="px-3 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-mono text-xs font-bold text-[#102A43] dark:text-white">
                  {application.trackingCode}
                </div>
                <span className="text-[11px] text-slate-500">
                  {bn ? 'আবেদনের তারিখ:' : 'Date:'}{' '}
                  {application.applicationDate || '2026-12-13'}
                </span>
                <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  {application.status}
                </span>
              </div>
            </div>

            <div className="text-xs">
              <span className="font-bold text-[#102A43] dark:text-white">
                {bn ? 'বিষয়: ' : 'Subject: '}
              </span>
              <span>
                {application.applicationSubject ||
                  (bn ? application.serviceTitleBn : application.serviceTitleEn)}
              </span>
            </div>
          </div>

          {/* Section 1: Personal Identity */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-xs font-bold text-[#102A43] dark:text-white">
              {bn
                ? '১. আবেদনকারীর ব্যক্তিগত ও জাতীয় পরিচয় তথ্য'
                : '1. Applicant Personal & Identity Information'}
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {row('আবেদনকারীর নাম (বাংলায়)', 'Applicant Name (Bangla)', application.applicantNameBn || application.applicantName)}
              {row('আবেদনকারীর নাম (ইংরেজিতে)', 'Applicant Name (English)', application.applicantName)}
              {row('পিতার নাম', "Father's Name", application.fatherName)}
              {row('মাতার নাম', "Mother's Name", application.motherName)}
              {row('জন্ম তারিখ', 'Date of Birth', application.dateOfBirth)}
              {row('লিঙ্গ', 'Gender', application.gender)}
              {row('ধর্ম', 'Religion', application.religion)}
              {row('জাতীয়তা', 'Nationality', application.nationality || 'Bangladeshi')}
              {row('বৈবাহিক অবস্থা', 'Marital Status', application.maritalStatus)}
              {row('জাতীয় পরিচয়পত্র (NID) / জন্ম নিবন্ধন নং', 'NID / Birth Reg. No.', application.nidNumber)}
              {row('মোবাইল নম্বর', 'Mobile Number', application.applicantPhone)}
              {row('বিকল্প মোবাইল নম্বর', 'Alternate Phone', application.alternatePhone)}
              {row('ই-মেইল', 'Email Address', application.applicantEmail)}
              {row('পেশা ও পদবি', 'Occupation & Designation', [application.occupation, application.designation].filter(Boolean).join(' — '))}
              {row('আবেদনকারীর শ্রেণী / কোটা', 'Applicant Category / Quota', application.applicantCategory)}
              {row('পাসপোর্ট সাইজের ছবির রেফারেন্স', 'Applicant Photo File Ref', application.applicantPhotoName)}
            </div>
          </div>

          {/* Section 2: Address */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-xs font-bold text-[#102A43] dark:text-white">
              {bn ? '২. বর্তমান ও স্থায়ী ঠিকানা' : '2. Present & Permanent Address'}
            </div>
            <div>
              {row('বর্তমান ঠিকানা (সম্পূর্ণ)', 'Present Address', presentSummary)}
              {row('স্থায়ী ঠিকানা (সম্পূর্ণ)', 'Permanent Address', permanentSummary)}
            </div>
          </div>

          {/* Section 3: Academic, Institutional & Proposal */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-xs font-bold text-[#102A43] dark:text-white">
              {bn
                ? '৩. প্রাতিষ্ঠানিক, শিক্ষাগত যোগ্যতা ও প্রস্তাবনার বিবরণ'
                : '3. Institutional, Academic & Proposal Details'}
            </div>
            <div>
              {row('প্রতিষ্ঠান / বিশ্ববিদ্যালয় / সংস্থা', 'Organization / Institution', application.organization)}
              {row('নিবন্ধন / স্টুডেন্ট / কর্মচারী আইডি', 'Registration / Student ID', application.orgRegNumber)}
              {row('সর্বোচ্চ শিক্ষাগত যোগ্যতা', 'Highest Education', application.educationQualification)}
              {row('শিক্ষা প্রতিষ্ঠান / বোর্ড / বিশ্ববিদ্যালয়', 'Board / University', application.institutionBoard)}
              {row('পাসের সন ও ফলাফল / জিপিএ', 'Passing Year & Result', application.passingYear)}
              {row('চাহিত অনুদান / সহায়তার বিবরণ', 'Requested Support / Amount', application.requestedSupportDetail)}
              <div className="p-3 text-xs space-y-1 bg-slate-50/70 dark:bg-slate-950/50">
                <div className="font-semibold text-slate-600 dark:text-slate-400">
                  {bn ? 'আবেদনের বিস্তারিত বিবরণ / যৌক্তিকতা:' : 'Detailed Application Statement / Proposal:'}
                </div>
                <p className="text-[#102A43] dark:text-slate-100 whitespace-pre-wrap leading-relaxed">
                  {application.summary}
                </p>
              </div>
            </div>
          </div>

          {/* Section 4: Challan / Fee */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-xs font-bold text-[#102A43] dark:text-white">
              {bn ? '৪. সরকারি ফি / ই-চালান তথ্য (প্রযোজ্য ক্ষেত্রে)' : '4. Treasury Challan / Fee Details (If Applicable)'}
            </div>
            <div>
              {row('চালান / পে-অর্ডার নম্বর', 'Challan / Pay-Order No.', application.challanNumber)}
              {row('চালানের তারিখ', 'Challan Date', application.challanDate)}
              {row('ব্যাংক ও শাখা', 'Bank & Branch', application.bankBranch)}
              {row('জমাকৃত ফি (টাকা)', 'Fee Amount (BDT)', application.feeAmount)}
            </div>
          </div>

          {/* Section 5: Enclosures */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-xs font-bold text-[#102A43] dark:text-white">
              {bn ? '৫. সংযুক্ত কাগজপত্র ও প্রমাণক' : '5. Enclosures & Supporting Documents'}
            </div>
            <div className="p-3 space-y-2 text-xs">
              <div className="flex flex-wrap gap-1.5">
                {application.enclosedDocs && application.enclosedDocs.length > 0 ? (
                  application.enclosedDocs.map((docLabel) => (
                    <span
                      key={docLabel}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300"
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      {docLabel}
                    </span>
                  ))
                ) : (
                  <span className="text-slate-500">{bn ? 'চেকলিস্ট নির্বাচিত নয়' : 'No checklist items selected'}</span>
                )}
              </div>
              {row('প্রধান সংযুক্ত নথির রেফারেন্স', 'Primary Attached File Ref', application.attachmentName)}
            </div>
          </div>

          {/* Section 6: Declaration & Signature */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-[#F7FAF8] dark:bg-slate-950/60 text-xs">
            <div className="font-bold text-[#102A43] dark:text-white">
              {bn ? '৬. অঙ্গীকারনামা ও আবেদনকারীর স্বাক্ষর' : '6. Declaration & Applicant Signature'}
            </div>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
              {bn
                ? 'আমি এতদ্বারা ঘোষণা করছি যে, এই আবেদনপত্রে প্রদত্ত সকল তথ্য ও সংযুক্ত কাগজপত্র আমার জ্ঞান ও বিশ্বাসমতে সম্পূর্ণ সত্য, সঠিক ও নির্ভুল। কোনো তথ্য অসত্য বা ভুয়া প্রমাণিত হলে আবেদনটি বাতিল বলে গণ্য হবে।'
                : 'I hereby declare that all particulars and enclosed records provided in this application are true, complete, and accurate to the best of my knowledge and belief.'}
            </p>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-slate-500">{bn ? 'স্বীকৃতি:' : 'Verified:'}</span>{' '}
                <strong className="text-[#006A4E] dark:text-emerald-400">
                  {application.declarationAccepted
                    ? bn
                      ? 'সম্মত (স্বাক্ষরিত)'
                      : 'Accepted & Signed'
                    : bn
                    ? 'উল্লেখিত নয়'
                    : 'Not Recorded'}
                </strong>
              </div>
              <div className="sm:text-right">
                <div className="font-semibold text-sm text-[#102A43] dark:text-white border-b border-slate-400 pb-0.5 px-2 inline-block">
                  {application.signatureName || application.applicantName}
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  {bn ? 'আবেদনকারীর স্বাক্ষর ও তারিখ:' : 'Applicant Signature & Date:'}{' '}
                  {application.applicationDate || '2026-12-13'}
                </div>
              </div>
            </div>
          </div>

          {(application.adminNotes || application.reviewedBy) && (
            <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-4 text-xs space-y-1">
              <div className="font-bold text-amber-900 dark:text-amber-300">
                {bn ? 'দাপ্তরিক পর্যালোচনা মন্তব্য' : 'Official Review Notes'}
              </div>
              <p className="text-amber-800 dark:text-amber-200">
                {application.adminNotes || '—'}
              </p>
              {application.reviewedBy && (
                <p className="text-[11px] text-amber-700 dark:text-amber-400">
                  {bn ? 'পর্যালোচক:' : 'Reviewed By:'} {application.reviewedBy}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
