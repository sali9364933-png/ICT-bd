import React, { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Bot,
  Check,
  Copy,
  Database,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileSpreadsheet,
  FileText,
  FolderKanban,
  Globe,
  Image as ImageIcon,
  KeyRound,
  Layers,
  LayoutDashboard,
  Lock,
  LogIn,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { BANGLADESH_DISTRICTS, NATIONAL_STATS_CHART_DATA } from '../data/seedData';
import {
  AiKnowledgeItem,
  ApplicationStatus,
  BulkDeletableKind,
  DigitalService,
  IctProject,
  NewsCategory,
  NewsNotice,
  ServiceApplication,
  StartupEntry,
  TrainingProgram,
  UploadedDocument,
  UserRole,
  WebsiteSettings,
} from '../types/portal';
import { OfficialApplicationViewModal } from '../components/OfficialApplicationViewModal';

type AdminSection =
  | 'overview'
  | 'settings'
  | 'cms'
  | 'services'
  | 'projects'
  | 'ai'
  | 'users';

const ALL_ROLES: UserRole[] = [
  'CITIZEN',
  'SUPER_ADMIN',
  'WEBSITE_ADMIN',
  'CONTENT_MANAGER',
  'SERVICE_MANAGER',
  'PROJECT_MANAGER',
  'AI_MANAGER',
  'APPLICATION_REVIEWER',
];

export function AdminCenterPage() {
  const {
    language,
    authReady,
    isAuthenticated,
    authMode,
    user,
    userProfile,
    isStaff,
    isSuperAdmin,
    hasRole,
    signInWithGoogle,
    signInWithAdminCredentials,
    credentialAdmins,
    loadingCredentialAdmins,
    createCredentialAdmin,
    updateCredentialAdmin,
    deleteCredentialAdmin,
    uploadedFiles,
    loadingUploadedFiles,
    uploadAdminFile,
    deleteAdminFile,
    settings,
    updateWebsiteSettings,
    services,
    saveService,
    deleteService,
    projects,
    saveProject,
    deleteProject,
    news,
    saveNews,
    deleteNews,
    startups,
    saveStartup,
    deleteStartup,
    trainingPrograms,
    saveTrainingProgram,
    deleteTrainingProgram,
    knowledgeBase,
    saveKnowledgeItem,
    deleteKnowledgeItem,
    documents,
    saveDocumentMeta,
    deleteDocumentMeta,
    allApplications,
    updateApplicationStatus,
    deleteApplication,
    bulkDeleteAdminItems,
    allUsers,
    updateUserRoleStatus,
    aiLogs,
    auditLogs,
    seedDemoCatalogToFirestore,
    navigate,
    signOutUser,
    showToast,
  } = usePortal();

  const bn = language === 'bn';
  const [section, setSection] = useState<AdminSection>('overview');
  const [syncingDemo, setSyncingDemo] = useState(false);

  // Admin credential login gate state
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Add new credentialed admin state
  const [newAdminUsername, setNewAdminUsername] = useState('');
  const [newAdminDisplayName, setNewAdminDisplayName] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<Exclude<UserRole, 'CITIZEN'>>('WEBSITE_ADMIN');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [showNewAdminPassword, setShowNewAdminPassword] = useState(false);
  const [creatingAdmin, setCreatingAdmin] = useState(false);
  const [createAdminError, setCreateAdminError] = useState('');
  const [lastCreatedAdminInfo, setLastCreatedAdminInfo] = useState<{
    username: string;
    password: string;
    role: string;
  } | null>(null);
  const [copiedCreds, setCopiedCreds] = useState(false);
  const [resettingAdminId, setResettingAdminId] = useState<string | null>(null);
  const [resetPasswordValue, setResetPasswordValue] = useState('');
  const [savingReset, setSavingReset] = useState(false);
  const [confirmDeleteAdminId, setConfirmDeleteAdminId] = useState<string | null>(null);

  // Settings form state
  const [settingsDraft, setSettingsDraft] = useState<WebsiteSettings>(settings);
  const [savingSettings, setSavingSettings] = useState(false);
  const hasUnsavedSettings = useMemo(
    () => JSON.stringify(settingsDraft) !== JSON.stringify(settings),
    [settingsDraft, settings]
  );

  useEffect(() => {
    setSettingsDraft(settings);
  }, [settings]);

  // CMS sub-tab
  const [cmsTab, setCmsTab] = useState<'news' | 'startups' | 'training' | 'documents' | 'files'>('news');
  const [uploadingFile, setUploadingFile] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [copiedFileUrl, setCopiedFileUrl] = useState<string | null>(null);

  // Quick search & Bulk multi-select state
  const [listSearch, setListSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);
  const [bulkDeleting, setBulkDeleting] = useState(false);

  const emptyNewsDraft = (): NewsNotice => ({
    id: '',
    category: 'news',
    titleBn: '',
    titleEn: '',
    summaryBn: '',
    summaryEn: '',
    publishDate: new Date().toISOString().slice(0, 10),
    referenceCode: '',
    imageUrl: '',
    isPublished: true,
  });

  const [newsDraft, setNewsDraft] = useState<NewsNotice>(emptyNewsDraft);

  const [startupDraft, setStartupDraft] = useState<StartupEntry>({
    id: '',
    name: '',
    sectorBn: '',
    sectorEn: '',
    stage: 'Early Stage',
    district: 'Dhaka',
    descriptionBn: '',
    descriptionEn: '',
    isPublished: true,
  });

  const [trainingDraft, setTrainingDraft] = useState<TrainingProgram>({
    id: '',
    type: 'course',
    titleBn: '',
    titleEn: '',
    provider: 'ICT Division Training Lab',
    duration: '8 Weeks',
    deadline: '2026-08-30',
    descriptionBn: '',
    descriptionEn: '',
    isPublished: true,
  });

  const [docDraft, setDocDraft] = useState<UploadedDocument>({
    id: '',
    titleBn: '',
    titleEn: '',
    category: 'Policy / Guideline',
    fileType: 'PDF',
    fileSizeLabel: '1.2 MB',
    summary: '',
    uploadedByUid: user?.uid || 'admin',
    isPublic: true,
  });

  // Services & Applications sub-tab
  const [serviceSubTab, setServiceSubTab] = useState<'applications' | 'catalog'>('applications');
  const [appStatusFilter, setAppStatusFilter] = useState<'all' | ApplicationStatus>('all');
  const [appSearch, setAppSearch] = useState('');
  const [reviewingAppId, setReviewingAppId] = useState<string | null>(null);
  const [reviewStatus, setReviewStatus] = useState<ApplicationStatus>('under_review');
  const [reviewNotes, setReviewNotes] = useState('');
  const [viewingApp, setViewingApp] = useState<ServiceApplication | null>(null);

  const [serviceDraft, setServiceDraft] = useState<DigitalService>({
    id: '',
    titleBn: '',
    titleEn: '',
    category: 'grant',
    descriptionBn: '',
    descriptionEn: '',
    eligibilityBn: '',
    eligibilityEn: '',
    requiredDocs: ['National ID / Student ID'],
    serviceMode: 'simulated',
    isPublished: true,
    acceptingApplications: true,
  });
  const [serviceDocsInput, setServiceDocsInput] = useState('National ID / Student ID');

  // Project draft
  const [projectDraft, setProjectDraft] = useState<IctProject>({
    id: '',
    titleBn: '',
    titleEn: '',
    descriptionBn: '',
    descriptionEn: '',
    organizationBn: 'তথ্য ও যোগাযোগ প্রযুক্তি বিভাগ',
    organizationEn: 'ICT Division',
    directorLabel: 'Project Director Desk',
    startDate: '2026-01-01',
    completionDate: '2027-12-31',
    budgetLabel: 'Estimated Allocation',
    progress: 35,
    status: 'ongoing',
    district: 'Dhaka',
    isDemo: true,
    isPublished: true,
  });

  // AI sub-tab & KB draft
  const [aiTab, setAiTab] = useState<'settings' | 'kb' | 'logs'>('kb');
  const [kbDraft, setKbDraft] = useState<AiKnowledgeItem>({
    id: '',
    title: '',
    category: 'E-Services',
    contentBn: '',
    contentEn: '',
    sourceLabel: 'Portal Knowledge Base',
    sourceUrl: '',
    isApproved: true,
  });

  // Users filter
  const [userSearch, setUserSearch] = useState('');

  // Confirm delete inline ID
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const canOverview = isStaff;
  const canSettings = hasRole(['SUPER_ADMIN', 'WEBSITE_ADMIN']);
  const canCms = hasRole(['SUPER_ADMIN', 'WEBSITE_ADMIN', 'CONTENT_MANAGER']);
  const canServices = hasRole(['SUPER_ADMIN', 'SERVICE_MANAGER', 'APPLICATION_REVIEWER']);
  const canManageCatalog = hasRole(['SUPER_ADMIN', 'SERVICE_MANAGER']);
  const canProjects = hasRole(['SUPER_ADMIN', 'WEBSITE_ADMIN', 'PROJECT_MANAGER']);
  const canAi = hasRole(['SUPER_ADMIN', 'WEBSITE_ADMIN', 'AI_MANAGER', 'CONTENT_MANAGER']);
  const canUsers = isSuperAdmin || hasRole(['SUPER_ADMIN']);

  useEffect(() => {
    setSelectedIds([]);
    setConfirmBulkDelete(false);
    setConfirmDeleteId(null);
    setConfirmDeleteAdminId(null);
    setResettingAdminId(null);
    setResetPasswordValue('');
    setReviewingAppId(null);
    setViewingApp(null);
    setCreateAdminError('');
    setListSearch('');
  }, [section, cmsTab, serviceSubTab, aiTab]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        if ((section === 'settings' && canSettings) || (section === 'ai' && aiTab === 'settings' && canAi)) {
          e.preventDefault();
          if (!savingSettings) {
            setSavingSettings(true);
            updateWebsiteSettings(settingsDraft).finally(() => setSavingSettings(false));
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [section, aiTab, canSettings, canAi, settingsDraft, savingSettings, updateWebsiteSettings]);

  const toggleSelectId = (id: string) => {
    setConfirmBulkDelete(false);
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const renderBulkBar = (kind: BulkDeletableKind, visibleIds: string[], placeholderBn: string, placeholderEn: string) => {
    const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 flex-1 min-w-0 w-full sm:w-auto sm:min-w-[200px]">
          <button
            type="button"
            onClick={() => {
              setConfirmBulkDelete(false);
              if (allSelected) {
                setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
              } else {
                setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
              }
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0"
          >
            <input
              type="checkbox"
              readOnly
              checked={allSelected}
              className="rounded border-slate-300 text-[#006A4E] pointer-events-none"
            />
            <span>{bn ? 'সব নির্বাচন' : 'Select All'}</span>
          </button>
          <div className="relative flex-1 min-w-0">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={listSearch}
              onChange={(e) => setListSearch(e.target.value)}
              placeholder={bn ? placeholderBn : placeholderEn}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-8 pr-7 py-1.5 text-xs"
            />
            {listSearch && (
              <button
                type="button"
                onClick={() => setListSearch('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {selectedIds.length > 0 && (
          <div className="flex items-center gap-1.5">
            {confirmBulkDelete ? (
              <>
                <button
                  type="button"
                  disabled={bulkDeleting}
                  onClick={async () => {
                    setBulkDeleting(true);
                    try {
                      await bulkDeleteAdminItems(kind, selectedIds);
                      setSelectedIds([]);
                      setConfirmBulkDelete(false);
                    } finally {
                      setBulkDeleting(false);
                    }
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-60"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {bulkDeleting
                    ? bn ? 'মুছছে...' : 'Deleting...'
                    : bn ? `নিশ্চিত ${selectedIds.length}টি মুছুন` : `Confirm Delete (${selectedIds.length})`}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmBulkDelete(false)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs"
                >
                  {bn ? 'বাতিল' : 'Cancel'}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmBulkDelete(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900/60 text-xs font-semibold hover:bg-red-100"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {bn ? `নির্বাচিত (${selectedIds.length}) মুছুন` : `Delete Selected (${selectedIds.length})`}
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderInlineDelete = (id: string, onConfirm: () => void | Promise<void>) =>
    confirmDeleteId === id ? (
      <div className="inline-flex items-center gap-1">
        <button
          type="button"
          onClick={async () => {
            await onConfirm();
            setConfirmDeleteId(null);
          }}
          className="px-2 py-1 rounded bg-red-600 text-white text-[11px] font-semibold hover:bg-red-700"
        >
          {bn ? 'মুছুন' : 'Delete'}
        </button>
        <button
          type="button"
          onClick={() => setConfirmDeleteId(null)}
          className="px-2 py-1 rounded border border-slate-300 dark:border-slate-700 text-[11px]"
        >
          {bn ? 'না' : 'Cancel'}
        </button>
      </div>
    ) : (
      <button
        type="button"
        onClick={() => setConfirmDeleteId(id)}
        aria-label="Delete item"
        className="p-1.5 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    );

  const appStatusChart = useMemo(() => {
    const counts: Record<ApplicationStatus, number> = {
      submitted: 0,
      under_review: 0,
      info_requested: 0,
      approved: 0,
      rejected: 0,
    };
    allApplications.forEach((a) => {
      counts[a.status] = (counts[a.status] || 0) + 1;
    });
    return [
      { name: bn ? 'জমা' : 'Submitted', value: counts.submitted, color: '#64748b' },
      { name: bn ? 'পর্যালোচনা' : 'Review', value: counts.under_review, color: '#0284c7' },
      { name: bn ? 'তথ্য প্রয়োজন' : 'Info Req', value: counts.info_requested, color: '#d97706' },
      { name: bn ? 'অনুমোদিত' : 'Approved', value: counts.approved, color: '#006A4E' },
      { name: bn ? 'প্রত্যাখ্যাত' : 'Rejected', value: counts.rejected, color: '#dc2626' },
    ];
  }, [allApplications, bn]);

  const filteredApps = useMemo(() => {
    const q = appSearch.trim().toLowerCase();
    return allApplications.filter((a) => {
      if (appStatusFilter !== 'all' && a.status !== appStatusFilter) return false;
      if (!q) return true;
      return (
        a.trackingCode.toLowerCase().includes(q) ||
        a.applicantName.toLowerCase().includes(q) ||
        (a.applicantNameBn || '').toLowerCase().includes(q) ||
        (a.nidNumber || '').toLowerCase().includes(q) ||
        (a.applicantPhone || '').toLowerCase().includes(q) ||
        a.applicantEmail.toLowerCase().includes(q) ||
        a.serviceTitleEn.toLowerCase().includes(q) ||
        a.serviceTitleBn.toLowerCase().includes(q)
      );
    });
  }, [allApplications, appStatusFilter, appSearch]);

  const filteredUsers = useMemo(() => {
    const credUids = new Set(credentialAdmins.map((c) => c.uid));
    const googleUsers = allUsers.filter((u) => !credUids.has(u.uid));
    const q = userSearch.trim().toLowerCase();
    if (!q) return googleUsers;
    return googleUsers.filter(
      (u) =>
        u.email.toLowerCase().includes(q) ||
        u.displayName.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
    );
  }, [allUsers, credentialAdmins, userSearch]);

  const handleExportApplicationsCsv = () => {
    const headers = [
      'TrackingCode',
      'ApplicationDate',
      'ServiceEn',
      'Subject',
      'ApplicantNameEn',
      'ApplicantNameBn',
      'FatherName',
      'MotherName',
      'DateOfBirth',
      'NID',
      'Phone',
      'ApplicantEmail',
      'Division',
      'District',
      'Upazila',
      'Organization',
      'ChallanNo',
      'EnclosedDocsCount',
      'Status',
      'ReviewedBy',
    ];
    const escapeCsv = (val: string) => `"${String(val || '').replace(/"/g, '""')}"`;
    const rows = filteredApps.map((a) =>
      [
        a.trackingCode,
        a.applicationDate || '',
        a.serviceTitleEn,
        a.applicationSubject || '',
        a.applicantName,
        a.applicantNameBn || '',
        a.fatherName || '',
        a.motherName || '',
        a.dateOfBirth || '',
        a.nidNumber || '',
        a.applicantPhone || '',
        a.applicantEmail,
        a.division || '',
        a.district,
        a.upazila || '',
        a.organization || '',
        a.challanNumber || '',
        String(a.enclosedDocs?.length || 0),
        a.status,
        a.reviewedBy || '',
      ]
        .map(escapeCsv)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ict-applications-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!authReady) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-slate-600 dark:text-slate-300">
        {bn ? 'অ্যাডমিন সেশন যাচাই হচ্ছে...' : 'Verifying admin session...'}
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="max-w-lg mx-auto px-4 py-14">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 sm:p-8 shadow-sm space-y-6">
          <div className="text-center">
            <Lock className="w-11 h-11 mx-auto text-[#006A4E] mb-3" />
            <h1 className="text-2xl font-bold text-[#102A43] dark:text-white">
              {bn ? 'অ্যাডমিন কন্ট্রোল সেন্টার' : 'Admin Control Center'}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
              {bn
                ? 'অ্যাডমিন ইউজারনেম ও পাসওয়ার্ড অথবা অনুমোদিত গুগল অ্যাকাউন্ট দিয়ে প্রবেশ করুন।'
                : 'Sign in with your Admin username & password or an authorized Google account.'}
            </p>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setLoginError('');
              setLoggingIn(true);
              try {
                await signInWithAdminCredentials(loginUsername.trim(), loginPassword);
                setLoginPassword('');
              } catch (err: unknown) {
                setLoginError(err instanceof Error ? err.message : 'Login failed.');
              } finally {
                setLoggingIn(false);
              }
            }}
            className="space-y-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-[#006A4E] dark:text-emerald-400">
              <KeyRound className="w-4 h-4" />
              <span>{bn ? 'ইউজারনেম ও পাসওয়ার্ড লগইন' : 'Username & Password Sign-In'}</span>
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
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                placeholder={bn ? 'ইউজারনেম লিখুন' : 'Enter admin username'}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {bn ? 'পাসওয়ার্ড' : 'Password'}
              </label>
              <div className="relative">
                <input
                  type={showLoginPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 pr-9 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword((v) => !v)}
                  aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#102A43] text-white text-sm font-semibold hover:bg-[#0b1f33] disabled:opacity-60"
            >
              <KeyRound className="w-4 h-4" />
              {loggingIn
                ? bn
                  ? 'যাচাই হচ্ছে...'
                  : 'Signing in...'
                : bn
                ? 'অ্যাডমিন লগইন করুন'
                : 'Sign In with Username'}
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
            onClick={signInWithGoogle}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#006A4E] text-white text-sm font-semibold hover:bg-[#00553e]"
          >
            <LogIn className="w-4 h-4" />
            {bn ? 'গুগল দিয়ে সাইন-ইন করুন' : 'Sign In with Google'}
          </button>

          <div className="pt-1 text-center">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="text-xs font-medium text-slate-500 hover:text-[#006A4E] dark:text-slate-400 dark:hover:text-emerald-400 hover:underline"
            >
              {bn ? '← মূল ওয়েবসাইটে ফিরে যান' : '← Back to Public Website'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isStaff) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="rounded-xl border border-red-200 dark:border-red-900/60 bg-white dark:bg-slate-900 p-8 text-center space-y-4">
          <ShieldCheck className="w-12 h-12 mx-auto text-red-600" />
          <h1 className="text-xl font-bold text-[#102A43] dark:text-white">
            {bn ? 'প্রবেশাধিকার সীমিত' : 'Staff Access Required'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {bn
              ? `বর্তমান অ্যাকাউন্ট (${userProfile?.email || user?.email || ''}) একজন সাধারণ নাগরিক (CITIZEN) হিসেবে নিবন্ধিত। অ্যাডমিন প্যানেলে প্রবেশের জন্য সুপার অ্যাডমিন কর্তৃক ভূমিকা নির্ধারণ প্রয়োজন।`
              : `Account (${userProfile?.email || user?.email || ''}) is currently assigned role "${userProfile?.role || 'CITIZEN'}". Contact a Super Admin to assign an administrative role.`}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={signOutUser}
              className="px-4 py-2 rounded-lg bg-[#102A43] text-white text-xs font-semibold hover:bg-[#0b1f33]"
            >
              {bn ? 'সাইন-আউট করে অ্যাডমিন দিয়ে লগইন করুন' : 'Sign Out & Switch Account'}
            </button>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              {bn ? 'মূল ওয়েবসাইটে ফিরে যান' : 'Back to Public Website'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const navItems: { id: AdminSection; labelBn: string; labelEn: string; icon: React.ComponentType<{ className?: string }>; allowed: boolean }[] = [
    { id: 'overview', labelBn: 'ওভারভিউ ও বিশ্লেষণ', labelEn: 'Overview & Analytics', icon: LayoutDashboard, allowed: canOverview },
    { id: 'settings', labelBn: 'ওয়েবসাইট ও ডেভেলপার তথ্য', labelEn: 'Website & Developer Info', icon: Globe, allowed: canSettings },
    { id: 'cms', labelBn: 'কনটেন্ট ও মিডিয়া (CMS)', labelEn: 'Content & Media (CMS)', icon: Layers, allowed: canCms },
    { id: 'services', labelBn: 'ই-সেবা ও আবেদন', labelEn: 'E-Services & Applications', icon: FileSpreadsheet, allowed: canServices },
    { id: 'projects', labelBn: 'প্রকল্প ব্যবস্থাপনা', labelEn: 'Projects Management', icon: FolderKanban, allowed: canProjects },
    { id: 'ai', labelBn: 'AI ও নলেজ বেস', labelEn: 'AI & Knowledge Base', icon: Bot, allowed: canAi },
    { id: 'users', labelBn: 'অ্যাডমিন ও ব্যবহারকারী (RBAC)', labelEn: 'Admins & RBAC Roles', icon: Users, allowed: canUsers },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Top Bar */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-[#102A43] dark:text-white">
            {bn ? 'কেন্দ্রীয় অ্যাডমিন কন্ট্রোল সেন্টার' : 'Central Admin Control Center'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
            {userProfile?.displayName || user?.email} ({userProfile?.email || user?.email}) ·{' '}
            {bn ? 'সক্রিয় ভূমিকা' : 'Active Role'}:{' '}
            <span className="font-semibold text-[#006A4E] dark:text-[#6ee7b7]">
              {isSuperAdmin ? 'SUPER_ADMIN' : userProfile?.role}
            </span>
          </p>
        </div>
        {authMode === 'firebase' && (
          <button
            type="button"
            disabled={syncingDemo}
            onClick={async () => {
              setSyncingDemo(true);
              try {
                await seedDemoCatalogToFirestore();
              } catch (err: unknown) {
                showToast('error', err instanceof Error ? err.message : (bn ? 'সিঙ্ক ব্যর্থ হয়েছে।' : 'Sync failed.'));
              } finally {
                setSyncingDemo(false);
              }
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#006A4E] text-[#006A4E] dark:text-[#6ee7b7] dark:border-[#6ee7b7]/50 text-xs font-semibold hover:bg-[#DCEFE5]/50 dark:hover:bg-[#006A4E]/20 disabled:opacity-60"
          >
            <Database className="w-4 h-4" />
            {syncingDemo
              ? bn
                ? 'সিঙ্ক হচ্ছে...'
                : 'Syncing...'
              : bn
              ? 'ক্যাটালগ Firestore-এ সিঙ্ক করুন'
              : 'Sync Catalog to Firestore'}
          </button>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar */}
        <aside className="lg:w-64 shrink-0">
          <nav className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2 space-y-1">
            {navItems
              .filter((item) => item.allowed)
              .map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSection(item.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-left transition-colors ${
                      active
                        ? 'bg-[#006A4E] text-white'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{bn ? item.labelBn : item.labelEn}</span>
                  </button>
                );
              })}
          </nav>
        </aside>

        {/* Main Workspace */}
        <div className="flex-1 min-w-0 space-y-6">
          {/* 1. OVERVIEW */}
          {section === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {[
                  { labelBn: 'ই-সেবা', labelEn: 'E-Services', val: services.length },
                  { labelBn: 'আবেদন কিউ', labelEn: 'Applications', val: allApplications.length },
                  { labelBn: 'প্রকল্প', labelEn: 'Projects', val: projects.length },
                  { labelBn: 'নিবন্ধিত ব্যবহারকারী', labelEn: 'Users', val: allUsers.length },
                  { labelBn: 'AI প্রশ্ন লগ', labelEn: 'AI Logs', val: aiLogs.length },
                ].map((k) => (
                  <div
                    key={k.labelEn}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4"
                  >
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {bn ? k.labelBn : k.labelEn}
                    </p>
                    <p className="mt-1 text-2xl font-bold tabular-nums text-[#102A43] dark:text-white">
                      {k.val}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="min-w-0 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-bold text-[#102A43] dark:text-white">
                      {bn ? 'আবেদনের অবস্থা বিভাজন (লাইভ)' : 'Application Status Breakdown (Live)'}
                    </h2>
                  </div>
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={appStatusChart}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={72}
                          label
                        >
                          {appStatusChart.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="min-w-0 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-bold text-[#102A43] dark:text-white">
                      {bn ? 'বার্ষিক আইসিটি প্রবৃদ্ধি সূচক' : 'Annual ICT Growth Metrics'}
                    </h2>
                  </div>
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={NATIONAL_STATS_CHART_DATA}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="year" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Bar dataKey="projects" name={bn ? 'প্রকল্প' : 'Projects'} fill="#006A4E" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="traineesK" name={bn ? 'প্রশিক্ষণার্থী (হাজার)' : 'Trainees (K)'} fill="#F4C542" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Recent Audit Logs */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                <h2 className="text-sm font-bold text-[#102A43] dark:text-white mb-3">
                  {bn ? 'সাম্প্রতিক অডিট লগ' : 'Recent Admin Audit Logs'}
                </h2>
                {auditLogs.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    {bn ? 'এখনো কোনো অডিট লগ রেকর্ড নেই।' : 'No audit log entries recorded yet.'}
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                        <tr>
                          <th className="py-2 pr-3">{bn ? 'কার্যক্রম' : 'Action'}</th>
                          <th className="py-2 pr-3">{bn ? 'অ্যাডমিন' : 'Actor'}</th>
                          <th className="py-2 pr-3">{bn ? 'টার্গেট' : 'Target'}</th>
                          <th className="py-2">{bn ? 'বিস্তারিত' : 'Details'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {auditLogs.slice(0, 10).map((log) => (
                          <tr key={log.id}>
                            <td className="py-2 pr-3 font-mono font-semibold text-[#006A4E] dark:text-[#6ee7b7]">
                              {log.action}
                            </td>
                            <td className="py-2 pr-3 text-slate-700 dark:text-slate-300">{log.actorEmail}</td>
                            <td className="py-2 pr-3 text-slate-500">
                              {log.targetCollection}/{log.targetId}
                            </td>
                            <td className="py-2 text-slate-500 truncate max-w-xs">{log.details || '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 2. WEBSITE SETTINGS & DEVELOPER INFO */}
          {section === 'settings' && canSettings && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setSavingSettings(true);
                try {
                  await updateWebsiteSettings(settingsDraft);
                } finally {
                  setSavingSettings(false);
                }
              }}
              className="space-y-6"
            >
              <div className="sticky top-2 z-20 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 backdrop-blur px-4 py-3 shadow-sm flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      hasUnsavedSettings ? 'bg-amber-500' : 'bg-emerald-500'
                    }`}
                  />
                  <span className="font-semibold text-[#102A43] dark:text-white">
                    {hasUnsavedSettings
                      ? bn
                        ? 'অসংরক্ষিত পরিবর্তন রয়েছে — দ্রুত সেভ করুন'
                        : 'Unsaved changes ready to save'
                      : bn
                      ? 'সব পরিবর্তন সংরক্ষিত আছে (শর্টকাট: Ctrl+S)'
                      : 'All settings saved (Shortcut: Ctrl+S)'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {hasUnsavedSettings && (
                    <button
                      type="button"
                      onClick={() => setSettingsDraft(settings)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      {bn ? 'রিসেট' : 'Discard'}
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#006A4E] text-white text-xs font-semibold hover:bg-[#00553e] disabled:opacity-60"
                  >
                    <Save className="w-3.5 h-3.5" />
                    {savingSettings
                      ? bn ? 'সংরক্ষণ হচ্ছে...' : 'Saving...'
                      : bn ? 'দ্রুত সেভ করুন' : 'Quick Save'}
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-[#102A43] dark:text-white">
                    {bn ? 'গ্লোবাল ওয়েবসাইট কনফিগারেশন' : 'Global Website Configuration'}
                  </h2>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settingsDraft.maintenanceMode}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, maintenanceMode: e.target.checked }))
                      }
                      className="rounded border-slate-300 text-[#006A4E]"
                    />
                    {bn ? 'রক্ষণাবেক্ষণ মোড (Maintenance Mode)' : 'Maintenance Mode'}
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1">Site Name (Bangla)</label>
                    <input
                      type="text"
                      value={settingsDraft.siteNameBn}
                      onChange={(e) => setSettingsDraft((p) => ({ ...p, siteNameBn: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Site Name (English)</label>
                    <input
                      type="text"
                      value={settingsDraft.siteNameEn}
                      onChange={(e) => setSettingsDraft((p) => ({ ...p, siteNameEn: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Tagline (Bangla)</label>
                    <input
                      type="text"
                      value={settingsDraft.taglineBn}
                      onChange={(e) => setSettingsDraft((p) => ({ ...p, taglineBn: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Tagline (English)</label>
                    <input
                      type="text"
                      value={settingsDraft.taglineEn}
                      onChange={(e) => setSettingsDraft((p) => ({ ...p, taglineEn: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Contact Email</label>
                    <input
                      type="email"
                      value={settingsDraft.contactEmail}
                      onChange={(e) => setSettingsDraft((p) => ({ ...p, contactEmail: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Contact Phone</label>
                    <input
                      type="text"
                      value={settingsDraft.contactPhone}
                      onChange={(e) => setSettingsDraft((p) => ({ ...p, contactPhone: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Primary Color</label>
                    <input
                      type="color"
                      value={settingsDraft.primaryColor}
                      onChange={(e) => setSettingsDraft((p) => ({ ...p, primaryColor: e.target.value }))}
                      className="h-10 w-24 rounded border border-slate-300 dark:border-slate-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Accent Color</label>
                    <input
                      type="color"
                      value={settingsDraft.accentColor}
                      onChange={(e) => setSettingsDraft((p) => ({ ...p, accentColor: e.target.value }))}
                      className="h-10 w-24 rounded border border-slate-300 dark:border-slate-700"
                    />
                  </div>
                </div>
              </div>

              {/* Dynamic Developer Info (also powers AI Assistant RAG dynamically) */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
                <h2 className="text-lg font-bold text-[#102A43] dark:text-white">
                  {bn ? 'ডেভেলপার ও এজেন্সি তথ্য (AI ও ফুটারে গতিশীলভাবে ব্যবহৃত)' : 'Developer & Agency Metadata (Dynamic for Footer & AI)'}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1">Developer Name</label>
                    <input
                      type="text"
                      value={settingsDraft.developerName}
                      onChange={(e) => setSettingsDraft((p) => ({ ...p, developerName: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Agency Name</label>
                    <input
                      type="text"
                      value={settingsDraft.agencyName}
                      onChange={(e) => setSettingsDraft((p) => ({ ...p, agencyName: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Developer Description (Bangla)</label>
                    <textarea
                      rows={2}
                      value={settingsDraft.developerDescriptionBn}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, developerDescriptionBn: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Developer Description (English)</label>
                    <textarea
                      rows={2}
                      value={settingsDraft.developerDescriptionEn}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, developerDescriptionEn: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Creation Date</label>
                    <input
                      type="text"
                      value={settingsDraft.websiteCreationDate}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, websiteCreationDate: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Developer Contact / Portfolio</label>
                    <input
                      type="text"
                      value={settingsDraft.developerContact}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, developerContact: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Footer Credit (Bangla)</label>
                    <input
                      type="text"
                      value={settingsDraft.footerCreditBn}
                      onChange={(e) => setSettingsDraft((p) => ({ ...p, footerCreditBn: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Footer Credit (English)</label>
                    <input
                      type="text"
                      value={settingsDraft.footerCreditEn}
                      onChange={(e) => setSettingsDraft((p) => ({ ...p, footerCreditEn: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingSettings}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#006A4E] text-white text-sm font-semibold hover:bg-[#00553e] disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  {savingSettings ? (bn ? 'সংরক্ষণ হচ্ছে...' : 'Saving...') : bn ? 'সেটিংস সংরক্ষণ করুন' : 'Save Settings'}
                </button>
              </div>
            </form>
          )}

          {/* 3. CMS */}
          {section === 'cms' && canCms && (
            <div className="space-y-5">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'news', labelBn: `সংবাদ ও বিজ্ঞপ্তি (${news.length})`, labelEn: `News & Notices (${news.length})` },
                    { id: 'startups', labelBn: `স্টার্টআপ (${startups.length})`, labelEn: `Startups (${startups.length})` },
                    { id: 'training', labelBn: `প্রশিক্ষণ ও বৃত্তি (${trainingPrograms.length})`, labelEn: `Training (${trainingPrograms.length})` },
                    { id: 'documents', labelBn: `পাবলিক ডকুমেন্টস (${documents.length})`, labelEn: `Documents (${documents.length})` },
                    { id: 'files', labelBn: `ফাইল ও মিডিয়া আপলোড (${uploadedFiles.length})`, labelEn: `Media & Files (${uploadedFiles.length})` },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setCmsTab(t.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold ${
                      cmsTab === t.id
                        ? 'bg-[#006A4E] text-white'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {bn ? t.labelBn : t.labelEn}
                  </button>
                ))}
              </div>

              {cmsTab === 'news' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      await saveNews(newsDraft);
                      setNewsDraft(emptyNewsDraft());
                    }}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 h-fit"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#102A43] dark:text-white">
                        {newsDraft.id ? (bn ? 'বিজ্ঞপ্তি সম্পাদনা' : 'Edit Notice') : bn ? 'নতুন বিজ্ঞপ্তি/নীতিমালা' : 'Publish News / Policy'}
                      </h3>
                      {newsDraft.id && (
                        <button
                          type="button"
                          onClick={() => setNewsDraft(emptyNewsDraft())}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-300 dark:border-slate-700 text-[11px] hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <RotateCcw className="w-3 h-3" />
                          {bn ? 'নতুন' : 'Clear'}
                        </button>
                      )}
                    </div>
                    <select
                      value={newsDraft.category}
                      onChange={(e) => setNewsDraft((p) => ({ ...p, category: e.target.value as NewsCategory }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    >
                      {(['news', 'notice', 'order', 'recruitment', 'tender', 'press', 'event', 'publication', 'policy'] as NewsCategory[]).map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <input
                      type="text"
                      required
                      placeholder="Title (Bangla)"
                      value={newsDraft.titleBn}
                      onChange={(e) => setNewsDraft((p) => ({ ...p, titleBn: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Title (English)"
                      value={newsDraft.titleEn}
                      onChange={(e) => setNewsDraft((p) => ({ ...p, titleEn: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                    <textarea
                      rows={2}
                      required
                      placeholder="Summary (Bangla)"
                      value={newsDraft.summaryBn}
                      onChange={(e) => setNewsDraft((p) => ({ ...p, summaryBn: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                    <textarea
                      rows={2}
                      required
                      placeholder="Summary (English)"
                      value={newsDraft.summaryEn}
                      onChange={(e) => setNewsDraft((p) => ({ ...p, summaryEn: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />

                    {/* Cover Image Upload */}
                    <div className="rounded-lg border border-dashed border-slate-300 dark:border-slate-700 p-3 space-y-2 bg-slate-50/70 dark:bg-slate-950/60">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                          <ImageIcon className="w-3.5 h-3.5 text-[#006A4E]" />
                          {bn ? 'কভার ছবি আপলোড (ঐচ্ছিক)' : 'Cover Image (Optional)'}
                        </span>
                        <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#102A43] text-white text-[11px] font-semibold cursor-pointer hover:bg-slate-800">
                          <Upload className="w-3 h-3" />
                          <span>{uploadingFile ? (bn ? 'আপলোড হচ্ছে...' : 'Uploading...') : bn ? 'ছবি আপলোড' : 'Upload Photo'}</span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            disabled={uploadingFile}
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              e.target.value = '';
                              if (!file) return;
                              setUploadingFile(true);
                              try {
                                const asset = await uploadAdminFile(file);
                                setNewsDraft((p) => ({ ...p, imageUrl: asset.url }));
                              } finally {
                                setUploadingFile(false);
                              }
                            }}
                          />
                        </label>
                      </div>
                      <input
                        type="text"
                        placeholder={bn ? 'অথবা ছবির URL পেস্ট করুন...' : 'Or paste image URL...'}
                        value={newsDraft.imageUrl || ''}
                        onChange={(e) => setNewsDraft((p) => ({ ...p, imageUrl: e.target.value }))}
                        className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                      />
                      {newsDraft.imageUrl && (
                        <div className="relative rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 h-28 bg-slate-100">
                          <img src={newsDraft.imageUrl} alt="Cover preview" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => setNewsDraft((p) => ({ ...p, imageUrl: '' }))}
                            className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/70 text-white hover:bg-black"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="date"
                        value={newsDraft.publishDate}
                        onChange={(e) => setNewsDraft((p) => ({ ...p, publishDate: e.target.value }))}
                        className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
                      />
                      <label className="flex items-center gap-2 text-xs">
                        <input
                          type="checkbox"
                          checked={newsDraft.isPublished}
                          onChange={(e) => setNewsDraft((p) => ({ ...p, isPublished: e.target.checked }))}
                        />
                        {bn ? 'প্রকাশিত' : 'Published'}
                      </label>
                    </div>
                    <button
                      type="submit"
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#006A4E] text-white text-sm font-semibold hover:bg-[#00553e]"
                    >
                      <Save className="w-4 h-4" />
                      {newsDraft.id ? (bn ? 'পরিবর্তন সেভ করুন' : 'Save Changes') : bn ? 'সংরক্ষণ করুন' : 'Save Notice'}
                    </button>
                  </form>

                  <div className="lg:col-span-2 min-w-0 space-y-2.5">
                    {(() => {
                      const q = listSearch.trim().toLowerCase();
                      const filtered = news.filter(
                        (item) =>
                          !q ||
                          item.titleBn.toLowerCase().includes(q) ||
                          item.titleEn.toLowerCase().includes(q) ||
                          item.category.toLowerCase().includes(q)
                      );
                      return (
                        <>
                          {renderBulkBar('news', filtered.map((x) => x.id), 'সংবাদ বা বিজ্ঞপ্তি খুঁজুন...', 'Search notices...')}
                          {filtered.map((item) => (
                            <div
                              key={item.id}
                              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-start justify-between gap-3"
                            >
                              <div className="flex items-start gap-3 min-w-0">
                                <input
                                  type="checkbox"
                                  checked={selectedIds.includes(item.id)}
                                  onChange={() => toggleSelectId(item.id)}
                                  className="mt-1 rounded border-slate-300 text-[#006A4E]"
                                />
                                {item.imageUrl && (
                                  <img
                                    src={item.imageUrl}
                                    alt={item.titleEn}
                                    className="w-12 h-12 rounded-lg object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                                  />
                                )}
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                                    <span>{item.category.toUpperCase()}</span>
                                    <span>·</span>
                                    <span>{item.publishDate}</span>
                                    <button
                                      type="button"
                                      onClick={() => saveNews({ ...item, isPublished: !item.isPublished })}
                                      className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                                        item.isPublished
                                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                                      }`}
                                    >
                                      {item.isPublished ? (bn ? 'প্রকাশিত' : 'Published') : bn ? 'খসড়া' : 'Draft'}
                                    </button>
                                  </div>
                                  <h4 className="text-sm font-semibold text-[#102A43] dark:text-white mt-0.5 truncate">
                                    {bn ? item.titleBn : item.titleEn}
                                  </h4>
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => setNewsDraft(item)}
                                  className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 text-xs hover:bg-slate-50 dark:hover:bg-slate-800"
                                >
                                  {bn ? 'সম্পাদনা' : 'Edit'}
                                </button>
                                {renderInlineDelete(item.id, () => deleteNews(item.id))}
                              </div>
                            </div>
                          ))}
                        </>
                      );
                    })()}
                  </div>
                </div>
              )}

              {cmsTab === 'startups' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      await saveStartup(startupDraft);
                      setStartupDraft({
                        id: '',
                        name: '',
                        sectorBn: '',
                        sectorEn: '',
                        stage: 'Early Stage',
                        district: 'Dhaka',
                        descriptionBn: '',
                        descriptionEn: '',
                        isPublished: true,
                      });
                    }}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 h-fit"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#102A43] dark:text-white">
                        {startupDraft.id ? (bn ? 'স্টার্টআপ সম্পাদনা' : 'Edit Startup') : bn ? 'স্টার্টআপ যোগ করুন' : 'Add Startup'}
                      </h3>
                      {startupDraft.id && (
                        <button
                          type="button"
                          onClick={() =>
                            setStartupDraft({
                              id: '',
                              name: '',
                              sectorBn: '',
                              sectorEn: '',
                              stage: 'Early Stage',
                              district: 'Dhaka',
                              descriptionBn: '',
                              descriptionEn: '',
                              isPublished: true,
                            })
                          }
                          className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-300 dark:border-slate-700 text-[11px]"
                        >
                          <RotateCcw className="w-3 h-3" />
                          {bn ? 'নতুন' : 'Clear'}
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="Startup Name"
                      value={startupDraft.name}
                      onChange={(e) => setStartupDraft((p) => ({ ...p, name: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Sector (Bangla)"
                      value={startupDraft.sectorBn}
                      onChange={(e) => setStartupDraft((p) => ({ ...p, sectorBn: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Sector (English)"
                      value={startupDraft.sectorEn}
                      onChange={(e) => setStartupDraft((p) => ({ ...p, sectorEn: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                    <select
                      value={startupDraft.district}
                      onChange={(e) => setStartupDraft((p) => ({ ...p, district: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    >
                      {BANGLADESH_DISTRICTS.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                    <textarea
                      rows={2}
                      required
                      placeholder="Description (Bangla)"
                      value={startupDraft.descriptionBn}
                      onChange={(e) => setStartupDraft((p) => ({ ...p, descriptionBn: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                    <textarea
                      rows={2}
                      required
                      placeholder="Description (English)"
                      value={startupDraft.descriptionEn}
                      onChange={(e) => setStartupDraft((p) => ({ ...p, descriptionEn: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                    <label className="flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={startupDraft.isPublished}
                        onChange={(e) => setStartupDraft((p) => ({ ...p, isPublished: e.target.checked }))}
                      />
                      {bn ? 'প্রকাশিত' : 'Published'}
                    </label>
                    <button
                      type="submit"
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#006A4E] text-white text-sm font-semibold hover:bg-[#00553e]"
                    >
                      <Save className="w-4 h-4" />
                      {startupDraft.id ? (bn ? 'পরিবর্তন সেভ করুন' : 'Save Changes') : bn ? 'স্টার্টআপ সংরক্ষণ' : 'Save Startup'}
                    </button>
                  </form>
                  <div className="lg:col-span-2 min-w-0 space-y-2.5">
                    {(() => {
                      const q = listSearch.trim().toLowerCase();
                      const filtered = startups.filter(
                        (st) =>
                          !q ||
                          st.name.toLowerCase().includes(q) ||
                          st.sectorEn.toLowerCase().includes(q) ||
                          st.district.toLowerCase().includes(q)
                      );
                      return (
                        <>
                          {renderBulkBar('startups', filtered.map((x) => x.id), 'স্টার্টআপ খুঁজুন...', 'Search startups...')}
                          {filtered.map((st) => (
                            <div
                              key={st.id}
                              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-start justify-between gap-3"
                            >
                              <div className="flex items-start gap-3 min-w-0">
                                <input
                                  type="checkbox"
                                  checked={selectedIds.includes(st.id)}
                                  onChange={() => toggleSelectId(st.id)}
                                  className="mt-1 rounded border-slate-300 text-[#006A4E]"
                                />
                                <div>
                                  <h4 className="text-sm font-semibold text-[#102A43] dark:text-white">{st.name}</h4>
                                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                                    <span>{bn ? st.sectorBn : st.sectorEn} · {st.district} · {st.stage}</span>
                                    <button
                                      type="button"
                                      onClick={() => saveStartup({ ...st, isPublished: !st.isPublished })}
                                      className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                                        st.isPublished
                                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                                      }`}
                                    >
                                      {st.isPublished ? (bn ? 'প্রকাশিত' : 'Published') : bn ? 'লুকানো' : 'Hidden'}
                                    </button>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => setStartupDraft(st)}
                                  className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 text-xs hover:bg-slate-50 dark:hover:bg-slate-800"
                                >
                                  {bn ? 'সম্পাদনা' : 'Edit'}
                                </button>
                                {renderInlineDelete(st.id, () => deleteStartup(st.id))}
                              </div>
                            </div>
                          ))}
                        </>
                      );
                    })()}
                  </div>
                </div>
              )}

              {cmsTab === 'training' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      await saveTrainingProgram(trainingDraft);
                      setTrainingDraft({
                        id: '',
                        type: 'course',
                        titleBn: '',
                        titleEn: '',
                        provider: 'ICT Division Training Lab',
                        duration: '8 Weeks',
                        deadline: '2026-08-30',
                        descriptionBn: '',
                        descriptionEn: '',
                        isPublished: true,
                      });
                    }}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 h-fit"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#102A43] dark:text-white">
                        {trainingDraft.id ? (bn ? 'প্রোগ্রাম সম্পাদনা' : 'Edit Program') : bn ? 'প্রশিক্ষণ/বৃত্তি যোগ করুন' : 'Add Training Program'}
                      </h3>
                      {trainingDraft.id && (
                        <button
                          type="button"
                          onClick={() =>
                            setTrainingDraft({
                              id: '',
                              type: 'course',
                              titleBn: '',
                              titleEn: '',
                              provider: 'ICT Division Training Lab',
                              duration: '8 Weeks',
                              deadline: '2026-08-30',
                              descriptionBn: '',
                              descriptionEn: '',
                              isPublished: true,
                            })
                          }
                          className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-300 dark:border-slate-700 text-[11px]"
                        >
                          <RotateCcw className="w-3 h-3" />
                          {bn ? 'নতুন' : 'Clear'}
                        </button>
                      )}
                    </div>
                    <select
                      value={trainingDraft.type}
                      onChange={(e) =>
                        setTrainingDraft((p) => ({
                          ...p,
                          type: e.target.value as TrainingProgram['type'],
                        }))
                      }
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    >
                      {(['course', 'scholarship', 'fellowship', 'internship', 'hackathon', 'webinar'] as const).map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                    <input
                      type="text"
                      required
                      placeholder="Title (Bangla)"
                      value={trainingDraft.titleBn}
                      onChange={(e) => setTrainingDraft((p) => ({ ...p, titleBn: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Title (English)"
                      value={trainingDraft.titleEn}
                      onChange={(e) => setTrainingDraft((p) => ({ ...p, titleEn: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Duration"
                        value={trainingDraft.duration}
                        onChange={(e) => setTrainingDraft((p) => ({ ...p, duration: e.target.value }))}
                        className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                      />
                      <input
                        type="date"
                        value={trainingDraft.deadline}
                        onChange={(e) => setTrainingDraft((p) => ({ ...p, deadline: e.target.value }))}
                        className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-xs"
                      />
                    </div>
                    <textarea
                      rows={2}
                      required
                      placeholder="Description (Bangla)"
                      value={trainingDraft.descriptionBn}
                      onChange={(e) => setTrainingDraft((p) => ({ ...p, descriptionBn: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                    <textarea
                      rows={2}
                      required
                      placeholder="Description (English)"
                      value={trainingDraft.descriptionEn}
                      onChange={(e) => setTrainingDraft((p) => ({ ...p, descriptionEn: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                    <label className="flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={trainingDraft.isPublished}
                        onChange={(e) => setTrainingDraft((p) => ({ ...p, isPublished: e.target.checked }))}
                      />
                      {bn ? 'প্রকাশিত' : 'Published'}
                    </label>
                    <button
                      type="submit"
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#006A4E] text-white text-sm font-semibold hover:bg-[#00553e]"
                    >
                      <Save className="w-4 h-4" />
                      {trainingDraft.id ? (bn ? 'পরিবর্তন সেভ করুন' : 'Save Changes') : bn ? 'প্রোগ্রাম সংরক্ষণ' : 'Save Program'}
                    </button>
                  </form>
                  <div className="lg:col-span-2 min-w-0 space-y-2.5">
                    {(() => {
                      const q = listSearch.trim().toLowerCase();
                      const filtered = trainingPrograms.filter(
                        (tr) =>
                          !q ||
                          tr.titleBn.toLowerCase().includes(q) ||
                          tr.titleEn.toLowerCase().includes(q) ||
                          tr.type.toLowerCase().includes(q)
                      );
                      return (
                        <>
                          {renderBulkBar('trainingPrograms', filtered.map((x) => x.id), 'প্রশিক্ষণ বা বৃত্তি খুঁজুন...', 'Search programs...')}
                          {filtered.map((tr) => (
                            <div
                              key={tr.id}
                              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-start justify-between gap-3"
                            >
                              <div className="flex items-start gap-3 min-w-0">
                                <input
                                  type="checkbox"
                                  checked={selectedIds.includes(tr.id)}
                                  onChange={() => toggleSelectId(tr.id)}
                                  className="mt-1 rounded border-slate-300 text-[#006A4E]"
                                />
                                <div>
                                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                                    <span>{tr.type.toUpperCase()} · {tr.duration} · {tr.deadline}</span>
                                    <button
                                      type="button"
                                      onClick={() => saveTrainingProgram({ ...tr, isPublished: !tr.isPublished })}
                                      className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                                        tr.isPublished
                                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                                      }`}
                                    >
                                      {tr.isPublished ? (bn ? 'প্রকাশিত' : 'Published') : bn ? 'খসড়া' : 'Draft'}
                                    </button>
                                  </div>
                                  <h4 className="text-sm font-semibold text-[#102A43] dark:text-white mt-0.5">
                                    {bn ? tr.titleBn : tr.titleEn}
                                  </h4>
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => setTrainingDraft(tr)}
                                  className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 text-xs hover:bg-slate-50 dark:hover:bg-slate-800"
                                >
                                  {bn ? 'সম্পাদনা' : 'Edit'}
                                </button>
                                {renderInlineDelete(tr.id, () => deleteTrainingProgram(tr.id))}
                              </div>
                            </div>
                          ))}
                        </>
                      );
                    })()}
                  </div>
                </div>
              )}

              {cmsTab === 'documents' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      await saveDocumentMeta({
                        ...docDraft,
                        uploadedByUid: user?.uid || userProfile?.uid || 'admin',
                      });
                      setDocDraft({
                        id: '',
                        titleBn: '',
                        titleEn: '',
                        category: 'Policy / Guideline',
                        fileType: 'PDF',
                        fileSizeLabel: '1.2 MB',
                        fileUrl: '',
                        storedFileName: '',
                        summary: '',
                        uploadedByUid: user?.uid || userProfile?.uid || 'admin',
                        isPublic: true,
                      });
                    }}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 h-fit"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#102A43] dark:text-white">
                        {docDraft.id ? (bn ? 'নথি সম্পাদনা' : 'Edit Document') : bn ? 'পাবলিক নথি আপলোড ও যোগ' : 'Upload & Publish Document'}
                      </h3>
                      {docDraft.id && (
                        <button
                          type="button"
                          onClick={() =>
                            setDocDraft({
                              id: '',
                              titleBn: '',
                              titleEn: '',
                              category: 'Policy / Guideline',
                              fileType: 'PDF',
                              fileSizeLabel: '1.2 MB',
                              fileUrl: '',
                              storedFileName: '',
                              summary: '',
                              uploadedByUid: user?.uid || userProfile?.uid || 'admin',
                              isPublic: true,
                            })
                          }
                          className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-300 dark:border-slate-700 text-[11px]"
                        >
                          <RotateCcw className="w-3 h-3" />
                          {bn ? 'নতুন' : 'Clear'}
                        </button>
                      )}
                    </div>

                    {/* Drag & Drop File Upload */}
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragActive(true);
                      }}
                      onDragLeave={() => setDragActive(false)}
                      onDrop={async (e) => {
                        e.preventDefault();
                        setDragActive(false);
                        const file = e.dataTransfer.files?.[0];
                        if (!file) return;
                        setUploadingFile(true);
                        try {
                          const asset = await uploadAdminFile(file);
                          const cleanTitle = asset.fileName.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
                          setDocDraft((p) => ({
                            ...p,
                            fileUrl: asset.url,
                            storedFileName: asset.storedName,
                            fileType: asset.fileType,
                            fileSizeLabel: asset.sizeLabel,
                            titleBn: p.titleBn || cleanTitle,
                            titleEn: p.titleEn || cleanTitle,
                          }));
                        } finally {
                          setUploadingFile(false);
                        }
                      }}
                      className={`rounded-xl border-2 border-dashed p-3.5 text-center transition-colors ${
                        dragActive
                          ? 'border-[#006A4E] bg-[#DCEFE5]/40 dark:bg-emerald-950/30'
                          : 'border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60'
                      }`}
                    >
                      <Upload className="w-6 h-6 mx-auto text-[#006A4E] mb-1.5" />
                      <p className="text-xs text-slate-600 dark:text-slate-300 mb-2">
                        {bn
                          ? 'PDF, Word, Excel, ছবি (সর্বোচ্চ ৮ MB) ড্র্যাগ করে ছাড়ুন অথবা'
                          : 'Drag & drop PDF, DOC, XLS, or Image (max 8 MB) or'}
                      </p>
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#102A43] text-white text-xs font-semibold cursor-pointer hover:bg-slate-800">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{uploadingFile ? (bn ? 'আপলোড হচ্ছে...' : 'Uploading...') : bn ? 'ফাইল বেছে নিন' : 'Choose File'}</span>
                        <input
                          type="file"
                          disabled={uploadingFile}
                          accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            e.target.value = '';
                            if (!file) return;
                            setUploadingFile(true);
                            try {
                              const asset = await uploadAdminFile(file);
                              const cleanTitle = asset.fileName.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
                              setDocDraft((p) => ({
                                ...p,
                                fileUrl: asset.url,
                                storedFileName: asset.storedName,
                                fileType: asset.fileType,
                                fileSizeLabel: asset.sizeLabel,
                                titleBn: p.titleBn || cleanTitle,
                                titleEn: p.titleEn || cleanTitle,
                              }));
                            } finally {
                              setUploadingFile(false);
                            }
                          }}
                        />
                      </label>
                      {docDraft.fileUrl && (
                        <div className="mt-2 flex items-center justify-between gap-2 text-[11px] bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900/60 rounded-lg px-2.5 py-1.5 text-emerald-700 dark:text-emerald-300">
                          <span className="truncate">{docDraft.storedFileName || docDraft.fileUrl}</span>
                          <button
                            type="button"
                            onClick={() => setDocDraft((p) => ({ ...p, fileUrl: '', storedFileName: '' }))}
                            className="text-slate-400 hover:text-red-600"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    <input
                      type="text"
                      required
                      placeholder="Title (Bangla)"
                      value={docDraft.titleBn}
                      onChange={(e) => setDocDraft((p) => ({ ...p, titleBn: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Title (English)"
                      value={docDraft.titleEn}
                      onChange={(e) => setDocDraft((p) => ({ ...p, titleEn: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        placeholder="Category"
                        value={docDraft.category}
                        onChange={(e) => setDocDraft((p) => ({ ...p, category: e.target.value }))}
                        className="col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Size"
                        value={docDraft.fileSizeLabel || ''}
                        onChange={(e) => setDocDraft((p) => ({ ...p, fileSizeLabel: e.target.value }))}
                        className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-xs"
                      />
                    </div>
                    <textarea
                      rows={2}
                      placeholder="Summary"
                      value={docDraft.summary || ''}
                      onChange={(e) => setDocDraft((p) => ({ ...p, summary: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                    <label className="flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={docDraft.isPublic}
                        onChange={(e) => setDocDraft((p) => ({ ...p, isPublic: e.target.checked }))}
                      />
                      {bn ? 'পাবলিক ডাউনলোড সেন্টারে দেখান' : 'Visible in Public Download Center'}
                    </label>
                    <button
                      type="submit"
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#006A4E] text-white text-sm font-semibold hover:bg-[#00553e]"
                    >
                      <Save className="w-4 h-4" />
                      {docDraft.id ? (bn ? 'পরিবর্তন সেভ করুন' : 'Save Changes') : bn ? 'নথি সংরক্ষণ ও প্রকাশ' : 'Save Document'}
                    </button>
                  </form>
                  <div className="lg:col-span-2 min-w-0 space-y-2.5">
                    {(() => {
                      const q = listSearch.trim().toLowerCase();
                      const filtered = documents.filter(
                        (d) =>
                          !q ||
                          d.titleBn.toLowerCase().includes(q) ||
                          d.titleEn.toLowerCase().includes(q) ||
                          d.category.toLowerCase().includes(q)
                      );
                      return (
                        <>
                          {renderBulkBar('documents', filtered.map((x) => x.id), 'নথির শিরোনাম খুঁজুন...', 'Search documents...')}
                          {filtered.map((d) => (
                            <div
                              key={d.id}
                              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-start justify-between gap-3"
                            >
                              <div className="flex items-start gap-3 min-w-0">
                                <input
                                  type="checkbox"
                                  checked={selectedIds.includes(d.id)}
                                  onChange={() => toggleSelectId(d.id)}
                                  className="mt-1 rounded border-slate-300 text-[#006A4E]"
                                />
                                <div className="min-w-0">
                                  <h4 className="text-sm font-semibold text-[#102A43] dark:text-white truncate">
                                    {bn ? d.titleBn : d.titleEn}
                                  </h4>
                                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                                    <span>{d.category} · {d.fileType} {d.fileSizeLabel ? `(${d.fileSizeLabel})` : ''}</span>
                                    <button
                                      type="button"
                                      onClick={() => saveDocumentMeta({ ...d, isPublic: !d.isPublic })}
                                      className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                                        d.isPublic
                                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                                      }`}
                                    >
                                      {d.isPublic ? (bn ? 'পাবলিক' : 'Public') : bn ? 'প্রাইভেট' : 'Private'}
                                    </button>
                                    {d.fileUrl && (
                                      <a
                                        href={d.fileUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-[#006A4E] dark:text-emerald-400 font-semibold hover:underline"
                                      >
                                        <ExternalLink className="w-3 h-3" />
                                        {bn ? 'ফাইল দেখুন' : 'Open File'}
                                      </a>
                                    )}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => setDocDraft(d)}
                                  className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 text-xs hover:bg-slate-50 dark:hover:bg-slate-800"
                                >
                                  {bn ? 'সম্পাদনা' : 'Edit'}
                                </button>
                                {renderInlineDelete(d.id, () => deleteDocumentMeta(d.id))}
                              </div>
                            </div>
                          ))}
                        </>
                      );
                    })()}
                  </div>
                </div>
              )}

              {cmsTab === 'files' && (
                <div className="space-y-4">
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragActive(true);
                    }}
                    onDragLeave={() => setDragActive(false)}
                    onDrop={async (e) => {
                      e.preventDefault();
                      setDragActive(false);
                      const files = Array.from(e.dataTransfer.files || []);
                      if (files.length === 0) return;
                      setUploadingFile(true);
                      try {
                        for (const f of files) {
                          await uploadAdminFile(f);
                        }
                      } finally {
                        setUploadingFile(false);
                      }
                    }}
                    className={`rounded-2xl border-2 border-dashed p-7 text-center transition-colors ${
                      dragActive
                        ? 'border-[#006A4E] bg-[#DCEFE5]/40 dark:bg-emerald-950/30'
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'
                    }`}
                  >
                    <Upload className="w-8 h-8 mx-auto text-[#006A4E] mb-2" />
                    <h3 className="text-sm font-bold text-[#102A43] dark:text-white">
                      {bn ? 'সহজে এক বা একাধিক ফাইল আপলোড করুন' : 'Quick Upload Single or Multiple Files'}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 mb-3">
                      {bn
                        ? 'PDF, ছবি (PNG/JPG/WEBP), Word, Excel, PowerPoint, CSV, TXT (প্রতি ফাইল সর্বোচ্চ ৮ MB)'
                        : 'Supports PDF, PNG/JPG/WEBP, DOC/DOCX, XLS/XLSX, PPT/PPTX, CSV, TXT up to 8 MB each'}
                    </p>
                    <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#006A4E] text-white text-xs font-semibold cursor-pointer hover:bg-[#00553e]">
                      <Upload className="w-4 h-4" />
                      <span>{uploadingFile ? (bn ? 'আপলোড হচ্ছে...' : 'Uploading...') : bn ? 'ফাইল নির্বাচন করুন' : 'Select Files to Upload'}</span>
                      <input
                        type="file"
                        multiple
                        disabled={uploadingFile}
                        accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv"
                        className="hidden"
                        onChange={async (e) => {
                          const files = Array.from(e.target.files || []);
                          e.target.value = '';
                          if (files.length === 0) return;
                          setUploadingFile(true);
                          try {
                            for (const f of files) {
                              await uploadAdminFile(f);
                            }
                          } finally {
                            setUploadingFile(false);
                          }
                        }}
                      />
                    </label>
                  </div>

                  {loadingUploadedFiles ? (
                    <div className="p-6 text-center text-xs text-slate-500">
                      {bn ? 'আপলোড করা ফাইল লোড হচ্ছে...' : 'Loading uploaded files...'}
                    </div>
                  ) : uploadedFiles.length === 0 ? (
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-xs text-slate-500">
                      {bn ? 'এখনো কোনো ফাইল আপলোড করা হয়নি।' : 'No files uploaded yet.'}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {uploadedFiles.map((f) => (
                        <div
                          key={f.storedName}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between gap-3"
                        >
                          <div className="flex items-start gap-3">
                            {f.isImage ? (
                              <img
                                src={f.url}
                                alt={f.fileName}
                                className="w-14 h-14 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                              />
                            ) : (
                              <div className="w-14 h-14 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                                <FileText className="w-6 h-6 text-[#006A4E]" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-[#102A43] dark:text-white truncate">{f.fileName}</p>
                              <p className="text-xs text-slate-500 mt-0.5">
                                {f.fileType} · {f.sizeLabel}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={async () => {
                                  await navigator.clipboard?.writeText(f.url).catch(() => {});
                                  setCopiedFileUrl(f.storedName);
                                  setTimeout(() => setCopiedFileUrl(null), 1800);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 text-[11px] font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
                              >
                                {copiedFileUrl === f.storedName ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                                {copiedFileUrl === f.storedName ? (bn ? 'কপি' : 'Copied') : 'URL'}
                              </button>
                              <a
                                href={f.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 text-[11px] font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
                              >
                                <ExternalLink className="w-3 h-3" />
                                {bn ? 'খুলুন' : 'Open'}
                              </a>
                            </div>
                            {renderInlineDelete(f.storedName, () => deleteAdminFile(f.storedName))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 4. E-SERVICES & APPLICATIONS */}
          {section === 'services' && canServices && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setServiceSubTab('applications')}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold ${
                      serviceSubTab === 'applications'
                        ? 'bg-[#006A4E] text-white'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    {bn ? `আবেদন পর্যালোচনা (${allApplications.length})` : `Applications Queue (${allApplications.length})`}
                  </button>
                  {canManageCatalog && (
                    <button
                      type="button"
                      onClick={() => setServiceSubTab('catalog')}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold ${
                        serviceSubTab === 'catalog'
                          ? 'bg-[#006A4E] text-white'
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      {bn ? `ই-সেবা ক্যাটালগ (${services.length})` : `Services Catalog (${services.length})`}
                    </button>
                  )}
                </div>

                {serviceSubTab === 'applications' && (
                  <button
                    type="button"
                    onClick={handleExportApplicationsCsv}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {bn ? 'CSV এক্সপোর্ট' : 'Export CSV'}
                  </button>
                )}
              </div>

              {serviceSubTab === 'applications' && (
                <div className="space-y-4">
                  {authMode === 'credentials' && (
                    <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-xs text-amber-900 dark:text-amber-200">
                      {bn
                        ? 'নোট: নাগরিকরা গুগল অ্যাকাউন্ট দিয়ে যে আবেদনগুলো Firestore-এ জমা দেন, সেগুলো দেখতে ও রিভিউ করতে গুগল সুপার অ্যাডমিন / রিভিউয়ার হিসেবে সাইন-ইন করুন।'
                        : 'Note: Citizen applications submitted via Google Sign-In are stored in Firestore and require Google Staff/Reviewer authentication to view.'}
                    </div>
                  )}
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      value={appSearch}
                      onChange={(e) => setAppSearch(e.target.value)}
                      placeholder={bn ? 'ট্র্যাকিং কোড, নাম বা সেবা খুঁজুন...' : 'Search tracking code, applicant, service...'}
                      className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                    />
                    <select
                      value={appStatusFilter}
                      onChange={(e) => setAppStatusFilter(e.target.value as 'all' | ApplicationStatus)}
                      className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                    >
                      <option value="all">{bn ? 'সকল অবস্থা' : 'All Statuses'}</option>
                      <option value="submitted">submitted</option>
                      <option value="under_review">under_review</option>
                      <option value="info_requested">info_requested</option>
                      <option value="approved">approved</option>
                      <option value="rejected">rejected</option>
                    </select>
                  </div>

                  {filteredApps.length === 0 ? (
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500">
                      {bn ? 'কোনো আবেদন পাওয়া যায়নি।' : 'No matching applications in queue.'}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {selectedIds.length > 0 && (
                        <div className="rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50/70 dark:bg-red-950/20 px-4 py-2.5 flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-red-700 dark:text-red-300">
                            {bn ? `${selectedIds.length}টি আবেদন নির্বাচিত` : `${selectedIds.length} application(s) selected`}
                          </span>
                          <div className="flex items-center gap-1.5">
                            {confirmBulkDelete ? (
                              <>
                                <button
                                  type="button"
                                  disabled={bulkDeleting}
                                  onClick={async () => {
                                    setBulkDeleting(true);
                                    try {
                                      await bulkDeleteAdminItems('applications', selectedIds);
                                      setSelectedIds([]);
                                      setConfirmBulkDelete(false);
                                    } finally {
                                      setBulkDeleting(false);
                                    }
                                  }}
                                  className="px-3 py-1 rounded bg-red-600 text-white text-xs font-semibold"
                                >
                                  {bn ? 'নিশ্চিত মুছুন' : 'Confirm Delete'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmBulkDelete(false)}
                                  className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-900"
                                >
                                  {bn ? 'না' : 'Cancel'}
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmBulkDelete(true)}
                                className="px-3 py-1 rounded bg-red-600 text-white text-xs font-semibold"
                              >
                                {bn ? 'নির্বাচিত মুছুন' : 'Delete Selected'}
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                      {filteredApps.map((app) => (
                        <div
                          key={app.id}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                            <div className="flex items-start gap-3">
                              <input
                                type="checkbox"
                                checked={selectedIds.includes(app.id)}
                                onChange={() => toggleSelectId(app.id)}
                                className="mt-1 rounded border-slate-300 text-[#006A4E]"
                              />
                              <div>
                                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                                  {app.trackingCode}
                                </span>{' '}
                                <span className="text-xs font-semibold text-[#006A4E] dark:text-[#6ee7b7]">
                                  {app.status}
                                </span>
                                <h4 className="text-sm font-bold text-[#102A43] dark:text-white mt-1">
                                  {bn ? app.serviceTitleBn : app.serviceTitleEn}
                                </h4>
                                <p className="text-xs text-slate-500">
                                  {app.applicantNameBn ? `${app.applicantNameBn} / ` : ''}
                                  {app.applicantName} ({app.applicantEmail}) · {app.upazila ? `${app.upazila}, ` : ''}
                                  {app.district} · {app.organization || 'Individual'}
                                </p>
                                {(app.nidNumber || app.fatherName || app.applicantPhone || app.challanNumber) && (
                                  <div className="flex flex-wrap gap-1.5 mt-1.5 text-[11px] text-slate-600 dark:text-slate-300">
                                    {app.nidNumber && (
                                      <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                                        NID: {app.nidNumber}
                                      </span>
                                    )}
                                    {app.fatherName && (
                                      <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                                        {bn ? 'পিতা:' : 'Father:'} {app.fatherName}
                                      </span>
                                    )}
                                    {app.applicantPhone && (
                                      <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                                        {app.applicantPhone}
                                      </span>
                                    )}
                                    {app.challanNumber && (
                                      <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300">
                                        {bn ? 'চালান:' : 'Challan:'} {app.challanNumber}
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setViewingApp(app)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-[#102A43] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                {bn ? 'পূর্ণাঙ্গ ফরম' : 'Full Form'}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setReviewingAppId(reviewingAppId === app.id ? null : app.id);
                                  setReviewStatus(app.status);
                                  setReviewNotes(app.adminNotes || '');
                                }}
                                className="px-3.5 py-1.5 rounded-lg bg-[#102A43] text-white text-xs font-semibold hover:bg-slate-800"
                              >
                                {bn ? 'পর্যালোচনা করুন' : 'Review'}
                              </button>
                              {renderInlineDelete(app.id, () => deleteApplication(app.id))}
                            </div>
                          </div>

                          <p className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-lg">
                            {app.summary}
                          </p>

                          {reviewingAppId === app.id && (
                            <div className="border-t border-slate-200 dark:border-slate-800 pt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
                              <select
                                value={reviewStatus}
                                onChange={(e) => setReviewStatus(e.target.value as ApplicationStatus)}
                                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                              >
                                <option value="submitted">submitted</option>
                                <option value="under_review">under_review</option>
                                <option value="info_requested">info_requested</option>
                                <option value="approved">approved</option>
                                <option value="rejected">rejected</option>
                              </select>
                              <input
                                type="text"
                                value={reviewNotes}
                                onChange={(e) => setReviewNotes(e.target.value)}
                                placeholder={bn ? 'আবেদনকারীর জন্য মন্তব্য...' : 'Reviewer note for applicant...'}
                                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                              />
                              <button
                                type="button"
                                onClick={async () => {
                                  await updateApplicationStatus(app.id, reviewStatus, reviewNotes);
                                  setReviewingAppId(null);
                                }}
                                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#006A4E] text-white text-xs font-semibold px-4 py-2 hover:bg-[#00553e]"
                              >
                                <Check className="w-4 h-4" />
                                {bn ? 'অবস্থা ও নোটিফিকেশন পাঠান' : 'Update & Notify'}
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {serviceSubTab === 'catalog' && canManageCatalog && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      await saveService({
                        ...serviceDraft,
                        requiredDocs: serviceDocsInput
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      });
                      setServiceDraft({
                        id: '',
                        titleBn: '',
                        titleEn: '',
                        category: 'grant',
                        descriptionBn: '',
                        descriptionEn: '',
                        eligibilityBn: '',
                        eligibilityEn: '',
                        requiredDocs: ['National ID'],
                        serviceMode: 'simulated',
                        isPublished: true,
                        acceptingApplications: true,
                      });
                      setServiceDocsInput('National ID / Student ID');
                    }}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 h-fit"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#102A43] dark:text-white">
                        {serviceDraft.id ? (bn ? 'ই-সেবা সম্পাদনা' : 'Edit Service') : bn ? 'নতুন ই-সেবা যোগ করুন' : 'Create E-Service'}
                      </h3>
                      {serviceDraft.id && (
                        <button
                          type="button"
                          onClick={() => {
                            setServiceDraft({
                              id: '',
                              titleBn: '',
                              titleEn: '',
                              category: 'grant',
                              descriptionBn: '',
                              descriptionEn: '',
                              eligibilityBn: '',
                              eligibilityEn: '',
                              requiredDocs: ['National ID / Student ID'],
                              serviceMode: 'simulated',
                              isPublished: true,
                              acceptingApplications: true,
                            });
                            setServiceDocsInput('National ID / Student ID');
                          }}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-300 dark:border-slate-700 text-[11px]"
                        >
                          <RotateCcw className="w-3 h-3" />
                          {bn ? 'নতুন' : 'Clear'}
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="Title (Bangla)"
                      value={serviceDraft.titleBn}
                      onChange={(e) => setServiceDraft((p) => ({ ...p, titleBn: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Title (English)"
                      value={serviceDraft.titleEn}
                      onChange={(e) => setServiceDraft((p) => ({ ...p, titleEn: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Category (grant, training, startup, support)"
                      value={serviceDraft.category}
                      onChange={(e) => setServiceDraft((p) => ({ ...p, category: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                    <textarea
                      rows={2}
                      required
                      placeholder="Description (Bangla)"
                      value={serviceDraft.descriptionBn}
                      onChange={(e) => setServiceDraft((p) => ({ ...p, descriptionBn: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                    <textarea
                      rows={2}
                      required
                      placeholder="Description (English)"
                      value={serviceDraft.descriptionEn}
                      onChange={(e) => setServiceDraft((p) => ({ ...p, descriptionEn: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Eligibility (Bangla)"
                      value={serviceDraft.eligibilityBn}
                      onChange={(e) => setServiceDraft((p) => ({ ...p, eligibilityBn: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Eligibility (English)"
                      value={serviceDraft.eligibilityEn}
                      onChange={(e) => setServiceDraft((p) => ({ ...p, eligibilityEn: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Required docs (comma separated)"
                      value={serviceDocsInput}
                      onChange={(e) => setServiceDocsInput(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                    <div className="flex items-center gap-4 text-xs">
                      <label className="flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={serviceDraft.isPublished}
                          onChange={(e) => setServiceDraft((p) => ({ ...p, isPublished: e.target.checked }))}
                        />
                        {bn ? 'প্রকাশিত' : 'Published'}
                      </label>
                      <label className="flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={serviceDraft.acceptingApplications}
                          onChange={(e) =>
                            setServiceDraft((p) => ({ ...p, acceptingApplications: e.target.checked }))
                          }
                        />
                        {bn ? 'আবেদন চালু' : 'Accepting'}
                      </label>
                    </div>
                    <button
                      type="submit"
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#006A4E] text-white text-sm font-semibold hover:bg-[#00553e]"
                    >
                      <Save className="w-4 h-4" />
                      {serviceDraft.id ? (bn ? 'পরিবর্তন সেভ করুন' : 'Save Changes') : bn ? 'সেবা সংরক্ষণ' : 'Save E-Service'}
                    </button>
                  </form>

                  <div className="lg:col-span-2 min-w-0 space-y-2.5">
                    {(() => {
                      const q = listSearch.trim().toLowerCase();
                      const filtered = services.filter(
                        (srv) =>
                          !q ||
                          srv.titleBn.toLowerCase().includes(q) ||
                          srv.titleEn.toLowerCase().includes(q) ||
                          srv.category.toLowerCase().includes(q)
                      );
                      return (
                        <>
                          {renderBulkBar('services', filtered.map((x) => x.id), 'ই-সেবা খুঁজুন...', 'Search e-services...')}
                          {filtered.map((srv) => (
                            <div
                              key={srv.id}
                              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-start justify-between gap-3"
                            >
                              <div className="flex items-start gap-3 min-w-0">
                                <input
                                  type="checkbox"
                                  checked={selectedIds.includes(srv.id)}
                                  onChange={() => toggleSelectId(srv.id)}
                                  className="mt-1 rounded border-slate-300 text-[#006A4E]"
                                />
                                <div>
                                  <h4 className="text-sm font-semibold text-[#102A43] dark:text-white">
                                    {bn ? srv.titleBn : srv.titleEn}
                                  </h4>
                                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                                    <span>{srv.category}</span>
                                    <button
                                      type="button"
                                      onClick={() => saveService({ ...srv, isPublished: !srv.isPublished })}
                                      className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                                        srv.isPublished
                                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                                      }`}
                                    >
                                      {srv.isPublished ? (bn ? 'প্রকাশিত' : 'Published') : bn ? 'লুকানো' : 'Hidden'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        saveService({ ...srv, acceptingApplications: !srv.acceptingApplications })
                                      }
                                      className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                                        srv.acceptingApplications
                                          ? 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300'
                                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                      }`}
                                    >
                                      {srv.acceptingApplications ? (bn ? 'আবেদন খোলা' : 'Open') : bn ? 'বন্ধ' : 'Closed'}
                                    </button>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setServiceDraft(srv);
                                    setServiceDocsInput(srv.requiredDocs.join(', '));
                                  }}
                                  className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 text-xs hover:bg-slate-50 dark:hover:bg-slate-800"
                                >
                                  {bn ? 'সম্পাদনা' : 'Edit'}
                                </button>
                                {renderInlineDelete(srv.id, () => deleteService(srv.id))}
                              </div>
                            </div>
                          ))}
                        </>
                      );
                    })()}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 5. PROJECTS */}
          {section === 'projects' && canProjects && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await saveProject(projectDraft);
                  setProjectDraft({
                    id: '',
                    titleBn: '',
                    titleEn: '',
                    descriptionBn: '',
                    descriptionEn: '',
                    organizationBn: 'তথ্য ও যোগাযোগ প্রযুক্তি বিভাগ',
                    organizationEn: 'ICT Division',
                    directorLabel: 'Project Director Desk',
                    startDate: '2026-01-01',
                    completionDate: '2027-12-31',
                    budgetLabel: 'Estimated Allocation',
                    progress: 35,
                    status: 'ongoing',
                    district: 'Dhaka',
                    isDemo: true,
                    isPublished: true,
                  });
                }}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 h-fit"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#102A43] dark:text-white">
                    {projectDraft.id ? (bn ? 'প্রকল্প সম্পাদনা' : 'Edit Project') : bn ? 'নতুন প্রকল্প যোগ করুন' : 'Create ICT Project'}
                  </h3>
                  {projectDraft.id && (
                    <button
                      type="button"
                      onClick={() =>
                        setProjectDraft({
                          id: '',
                          titleBn: '',
                          titleEn: '',
                          descriptionBn: '',
                          descriptionEn: '',
                          organizationBn: 'তথ্য ও যোগাযোগ প্রযুক্তি বিভাগ',
                          organizationEn: 'ICT Division',
                          directorLabel: 'Project Director Desk',
                          startDate: '2026-01-01',
                          completionDate: '2027-12-31',
                          budgetLabel: 'Estimated Allocation',
                          progress: 35,
                          status: 'ongoing',
                          district: 'Dhaka',
                          isDemo: true,
                          isPublished: true,
                        })
                      }
                      className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-300 dark:border-slate-700 text-[11px]"
                    >
                      <RotateCcw className="w-3 h-3" />
                      {bn ? 'নতুন' : 'Clear'}
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  required
                  placeholder="Project Title (Bangla)"
                  value={projectDraft.titleBn}
                  onChange={(e) => setProjectDraft((p) => ({ ...p, titleBn: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Project Title (English)"
                  value={projectDraft.titleEn}
                  onChange={(e) => setProjectDraft((p) => ({ ...p, titleEn: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
                <textarea
                  rows={2}
                  required
                  placeholder="Description (Bangla)"
                  value={projectDraft.descriptionBn}
                  onChange={(e) => setProjectDraft((p) => ({ ...p, descriptionBn: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
                <textarea
                  rows={2}
                  required
                  placeholder="Description (English)"
                  value={projectDraft.descriptionEn}
                  onChange={(e) => setProjectDraft((p) => ({ ...p, descriptionEn: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={projectDraft.status}
                    onChange={(e) =>
                      setProjectDraft((p) => ({ ...p, status: e.target.value as IctProject['status'] }))
                    }
                    className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  >
                    <option value="ongoing">ongoing</option>
                    <option value="completed">completed</option>
                    <option value="planned">planned</option>
                  </select>
                  <select
                    value={projectDraft.district}
                    onChange={(e) => setProjectDraft((p) => ({ ...p, district: e.target.value }))}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  >
                    {BANGLADESH_DISTRICTS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    {bn ? `অগ্রগতি: ${projectDraft.progress}%` : `Progress: ${projectDraft.progress}%`}
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={projectDraft.progress}
                    onChange={(e) => setProjectDraft((p) => ({ ...p, progress: Number(e.target.value) }))}
                    className="w-full accent-[#006A4E]"
                  />
                </div>
                <div className="flex items-center gap-4 text-xs">
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={projectDraft.isDemo}
                      onChange={(e) => setProjectDraft((p) => ({ ...p, isDemo: e.target.checked }))}
                    />
                    {bn ? 'নমুনা লেবেল' : 'Sample Label'}
                  </label>
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={projectDraft.isPublished}
                      onChange={(e) => setProjectDraft((p) => ({ ...p, isPublished: e.target.checked }))}
                    />
                    {bn ? 'প্রকাশিত' : 'Published'}
                  </label>
                </div>
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#006A4E] text-white text-sm font-semibold hover:bg-[#00553e]"
                >
                  <Save className="w-4 h-4" />
                  {projectDraft.id ? (bn ? 'পরিবর্তন সেভ করুন' : 'Save Changes') : bn ? 'প্রকল্প সংরক্ষণ' : 'Save Project'}
                </button>
              </form>

              <div className="lg:col-span-2 min-w-0 space-y-2.5">
                {(() => {
                  const q = listSearch.trim().toLowerCase();
                  const filtered = projects.filter(
                    (proj) =>
                      !q ||
                      proj.titleBn.toLowerCase().includes(q) ||
                      proj.titleEn.toLowerCase().includes(q) ||
                      proj.district.toLowerCase().includes(q)
                  );
                  return (
                    <>
                      {renderBulkBar('projects', filtered.map((x) => x.id), 'প্রকল্প খুঁজুন...', 'Search projects...')}
                      {filtered.map((proj) => (
                        <div
                          key={proj.id}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-start justify-between gap-3"
                        >
                          <div className="flex items-start gap-3 flex-1 min-w-0">
                            <input
                              type="checkbox"
                              checked={selectedIds.includes(proj.id)}
                              onChange={() => toggleSelectId(proj.id)}
                              className="mt-1 rounded border-slate-300 text-[#006A4E]"
                            />
                            <div className="flex-1 min-w-0">
                              <h4 className="text-sm font-semibold text-[#102A43] dark:text-white truncate">
                                {bn ? proj.titleBn : proj.titleEn}
                              </h4>
                              <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                                <span>{proj.status} · {proj.district} · {proj.progress}%</span>
                                <button
                                  type="button"
                                  onClick={() => saveProject({ ...proj, isPublished: !proj.isPublished })}
                                  className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                                    proj.isPublished
                                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                                  }`}
                                >
                                  {proj.isPublished ? (bn ? 'প্রকাশিত' : 'Published') : bn ? 'খসড়া' : 'Draft'}
                                </button>
                              </div>
                              <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                                <div
                                  className="h-full bg-[#006A4E] rounded-full"
                                  style={{ width: `${proj.progress}%` }}
                                />
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => setProjectDraft(proj)}
                              className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 text-xs hover:bg-slate-50 dark:hover:bg-slate-800"
                            >
                              {bn ? 'সম্পাদনা' : 'Edit'}
                            </button>
                            {renderInlineDelete(proj.id, () => deleteProject(proj.id))}
                          </div>
                        </div>
                      ))}
                    </>
                  );
                })()}
              </div>
            </div>
          )}

          {/* 6. AI & KNOWLEDGE BASE */}
          {section === 'ai' && canAi && (
            <div className="space-y-5">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'kb', labelBn: `RAG নলেজ বেস (${knowledgeBase.length})`, labelEn: `RAG Knowledge Base (${knowledgeBase.length})` },
                    { id: 'settings', labelBn: 'AI আচরণ ও প্রম্পট সেটিংস', labelEn: 'AI Behavior & Settings' },
                    { id: 'logs', labelBn: `AI লগ ও ফলাফল (${aiLogs.length})`, labelEn: `AI Logs & Analytics (${aiLogs.length})` },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setAiTab(t.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold ${
                      aiTab === t.id
                        ? 'bg-[#006A4E] text-white'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    {bn ? t.labelBn : t.labelEn}
                  </button>
                ))}
              </div>

              {aiTab === 'kb' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      await saveKnowledgeItem(kbDraft);
                      setKbDraft({
                        id: '',
                        title: '',
                        questionBn: '',
                        questionEn: '',
                        category: 'E-Services',
                        contentBn: '',
                        contentEn: '',
                        sourceLabel: 'Portal Knowledge Base',
                        sourceUrl: '',
                        isApproved: true,
                      });
                    }}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 h-fit"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#102A43] dark:text-white">
                        {kbDraft.id ? (bn ? 'নলেজ এন্ট্রি সম্পাদনা' : 'Edit Knowledge Item') : bn ? 'নতুন RAG নলেজ যোগ করুন' : 'Add RAG Knowledge Item'}
                      </h3>
                      {kbDraft.id && (
                        <button
                          type="button"
                          onClick={() =>
                            setKbDraft({
                              id: '',
                              title: '',
                              questionBn: '',
                              questionEn: '',
                              category: 'E-Services',
                              contentBn: '',
                              contentEn: '',
                              sourceLabel: 'Portal Knowledge Base',
                              sourceUrl: '',
                              isApproved: true,
                            })
                          }
                          className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-300 dark:border-slate-700 text-[11px]"
                        >
                          <RotateCcw className="w-3 h-3" />
                          {bn ? 'নতুন' : 'Clear'}
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="Topic Title"
                      value={kbDraft.title}
                      onChange={(e) => setKbDraft((p) => ({ ...p, title: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Question (Bangla) - Optional"
                      value={kbDraft.questionBn || ''}
                      onChange={(e) => setKbDraft((p) => ({ ...p, questionBn: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Question (English) - Optional"
                      value={kbDraft.questionEn || ''}
                      onChange={(e) => setKbDraft((p) => ({ ...p, questionEn: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Category"
                      value={kbDraft.category}
                      onChange={(e) => setKbDraft((p) => ({ ...p, category: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                    <textarea
                      rows={3}
                      required
                      placeholder="Verified Answer Content (Bangla)"
                      value={kbDraft.contentBn}
                      onChange={(e) => setKbDraft((p) => ({ ...p, contentBn: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                    <textarea
                      rows={3}
                      required
                      placeholder="Verified Answer Content (English)"
                      value={kbDraft.contentEn}
                      onChange={(e) => setKbDraft((p) => ({ ...p, contentEn: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Source Label"
                      value={kbDraft.sourceLabel || ''}
                      onChange={(e) => setKbDraft((p) => ({ ...p, sourceLabel: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                    <label className="flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={kbDraft.isApproved}
                        onChange={(e) => setKbDraft((p) => ({ ...p, isApproved: e.target.checked }))}
                      />
                      {bn ? 'AI উত্তরে ব্যবহারের জন্য অনুমোদিত' : 'Approved for AI Retrieval'}
                    </label>
                    <button
                      type="submit"
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#006A4E] text-white text-sm font-semibold hover:bg-[#00553e]"
                    >
                      <Save className="w-4 h-4" />
                      {kbDraft.id ? (bn ? 'পরিবর্তন সেভ করুন' : 'Save Changes') : bn ? 'নলেজ বেস সংরক্ষণ' : 'Save Knowledge Item'}
                    </button>
                  </form>

                  <div className="lg:col-span-2 min-w-0 space-y-2.5">
                    {(() => {
                      const q = listSearch.trim().toLowerCase();
                      const filtered = knowledgeBase.filter(
                        (kb) =>
                          !q ||
                          kb.title.toLowerCase().includes(q) ||
                          kb.category.toLowerCase().includes(q) ||
                          kb.contentBn.toLowerCase().includes(q)
                      );
                      return (
                        <>
                          {renderBulkBar('knowledgeBase', filtered.map((x) => x.id), 'নলেজ বেস খুঁজুন...', 'Search knowledge base...')}
                          {filtered.map((kb) => (
                            <div
                              key={kb.id}
                              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-start justify-between gap-3"
                            >
                              <div className="flex items-start gap-3 min-w-0">
                                <input
                                  type="checkbox"
                                  checked={selectedIds.includes(kb.id)}
                                  onChange={() => toggleSelectId(kb.id)}
                                  className="mt-1 rounded border-slate-300 text-[#006A4E]"
                                />
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                                    <span>{kb.category}</span>
                                    <button
                                      type="button"
                                      onClick={() => saveKnowledgeItem({ ...kb, isApproved: !kb.isApproved })}
                                      className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                                        kb.isApproved
                                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                      }`}
                                    >
                                      {kb.isApproved ? (bn ? 'অনুমোদিত' : 'Approved') : bn ? 'অপেক্ষমান' : 'Pending'}
                                    </button>
                                  </div>
                                  <h4 className="text-sm font-semibold text-[#102A43] dark:text-white mt-0.5">{kb.title}</h4>
                                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">
                                    {bn ? kb.contentBn : kb.contentEn}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => setKbDraft(kb)}
                                  className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 text-xs hover:bg-slate-50 dark:hover:bg-slate-800"
                                >
                                  {bn ? 'সম্পাদনা' : 'Edit'}
                                </button>
                                {renderInlineDelete(kb.id, () => deleteKnowledgeItem(kb.id))}
                              </div>
                            </div>
                          ))}
                        </>
                      );
                    })()}
                  </div>
                </div>
              )}

              {aiTab === 'settings' && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setSavingSettings(true);
                    try {
                      await updateWebsiteSettings({
                        aiEnabled: settingsDraft.aiEnabled,
                        aiNameBn: settingsDraft.aiNameBn,
                        aiNameEn: settingsDraft.aiNameEn,
                        aiWelcomeBn: settingsDraft.aiWelcomeBn,
                        aiWelcomeEn: settingsDraft.aiWelcomeEn,
                        aiInstructions: settingsDraft.aiInstructions,
                        aiResponseLength: settingsDraft.aiResponseLength,
                        aiHistoryEnabled: settingsDraft.aiHistoryEnabled,
                        aiVoiceEnabled: settingsDraft.aiVoiceEnabled,
                        aiDailyLimit: settingsDraft.aiDailyLimit,
                      });
                    } finally {
                      setSavingSettings(false);
                    }
                  }}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                    <div>
                      <h3 className="text-base font-bold text-[#102A43] dark:text-white">
                        {bn ? 'বাংলাদেশ ICT AI Assistant কনফিগারেশন' : 'Bangladesh ICT AI Assistant Configuration'}
                      </h3>
                      <span className="text-xs text-slate-500">
                        {bn ? 'সার্ভার-সাইড Gemini ইঞ্জিন দ্বারা পরিচালিত · Ctrl+S দিয়ে দ্রুত সেভ করুন' : 'Powered securely via server-side Gemini proxy · Ctrl+S to Quick Save'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {hasUnsavedSettings && (
                        <button
                          type="button"
                          onClick={() => setSettingsDraft(settings)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          {bn ? 'রিসেট' : 'Discard'}
                        </button>
                      )}
                      <button
                        type="submit"
                        disabled={savingSettings}
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#006A4E] text-white text-xs font-semibold hover:bg-[#00553e] disabled:opacity-60"
                      >
                        <Save className="w-3.5 h-3.5" />
                        {savingSettings ? (bn ? 'সংরক্ষণ হচ্ছে...' : 'Saving...') : bn ? 'দ্রুত সেভ' : 'Quick Save'}
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium mb-1">Assistant Name (Bangla)</label>
                      <input
                        type="text"
                        value={settingsDraft.aiNameBn}
                        onChange={(e) => setSettingsDraft((p) => ({ ...p, aiNameBn: e.target.value }))}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Assistant Name (English)</label>
                      <input
                        type="text"
                        value={settingsDraft.aiNameEn}
                        onChange={(e) => setSettingsDraft((p) => ({ ...p, aiNameEn: e.target.value }))}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Welcome Message (Bangla)</label>
                      <textarea
                        rows={2}
                        value={settingsDraft.aiWelcomeBn}
                        onChange={(e) => setSettingsDraft((p) => ({ ...p, aiWelcomeBn: e.target.value }))}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Welcome Message (English)</label>
                      <textarea
                        rows={2}
                        value={settingsDraft.aiWelcomeEn}
                        onChange={(e) => setSettingsDraft((p) => ({ ...p, aiWelcomeEn: e.target.value }))}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">System Instructions / Guardrails</label>
                    <textarea
                      rows={3}
                      value={settingsDraft.aiInstructions}
                      onChange={(e) => setSettingsDraft((p) => ({ ...p, aiInstructions: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 items-center text-xs">
                    <div>
                      <label className="block font-medium mb-1">Response Style</label>
                      <select
                        value={settingsDraft.aiResponseLength}
                        onChange={(e) =>
                          setSettingsDraft((p) => ({
                            ...p,
                            aiResponseLength: e.target.value as WebsiteSettings['aiResponseLength'],
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2"
                      >
                        <option value="concise">concise</option>
                        <option value="balanced">balanced</option>
                        <option value="detailed">detailed</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-medium mb-1">Daily Limit / IP</label>
                      <input
                        type="number"
                        min={5}
                        max={200}
                        value={settingsDraft.aiDailyLimit}
                        onChange={(e) =>
                          setSettingsDraft((p) => ({ ...p, aiDailyLimit: Number(e.target.value) || 40 }))
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2"
                      />
                    </div>
                    <label className="flex items-center gap-2 pt-4">
                      <input
                        type="checkbox"
                        checked={settingsDraft.aiEnabled}
                        onChange={(e) => setSettingsDraft((p) => ({ ...p, aiEnabled: e.target.checked }))}
                      />
                      AI Enabled
                    </label>
                    <label className="flex items-center gap-2 pt-4">
                      <input
                        type="checkbox"
                        checked={settingsDraft.aiVoiceEnabled}
                        onChange={(e) => setSettingsDraft((p) => ({ ...p, aiVoiceEnabled: e.target.checked }))}
                      />
                      Voice Input
                    </label>
                  </div>
                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#006A4E] text-white text-sm font-semibold hover:bg-[#00553e] disabled:opacity-60"
                  >
                    <Save className="w-4 h-4" />
                    {savingSettings ? (bn ? 'সংরক্ষণ হচ্ছে...' : 'Saving...') : bn ? 'AI সেটিংস সংরক্ষণ' : 'Save AI Settings'}
                  </button>
                </form>
              )}

              {aiTab === 'logs' && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
                  <div className="flex flex-wrap gap-4 text-xs">
                    <span>
                      {bn ? 'মোট প্রশ্ন:' : 'Total Logged:'}{' '}
                      <strong className="tabular-nums">{aiLogs.length}</strong>
                    </span>
                    <span>
                      {bn ? 'সহায়ক রেটিং:' : 'Helpful:'}{' '}
                      <strong className="tabular-nums text-emerald-600">
                        {aiLogs.filter((l) => l.helpful === 'up').length}
                      </strong>
                    </span>
                    <span>
                      {bn ? 'উন্নয়ন প্রয়োজন:' : 'Flagged / Unanswered:'}{' '}
                      <strong className="tabular-nums text-amber-600">
                        {aiLogs.filter((l) => l.unanswered || l.helpful === 'down').length}
                      </strong>
                    </span>
                  </div>
                  <div className="divide-y divide-slate-200 dark:divide-slate-800">
                    {aiLogs.length === 0 ? (
                      <p className="py-6 text-center text-sm text-slate-500">
                        {bn ? 'কোনো AI কথোপকথন লগ নেই।' : 'No AI conversation logs recorded yet.'}
                      </p>
                    ) : (
                      aiLogs.slice(0, 30).map((log) => (
                        <div key={log.id} className="py-3 flex items-start justify-between gap-4">
                          <div>
                            <p className="text-sm font-medium text-[#102A43] dark:text-white">
                              {log.question}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                              {log.answerSnippet}
                            </p>
                            <p className="text-[11px] text-slate-400 mt-1">
                              {log.language.toUpperCase()} · feedback: {log.helpful} ·{' '}
                              {log.unanswered ? 'Unanswered/Low match' : 'Grounded'}
                            </p>
                          </div>
                          {log.unanswered && (
                            <button
                              type="button"
                              onClick={() => {
                                setKbDraft({
                                  id: '',
                                  title: log.question.slice(0, 80),
                                  category: 'FAQ',
                                  contentBn: log.language === 'bn' ? (log.answerSnippet || '') : '',
                                  contentEn: log.language === 'en' ? (log.answerSnippet || '') : '',
                                  sourceLabel: 'Admin KB Expansion',
                                  sourceUrl: '',
                                  isApproved: true,
                                });
                                setAiTab('kb');
                              }}
                              className="shrink-0 px-2.5 py-1 rounded border border-[#006A4E] text-[#006A4E] text-xs font-medium"
                            >
                              {bn ? 'KB-তে যোগ করুন' : 'Add to KB'}
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 7. USERS & RBAC */}
          {section === 'users' && canUsers && (
            <div className="space-y-6">
              {/* Create New Admin with Username & Password */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-[#102A43] dark:text-white flex items-center gap-2">
                      <UserPlus className="w-4 h-4 text-[#006A4E]" />
                      {bn ? 'নতুন অ্যাডমিন যুক্ত করুন (ইউজারনেম ও পাসওয়ার্ড)' : 'Add New Admin (Username & Password)'}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {bn
                        ? 'সুপার অ্যাডমিন এখান থেকে নির্দিষ্ট ইউজারনেম, পাসওয়ার্ড ও ভূমিকা দিয়ে নতুন অ্যাডমিন তৈরি করতে পারবেন।'
                        : 'Create a dedicated administrator login with username, strong password, and specific RBAC role.'}
                    </p>
                  </div>
                </div>

                {createAdminError && (
                  <div className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-3 py-2 text-xs text-red-700 dark:text-red-300">
                    {createAdminError}
                  </div>
                )}

                {lastCreatedAdminInfo && (
                  <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/30 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="text-xs text-emerald-900 dark:text-emerald-200 space-y-0.5 min-w-0 break-words">
                      <p className="font-bold">
                        {bn ? 'নতুন অ্যাডমিন অ্যাকাউন্ট তৈরি হয়েছে!' : 'New admin account created!'}
                      </p>
                      <p className="break-all">
                        {bn ? 'ইউজারনেম:' : 'Username:'}{' '}
                        <code className="font-mono font-semibold">{lastCreatedAdminInfo.username}</code> ·{' '}
                        {bn ? 'পাসওয়ার্ড:' : 'Password:'}{' '}
                        <code className="font-mono font-semibold">{lastCreatedAdminInfo.password}</code> ·{' '}
                        {bn ? 'ভূমিকা:' : 'Role:'} <strong>{lastCreatedAdminInfo.role}</strong>
                      </p>
                      <p className="text-[11px] opacity-80">
                        {bn
                          ? 'নিরাপত্তার স্বার্থে পাসওয়ার্ডটি এখনই কপি করে সংরক্ষণ করুন; পরবর্তীতে আর দেখা যাবে না।'
                          : 'Copy and share these credentials securely now — passwords are hashed and cannot be viewed later.'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={async () => {
                          const text = `Username: ${lastCreatedAdminInfo.username}\nPassword: ${lastCreatedAdminInfo.password}\nRole: ${lastCreatedAdminInfo.role}`;
                          await navigator.clipboard?.writeText(text).catch(() => {});
                          setCopiedCreds(true);
                          setTimeout(() => setCopiedCreds(false), 2000);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#006A4E] text-white text-xs font-semibold hover:bg-[#00553e]"
                      >
                        {copiedCreds ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedCreds ? (bn ? 'কপি হয়েছে' : 'Copied') : bn ? 'তথ্য কপি করুন' : 'Copy Credentials'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setLastCreatedAdminInfo(null)}
                        className="px-2.5 py-1.5 rounded-lg border border-emerald-300 dark:border-emerald-800 text-xs"
                      >
                        {bn ? 'বন্ধ করুন' : 'Dismiss'}
                      </button>
                    </div>
                  </div>
                )}

                <form
                  autoComplete="off"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setCreateAdminError('');
                    const trimmedUser = newAdminUsername.trim().replace(/^@+/, '').toLowerCase();
                    const validUsername =
                      /^[a-z0-9][a-z0-9._$-]{2,39}$/.test(trimmedUser) ||
                      /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(trimmedUser);
                    if (!validUsername) {
                      setCreateAdminError(
                        bn
                          ? 'ইউজারনেম ৩–৪০ অক্ষরের হতে হবে এবং ইংরেজি অক্ষর বা সংখ্যা দিয়ে শুরু হবে (a-z, 0-9, ., _, -, $ বা ইমেইল অনুমোদিত)।'
                          : 'Username must be 3–40 chars starting with a letter/digit (a-z, 0-9, ., _, -, $ or email).'
                      );
                      return;
                    }
                    if (newAdminDisplayName.trim().length < 2) {
                      setCreateAdminError(
                        bn ? 'পূর্ণ নাম কমপক্ষে ২ অক্ষরের হতে হবে।' : 'Display name must be at least 2 characters.'
                      );
                      return;
                    }
                    const rawPass = newAdminPassword;
                    if (rawPass.length < 8) {
                      setCreateAdminError(
                        bn ? 'পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।' : 'Password must be at least 8 characters.'
                      );
                      return;
                    }
                    setCreatingAdmin(true);
                    try {
                      const created = await createCredentialAdmin({
                        username: trimmedUser,
                        displayName: newAdminDisplayName.trim(),
                        role: newAdminRole,
                        password: rawPass,
                        email: newAdminEmail.trim() || undefined,
                      });
                      setLastCreatedAdminInfo({
                        username: created.username,
                        password: rawPass,
                        role: created.role,
                      });
                      setNewAdminUsername('');
                      setNewAdminDisplayName('');
                      setNewAdminEmail('');
                      setNewAdminPassword('');
                    } catch (err: unknown) {
                      setCreateAdminError(err instanceof Error ? err.message : 'Failed to create admin.');
                    } finally {
                      setCreatingAdmin(false);
                    }
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
                >
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      {bn ? 'ইউজারনেম *' : 'Username *'}
                    </label>
                    <input
                      type="text"
                      name="new_admin_username"
                      autoComplete="off"
                      required
                      minLength={3}
                      maxLength={40}
                      value={newAdminUsername}
                      onChange={(e) => {
                        setNewAdminUsername(e.target.value);
                        if (createAdminError) setCreateAdminError('');
                      }}
                      placeholder={bn ? 'যেমন: dhaka_admin বা safix$28' : 'e.g. dhaka_admin or safix$28'}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                    <p className="mt-1 text-[11px] text-slate-500">
                      {bn
                        ? 'ইংরেজি অক্ষর বা সংখ্যা দিয়ে শুরু (৩–৪০ অক্ষর: a-z, 0-9, ., _, -, $ বা ইমেইল)'
                        : 'Starts with letter/digit, 3–40 chars (a-z, 0-9, ., _, -, $ or email)'}
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">
                      {bn ? 'পূর্ণ নাম *' : 'Display Name *'}
                    </label>
                    <input
                      type="text"
                      name="new_admin_display_name"
                      autoComplete="off"
                      required
                      minLength={2}
                      maxLength={80}
                      value={newAdminDisplayName}
                      onChange={(e) => {
                        setNewAdminDisplayName(e.target.value);
                        if (createAdminError) setCreateAdminError('');
                      }}
                      placeholder={bn ? 'যেমন: মো. করিম আহমেদ' : 'e.g. Karim Ahmed'}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">
                      {bn ? 'অ্যাডমিন ভূমিকা (Role) *' : 'Admin Role *'}
                    </label>
                    <select
                      value={newAdminRole}
                      onChange={(e) => setNewAdminRole(e.target.value as Exclude<UserRole, 'CITIZEN'>)}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    >
                      {ALL_ROLES.filter((r): r is Exclude<UserRole, 'CITIZEN'> => r !== 'CITIZEN').map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">
                      {bn ? 'পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর) *' : 'Password (min 8 chars) *'}
                    </label>
                    <div className="flex gap-1.5">
                      <div className="relative flex-1 min-w-0">
                        <input
                          type={showNewAdminPassword ? 'text' : 'password'}
                          name="new_admin_password"
                          autoComplete="new-password"
                          required
                          minLength={8}
                          maxLength={128}
                          value={newAdminPassword}
                          onChange={(e) => {
                            setNewAdminPassword(e.target.value);
                            if (createAdminError) setCreateAdminError('');
                          }}
                          placeholder="••••••••"
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 pr-9 text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewAdminPassword((v) => !v)}
                          aria-label={showNewAdminPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                        >
                          {showNewAdminPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const charset = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%';
                          const bytes = new Uint8Array(12);
                          crypto.getRandomValues(bytes);
                          const generated = Array.from(bytes, (b) => charset[b % charset.length]).join('');
                          setNewAdminPassword(generated);
                          setShowNewAdminPassword(true);
                          if (createAdminError) setCreateAdminError('');
                        }}
                        title={bn ? 'শক্তিশালী পাসওয়ার্ড তৈরি করুন' : 'Generate strong password'}
                        className="px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">
                      {bn ? 'ইমেইল (ঐচ্ছিক)' : 'Email (Optional)'}
                    </label>
                    <input
                      type="email"
                      name="new_admin_contact_email"
                      autoComplete="off"
                      value={newAdminEmail}
                      onChange={(e) => {
                        setNewAdminEmail(e.target.value);
                        if (createAdminError) setCreateAdminError('');
                      }}
                      placeholder="admin@ictd.gov.bd"
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                  </div>

                  <div className="flex items-end">
                    <button
                      type="submit"
                      disabled={creatingAdmin}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#006A4E] text-white text-sm font-semibold hover:bg-[#00553e] disabled:opacity-60"
                    >
                      <Plus className="w-4 h-4" />
                      {creatingAdmin
                        ? bn
                          ? 'যুক্ত হচ্ছে...'
                          : 'Creating...'
                        : bn
                        ? 'নতুন অ্যাডমিন যুক্ত করুন'
                        : 'Create Admin Account'}
                    </button>
                  </div>
                </form>

                {/* Credential-Based Admin List */}
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      {bn ? 'ইউজারনেম ও পাসওয়ার্ড অ্যাডমিন তালিকা' : 'Credential-Based Admin Accounts'} ({credentialAdmins.length})
                    </h3>
                    {loadingCredentialAdmins && (
                      <span className="text-xs text-slate-400">{bn ? 'লোড হচ্ছে...' : 'Loading...'}</span>
                    )}
                  </div>

                  {credentialAdmins.length === 0 ? (
                    <p className="text-xs text-slate-500 py-4 text-center">
                      {bn
                        ? 'এখনো কোনো ইউজারনেম-ভিত্তিক অ্যাডমিন যুক্ত করা হয়নি। উপরের ফর্ম থেকে নতুন অ্যাডমিন তৈরি করুন।'
                        : 'No username/password admins created yet. Use the form above to add one.'}
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                          <tr>
                            <th className="py-2 pr-3">{bn ? 'অ্যাডমিন ও ইউজারনেম' : 'Admin & Username'}</th>
                            <th className="py-2 pr-3">{bn ? 'ভূমিকা (Role)' : 'Role'}</th>
                            <th className="py-2 pr-3">{bn ? 'অবস্থা' : 'Status'}</th>
                            <th className="py-2 text-right">{bn ? 'ব্যবস্থাপনা' : 'Actions'}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {credentialAdmins.map((adm) => (
                            <tr key={adm.uid}>
                              <td className="py-2.5 pr-3">
                                <div className="font-semibold text-[#102A43] dark:text-white">{adm.displayName}</div>
                                <div className="text-[11px] text-slate-500 break-all">
                                  @{adm.username} · {adm.email}
                                </div>
                              </td>
                              <td className="py-2.5 pr-3">
                                <select
                                  value={adm.role}
                                  onChange={async (e) => {
                                    try {
                                      await updateCredentialAdmin(adm.uid, {
                                        role: e.target.value as Exclude<UserRole, 'CITIZEN'>,
                                      });
                                    } catch (err: unknown) {
                                      showToast('error', err instanceof Error ? err.message : 'Update failed.');
                                    }
                                  }}
                                  className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-xs"
                                >
                                  {ALL_ROLES.filter((r): r is Exclude<UserRole, 'CITIZEN'> => r !== 'CITIZEN').map((r) => (
                                    <option key={r} value={r}>
                                      {r}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="py-2.5 pr-3">
                                <select
                                  value={adm.status}
                                  onChange={async (e) => {
                                    try {
                                      await updateCredentialAdmin(adm.uid, {
                                        status: e.target.value as 'active' | 'suspended',
                                      });
                                    } catch (err: unknown) {
                                      showToast('error', err instanceof Error ? err.message : 'Update failed.');
                                    }
                                  }}
                                  className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-xs"
                                >
                                  <option value="active">active</option>
                                  <option value="suspended">suspended</option>
                                </select>
                              </td>
                              <td className="py-2.5 text-right">
                                {resettingAdminId === adm.uid ? (
                                  <div className="inline-flex items-center gap-1.5">
                                    <input
                                      type="password"
                                      minLength={8}
                                      value={resetPasswordValue}
                                      onChange={(e) => setResetPasswordValue(e.target.value)}
                                      placeholder={bn ? 'নতুন পাসওয়ার্ড (৮+)' : 'New password (8+)'}
                                      className="w-36 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-xs"
                                    />
                                    <button
                                      type="button"
                                      disabled={savingReset || resetPasswordValue.length < 8}
                                      onClick={async () => {
                                        setSavingReset(true);
                                        try {
                                          await updateCredentialAdmin(adm.uid, { newPassword: resetPasswordValue });
                                          setResettingAdminId(null);
                                          setResetPasswordValue('');
                                        } catch (err: unknown) {
                                          showToast('error', err instanceof Error ? err.message : 'Password reset failed.');
                                        } finally {
                                          setSavingReset(false);
                                        }
                                      }}
                                      className="px-2 py-1 rounded bg-[#006A4E] text-white text-[11px] font-semibold disabled:opacity-50"
                                    >
                                      {bn ? 'সংরক্ষণ' : 'Save'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setResettingAdminId(null);
                                        setResetPasswordValue('');
                                      }}
                                      className="px-2 py-1 rounded border border-slate-300 dark:border-slate-700 text-[11px]"
                                    >
                                      {bn ? 'বাতিল' : 'Cancel'}
                                    </button>
                                  </div>
                                ) : confirmDeleteAdminId === adm.uid ? (
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        try {
                                          await deleteCredentialAdmin(adm.uid);
                                          setConfirmDeleteAdminId(null);
                                        } catch (err: unknown) {
                                          showToast('error', err instanceof Error ? err.message : 'Delete failed.');
                                        }
                                      }}
                                      className="px-2 py-1 rounded bg-red-600 text-white text-[11px] font-semibold"
                                    >
                                      {bn ? 'নিশ্চিত মুছুন' : 'Confirm Delete'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteAdminId(null)}
                                      className="px-2 py-1 rounded border border-slate-300 dark:border-slate-700 text-[11px]"
                                    >
                                      {bn ? 'না' : 'Cancel'}
                                    </button>
                                  </div>
                                ) : (
                                  <div className="inline-flex items-center gap-2">
                                    {adm.uid.startsWith('adm-') ? (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setResettingAdminId(adm.uid);
                                          setResetPasswordValue('');
                                        }}
                                        className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 text-[11px] hover:bg-slate-100 dark:hover:bg-slate-800"
                                      >
                                        {bn ? 'পাসওয়ার্ড পরিবর্তন' : 'Reset Password'}
                                      </button>
                                    ) : (
                                      <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-[10px] font-medium text-emerald-700 dark:text-emerald-300">
                                        {bn ? 'ক্লাউড সিঙ্কড' : 'Cloud Synced'}
                                      </span>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteAdminId(adm.uid)}
                                      aria-label="Delete admin"
                                      className="p-1.5 rounded text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>

              {/* Existing Firebase Google Users RBAC Table */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-[#102A43] dark:text-white">
                      {bn ? 'গুগল নিবন্ধিত ব্যবহারকারী ও ভূমিকা (RBAC)' : 'Google Registered Users & RBAC'}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {bn
                        ? 'কেবল সুপার অ্যাডমিন গুগল অ্যাকাউন্টধারী স্টাফ ও নাগরিকদের ভূমিকা পরিবর্তন করতে পারবেন।'
                        : 'Only Super Admins can assign or revoke roles for Google-authenticated portal users.'}
                    </p>
                  </div>
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder={bn ? 'ইমেইল বা নাম খুঁজুন...' : 'Filter by email or name...'}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>

                {authMode === 'credentials' && (
                  <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-xs text-amber-900 dark:text-amber-200">
                    {bn
                      ? 'গুগল-নিবন্ধিত ব্যবহারকারীর তালিকা ও ভূমিকা পরিবর্তন করতে গুগল সুপার অ্যাডমিন হিসেবে সাইন-ইন করতে হবে।'
                      : 'Google-registered user directory and role assignment require Google Super Admin sign-in.'}
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                      <tr>
                        <th className="py-2 pr-3">{bn ? 'ব্যবহারকারী' : 'User'}</th>
                        <th className="py-2 pr-3">{bn ? 'ইমেইল' : 'Email'}</th>
                        <th className="py-2 pr-3">{bn ? 'ভূমিকা (Role)' : 'Role'}</th>
                        <th className="py-2">{bn ? 'অবস্থা' : 'Status'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {filteredUsers.map((u) => (
                        <tr key={u.uid}>
                          <td className="py-2.5 pr-3 font-medium text-[#102A43] dark:text-white">
                            {u.displayName}
                          </td>
                          <td className="py-2.5 pr-3 text-slate-600 dark:text-slate-300">{u.email}</td>
                          <td className="py-2.5 pr-3">
                            <select
                              value={u.role}
                              onChange={(e) =>
                                updateUserRoleStatus(u.uid, e.target.value as UserRole, u.status)
                              }
                              className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-xs"
                            >
                              {ALL_ROLES.map((r) => (
                                <option key={r} value={r}>
                                  {r}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-2.5">
                            <select
                              value={u.status}
                              onChange={(e) =>
                                updateUserRoleStatus(
                                  u.uid,
                                  u.role,
                                  e.target.value as 'active' | 'suspended'
                                )
                              }
                              className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-xs"
                            >
                              <option value="active">active</option>
                              <option value="suspended">suspended</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <OfficialApplicationViewModal
        application={viewingApp}
        bn={bn}
        onClose={() => setViewingApp(null)}
      />
    </div>
  );
}
