import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Contrast,
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Search,
  Shield,
  Sun,
  Type,
  X,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { RouteId } from '../types/portal';

export function Header() {
  const {
    language,
    toggleLanguage,
    theme,
    toggleTheme,
    accessibility,
    toggleAccessibility,
    route,
    navigate,
    isAuthenticated,
    user,
    userProfile,
    isStaff,
    signInWithGoogle,
    signInWithAdminCredentials,
    signOutUser,
    globalSearch,
    setGlobalSearch,
    services,
    projects,
    news,
  } = usePortal();

  const [openDropdown, setOpenDropdown] = useState<'about' | 'ecosystem' | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [a11yOpen, setA11yOpen] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [adminUserInput, setAdminUserInput] = useState('');
  const [adminPassInput, setAdminPassInput] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const a11yMenuRef = useRef<HTMLDivElement>(null);

  const bn = language === 'bn';

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (a11yOpen && a11yMenuRef.current && !a11yMenuRef.current.contains(event.target as Node)) {
        setA11yOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setSearchOpen(false);
      setLoginModalOpen(false);
      setA11yOpen(false);
      setOpenDropdown(null);
      setMobileMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [a11yOpen]);

  const allNavItems: { id: RouteId; labelBn: string; labelEn: string }[] = [
    { id: 'home', labelBn: 'হোম', labelEn: 'Home' },
    { id: 'about', labelBn: 'আইসিটি বিভাগ পরিচিতি', labelEn: 'About ICT Division' },
    { id: 'services', labelBn: 'ই-সেবা পোর্টাল', labelEn: 'E-Services' },
    { id: 'education', labelBn: 'শিক্ষা ও প্রশিক্ষণ', labelEn: 'Education & Training' },
    { id: 'startup', labelBn: 'স্টার্টআপ ও উদ্ভাবন', labelEn: 'Startup & Innovation' },
    { id: 'industry', labelBn: 'আইসিটি শিল্প', labelEn: 'ICT Industry' },
    { id: 'projects', labelBn: 'প্রকল্প ও কার্যক্রম', labelEn: 'Projects & Activities' },
    { id: 'news', labelBn: 'সংবাদ ও বিজ্ঞপ্তি', labelEn: 'News & Notices' },
    { id: 'policies', labelBn: 'নীতিমালা ও প্রকাশনা', labelEn: 'Policies & Publications' },
    { id: 'transparency', labelBn: 'স্বচ্ছতা ও জবাবদিহিতা', labelEn: 'Transparency & Accountability' },
    { id: 'contact', labelBn: 'যোগাযোগ', labelEn: 'Contact' },
  ];

  const handleNav = (id: RouteId) => {
    navigate(id);
    setOpenDropdown(null);
    setMobileMenuOpen(false);
  };

  // Search matches across published services, projects, news
  const q = globalSearch.trim().toLowerCase();
  const searchResults = q
    ? [
        ...services
          .filter((s) => s.isPublished && `${s.titleBn} ${s.titleEn} ${s.descriptionEn}`.toLowerCase().includes(q))
          .slice(0, 4)
          .map((s) => ({
            id: s.id,
            title: bn ? s.titleBn : s.titleEn,
            type: bn ? 'ই-সেবা' : 'E-Service',
            action: () => {
              navigate('services', { serviceId: s.id });
              setSearchOpen(false);
            },
          })),
        ...projects
          .filter((p) => p.isPublished && `${p.titleBn} ${p.titleEn}`.toLowerCase().includes(q))
          .slice(0, 3)
          .map((p) => ({
            id: p.id,
            title: bn ? p.titleBn : p.titleEn,
            type: bn ? 'প্রকল্প' : 'Project',
            action: () => {
              navigate('projects');
              setSearchOpen(false);
            },
          })),
        ...news
          .filter((n) => n.isPublished && `${n.titleBn} ${n.titleEn}`.toLowerCase().includes(q))
          .slice(0, 3)
          .map((n) => ({
            id: n.id,
            title: bn ? n.titleBn : n.titleEn,
            type: bn ? 'সংবাদ/বিজ্ঞপ্তি' : 'Notice',
            action: () => {
              navigate('news');
              setSearchOpen(false);
            },
          })),
      ]
    : [];

  return (
    <header className="print:hidden sticky top-0 z-40 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
      {/* Main 3-Zone Top Bar */}
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4 lg:gap-6">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2 sm:gap-2.5 text-left min-w-0 shrink focus-visible:outline-2 focus-visible:outline-[#006A4E] rounded-md"
        >
          <img
            src="/assets/aistudio/IMG_c172168c-bbd2-48da-b9b0-da804254544c_48cf986b.png"
            alt={bn ? 'বাংলাদেশ প্রতীক (প্রোটোটাইপ রেফারেন্স)' : 'Bangladesh Emblem (Prototype Reference)'}
            className="h-8 w-8 sm:h-9 sm:w-9 object-contain shrink-0"
            referrerPolicy="no-referrer"
          />
          <span className="text-sm sm:text-lg font-bold tracking-tight text-[#102A43] dark:text-white truncate">
            {bn ? 'ICT ডিজিটাল গেটওয়ে' : 'ICT Digital Gateway'}
          </span>
        </button>

        {/* Zone 2: Clean Single-Line Navigation with Dropdowns for all 11 Sections */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          <button
            type="button"
            onClick={() => handleNav('home')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              route === 'home'
                ? 'border-[#006A4E] text-[#006A4E] dark:text-emerald-400 font-semibold'
                : 'border-transparent hover:text-[#006A4E] dark:hover:text-emerald-400'
            }`}
          >
            {bn ? 'হোম' : 'Home'}
          </button>

          {/* Dropdown 1: About & Governance */}
          <div
            className="relative"
            onMouseEnter={() => setOpenDropdown('about')}
            onMouseLeave={() => setOpenDropdown(null)}
          >
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'about' ? null : 'about')}
              aria-expanded={openDropdown === 'about'}
              className={`flex items-center gap-1 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                ['about', 'policies', 'transparency', 'contact'].includes(route)
                  ? 'border-[#006A4E] text-[#006A4E] dark:text-emerald-400 font-semibold'
                  : 'border-transparent hover:text-[#006A4E] dark:hover:text-emerald-400'
              }`}
            >
              <span>{bn ? 'বিভাগ ও সুশাসন' : 'Governance'}</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {openDropdown === 'about' && (
              <div className="absolute left-0 top-full pt-2 w-64 z-50">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg py-2">
                  {[
                    { id: 'about' as RouteId, bn: 'আইসিটি বিভাগ পরিচিতি', en: 'About ICT Division' },
                    { id: 'policies' as RouteId, bn: 'নীতিমালা ও প্রকাশনা', en: 'Policies & Publications' },
                    { id: 'transparency' as RouteId, bn: 'স্বচ্ছতা ও জবাবদিহিতা', en: 'Transparency & Accountability' },
                    { id: 'contact' as RouteId, bn: 'যোগাযোগ ও সহায়তা', en: 'Contact Directory' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNav(item.id)}
                      className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-[#DCEFE5]/60 dark:hover:bg-slate-800 hover:text-[#006A4E] dark:hover:text-emerald-400 transition-colors"
                    >
                      {bn ? item.bn : item.en}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleNav('services')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              route === 'services'
                ? 'border-[#006A4E] text-[#006A4E] dark:text-emerald-400 font-semibold'
                : 'border-transparent hover:text-[#006A4E] dark:hover:text-emerald-400'
            }`}
          >
            {bn ? 'ই-সেবা' : 'E-Services'}
          </button>

          {/* Dropdown 2: Ecosystem & Projects */}
          <div
            className="relative"
            onMouseEnter={() => setOpenDropdown('ecosystem')}
            onMouseLeave={() => setOpenDropdown(null)}
          >
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'ecosystem' ? null : 'ecosystem')}
              aria-expanded={openDropdown === 'ecosystem'}
              className={`flex items-center gap-1 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                ['education', 'startup', 'industry', 'projects'].includes(route)
                  ? 'border-[#006A4E] text-[#006A4E] dark:text-emerald-400 font-semibold'
                  : 'border-transparent hover:text-[#006A4E] dark:hover:text-emerald-400'
              }`}
            >
              <span>{bn ? 'উদ্ভাবন ও প্রকল্প' : 'Ecosystem'}</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {openDropdown === 'ecosystem' && (
              <div className="absolute left-0 top-full pt-2 w-64 z-50">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg py-2">
                  {[
                    { id: 'education' as RouteId, bn: 'শিক্ষা ও যুব প্রশিক্ষণ', en: 'Education & Training' },
                    { id: 'startup' as RouteId, bn: 'স্টার্টআপ ও উদ্ভাবন', en: 'Startup & Innovation' },
                    { id: 'industry' as RouteId, bn: 'আইসিটি শিল্প ও হাই-টেক পার্ক', en: 'ICT Industry & Parks' },
                    { id: 'projects' as RouteId, bn: 'প্রকল্প ও কার্যক্রম', en: 'Projects & Monitoring' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNav(item.id)}
                      className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-[#DCEFE5]/60 dark:hover:bg-slate-800 hover:text-[#006A4E] dark:hover:text-emerald-400 transition-colors"
                    >
                      {bn ? item.bn : item.en}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleNav('news')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              route === 'news'
                ? 'border-[#006A4E] text-[#006A4E] dark:text-emerald-400 font-semibold'
                : 'border-transparent hover:text-[#006A4E] dark:hover:text-emerald-400'
            }`}
          >
            {bn ? 'সংবাদ ও বিজ্ঞপ্তি' : 'News & Notices'}
          </button>
        </nav>

        {/* Zone 3: Utilities + Primary Action */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setA11yOpen(false);
              setOpenDropdown(null);
              setMobileMenuOpen(false);
              setSearchOpen(true);
            }}
            aria-label={bn ? 'অনুসন্ধান' : 'Search'}
            className="p-1.5 sm:p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={bn ? 'Switch to English' : 'বাংলায় পরিবর্তন করুন'}
            className="px-2 sm:px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1"
          >
            <Globe className="w-3.5 h-3.5 text-[#006A4E] dark:text-emerald-400" />
            <span>{bn ? 'EN' : 'বাংলা'}</span>
          </button>

          {/* Theme & Accessibility Menu */}
          <div ref={a11yMenuRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setOpenDropdown(null);
                setMobileMenuOpen(false);
                setA11yOpen((prev) => !prev);
              }}
              aria-expanded={a11yOpen}
              aria-label={bn ? 'থিম ও অ্যাক্সেসিবিলিটি' : 'Theme & Accessibility'}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            {a11yOpen && (
              <div className="absolute right-0 top-full mt-2 w-60 max-w-[calc(100vw-1.5rem)] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg p-3 z-50 space-y-2">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 pb-1 border-b border-slate-100 dark:border-slate-800">
                  {bn ? 'প্রদর্শন ও অ্যাক্সেসিবিলিটি' : 'Display & Accessibility'}
                </div>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 text-xs rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                >
                  <span className="flex items-center gap-2">
                    {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                    {bn ? 'ডার্ক/লাইট মোড' : 'Dark / Light Theme'}
                  </span>
                  <span>{theme === 'dark' ? 'Dark' : 'Light'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleAccessibility('highContrast')}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 text-xs rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                >
                  <span className="flex items-center gap-2">
                    <Contrast className="w-3.5 h-3.5" />
                    {bn ? 'উচ্চ কনট্রাস্ট' : 'High Contrast'}
                  </span>
                  <span>{accessibility.highContrast ? 'ON' : 'OFF'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleAccessibility('largeText')}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 text-xs rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                >
                  <span className="flex items-center gap-2">
                    <Type className="w-3.5 h-3.5" />
                    {bn ? 'বড় ফন্ট সাইজ' : 'Large Text'}
                  </span>
                  <span>{accessibility.largeText ? 'ON' : 'OFF'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleAccessibility('reduceMotion')}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 text-xs rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                >
                  <span>{bn ? 'অ্যানিমেশন কমান' : 'Reduce Motion'}</span>
                  <span>{accessibility.reduceMotion ? 'ON' : 'OFF'}</span>
                </button>
              </div>
            )}
          </div>

          {/* Primary Action: Auth / Dashboard / Admin */}
          {!isAuthenticated ? (
            <button
              type="button"
              onClick={() => {
                setA11yOpen(false);
                setOpenDropdown(null);
                setMobileMenuOpen(false);
                setLoginError('');
                setLoginModalOpen(true);
              }}
              className="px-2.5 sm:px-3.5 py-2 text-xs font-semibold text-white bg-[#006A4E] hover:bg-[#00553E] rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{bn ? 'লগইন' : 'Sign In'}</span>
            </button>
          ) : (
            <div className="flex items-center gap-1 sm:gap-1.5">
              {user && (
                <button
                  type="button"
                  onClick={() => handleNav('dashboard')}
                  className={`px-2 sm:px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                    route === 'dashboard'
                      ? 'bg-[#006A4E] text-white'
                      : 'bg-[#DCEFE5] dark:bg-emerald-950 text-[#006A4E] dark:text-emerald-300 hover:bg-[#c8e6d5]'
                  }`}
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{bn ? 'ড্যাশবোর্ড' : 'Dashboard'}</span>
                </button>
              )}
              {isStaff && (
                <button
                  type="button"
                  onClick={() => handleNav('admin')}
                  className={`px-2 sm:px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                    route === 'admin'
                      ? 'bg-[#102A43] text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-[#102A43] dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <Shield className="w-3.5 h-3.5 text-[#D62828]" />
                  <span className="hidden sm:inline">{bn ? 'অ্যাডমিন' : 'Admin'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={signOutUser}
                title={userProfile?.email || userProfile?.displayName || 'Sign Out'}
                aria-label={bn ? 'লগআউট' : 'Sign Out'}
                className="p-1.5 sm:p-2 rounded-lg text-slate-500 hover:text-[#D62828] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => {
              setA11yOpen(false);
              setOpenDropdown(null);
              setMobileMenuOpen((prev) => !prev);
            }}
            aria-expanded={mobileMenuOpen}
            aria-label={bn ? 'মেনু' : 'Menu'}
            className="lg:hidden p-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-4 max-h-[75vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {allNavItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  route === item.id
                    ? 'bg-[#DCEFE5] dark:bg-emerald-950 text-[#006A4E] dark:text-emerald-300 font-semibold'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900'
                }`}
              >
                {bn ? item.labelBn : item.labelEn}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Global Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/65 flex items-start justify-center pt-20 px-4"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                type="text"
                autoFocus
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder={
                  bn
                    ? 'সেবা, প্রকল্প, সংবাদ বা তথ্য খুঁজুন...'
                    : 'Search e-services, projects, notices...'
                }
                className="w-full bg-transparent text-sm text-slate-900 dark:text-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-3 space-y-1">
              {!q ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 p-3">
                  {bn
                    ? 'উদাহরণ: উদ্ভাবন অনুদান, বৃত্তি, হাই-টেক পার্ক, প্রশিক্ষণ, এআই...'
                    : 'Try searching: Innovation Fund, Scholarship, Hi-Tech Park, AI, Training...'}
                </p>
              ) : searchResults.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 p-3">
                  {bn ? 'কোনো ফলাফল পাওয়া যায়নি।' : 'No matching portal items found.'}
                </p>
              ) : (
                searchResults.map((res) => (
                  <button
                    key={res.id}
                    type="button"
                    onClick={res.action}
                    className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-left hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <span className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
                      {res.title}
                    </span>
                    <span className="text-xs text-[#006A4E] dark:text-emerald-400 shrink-0">
                      {res.type}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Unified Sign-In Modal (Google + Admin Username/Password) */}
      {loginModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/65 flex items-center justify-center p-4"
          onClick={() => setLoginModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#102A43] dark:text-white">
                  {bn ? 'পোর্টাল ও অ্যাডমিন লগইন' : 'Portal & Admin Sign In'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {bn
                    ? 'অ্যাডমিন ইউজারনেম-পাসওয়ার্ড অথবা গুগল অ্যাকাউন্ট দিয়ে প্রবেশ করুন।'
                    : 'Sign in with Admin username & password or your Google account.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLoginModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setLoginError('');
                setLoggingIn(true);
                try {
                  await signInWithAdminCredentials(adminUserInput.trim(), adminPassInput);
                  setAdminPassInput('');
                  setLoginModalOpen(false);
                  navigate('admin');
                } catch (err: unknown) {
                  setLoginError(err instanceof Error ? err.message : 'Login failed.');
                } finally {
                  setLoggingIn(false);
                }
              }}
              className="space-y-3"
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#006A4E] dark:text-emerald-400">
                <KeyRound className="w-3.5 h-3.5" />
                <span>{bn ? 'অ্যাডমিন লগইন (ইউজারনেম ও পাসওয়ার্ড)' : 'Admin Login (Username & Password)'}</span>
              </div>

              {loginError && (
                <div className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-3 py-2 text-xs text-red-700 dark:text-red-300">
                  {loginError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {bn ? 'ইউজারনেম' : 'Username'}
                </label>
                <input
                  type="text"
                  required
                  autoComplete="username"
                  value={adminUserInput}
                  onChange={(e) => setAdminUserInput(e.target.value)}
                  placeholder={bn ? 'যেমন: admin_dhaka' : 'e.g. admin_dhaka'}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {bn ? 'পাসওয়ার্ড' : 'Password'}
                </label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={adminPassInput}
                    onChange={(e) => setAdminPassInput(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 pr-9 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full py-2.5 rounded-lg bg-[#102A43] hover:bg-[#0b1f33] text-white text-sm font-semibold disabled:opacity-60"
              >
                {loggingIn
                  ? bn
                    ? 'যাচাই হচ্ছে...'
                    : 'Signing in...'
                  : bn
                  ? 'অ্যাডমিন হিসেবে লগইন করুন'
                  : 'Sign In as Admin'}
              </button>
            </form>

            <div className="relative flex items-center justify-center">
              <span className="h-px w-full bg-slate-200 dark:bg-slate-800" />
              <span className="px-3 text-[11px] uppercase tracking-wider text-slate-400 bg-white dark:bg-slate-900">
                {bn ? 'অথবা' : 'OR'}
              </span>
              <span className="h-px w-full bg-slate-200 dark:bg-slate-800" />
            </div>

            <button
              type="button"
              onClick={async () => {
                setLoginModalOpen(false);
                await signInWithGoogle();
              }}
              className="w-full py-2.5 rounded-lg bg-[#006A4E] hover:bg-[#00553E] text-white text-sm font-semibold flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              {bn ? 'গুগল অ্যাকাউন্ট দিয়ে সাইন-ইন' : 'Sign In with Google'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
