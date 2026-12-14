export type GalleryCategory = 'all' | 'state' | 'seminar' | 'bilateral' | 'summit' | 'press' | 'policy';

export interface GalleryPhotoItem {
  id: string;
  imageUrl: string;
  category: Exclude<GalleryCategory, 'all'>;
  categoryBn: string;
  categoryEn: string;
  dateLabel: string;
  titleBn: string;
  titleEn: string;
  captionBn: string;
  captionEn: string;
  objectPositionClass: string;
}

export const OFFICIAL_ACTIVITY_PHOTOS: GalleryPhotoItem[] = [
  {
    id: 'photo-bangabhaban-courtesy',
    imageUrl: '/assets/aistudio/2f3553b1-1bf4-4ecf-8f49-9765f9a8b0f1_d13605d6.jpeg',
    category: 'state',
    categoryBn: 'রাষ্ট্রীয় সৌজন্য সাক্ষাৎ',
    categoryEn: 'State Courtesy Call',
    dateLabel: '২০২৬',
    titleBn: 'বঙ্গভবনে মহামান্য রাষ্ট্রপতির সঙ্গে সৌজন্য সাক্ষাৎ',
    titleEn: 'Courtesy Call with the Hon’ble President at Bangabhaban',
    captionBn:
      'বঙ্গভবনে মহামান্য রাষ্ট্রপতি মোঃ সাহাবুদ্দিনের সঙ্গে সৌজন্য সাক্ষাতে ডাক, টেলিযোগাযোগ ও তথ্যপ্রযুক্তি এবং বিজ্ঞান ও প্রযুক্তি মন্ত্রণালয়ের মাননীয় মন্ত্রী জনাব ফকির মাহবুব আনাম, এমপি।',
    captionEn:
      'Hon’ble Minister Mr. Faqir Mahbub Anam, MP during a formal courtesy meeting with Hon’ble President Md. Shahabuddin at Bangabhaban.',
    objectPositionClass: 'object-top',
  },
  {
    id: 'photo-cybersecurity-minister',
    imageUrl: '/assets/aistudio/e4eebd5f-324c-492b-8612-6bf28eb80071_a1fd34ae.jpeg',
    category: 'seminar',
    categoryBn: 'জাতীয় সেমিনার',
    categoryEn: 'Cybersecurity Seminar',
    dateLabel: '১০–১১ নভেম্বর ২০২৬',
    titleBn: 'সাইবার নিরাপত্তা ও ডেটা সুরক্ষা সেমিনারে প্রধান অতিথির বক্তব্য',
    titleEn: 'Ministerial Keynote at Cybersecurity & Data Protection Seminar',
    captionBn:
      'ইউরোপীয় ইউনিয়ন গ্লোবাল গেটওয়ে, ইজিএ (eGA), ব্রিটিশ কাউন্সিল, আইসিটি বিভাগ ও মন্ত্রিপরিষদ বিভাগের যৌথ সেমিনারে প্রধান অতিথির বক্তব্য রাখছেন মাননীয় মন্ত্রী জনাব ফকির মাহবুব আনাম, এমপি।',
    captionEn:
      'Hon’ble Minister Mr. Faqir Mahbub Anam, MP delivering the keynote at the Seminar on Cybersecurity and Data Protection organized with EU Global Gateway, eGA, British Council, Cabinet Division, and ICT Division.',
    objectPositionClass: 'object-top',
  },
  {
    id: 'photo-cybersecurity-keynote',
    imageUrl: '/assets/aistudio/efdc6a0b-1f9e-4097-8975-5ae65874f3b2_4b4c796e.jpeg',
    category: 'seminar',
    categoryBn: 'জাতীয় সেমিনার',
    categoryEn: 'Cybersecurity Seminar',
    dateLabel: '১০–১১ নভেম্বর ২০২৬',
    titleBn: 'নিরাপদ ডিজিটাল সরকার বিষয়ক কৌশলগত অধিবেশনে প্রধানমন্ত্রীর উপদেষ্টার বক্তব্য',
    titleEn: 'PM’s Adviser Rehan Asif Asad at Cybersecurity & Data Protection Seminar',
    captionBn:
      'ঢাকায় আইসিটি বিভাগ, মন্ত্রিপরিষদ বিভাগ, এনসিএসএ, বিসিসি ও ইজিএ-এর যৌথ সেমিনারে বক্তব্য রাখছেন মাননীয় প্রধানমন্ত্রীর উপদেষ্টা (প্রতিমন্ত্রী পদমর্যাদা) জনাব রেহান আসিফ আসাদ।',
    captionEn:
      'Adviser to the Hon’ble Prime Minister (State Minister Rank) Mr. Rehan Asif Asad speaking at the Cybersecurity & Data Protection Seminar for policymakers, senior civil servants, and CII leaders in Dhaka.',
    objectPositionClass: 'object-top',
  },
  {
    id: 'photo-bilateral-norway',
    imageUrl: '/assets/aistudio/5c14f208-82b8-4a8b-a27c-bd5873311b01_7c888561.jpeg',
    category: 'bilateral',
    categoryBn: 'দ্বিপাক্ষিক বৈঠক',
    categoryEn: 'Bilateral Meeting',
    dateLabel: '২০২৬',
    titleBn: 'আইসিটি বিভাগে নরওয়ের প্রতিনিধির সঙ্গে দ্বিপাক্ষিক বৈঠক',
    titleEn: 'Bilateral Discussion with Norwegian Envoy at ICT Division',
    captionBn:
      'তথ্য ও যোগাযোগ প্রযুক্তি বিভাগে দ্বিপাক্ষিক ডিজিটাল সহযোগিতা, প্রযুক্তি হস্তান্তর ও টেকসই উদ্ভাবন বিষয়ে মাননীয় মন্ত্রী জনাব ফকির মাহবুব আনাম, এমপি-র সঙ্গে নরওয়ের প্রতিনিধির মতবিনিময়।',
    captionEn:
      'Bilateral discussion at ICT Division headquarters between Hon’ble Minister Mr. Faqir Mahbub Anam, MP and the Norwegian representative on digital governance and sustainable innovation.',
    objectPositionClass: 'object-top',
  },
  {
    id: 'photo-bilateral-delegation',
    imageUrl: '/assets/aistudio/62616ba1-733a-4f44-b63e-f42a8a9cdf68_448c3eb7.jpeg',
    category: 'bilateral',
    categoryBn: 'আন্তর্জাতিক প্রতিনিধিদল',
    categoryEn: 'Delegation Meeting',
    dateLabel: '২০২৬',
    titleBn: 'আন্তর্জাতিক প্রতিনিধিদলের সঙ্গে আইসিটি বিভাগের শীর্ষ নেতৃত্বের মতবিনিময়',
    titleEn: 'International Delegation Meeting with ICT Division Leadership',
    captionBn:
      'আইসিটি বিভাগে আগত আন্তর্জাতিক প্রতিনিধিদলের সঙ্গে মাননীয় মন্ত্রী জনাব ফকির মাহবুব আনাম, এমপি, প্রধানমন্ত্রীর উপদেষ্টা জনাব রেহান আসিফ আসাদ এবং সচিব জনাব মোঃ মামুনুর রশীদ ভূঞা।',
    captionEn:
      'Hon’ble Minister Mr. Faqir Mahbub Anam, MP, PM’s Adviser Mr. Rehan Asif Asad, and Secretary Mr. Md. Mamunur Rashid Bhuiyan meeting visiting international delegates at ICT Division.',
    objectPositionClass: 'object-top',
  },
  {
    id: 'photo-un-innovation',
    imageUrl: '/assets/aistudio/10793542-81ec-4dcb-b34f-4e757daa81dd__1__5f52e98b.jpeg',
    category: 'summit',
    categoryBn: 'জাতিসংঘ ও বৈশ্বিক ফোরাম',
    categoryEn: 'UN Innovation Forum',
    dateLabel: '২০২৬',
    titleBn: 'জাতিসংঘ উদ্ভাবন সম্মেলনে আন্তর্জাতিক অংশীদারিত্ব',
    titleEn: 'UN Innovation Forum: Innovation That Serves People',
    captionBn:
      '‘মানুষের সেবায় উদ্ভাবন ও পরিবর্তনশীল বিশ্বে প্রাতিষ্ঠানিক রূপান্তর’ শীর্ষক আন্তর্জাতিক ফোরামে জাতিসংঘের প্রতিনিধির সঙ্গে মাননীয় মন্ত্রী জনাব ফকির মাহবুব আনাম, এমপি।',
    captionEn:
      'Hon’ble Minister Mr. Faqir Mahbub Anam, MP alongside a UN official at the global forum on inclusive public-sector innovation and SDG-aligned institutions.',
    objectPositionClass: 'object-top',
  },
  {
    id: 'photo-international-summit',
    imageUrl: '/assets/aistudio/502167b5-3f51-4a04-8fb8-33d616d0c3e0_d666caa1.jpeg',
    category: 'summit',
    categoryBn: 'আন্তর্জাতিক সম্মেলন',
    categoryEn: 'Global Summit',
    dateLabel: '২০২৬',
    titleBn: 'আন্তর্জাতিক প্রযুক্তি সম্মেলনে দ্বিপাক্ষিক সৌজন্য সাক্ষাৎ',
    titleEn: 'International Tech Summit Bilateral Exchange',
    captionBn:
      'আন্তর্জাতিক ডিজিটাল ও উদ্ভাবন সম্মেলনের ফাঁকে সহযোগী দেশের উচ্চপর্যায়ের প্রতিনিধির সঙ্গে মাননীয় মন্ত্রী জনাব ফকির মাহবুব আনাম, এমপি।',
    captionEn:
      'Hon’ble Minister Mr. Faqir Mahbub Anam, MP in a bilateral exchange with an international ministerial counterpart during a global technology summit.',
    objectPositionClass: 'object-top',
  },
  {
    id: 'photo-interministerial-roundtable',
    imageUrl: '/assets/aistudio/2055a118-7f90-4bc6-ab10-94034f21eb40_cb152a69.jpeg',
    category: 'policy',
    categoryBn: 'আন্তঃমন্ত্রণালয় সভা',
    categoryEn: 'Inter-Ministerial Meeting',
    dateLabel: '২০২৬',
    titleBn: 'আন্তঃমন্ত্রণালয় নীতিনির্ধারণী ও সমন্বয় সভা',
    titleEn: 'High-Level Inter-Ministerial Coordination & Policy Meeting',
    captionBn:
      'স্বরাষ্ট্রমন্ত্রী জনাব সালাহউদ্দিন আহমেদ, এমপি, তথ্যপ্রযুক্তি মন্ত্রী জনাব ফকির মাহবুব আনাম, এমপি এবং তথ্য ও সম্প্রচার প্রতিমন্ত্রী জনাব ইয়াসের খান চৌধুরী, এমপি-র অংশগ্রহণে আন্তঃমন্ত্রণালয় সমন্বয় সভা।',
    captionEn:
      'Inter-ministerial consultation attended by Home Minister Salahuddin Ahmed, MP, ICT & Telecom Minister Faqir Mahbub Anam, MP, and State Minister for Information & Broadcasting Yasser Khan Chowdhury, MP.',
    objectPositionClass: 'object-top',
  },
  {
    id: 'photo-press-briefing',
    imageUrl: '/assets/aistudio/87c6067d-3cab-458c-9f76-964ba2dd4180_6a833624.jpg',
    category: 'press',
    categoryBn: 'সংবাদ সম্মেলন',
    categoryEn: 'Press Briefing',
    dateLabel: '০৩ সেপ্টেম্বর ২০২৬',
    titleBn: 'আইসিটি বিভাগ সম্মেলন কক্ষে শীর্ষ নেতৃত্বের গণমাধ্যম ব্রিফিং',
    titleEn: 'ICT Division Press Briefing with Minister, Adviser & Secretary',
    captionBn:
      '৩ সেপ্টেম্বর ২০২৬ আইসিটি বিভাগের সম্মেলন কক্ষে সংবাদ ব্রিফিংয়ে মাননীয় মন্ত্রী জনাব ফকির মাহবুব আনাম, এমপি (মাঝে), প্রধানমন্ত্রীর উপদেষ্টা জনাব রেহান আসিফ আসাদ (বামে) এবং সচিব জনাব মোঃ মামুনুর রশীদ ভূঞা (ডানে)।',
    captionEn:
      'Press briefing on 3 September 2026 at the ICT Division featuring Hon’ble Minister Mr. Faqir Mahbub Anam, MP (center), PM’s Adviser Mr. Rehan Asif Asad (left), and ICT Secretary Mr. Md. Mamunur Rashid Bhuiyan (right).',
    objectPositionClass: 'object-top',
  },
];
