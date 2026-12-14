import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  FileCheck2,
  LogIn,
  Search,
  Send,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { BANGLADESH_DISTRICTS, BANGLADESH_DIVISIONS } from '../data/seedData';
import { DigitalService, ServiceApplication } from '../types/portal';
import {
  OfficialApplicationViewModal,
  downloadOfficialApplicationSlip,
} from '../components/OfficialApplicationViewModal';

const STANDARD_ENCLOSURES_BN = [
  'জাতীয় পরিচয়পত্র (NID) / জন্ম নিবন্ধনের সত্যায়িত কপি',
  'সদ্য তোলা পাসপোর্ট সাইজের রঙিন ছবি',
  'শিক্ষাগত যোগ্যতার সনদপত্র ও নম্বরপত্র',
  'প্রতিষ্ঠানের প্রত্যয়নপত্র / অনাপত্তিপত্র (NOC)',
];

const STANDARD_ENCLOSURES_EN = [
  'National ID (NID) / Birth Registration Copy',
  'Recent Passport-Size Photograph',
  'Academic Certificates & Transcripts',
  'Institutional Endorsement / NOC',
];

export function ServicesPage() {
  const {
    language,
    services,
    selectedServiceId,
    user,
    userProfile,
    signInWithGoogle,
    submitApplication,
    applications,
  } = usePortal();

  const bn = language === 'bn';
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const publishedServices = services.filter((s) => s.isPublished);
  const [activeService, setActiveService] = useState<DigitalService | undefined>(publishedServices[0] || services[0]);
  const [trackingQuery, setTrackingQuery] = useState('');

  // Official Header Fields
  const [receivingAuthority, setReceivingAuthority] = useState(
    'সচিব / মহাপরিচালক, তথ্য ও যোগাযোগ প্রযুক্তি বিভাগ, আগারগাঁও, ঢাকা-১২০৭'
  );
  const [applicationDate, setApplicationDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [applicationSubject, setApplicationSubject] = useState('');

  // Section 1: Personal Identity
  const [applicantNameBn, setApplicantNameBn] = useState('');
  const [applicantName, setApplicantName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [motherName, setMotherName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState('Male');
  const [religion, setReligion] = useState('Islam');
  const [nationality, setNationality] = useState('Bangladeshi');
  const [maritalStatus, setMaritalStatus] = useState('Unmarried');
  const [nidNumber, setNidNumber] = useState('');
  const [applicantPhone, setApplicantPhone] = useState('');
  const [alternatePhone, setAlternatePhone] = useState('');
  const [occupation, setOccupation] = useState('');
  const [designation, setDesignation] = useState('');
  const [applicantCategory, setApplicantCategory] = useState('General Citizen');
  const [applicantPhotoName, setApplicantPhotoName] = useState('');

  // Section 2: Present & Permanent Address
  const [division, setDivision] = useState('Dhaka');
  const [district, setDistrict] = useState('Dhaka');
  const [upazila, setUpazila] = useState('');
  const [postOffice, setPostOffice] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [presentAddress, setPresentAddress] = useState('');
  const [sameAsPresentAddress, setSameAsPresentAddress] = useState(true);
  const [permanentDivision, setPermanentDivision] = useState('Dhaka');
  const [permanentDistrict, setPermanentDistrict] = useState('Dhaka');
  const [permanentUpazila, setPermanentUpazila] = useState('');
  const [permanentPostOffice, setPermanentPostOffice] = useState('');
  const [permanentPostalCode, setPermanentPostalCode] = useState('');
  const [permanentAddress, setPermanentAddress] = useState('');

  // Section 3: Academic, Institutional & Proposal
  const [organization, setOrganization] = useState('');
  const [orgRegNumber, setOrgRegNumber] = useState('');
  const [educationQualification, setEducationQualification] = useState('');
  const [institutionBoard, setInstitutionBoard] = useState('');
  const [passingYear, setPassingYear] = useState('');
  const [requestedSupportDetail, setRequestedSupportDetail] = useState('');
  const [summary, setSummary] = useState('');

  // Section 4: Challan / Fee Details
  const [challanNumber, setChallanNumber] = useState('');
  const [challanDate, setChallanDate] = useState('');
  const [bankBranch, setBankBranch] = useState('');
  const [feeAmount, setFeeAmount] = useState('');

  // Section 5: Enclosures & Attachment
  const [enclosedDocs, setEnclosedDocs] = useState<string[]>([]);
  const [attachmentName, setAttachmentName] = useState('');

  // Section 6: Declaration & Signature
  const [declarationAccepted, setDeclarationAccepted] = useState(false);
  const [signatureName, setSignatureName] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<ServiceApplication | null>(null);
  const [viewingApplication, setViewingApplication] = useState<ServiceApplication | null>(null);

  const categories = ['all', ...Array.from(new Set(publishedServices.map((s) => s.category)))];
  const visibleServices = publishedServices.filter(
    (s) => categoryFilter === 'all' || s.category === categoryFilter
  );

  useEffect(() => {
    if (categoryFilter !== 'all' && !categories.includes(categoryFilter)) {
      setCategoryFilter('all');
    }
  }, [categoryFilter, categories.join('|')]);

  useEffect(() => {
    if (selectedServiceId) {
      const found = publishedServices.find((s) => s.id === selectedServiceId);
      if (found) {
        setActiveService(found);
        return;
      }
    }
    setActiveService((prev) => {
      if (prev) {
        const refreshed = visibleServices.find((s) => s.id === prev.id) || publishedServices.find((s) => s.id === prev.id);
        if (refreshed) return refreshed;
      }
      return visibleServices[0] || publishedServices[0];
    });
  }, [selectedServiceId, services, categoryFilter]);

  useEffect(() => {
    if (activeService) {
      setApplicationSubject(
        bn
          ? `${activeService.titleBn}-এর জন্য অনলাইন আবেদন`
          : `Application for ${activeService.titleEn}`
      );
      setEnclosedDocs(activeService.requiredDocs.slice(0, 2));
    }
  }, [activeService?.id, bn]);

  useEffect(() => {
    if (userProfile) {
      setApplicantName((prev) => prev || userProfile.displayName || '');
      setSignatureName((prev) => prev || userProfile.displayName || '');
      setApplicantPhone((prev) => prev || userProfile.phone || '');
      if (userProfile.district) {
        setDistrict(userProfile.district);
        setPermanentDistrict(userProfile.district);
      }
      if (userProfile.organization) {
        setOrganization((prev) => prev || userProfile.organization || '');
      }
    }
  }, [userProfile]);

  const trackedApp = trackingQuery.trim()
    ? applications.find(
        (a) => a.trackingCode.toLowerCase() === trackingQuery.trim().toLowerCase()
      )
    : null;

  const toggleEnclosure = (label: string) => {
    setEnclosedDocs((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  };

  const enclosureOptions = Array.from(
    new Set([
      ...(activeService?.requiredDocs || []),
      ...(bn ? STANDARD_ENCLOSURES_BN : STANDARD_ENCLOSURES_EN),
    ])
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!user) {
      setFormError(
        bn
          ? 'আবেদন জমা দিতে অনুগ্রহ করে প্রথমে গুগল দিয়ে সাইন-ইন করুন।'
          : 'Please sign in with Google before submitting an application.'
      );
      return;
    }
    if (applicantName.trim().length < 2) {
      setFormError(bn ? 'আবেদনকারীর পূর্ণ নাম (ইংরেজি) লিখুন।' : 'Please enter applicant full name.');
      return;
    }
    if (fatherName.trim().length < 2 || motherName.trim().length < 2) {
      setFormError(
        bn ? 'পিতা ও মাতার নাম পূরণ করা আবশ্যক।' : "Father's and Mother's names are required."
      );
      return;
    }
    if (!dateOfBirth) {
      setFormError(bn ? 'জন্ম তারিখ নির্বাচন করুন।' : 'Date of birth is required.');
      return;
    }
    if (nidNumber.trim().length < 8) {
      setFormError(
        bn
          ? 'সঠিক জাতীয় পরিচয়পত্র (NID) বা জন্ম নিবন্ধন নম্বর দিন (কমপক্ষে ৮ অঙ্ক)।'
          : 'Please provide a valid NID or Birth Registration number (min 8 digits).'
      );
      return;
    }
    if (applicantPhone.trim().length < 8) {
      setFormError(bn ? 'সক্রিয় মোবাইল নম্বর লিখুন।' : 'Please enter a valid mobile number.');
      return;
    }
    if (upazila.trim().length < 2 || presentAddress.trim().length < 5) {
      setFormError(
        bn
          ? 'বর্তমান ঠিকানার উপজেলা/থানা ও বাড়ি/গ্রাম/রাস্তা বিস্তারিত লিখুন।'
          : 'Please complete your present upazila/thana and street address.'
      );
      return;
    }
    if (!sameAsPresentAddress && (permanentUpazila.trim().length < 2 || permanentAddress.trim().length < 5)) {
      setFormError(
        bn
          ? 'স্থায়ী ঠিকানার উপজেলা/থানা ও বিস্তারিত ঠিকানা লিখুন।'
          : 'Please complete your permanent address details.'
      );
      return;
    }
    if (summary.trim().length < 15) {
      setFormError(
        bn
          ? 'আবেদনের বিস্তারিত বিবরণ কমপক্ষে ১৫ অক্ষরের হতে হবে।'
          : 'Application summary must be at least 15 characters.'
      );
      return;
    }
    if (!declarationAccepted) {
      setFormError(
        bn
          ? 'আবেদন জমা দিতে অঙ্গীকারনামায় সম্মতি চিহ্ন (Check) দিন।'
          : 'You must accept the official declaration before submitting.'
      );
      return;
    }
    if (signatureName.trim().length < 2) {
      setFormError(
        bn ? 'আবেদনকারীর ডিজিটাল স্বাক্ষর (নাম) লিখুন।' : 'Please enter applicant signature name.'
      );
      return;
    }

    if (!activeService) {
      setFormError(bn ? 'অনুগ্রহ করে একটি সেবা নির্বাচন করুন।' : 'Please select a service first.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await submitApplication({
        service: activeService,
        receivingAuthority,
        applicationDate,
        applicationSubject:
          applicationSubject || (bn ? activeService.titleBn : activeService.titleEn),
        applicantNameBn: applicantNameBn || applicantName,
        applicantName,
        fatherName,
        motherName,
        dateOfBirth,
        gender,
        religion,
        nationality,
        maritalStatus,
        nidNumber,
        applicantPhone,
        alternatePhone,
        occupation,
        designation,
        applicantCategory,
        applicantPhotoName,
        division,
        district,
        upazila,
        postOffice,
        postalCode,
        presentAddress,
        sameAsPresentAddress,
        permanentDivision: sameAsPresentAddress ? division : permanentDivision,
        permanentDistrict: sameAsPresentAddress ? district : permanentDistrict,
        permanentUpazila: sameAsPresentAddress ? upazila : permanentUpazila,
        permanentPostOffice: sameAsPresentAddress ? postOffice : permanentPostOffice,
        permanentPostalCode: sameAsPresentAddress ? postalCode : permanentPostalCode,
        permanentAddress: sameAsPresentAddress ? presentAddress : permanentAddress,
        organization,
        orgRegNumber,
        educationQualification,
        institutionBoard,
        passingYear,
        requestedSupportDetail,
        summary,
        challanNumber,
        challanDate,
        bankBranch,
        feeAmount,
        enclosedDocs,
        attachmentName,
        declarationAccepted,
        signatureName,
      });
      setSubmittedRecord(created);
      setSummary('');
      setAttachmentName('');
      setDeclarationAccepted(false);
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    'w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#006A4E]';
  const labelCls = 'text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1';

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10 space-y-10">
      {/* Header & Tracking Lookup */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="text-xs font-semibold text-[#006A4E] dark:text-emerald-400">
            {bn ? 'সমন্বিত ই-সেবা ও অফিসিয়াল আবেদন পোর্টাল' : 'Unified E-Service & Official Application Portal'}
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold text-[#102A43] dark:text-white">
            {bn ? 'ডিজিটাল ই-সেবা কেন্দ্র' : 'Digital E-Service Portal'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {bn
              ? 'সরকারি অফিসিয়াল আবেদন ফরমের পূর্ণাঙ্গ কাঠামো অনুযায়ী ব্যক্তিগত তথ্য, এনআইডি, ঠিকানা, শিক্ষাগত ও প্রাতিষ্ঠানিক বিবরণ, চালান, সংযুক্তি চেকলিস্ট ও অঙ্গীকারনামা সহ আবেদন করুন।'
              : 'Complete official Bangladesh government-style e-service application form featuring applicant identity, NID, dual address blocks, academic/institutional details, challan info, enclosure checklist, and declaration.'}
          </p>
        </div>

        {/* Live Tracking Lookup */}
        <div className="w-full lg:w-96 bg-[#F7FAF8] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2">
          <label className="text-xs font-semibold text-[#102A43] dark:text-white block">
            {bn ? 'আবেদন ট্র্যাকিং কোড যাচাই করুন' : 'Track Your Application'}
          </label>
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={trackingQuery}
                onChange={(e) => setTrackingQuery(e.target.value)}
                placeholder="ICT-2026-XXXX"
                className="w-full pl-8 pr-3 py-2 text-xs rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
              />
            </div>
          </div>
          {trackingQuery.trim() && (
            <div className="text-xs pt-1 space-y-1">
              {!user ? (
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  className="text-[#006A4E] dark:text-emerald-400 underline font-medium text-left"
                >
                  {bn
                    ? 'আপনার আবেদন যাচাই করতে গুগল দিয়ে সাইন-ইন করুন।'
                    : 'Sign in with Google to verify your submitted applications.'}
                </button>
              ) : trackedApp ? (
                <div className="flex items-center justify-between gap-2 text-[#006A4E] dark:text-emerald-400 font-medium">
                  <span>
                    {bn ? trackedApp.serviceTitleBn : trackedApp.serviceTitleEn} ·{' '}
                    <strong className="uppercase">{trackedApp.status}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setViewingApplication(trackedApp)}
                    className="underline font-semibold"
                  >
                    {bn ? 'দেখুন' : 'View'}
                  </button>
                </div>
              ) : (
                <span className="text-slate-500">
                  {bn
                    ? 'আপনার অ্যাকাউন্টে এই কোডের কোনো আবেদন পাওয়া যায়নি।'
                    : 'No application matching that code in your signed-in account.'}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-1.5">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
              categoryFilter === cat
                ? 'bg-[#006A4E] text-white border-[#006A4E]'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-[#006A4E]'
            }`}
          >
            {cat === 'all' ? (bn ? 'সকল সেবা' : 'All Services') : cat}
          </button>
        ))}
      </div>

      {/* Main Split: Service List + Official Application Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Service Selector List */}
        <div className="lg:col-span-4 min-w-0 space-y-3">
          {visibleServices.map((srv) => {
            const selected = activeService?.id === srv.id;
            return (
              <button
                key={srv.id}
                type="button"
                onClick={() => {
                  setActiveService(srv);
                  setSubmittedRecord(null);
                  setFormError('');
                }}
                className={`w-full text-left p-4 rounded-xl border transition-colors ${
                  selected
                    ? 'bg-[#DCEFE5]/70 dark:bg-emerald-950/60 border-[#006A4E] dark:border-emerald-500'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-[#006A4E]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
                  <span>{srv.category}</span>
                  <span>
                    {srv.serviceMode === 'simulated'
                      ? bn
                        ? 'অনলাইন আবেদন ফরম'
                        : 'Online Form'
                      : bn
                      ? 'তথ্য ও নির্দেশিকা'
                      : 'Info Guide'}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-[#102A43] dark:text-white">
                  {bn ? srv.titleBn : srv.titleEn}
                </h3>
              </button>
            );
          })}
          {visibleServices.length === 0 && (
            <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-500 text-center">
              {bn ? 'এই বিভাগে কোনো প্রকাশিত সেবা পাওয়া যায়নি।' : 'No published services available in this category.'}
            </div>
          )}
        </div>

        {/* Service Details & Full Official Application Form */}
        {activeService && (
          <div className="lg:col-span-8 min-w-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="space-y-2 pb-5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-[#006A4E] dark:text-emerald-400">
                  {activeService.category}
                </span>
                <span>·</span>
                <span>
                  {activeService.serviceMode === 'simulated'
                    ? bn
                      ? 'প্রদর্শনী কর্মপ্রবাহ (Simulated Official Form)'
                      : 'Demonstration Official Workflow'
                    : bn
                    ? 'নির্দেশিকা ও তথ্যমূলক সেবা'
                    : 'Informational Service Guide'}
                </span>
              </div>
              <h2 className="text-2xl font-bold text-[#102A43] dark:text-white">
                {bn ? activeService.titleBn : activeService.titleEn}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {bn ? activeService.descriptionBn : activeService.descriptionEn}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
              <div className="p-4 rounded-xl bg-[#F7FAF8] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {bn ? 'যোগ্যতা (Eligibility)' : 'Eligibility Criteria'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {bn ? activeService.eligibilityBn : activeService.eligibilityEn}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F7FAF8] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {bn ? 'প্রয়োজনীয় কাগজপত্র' : 'Required Documents'}
                </h3>
                <ul className="space-y-1 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                  {activeService.requiredDocs.map((docItem) => (
                    <li key={docItem} className="flex items-center gap-1.5">
                      <FileCheck2 className="w-3.5 h-3.5 text-[#006A4E] shrink-0" />
                      <span>{docItem}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Online Application Workflow */}
            {submittedRecord ? (
              <div className="p-6 rounded-xl bg-[#DCEFE5]/60 dark:bg-emerald-950/50 border border-[#006A4E] space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#006A4E] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-[#102A43] dark:text-white">
                      {bn ? 'সরকারি অফিসিয়াল আবেদনপত্র সফলভাবে জমা হয়েছে!' : 'Official Application Submitted Successfully!'}
                    </h3>
                    <p className="text-xs text-slate-700 dark:text-slate-200">
                      {bn ? 'আপনার ট্র্যাকিং ও স্মারক কোড:' : 'Your Tracking & Reference Code:'}{' '}
                      <strong className="font-mono-tabular text-sm">{submittedRecord.trackingCode}</strong>
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setViewingApplication(submittedRecord)}
                    className="px-4 py-2 bg-[#102A43] text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{bn ? 'পূর্ণাঙ্গ ফরম দেখুন ও প্রিন্ট' : 'View Full Form & Print'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadOfficialApplicationSlip(submittedRecord)}
                    className="px-4 py-2 bg-[#006A4E] text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{bn ? 'অফিসিয়াল স্লিপ ডাউনলোড' : 'Download Official Slip'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubmittedRecord(null)}
                    className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold rounded-lg"
                  >
                    {bn ? 'নতুন আবেদন করুন' : 'Submit Another'}
                  </button>
                </div>
              </div>
            ) : activeService.acceptingApplications ? (
              <form
                onSubmit={handleSubmit}
                className="space-y-6 pt-4 border-t border-slate-200 dark:border-slate-800"
              >
                {/* Official Form Title & Sign-In Bar */}
                <div className="rounded-xl bg-[#F7FAF8] dark:bg-slate-950 border border-[#006A4E]/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#006A4E] dark:text-emerald-400">
                      {bn ? 'অফিসিয়াল আবেদন ফরম কাঠামো (প্রদর্শনী)' : 'Official Application Form Structure (Prototype)'}
                    </div>
                    <h3 className="text-base font-bold text-[#102A43] dark:text-white">
                      {bn ? 'অনলাইন সরকারি আবেদনপত্র' : 'Online Official Application Form'}
                    </h3>
                  </div>
                  {!user && (
                    <button
                      type="button"
                      onClick={signInWithGoogle}
                      className="px-3.5 py-2 bg-[#006A4E] text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 shrink-0"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>{bn ? 'আবেদন করতে গুগল সাইন-ইন করুন' : 'Sign In to Apply'}</span>
                    </button>
                  )}
                </div>

                {formError && (
                  <div className="p-3.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs font-medium text-red-700 dark:text-red-300">
                    {formError}
                  </div>
                )}

                {/* Official Reference Header: বরাবর / তারিখ / বিষয় */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#102A43] dark:text-emerald-300 border-b border-slate-100 dark:border-slate-800 pb-2">
                    {bn ? 'প্রাপক কর্তৃপক্ষ ও বিষয় (স্মারক তথ্য)' : 'Receiving Authority & Subject'}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                      <label className={labelCls}>
                        {bn ? 'বরাবর (প্রাপক কর্তৃপক্ষ) *' : 'To (Receiving Authority) *'}
                      </label>
                      <input
                        type="text"
                        required
                        value={receivingAuthority}
                        onChange={(e) => setReceivingAuthority(e.target.value)}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>
                        {bn ? 'আবেদনের তারিখ *' : 'Application Date *'}
                      </label>
                      <input
                        type="date"
                        required
                        value={applicationDate}
                        onChange={(e) => setApplicationDate(e.target.value)}
                        className={inputCls}
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className={labelCls}>
                        {bn ? 'বিষয় (Subject) *' : 'Subject *'}
                      </label>
                      <input
                        type="text"
                        required
                        value={applicationSubject}
                        onChange={(e) => setApplicationSubject(e.target.value)}
                        className={inputCls}
                      />
                    </div>
                  </div>
                </div>

                {/* Section 1: Applicant Personal & Identity Info */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#102A43] dark:text-emerald-300 border-b border-slate-100 dark:border-slate-800 pb-2">
                    {bn
                      ? '১. আবেদনকারীর ব্যক্তিগত ও জাতীয় পরিচয় তথ্য'
                      : '1. Applicant Personal & National Identity Information'}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>
                        {bn ? 'আবেদনকারীর নাম (বাংলায়) *' : 'Applicant Name (in Bangla) *'}
                      </label>
                      <input
                        type="text"
                        required
                        value={applicantNameBn}
                        onChange={(e) => setApplicantNameBn(e.target.value)}
                        placeholder={bn ? 'যেমন: মো. রাশেদুল ইসলাম' : 'e.g. মো. রাশেদুল ইসলাম'}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>
                        {bn ? 'আবেদনকারীর নাম (ইংরেজিতে - NID অনুযায়ী) *' : 'Applicant Name (English - per NID) *'}
                      </label>
                      <input
                        type="text"
                        required
                        value={applicantName}
                        onChange={(e) => setApplicantName(e.target.value)}
                        placeholder="e.g. Md. Rashedul Islam"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>
                        {bn ? 'পিতার নাম *' : "Father's Name *"}
                      </label>
                      <input
                        type="text"
                        required
                        value={fatherName}
                        onChange={(e) => setFatherName(e.target.value)}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>
                        {bn ? 'মাতার নাম *' : "Mother's Name *"}
                      </label>
                      <input
                        type="text"
                        required
                        value={motherName}
                        onChange={(e) => setMotherName(e.target.value)}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>
                        {bn ? 'জন্ম তারিখ *' : 'Date of Birth *'}
                      </label>
                      <input
                        type="date"
                        required
                        value={dateOfBirth}
                        onChange={(e) => setDateOfBirth(e.target.value)}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>
                        {bn ? 'জাতীয় পরিচয়পত্র (NID) / জন্ম নিবন্ধন নম্বর *' : 'NID / Birth Registration No. *'}
                      </label>
                      <input
                        type="text"
                        required
                        value={nidNumber}
                        onChange={(e) => setNidNumber(e.target.value)}
                        placeholder={bn ? '১০ / ১৩ / ১৭ অঙ্কের এনআইডি নম্বর' : '10 / 13 / 17 digit NID or Birth Reg.'}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>
                        {bn ? 'লিঙ্গ *' : 'Gender *'}
                      </label>
                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        className={inputCls}
                      >
                        <option value="Male">{bn ? 'পুরুষ (Male)' : 'Male'}</option>
                        <option value="Female">{bn ? 'নারী (Female)' : 'Female'}</option>
                        <option value="Other">{bn ? 'অন্যান্য (Other)' : 'Other'}</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>
                        {bn ? 'ধর্ম' : 'Religion'}
                      </label>
                      <select
                        value={religion}
                        onChange={(e) => setReligion(e.target.value)}
                        className={inputCls}
                      >
                        <option value="Islam">{bn ? 'ইসলাম' : 'Islam'}</option>
                        <option value="Hinduism">{bn ? 'সনাতন (হিন্দু)' : 'Hinduism'}</option>
                        <option value="Buddhism">{bn ? 'বৌদ্ধ' : 'Buddhism'}</option>
                        <option value="Christianity">{bn ? 'খ্রিস্টান' : 'Christianity'}</option>
                        <option value="Other">{bn ? 'অন্যান্য' : 'Other'}</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>
                        {bn ? 'জাতীয়তা *' : 'Nationality *'}
                      </label>
                      <input
                        type="text"
                        required
                        value={nationality}
                        onChange={(e) => setNationality(e.target.value)}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>
                        {bn ? 'বৈবাহিক অবস্থা' : 'Marital Status'}
                      </label>
                      <select
                        value={maritalStatus}
                        onChange={(e) => setMaritalStatus(e.target.value)}
                        className={inputCls}
                      >
                        <option value="Unmarried">{bn ? 'অবিবাহিত' : 'Unmarried'}</option>
                        <option value="Married">{bn ? 'বিবাহিত' : 'Married'}</option>
                        <option value="Other">{bn ? 'অন্যান্য' : 'Other'}</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>
                        {bn ? 'মোবাইল নম্বর *' : 'Mobile Number *'}
                      </label>
                      <input
                        type="tel"
                        required
                        value={applicantPhone}
                        onChange={(e) => setApplicantPhone(e.target.value)}
                        placeholder="+880 1XXX-XXXXXX"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>
                        {bn ? 'বিকল্প মোবাইল নম্বর' : 'Alternate Phone'}
                      </label>
                      <input
                        type="tel"
                        value={alternatePhone}
                        onChange={(e) => setAlternatePhone(e.target.value)}
                        placeholder="+880 1XXX-XXXXXX"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>
                        {bn ? 'পেশা' : 'Occupation'}
                      </label>
                      <input
                        type="text"
                        value={occupation}
                        onChange={(e) => setOccupation(e.target.value)}
                        placeholder={bn ? 'শিক্ষার্থী / গবেষক / উদ্যোক্তা / প্রকৌশলী' : 'Student / Researcher / Entrepreneur'}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>
                        {bn ? 'পদবি (প্রযোজ্য ক্ষেত্রে)' : 'Designation (If Applicable)'}
                      </label>
                      <input
                        type="text"
                        value={designation}
                        onChange={(e) => setDesignation(e.target.value)}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>
                        {bn ? 'আবেদনকারীর শ্রেণী / কোটা' : 'Applicant Category / Quota'}
                      </label>
                      <select
                        value={applicantCategory}
                        onChange={(e) => setApplicantCategory(e.target.value)}
                        className={inputCls}
                      >
                        <option value="General Citizen">{bn ? 'সাধারণ নাগরিক' : 'General Citizen'}</option>
                        <option value="Student / Youth">{bn ? 'শিক্ষার্থী / তরুণ উদ্ভাবক' : 'Student / Youth Innovator'}</option>
                        <option value="Startup Founder">{bn ? 'স্টার্টআপ উদ্যোক্তা' : 'Startup Founder'}</option>
                        <option value="Women Entrepreneur">{bn ? 'নারী উদ্যোক্তা / গবেষক' : 'Women Entrepreneur / Researcher'}</option>
                        <option value="Persons with Disabilities">{bn ? 'বিশেষ চাহিদাসম্পন্ন নাগরিক' : 'Persons with Disabilities'}</option>
                        <option value="Minority / Ethnic Community">{bn ? 'ক্ষুদ্র নৃ-গোষ্ঠী' : 'Minority / Ethnic Community'}</option>
                        <option value="Government / Institutional Officer">{bn ? 'সরকারি / প্রাতিষ্ঠানিক প্রতিনিধি' : 'Institutional Representative'}</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>
                        {bn ? 'পাসপোর্ট সাইজের ছবি (৩০০x৩০০ px রেফারেন্স)' : 'Passport Photo File Reference'}
                      </label>
                      <input
                        type="file"
                        accept=".png,.jpg,.jpeg,.webp"
                        onChange={(e) => setApplicantPhotoName(e.target.files?.[0]?.name || '')}
                        className="w-full text-xs text-slate-600 dark:text-slate-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-slate-100 dark:file:bg-slate-800 file:text-xs file:font-semibold"
                      />
                      {applicantPhotoName && (
                        <p className="text-[11px] text-[#006A4E] mt-1">{applicantPhotoName}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Section 2: Present & Permanent Address */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#102A43] dark:text-emerald-300 border-b border-slate-100 dark:border-slate-800 pb-2">
                    {bn ? '২. বর্তমান ও স্থায়ী ঠিকানা' : '2. Present & Permanent Address'}
                  </h4>

                  <div className="space-y-3">
                    <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {bn ? 'ক) বর্তমান ঠিকানা (যোগাযোগের জন্য)' : 'A) Present Address'}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className={labelCls}>{bn ? 'বিভাগ *' : 'Division *'}</label>
                        <select
                          value={division}
                          onChange={(e) => setDivision(e.target.value)}
                          className={inputCls}
                        >
                          {BANGLADESH_DIVISIONS.map((div) => (
                            <option key={div.en} value={div.en}>
                              {bn ? div.bn : div.en}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className={labelCls}>{bn ? 'জেলা *' : 'District *'}</label>
                        <select
                          value={district}
                          onChange={(e) => setDistrict(e.target.value)}
                          className={inputCls}
                        >
                          {BANGLADESH_DISTRICTS.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className={labelCls}>{bn ? 'উপজেলা / থানা *' : 'Upazila / Thana *'}</label>
                        <input
                          type="text"
                          required
                          value={upazila}
                          onChange={(e) => setUpazila(e.target.value)}
                          placeholder={bn ? 'যেমন: শেরেবাংলা নগর / সাভার' : 'e.g. Sher-e-Bangla Nagar'}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>{bn ? 'ডাকঘর (Post Office)' : 'Post Office'}</label>
                        <input
                          type="text"
                          value={postOffice}
                          onChange={(e) => setPostOffice(e.target.value)}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>{bn ? 'পোস্ট কোড' : 'Postal Code'}</label>
                        <input
                          type="text"
                          value={postalCode}
                          onChange={(e) => setPostalCode(e.target.value)}
                          placeholder="1207"
                          className={inputCls}
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className={labelCls}>
                          {bn ? 'গ্রাম / মহল্লা / বাড়ি ও রাস্তার নম্বর *' : 'Village / House / Road No. *'}
                        </label>
                        <input
                          type="text"
                          required
                          value={presentAddress}
                          onChange={(e) => setPresentAddress(e.target.value)}
                          placeholder={bn ? 'বাড়ি নং, রোড নং, ওয়ার্ড/গ্রাম' : 'House No, Road No, Ward/Village'}
                          className={inputCls}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {bn ? 'খ) স্থায়ী ঠিকানা' : 'B) Permanent Address'}
                      </span>
                      <label className="inline-flex items-center gap-2 text-xs font-medium text-[#006A4E] dark:text-emerald-400 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={sameAsPresentAddress}
                          onChange={(e) => setSameAsPresentAddress(e.target.checked)}
                          className="rounded border-slate-300 text-[#006A4E]"
                        />
                        {bn ? 'বর্তমান ঠিকানার অনুরূপ' : 'Same as Present Address'}
                      </label>
                    </div>

                    {!sameAsPresentAddress && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className={labelCls}>{bn ? 'স্থায়ী বিভাগ *' : 'Permanent Division *'}</label>
                          <select
                            value={permanentDivision}
                            onChange={(e) => setPermanentDivision(e.target.value)}
                            className={inputCls}
                          >
                            {BANGLADESH_DIVISIONS.map((div) => (
                              <option key={div.en} value={div.en}>
                                {bn ? div.bn : div.en}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className={labelCls}>{bn ? 'স্থায়ী জেলা *' : 'Permanent District *'}</label>
                          <select
                            value={permanentDistrict}
                            onChange={(e) => setPermanentDistrict(e.target.value)}
                            className={inputCls}
                          >
                            {BANGLADESH_DISTRICTS.map((d) => (
                              <option key={d} value={d}>
                                {d}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className={labelCls}>{bn ? 'স্থায়ী উপজেলা / থানা *' : 'Permanent Upazila *'}</label>
                          <input
                            type="text"
                            required
                            value={permanentUpazila}
                            onChange={(e) => setPermanentUpazila(e.target.value)}
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>{bn ? 'ডাকঘর' : 'Post Office'}</label>
                          <input
                            type="text"
                            value={permanentPostOffice}
                            onChange={(e) => setPermanentPostOffice(e.target.value)}
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>{bn ? 'পোস্ট কোড' : 'Postal Code'}</label>
                          <input
                            type="text"
                            value={permanentPostalCode}
                            onChange={(e) => setPermanentPostalCode(e.target.value)}
                            className={inputCls}
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <label className={labelCls}>
                            {bn ? 'স্থায়ী গ্রাম / মহল্লা / বাড়ি ও রাস্তা *' : 'Permanent Village / Street Address *'}
                          </label>
                          <input
                            type="text"
                            required
                            value={permanentAddress}
                            onChange={(e) => setPermanentAddress(e.target.value)}
                            className={inputCls}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Section 3: Academic, Institutional & Proposal */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#102A43] dark:text-emerald-300 border-b border-slate-100 dark:border-slate-800 pb-2">
                    {bn
                      ? '৩. প্রাতিষ্ঠানিক, শিক্ষাগত যোগ্যতা ও প্রস্তাবনার বিবরণ'
                      : '3. Institutional, Academic & Proposal Details'}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>
                        {bn ? 'প্রতিষ্ঠান / বিশ্ববিদ্যালয় / সংস্থার নাম' : 'Organization / University / Institution'}
                      </label>
                      <input
                        type="text"
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>
                        {bn ? 'প্রতিষ্ঠান নিবন্ধন / শিক্ষার্থী / কর্মচারী আইডি' : 'Reg. / Student / Employee ID'}
                      </label>
                      <input
                        type="text"
                        value={orgRegNumber}
                        onChange={(e) => setOrgRegNumber(e.target.value)}
                        placeholder="RJSC / Student Roll / TIN / Trade License"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>
                        {bn ? 'সর্বোচ্চ শিক্ষাগত যোগ্যতা' : 'Highest Academic Qualification'}
                      </label>
                      <input
                        type="text"
                        value={educationQualification}
                        onChange={(e) => setEducationQualification(e.target.value)}
                        placeholder={bn ? 'যেমন: বিএসসি (সিএসই) / এইচএসসি / এমএসসি' : 'e.g. B.Sc in CSE / HSC / M.Sc'}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>
                        {bn ? 'বোর্ড / বিশ্ববিদ্যালয়' : 'Education Board / University'}
                      </label>
                      <input
                        type="text"
                        value={institutionBoard}
                        onChange={(e) => setInstitutionBoard(e.target.value)}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>
                        {bn ? 'পাসের সন ও ফলাফল / জিপিএ' : 'Passing Year & GPA / CGPA'}
                      </label>
                      <input
                        type="text"
                        value={passingYear}
                        onChange={(e) => setPassingYear(e.target.value)}
                        placeholder="e.g. 2024 (CGPA 3.75/4.00)"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>
                        {bn ? 'চাহিত অনুদান / বৃত্তি / সহায়তার পরিমাণ বা মেয়াদ' : 'Requested Grant / Support / Duration'}
                      </label>
                      <input
                        type="text"
                        value={requestedSupportDetail}
                        onChange={(e) => setRequestedSupportDetail(e.target.value)}
                        placeholder={bn ? 'যেমন: ৫,০০,০০০ টাকা (১২ মাস) / প্রযোজ্য নয়' : 'e.g. BDT 5,00,000 (12 Months)'}
                        className={inputCls}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className={labelCls}>
                        {bn ? 'আবেদনের বিস্তারিত বিবরণ / প্রকল্প প্রস্তাবনা / যৌক্তিকতা *' : 'Detailed Application Statement / Proposal *'}
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={summary}
                        onChange={(e) => setSummary(e.target.value)}
                        placeholder={
                          bn
                            ? 'আপনার প্রকল্পের উদ্দেশ্য, যোগ্যতা, অথবা তথ্য/অভিযোগ/সহায়তার যৌক্তিকতা বিস্তারিতভাবে উল্লেখ করুন (ন্যূনতম ১৫ অক্ষর)...'
                            : 'Describe your project objectives, eligibility, or request details in full (min 15 characters)...'
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>
                </div>

                {/* Section 4: Fee / Treasury Challan */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#102A43] dark:text-emerald-300">
                      {bn ? '৪. সরকারি ফি / ই-চালান / ব্যাংক ড্রাফট তথ্য' : '4. Treasury Challan / Fee Details'}
                    </h4>
                    <span className="text-[11px] text-slate-500">
                      {bn ? '(প্রযোজ্য সেবার ক্ষেত্রে ঐচ্ছিক)' : '(Optional / If applicable)'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div>
                      <label className={labelCls}>{bn ? 'চালান / পে-অর্ডার নং' : 'Challan / Pay-Order No.'}</label>
                      <input
                        type="text"
                        value={challanNumber}
                        onChange={(e) => setChallanNumber(e.target.value)}
                        placeholder="e.g. TR-26-00412"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>{bn ? 'চালানের তারিখ' : 'Challan Date'}</label>
                      <input
                        type="date"
                        value={challanDate}
                        onChange={(e) => setChallanDate(e.target.value)}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>{bn ? 'ব্যাংক ও শাখা' : 'Bank & Branch'}</label>
                      <input
                        type="text"
                        value={bankBranch}
                        onChange={(e) => setBankBranch(e.target.value)}
                        placeholder={bn ? 'সোনালী ব্যাংক, আগারগাঁও' : 'Sonali Bank, Agargaon'}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>{bn ? 'জমাকৃত ফি (টাকা)' : 'Fee Amount (BDT)'}</label>
                      <input
                        type="text"
                        value={feeAmount}
                        onChange={(e) => setFeeAmount(e.target.value)}
                        placeholder="0.00"
                        className={inputCls}
                      />
                    </div>
                  </div>
                </div>

                {/* Section 5: Enclosures Checklist & Attachment */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#102A43] dark:text-emerald-300 border-b border-slate-100 dark:border-slate-800 pb-2">
                    {bn ? '৫. সংযুক্ত কাগজপত্রের চেকলিস্ট ও নথি আপলোড' : '5. Enclosures Checklist & Attachment'}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {enclosureOptions.map((docLabel) => (
                      <label
                        key={docLabel}
                        className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-200 p-2 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={enclosedDocs.includes(docLabel)}
                          onChange={() => toggleEnclosure(docLabel)}
                          className="mt-0.5 rounded border-slate-300 text-[#006A4E]"
                        />
                        <span>{docLabel}</span>
                      </label>
                    ))}
                  </div>
                  <div>
                    <label className={labelCls}>
                      {bn ? 'প্রধান সংযুক্ত নথি / পিডিএফ ফাইল (প্রদর্শনী রেফারেন্স)' : 'Primary Supporting Document (PDF/Image Reference)'}
                    </label>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                      onChange={(e) => setAttachmentName(e.target.files?.[0]?.name || '')}
                      className="w-full text-xs text-slate-600 dark:text-slate-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-slate-100 dark:file:bg-slate-800 file:text-xs file:font-semibold"
                    />
                    {attachmentName && (
                      <p className="text-[11px] text-[#006A4E] mt-1">{attachmentName}</p>
                    )}
                  </div>
                </div>

                {/* Section 6: Declaration & Digital Signature */}
                <div className="rounded-xl border-2 border-[#006A4E]/30 bg-[#F7FAF8] dark:bg-slate-950 p-4 sm:p-5 space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#102A43] dark:text-emerald-300">
                    {bn ? '৬. অঙ্গীকারনামা ও আবেদনকারীর স্বাক্ষর' : '6. Official Declaration & Applicant Signature'}
                  </h4>
                  <label className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-200 cursor-pointer leading-relaxed">
                    <input
                      type="checkbox"
                      checked={declarationAccepted}
                      onChange={(e) => setDeclarationAccepted(e.target.checked)}
                      className="mt-1 rounded border-slate-400 text-[#006A4E]"
                    />
                    <span>
                      {bn
                        ? 'আমি এতদ্বারা সজ্ঞানে ঘোষণা ও অঙ্গীকার করছি যে, এই আবেদনপত্রে প্রদত্ত আমার নাম, পরিচয়, ঠিকানা, শিক্ষাগত ও প্রাতিষ্ঠানিক সকল তথ্য এবং সংযুক্ত কাগজপত্র সম্পূর্ণ সত্য ও নির্ভুল। কোনো তথ্য অসত্য, বিকৃত বা ভুয়া প্রমাণিত হলে কর্তৃপক্ষ আমার আবেদন বাতিল এবং বিধি অনুযায়ী ব্যবস্থা গ্রহণ করতে পারবেন। *'
                        : 'I hereby declare that all information and supporting documents provided in this application are true, complete, and accurate. Any false statement may lead to rejection of the application under applicable rules. *'}
                    </span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                    <div>
                      <label className={labelCls}>
                        {bn ? 'আবেদনকারীর ডিজিটাল স্বাক্ষর (পূর্ণ নাম লিখুন) *' : 'Applicant Digital Signature (Full Name) *'}
                      </label>
                      <input
                        type="text"
                        required
                        value={signatureName}
                        onChange={(e) => setSignatureName(e.target.value)}
                        placeholder={bn ? 'স্বাক্ষর হিসেবে পূর্ণ নাম লিখুন' : 'Type full name as signature'}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>
                        {bn ? 'স্বাক্ষরের তারিখ' : 'Signature Date'}
                      </label>
                      <input
                        type="text"
                        readOnly
                        value={applicationDate}
                        className={`${inputCls} bg-slate-100 dark:bg-slate-900 opacity-80`}
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 bg-[#006A4E] hover:bg-[#00553E] text-white text-sm font-semibold rounded-xl inline-flex items-center gap-2 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {submitting
                      ? bn
                        ? 'আবেদনপত্র জমা দেওয়া হচ্ছে...'
                        : 'Submitting Application...'
                      : bn
                      ? 'সরকারি আবেদনপত্র জমা দিন'
                      : 'Submit Official Application'}
                  </span>
                </button>
              </form>
            ) : (
              <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs text-slate-600 dark:text-slate-300">
                {bn
                  ? 'এই সেবাটি বর্তমানে তথ্যমূলক নির্দেশিকা মোডে রয়েছে। সরাসরি আবেদনের জন্য সংশ্লিষ্ট বিজ্ঞপ্তি অনুসরণ করুন।'
                  : 'This entry is currently in informational reference mode. Please review the eligibility and documentation guidelines above.'}
              </div>
            )}
          </div>
        )}
      </div>

      <OfficialApplicationViewModal
        application={viewingApplication}
        bn={bn}
        onClose={() => setViewingApplication(null)}
      />
    </div>
  );
}
