import React, { useEffect, useState } from 'react';
import { ExternalLink, Mail, MapPin, Phone, X } from 'lucide-react';
import { usePortal } from '../context/PortalContext';

export function Footer() {
  const { language, navigate, settings } = usePortal();
  const bn = language === 'bn';
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | 'a11y' | null>(null);

  useEffect(() => {
    if (!legalModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLegalModal(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [legalModal]);

  return (
    <footer className="print:hidden bg-[#102A43] dark:bg-slate-950 text-slate-200 border-t border-slate-800 mt-16">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-white/10">
          {/* Column 1: About Prototype */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <img
                src="/assets/aistudio/IMG_c172168c-bbd2-48da-b9b0-da804254544c_48cf986b.png"
                alt="Bangladesh Emblem Reference"
                className="h-9 w-9 object-contain"
                referrerPolicy="no-referrer"
              />
              <span className="font-bold text-white text-base">
                {bn ? 'ন্যাশনাল ICT ডিজিটাল গেটওয়ে' : 'National ICT Digital Gateway'}
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {bn ? settings.taglineBn : settings.taglineEn}
            </p>
          </div>

          {/* Column 2: Important Links */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-3">
              {bn ? 'গুরুত্বপূর্ণ লিংকসমূহ' : 'Important Portal Links'}
            </h3>
            <ul className="space-y-2 text-xs text-slate-300">
              <li>
                <button type="button" onClick={() => navigate('about')} className="hover:text-white transition-colors">
                  {bn ? 'আইসিটি বিভাগ পরিচিতি' : 'About ICT Division'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('services')} className="hover:text-white transition-colors">
                  {bn ? 'ই-সেবা ও আবেদন পোর্টাল' : 'E-Services & Applications'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('education')} className="hover:text-white transition-colors">
                  {bn ? 'শিক্ষা, বৃত্তি ও প্রশিক্ষণ' : 'Education, Scholarships & Training'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('startup')} className="hover:text-white transition-colors">
                  {bn ? 'স্টার্টআপ ও উদ্ভাবন' : 'Startup & Innovation'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('transparency')} className="hover:text-white transition-colors">
                  {bn ? 'স্বচ্ছতা ও তথ্য অধিকার (RTI)' : 'Transparency & RTI'}
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact Info */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-3">
              {bn ? 'যোগাযোগ (প্রদর্শনী তথ্য)' : 'Contact Reference'}
            </h3>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 mt-0.5 text-[#F4C542] shrink-0" />
                <span>{bn ? settings.contactAddressBn : settings.contactAddressEn}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#F4C542] shrink-0" />
                <span>{settings.contactEmail}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#F4C542] shrink-0" />
                <span>{settings.contactPhone}</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Legal & Developer Credit */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-3">
              {bn ? 'নীতিমালা ও ডেভেলপার পরিচিতি' : 'Policies & Developer Credit'}
            </h3>
            <ul className="space-y-2 text-xs text-slate-300">
              <li>
                <button type="button" onClick={() => setLegalModal('privacy')} className="hover:text-white transition-colors">
                  {bn ? 'গোপনীয়তা নীতি (Privacy Policy)' : 'Privacy Policy'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setLegalModal('terms')} className="hover:text-white transition-colors">
                  {bn ? 'ব্যবহারের শর্তাবলি (Terms)' : 'Terms & Conditions'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setLegalModal('a11y')} className="hover:text-white transition-colors">
                  {bn ? 'অ্যাক্সেসিবিলিটি বিবৃতি' : 'Accessibility Statement'}
                </button>
              </li>
              <li className="pt-2 border-t border-white/10">
                <p className="text-slate-200 font-medium">
                  {settings.developerName} · {settings.agencyName}
                </p>
                {settings.portfolioUrl && (
                  <span className="inline-flex items-center gap-1 text-[#F4C542] mt-1">
                    <ExternalLink className="w-3 h-3" />
                    <span>{settings.developerContact}</span>
                  </span>
                )}
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Disclaimer & Prototype Credit — Very Bottom of Site */}
        <div className="mt-8 p-4 rounded-xl bg-white/5 border border-white/10">
          <p className="text-xs text-slate-300 leading-relaxed">
            <strong className="text-[#F4C542]">
              {bn ? 'গুরুত্বপূর্ণ প্রদর্শনী ঘোষণা (Disclaimer): ' : 'Important Prototype Disclaimer: '}
            </strong>
            {bn ? settings.developerDescriptionBn : settings.developerDescriptionEn}
          </p>
        </div>

        <div className="pt-5 flex flex-col items-center justify-center text-center gap-1.5 text-xs text-slate-400">
          <p>{bn ? settings.footerCreditBn : settings.footerCreditEn}</p>
          <p className="text-slate-300 font-medium">
            {bn
              ? `স্বতন্ত্র ডিজিটাল প্রোটোটাইপ · ${settings.agencyName} · বাংলা ও ইংরেজি`
              : `Independent Digital Gateway Prototype · ${settings.agencyName} · Bilingual`}
          </p>
        </div>
      </div>

      {/* Legal / Accessibility Info Modal */}
      {legalModal && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setLegalModal(null)}
        >
          <div
            className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 max-w-lg w-full rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h4 className="text-lg font-bold">
                {legalModal === 'privacy'
                  ? bn ? 'গোপনীয়তা নীতি' : 'Privacy Policy'
                  : legalModal === 'terms'
                    ? bn ? 'ব্যবহারের শর্তাবলি' : 'Terms & Conditions'
                    : bn ? 'অ্যাক্সেসিবিলিটি বিবৃতি' : 'Accessibility Statement'}
              </h4>
              <button type="button" onClick={() => setLegalModal(null)} className="p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {legalModal === 'privacy'
                ? bn
                  ? 'এই প্রদর্শনী প্রোটোটাইপে Google Firebase Authentication ও Firestore ব্যবহার করে কেবল অনুমোদিত ব্যবহারকারীর আবেদন ও প্রোফাইল তথ্য সংরক্ষিত হয়। কোনো সংবেদনশীল তথ্য তৃতীয় পক্ষের কাছে বিক্রি বা শেয়ার করা হয় না।'
                  : 'This demonstration prototype uses Firebase Authentication and Firestore security rules so user profile and application records remain isolated to the account owner and authorized prototype reviewers.'
                : legalModal === 'terms'
                  ? bn
                    ? 'এই ওয়েবসাইটটি SAFIX Digital Agency কর্তৃক নির্মিত একটি স্বতন্ত্র প্রদর্শনী প্রোটোটাইপ। প্রদর্শিত ই-সেবা, বিজ্ঞপ্তি ও পরিসংখ্যান শিক্ষামূলক ও মূল্যায়ন উদ্দেশ্যে ব্যবহৃত।'
                    : 'This platform is an independent demonstration prototype built by Safiul Islam under SAFIX Digital Agency. Simulated e-services and sample metrics do not constitute official government filings.'
                  : bn
                    ? 'এই প্ল্যাটফর্মটি কীবোর্ড নেভিগেশন, উচ্চ-কনট্রাস্ট মোড, বড় ফন্ট স্কেলিং, রিডিউসড মোশন এবং বাংলা/ইংরেজি স্ক্রিন-রিডার লেবেল সমর্থন করে।'
                    : 'This gateway supports keyboard navigation, WCAG AA contrast targets, High Contrast mode, Large Text scaling, Reduced Motion, and bilingual semantic landmarks.'}
            </p>
          </div>
        </div>
      )}
    </footer>
  );
}
