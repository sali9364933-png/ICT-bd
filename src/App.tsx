import React, { Suspense, lazy } from 'react';
import { AlertTriangle, ArrowLeft, CheckCircle2, Globe, LogOut, Moon, Shield, Sun } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { AiAssistantWidget } from './components/AiAssistantWidget';
import { PortalProvider, usePortal } from './context/PortalContext';
import { HomePage } from './pages/HomePage';

const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const ServicesPage = lazy(() => import('./pages/ServicesPage').then((m) => ({ default: m.ServicesPage })));
const EducationPage = lazy(() => import('./pages/EcosystemPortals').then((m) => ({ default: m.EducationPage })));
const StartupPage = lazy(() => import('./pages/EcosystemPortals').then((m) => ({ default: m.StartupPage })));
const IndustryPage = lazy(() => import('./pages/EcosystemPortals').then((m) => ({ default: m.IndustryPage })));
const ProjectsPage = lazy(() => import('./pages/OperationsPortals').then((m) => ({ default: m.ProjectsPage })));
const NewsPoliciesPage = lazy(() => import('./pages/OperationsPortals').then((m) => ({ default: m.NewsPoliciesPage })));
const TransparencyPage = lazy(() => import('./pages/OperationsPortals').then((m) => ({ default: m.TransparencyPage })));
const ContactPage = lazy(() => import('./pages/OperationsPortals').then((m) => ({ default: m.ContactPage })));
const UserDashboardPage = lazy(() => import('./pages/UserDashboardPage').then((m) => ({ default: m.UserDashboardPage })));
const AdminCenterPage = lazy(() => import('./pages/AdminCenterPage').then((m) => ({ default: m.AdminCenterPage })));

function PortalShell() {
  const {
    route,
    navigate,
    settings,
    language,
    toggleLanguage,
    theme,
    toggleTheme,
    isAuthenticated,
    isStaff,
    signOutUser,
    toast,
  } = usePortal();
  const bn = language === 'bn';
  const isAdminRoute = route === 'admin';

  const renderPage = () => {
    switch (route) {
      case 'about':
        return <AboutPage />;
      case 'services':
        return <ServicesPage />;
      case 'education':
        return <EducationPage />;
      case 'startup':
        return <StartupPage />;
      case 'industry':
        return <IndustryPage />;
      case 'projects':
        return <ProjectsPage />;
      case 'news':
        return <NewsPoliciesPage mode="news" />;
      case 'policies':
        return <NewsPoliciesPage mode="policies" />;
      case 'transparency':
        return <TransparencyPage />;
      case 'contact':
        return <ContactPage />;
      case 'dashboard':
        return <UserDashboardPage />;
      case 'admin':
        return <AdminCenterPage />;
      case 'home':
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip flex flex-col bg-[#F7FAF8] dark:bg-slate-950 text-[#102A43] dark:text-slate-100 transition-colors">
      {isAdminRoute ? (
        <header className="print:hidden sticky top-0 z-40 bg-[#102A43] dark:bg-slate-900 text-white border-b border-white/10">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[#006A4E] flex items-center justify-center shrink-0">
                <Shield className="w-4 h-4 text-[#F4C542]" />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-bold truncate">
                  {bn ? 'অ্যাডমিন প্যানেল — ICT ডিজিটাল গেটওয়ে' : 'Admin Panel — ICT Digital Gateway'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleLanguage}
                className="px-2 sm:px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-white/20 text-slate-100 hover:bg-white/10 transition-colors inline-flex items-center gap-1"
              >
                <Globe className="w-3.5 h-3.5 text-[#F4C542]" />
                <span>{bn ? 'EN' : 'বাংলা'}</span>
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={bn ? 'থিম পরিবর্তন' : 'Toggle theme'}
                className="p-1.5 rounded-lg border border-white/20 text-slate-100 hover:bg-white/10 transition-colors"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => navigate('home')}
                className="px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-lg bg-white/10 hover:bg-white/20 text-white inline-flex items-center gap-1.5 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">{bn ? 'মূল ওয়েবসাইট' : 'Public Site'}</span>
              </button>
              {isAuthenticated && (
                <button
                  type="button"
                  onClick={signOutUser}
                  aria-label={bn ? 'লগআউট' : 'Sign Out'}
                  title={bn ? 'লগআউট' : 'Sign Out'}
                  className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg bg-red-600/85 hover:bg-red-600 text-white text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">{bn ? 'লগআউট' : 'Sign Out'}</span>
                </button>
              )}
            </div>
          </div>
        </header>
      ) : (
        <Header />
      )}

      {!isAdminRoute && settings.maintenanceMode && !isStaff && (
        <div className="print:hidden bg-amber-50 dark:bg-amber-950/60 border-b border-amber-200 dark:border-amber-800 px-4 py-2.5 text-center text-xs sm:text-sm text-amber-900 dark:text-amber-200 flex items-center justify-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            {bn
              ? 'পোর্টালটি বর্তমানে রক্ষণাবেক্ষণ মোডে রয়েছে। কিছু প্রদর্শনী সেবা সাময়িকভাবে সীমিত হতে পারে।'
              : 'The demonstration portal is currently in Maintenance Mode. Some services may be temporarily limited.'}
          </span>
        </div>
      )}

      <main id="main-content" className="flex-1 min-w-0 w-full">
        <Suspense
          fallback={
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-20 text-center text-sm text-slate-500 dark:text-slate-400">
              {bn ? 'পাতা লোড হচ্ছে...' : 'Loading page...'}
            </div>
          }
        >
          {renderPage()}
        </Suspense>
      </main>

      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <AiAssistantWidget />}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`print:hidden fixed bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 sm:right-auto z-50 sm:max-w-sm rounded-xl border px-4 py-3 shadow-lg flex items-center gap-2.5 text-sm font-medium ${
            toast.type === 'success'
              ? 'bg-white dark:bg-slate-900 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
              : 'bg-white dark:bg-slate-900 border-red-200 dark:border-red-800 text-red-700 dark:text-red-300'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
          )}
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PortalProvider>
        <PortalShell />
      </PortalProvider>
    </ErrorBoundary>
  );
}
