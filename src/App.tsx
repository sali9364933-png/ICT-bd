import React, { Suspense, lazy } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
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
  const { route, settings, language, isStaff, toast } = usePortal();
  const bn = language === 'bn';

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
      <Header />

      {settings.maintenanceMode && !isStaff && (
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

      <Footer />
      <AiAssistantWidget />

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
