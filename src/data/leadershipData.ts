export interface LeadershipProfile {
  id: string;
  order: string;
  nameBn: string;
  nameEn: string;
  designationBn: string;
  designationEn: string;
  ministryBn: string;
  ministryEn: string;
  bioBn: string;
  bioEn: string;
  highlightsBn: string[];
  highlightsEn: string[];
  photoUrl: string;
}

export const LEADERSHIP_PROFILES: LeadershipProfile[] = [
  {
    id: 'leader-minister',
    order: '01',
    nameBn: 'জনাব ফকির মাহবুব আনাম, এমপি',
    nameEn: 'Mr. Faqir Mahbub Anam, MP',
    designationBn: 'মাননীয় মন্ত্রী',
    designationEn: 'Hon’ble Minister',
    ministryBn: 'ডাক, টেলিযোগাযোগ ও তথ্যপ্রযুক্তি মন্ত্রণালয় এবং বিজ্ঞান ও প্রযুক্তি মন্ত্রণালয়',
    ministryEn:
      'Ministry of Posts, Telecommunications & Information Technology and Ministry of Science & Technology',
    bioBn:
      'টাঙ্গাইল-১ (মধুপুর–ধনবাড়ী) আসন থেকে নির্বাচিত সংসদ সদস্য এবং গণপ্রজাতন্ত্রী বাংলাদেশ সরকারের মন্ত্রিপরিষদ সদস্য (দায়িত্বপ্রাপ্ত: ফেব্রুয়ারি ২০২৬)। তিনি তথ্য ও যোগাযোগ প্রযুক্তি বিভাগ, ডাক ও টেলিযোগাযোগ বিভাগ এবং বিজ্ঞান ও প্রযুক্তি মন্ত্রণালয়ের নীতিনির্ধারণ, জাতীয় ডিজিটাল অবকাঠামো ও নাগরিক ই-সেবা সম্প্রসারণে সার্বিক নেতৃত্ব প্রদান করছেন।',
    bioEn:
      'Member of Parliament for Tangail-1 (Madhupur–Dhanbari) and Cabinet Minister appointed in February 2026. He leads national policy and strategic execution across ICT Division, Posts & Telecommunications, and Science & Technology, focusing on digital public services, cybersecurity, and innovation.',
    highlightsBn: [
      'দায়িত্বপ্রাপ্ত মন্ত্রণালয়: ডাক, টেলিযোগাযোগ ও তথ্যপ্রযুক্তি এবং বিজ্ঞান ও প্রযুক্তি',
      'নির্বাচনী এলাকা: টাঙ্গাইল-১ (মধুপুর–ধনবাড়ী)',
      'মূল অগ্রাধিকার: অন্তর্ভুক্তিমূলক ই-সেবা, হাই-টেক পার্ক ও নিরাপদ ডিজিটাল সরকার',
    ],
    highlightsEn: [
      'Portfolios: Posts, Telecommunications & IT; Science & Technology',
      'Constituency: Tangail-1 (Madhupur–Dhanbari)',
      'Focus: Citizen e-services, Hi-Tech Parks, and resilient digital governance',
    ],
    photoUrl: '/assets/aistudio/a4b04fd5-ca63-4567-aace-5e3ba6e776dd_d78e8669.jpeg',
  },
  {
    id: 'leader-adviser',
    order: '02',
    nameBn: 'জনাব রেহান আসিফ আসাদ',
    nameEn: 'Mr. Rehan Asif Asad',
    designationBn: 'মাননীয় প্রধানমন্ত্রীর উপদেষ্টা (প্রতিমন্ত্রী পদমর্যাদা)',
    designationEn: 'Adviser to the Hon’ble Prime Minister (State Minister Rank)',
    ministryBn: 'ডাক, টেলিযোগাযোগ ও তথ্যপ্রযুক্তি মন্ত্রণালয় এবং বিজ্ঞান ও প্রযুক্তি মন্ত্রণালয়',
    ministryEn:
      'Ministry of Posts, Telecommunications & Information Technology and Ministry of Science & Technology',
    bioBn:
      'প্রকৌশলী ও প্রযুক্তি বিশেষজ্ঞ; অস্ট্রেলিয়ার আরএমআইটি (RMIT) বিশ্ববিদ্যালয় থেকে টেলিকমিউনিকেশন ও ইলেকট্রিক্যাল ইঞ্জিনিয়ারিংয়ে বি.এসসি. এবং যুক্তরাষ্ট্রের এমআইটি (MIT) স্লোন স্কুল অব ম্যানেজমেন্ট থেকে এম.এসসি. ডিগ্রি অর্জন করেন। ফেব্রুয়ারি ২০২৬-এ প্রতিমন্ত্রী পদমর্যাদায় উপদেষ্টা হিসেবে দায়িত্ব নিয়ে সার্বভৌম এআই, সমন্বিত ডিজিটাল পরিচয় কাঠামো ও ফ্রিল্যান্সিং সহায়তায় কাজ করছেন।',
    bioEn:
      'Telecommunications engineer and technology leader educated at RMIT University, Australia (B.Sc.) and MIT Sloan School of Management, USA (M.Sc.). Appointed in February 2026 with State Minister rank, he drives sovereign AI initiatives, interoperable digital identity, and international payment ease for youth freelancers.',
    highlightsBn: [
      'শিক্ষা: বি.এসসি. (RMIT University) ও এম.এসসি. (MIT Sloan School of Management)',
      'দায়িত্ব: উপদেষ্টা (প্রতিমন্ত্রী পদমর্যাদা), আইসিটি ও বিজ্ঞান-প্রযুক্তি বিষয়ক',
      'মূল অগ্রাধিকার: সার্বভৌম এআই, নিরাপদ ডেটা গভর্ন্যান্স ও স্টার্টআপ ইকোসিস্টেম',
    ],
    highlightsEn: [
      'Education: B.Sc. (RMIT University) & M.Sc. (MIT Sloan School of Management)',
      'Role: Adviser to the Prime Minister (State Minister Rank)',
      'Focus: Sovereign AI infrastructure, data protection, and freelancer enablement',
    ],
    photoUrl: '/assets/aistudio/a6f65553-32a8-4138-94dc-6b621ca36c1f_fbda8d57.jpeg',
  },
  {
    id: 'leader-secretary',
    order: '03',
    nameBn: 'জনাব মোঃ মামুনুর রশীদ ভূঞা',
    nameEn: 'Mr. Md. Mamunur Rashid Bhuiyan',
    designationBn: 'সচিব',
    designationEn: 'Secretary',
    ministryBn: 'তথ্য ও যোগাযোগ প্রযুক্তি বিভাগ (ICT Division)',
    ministryEn: 'Information and Communication Technology (ICT) Division',
    bioBn:
      'বাংলাদেশ সিভিল সার্ভিস (বিসিএস) প্রশাসন ক্যাডারের ১৮তম ব্যাচের জ্যেষ্ঠ কর্মকর্তা। পূর্বে এটুআই (a2i) প্রকল্পের প্রকল্প পরিচালক, মন্ত্রিপরিষদ বিভাগের সংস্কার অনুবিভাগ এবং আইসিটি বিভাগের অতিরিক্ত সচিব ও ভারপ্রাপ্ত সচিব হিসেবে দায়িত্ব পালনের পর ২০২৬ সালের জুলাই মাসে তথ্য ও যোগাযোগ প্রযুক্তি বিভাগের সচিব হিসেবে দায়িত্বভার গ্রহণ করেন।',
    bioEn:
      'Senior Bangladesh Civil Service (18th BCS Administration Cadre) officer who assumed office as Secretary of the ICT Division in July 2026. Previously served as Project Director of Aspire to Innovate (a2i), in the Cabinet Division Reform Wing, and as Additional & Acting Secretary of the ICT Division.',
    highlightsBn: [
      'ক্যাডার: ১৮তম বিসিএস (প্রশাসন ক্যাডার)',
      'পূর্ববর্তী দায়িত্ব: প্রকল্প পরিচালক (a2i) ও অতিরিক্ত সচিব, আইসিটি বিভাগ',
      'মূল দায়িত্ব: প্রশাসনিক সমন্বয়, প্রকল্প ও এডিপি বাস্তবায়ন এবং ই-গভর্ন্যান্স পরিচালনা',
    ],
    highlightsEn: [
      'Service: 18th BCS (Administration Cadre)',
      'Prior Roles: Project Director (a2i) & Additional Secretary, ICT Division',
      'Focus: Executive administration, ADP project execution, and digital governance',
    ],
    photoUrl: '/assets/aistudio/cc79a445-8693-460a-b109-d91320beff8a_91db721f.png',
  },
];
