import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Clock,
  Download,
  Edit3,
  Eye,
  FileText,
  FolderPlus,
  LogIn,
  Save,
  Shield,
  Trash2,
  User as UserIcon,
  X,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { BANGLADESH_DISTRICTS } from '../data/seedData';
import { ApplicationStatus, ServiceApplication, UploadedDocument } from '../types/portal';
import {
  OfficialApplicationViewModal,
  downloadOfficialApplicationSlip,
} from '../components/OfficialApplicationViewModal';

type DashTab = 'applications' | 'notifications' | 'profile' | 'documents';

export function UserDashboardPage() {
  const {
    language,
    authReady,
    authMode,
    user,
    userProfile,
    isStaff,
    signInWithGoogle,
    navigate,
    applications,
    notifications,
    documents,
    markNotificationRead,
    updateOwnProfile,
    updateOwnApplication,
    saveDocumentMeta,
    deleteDocumentMeta,
  } = usePortal();

  const bn = language === 'bn';
  const [activeTab, setActiveTab] = useState<DashTab>('applications');
  const [viewingApp, setViewingApp] = useState<ServiceApplication | null>(null);

  // Citizen application edit state
  const [editingAppId, setEditingAppId] = useState<string | null>(null);
  const [editPhone, setEditPhone] = useState('');
  const [editOrg, setEditOrg] = useState('');
  const [editSummary, setEditSummary] = useState('');
  const [editAttachment, setEditAttachment] = useState('');
  const [savingAppEdit, setSavingAppEdit] = useState(false);

  // Profile form state
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('Dhaka');
  const [organization, setOrganization] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Personal Document Metadata state
  const [docTitleBn, setDocTitleBn] = useState('');
  const [docTitleEn, setDocTitleEn] = useState('');
  const [docCategory, setDocCategory] = useState('Academic / Certificate');
  const [docFileType, setDocFileType] = useState('PDF');
  const [docSize, setDocSize] = useState('');
  const [docSummary, setDocSummary] = useState('');
  const [savingDoc, setSavingDoc] = useState(false);
  const [confirmDeleteDocId, setConfirmDeleteDocId] = useState<string | null>(null);

  useEffect(() => {
    if (userProfile) {
      setDisplayName(userProfile.displayName || '');
      setPhone(userProfile.phone || '');
      setDistrict(userProfile.district || 'Dhaka');
      setOrganization(userProfile.organization || '');
    }
  }, [userProfile]);

  const unreadNotifs = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const personalDocs = useMemo(
    () => (user ? documents.filter((d) => d.uploadedByUid === user.uid) : []),
    [documents, user]
  );

  const statusMeta = (status: ApplicationStatus) => {
    switch (status) {
      case 'approved':
        return {
          bn: 'অনুমোদিত',
          en: 'Approved',
          cls: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800',
        };
      case 'under_review':
        return {
          bn: 'পর্যালোচনাধীন',
          en: 'Under Review',
          cls: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800',
        };
      case 'info_requested':
        return {
          bn: 'তথ্য প্রয়োজন',
          en: 'Info Requested',
          cls: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800',
        };
      case 'rejected':
        return {
          bn: 'প্রত্যাখ্যাত',
          en: 'Rejected',
          cls: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800',
        };
      default:
        return {
          bn: 'জমা হয়েছে',
          en: 'Submitted',
          cls: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
        };
    }
  };

  const handleDownloadReceipt = (app: ServiceApplication) => {
    downloadOfficialApplicationSlip(app);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateOwnProfile({
        displayName: displayName.trim() || user?.displayName || 'Citizen User',
        phone: phone.trim(),
        district,
        organization: organization.trim(),
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const startEditApplication = (app: ServiceApplication) => {
    setEditingAppId(app.id);
    setEditPhone(app.applicantPhone || '');
    setEditOrg(app.organization || '');
    setEditSummary(app.summary || '');
    setEditAttachment(app.attachmentName || '');
  };

  const handleSaveApplicationEdit = async (e: React.FormEvent, appId: string) => {
    e.preventDefault();
    setSavingAppEdit(true);
    try {
      await updateOwnApplication(appId, {
        applicantPhone: editPhone,
        organization: editOrg,
        summary: editSummary,
        attachmentName: editAttachment,
      });
      setEditingAppId(null);
    } finally {
      setSavingAppEdit(false);
    }
  };

  const handleDocFilePicked = (file?: File) => {
    if (!file) return;
    const ext = file.name.split('.').pop()?.toUpperCase() || 'PDF';
    const mappedType = ['PDF', 'DOCX', 'PNG', 'ZIP'].includes(ext) ? ext : 'PDF';
    const sizeLabel =
      file.size < 1024
        ? `${file.size} B`
        : file.size < 1024 * 1024
        ? `${Math.max(1, Math.round(file.size / 1024))} KB`
        : `${(file.size / (1024 * 1024)).toFixed(1)} MB`;
    setDocFileType(mappedType);
    setDocSize(sizeLabel);
    if (!docTitleEn.trim()) setDocTitleEn(file.name.replace(/\.[^.]+$/, ''));
    if (!docTitleBn.trim()) setDocTitleBn(file.name.replace(/\.[^.]+$/, ''));
  };

  const handleCreatePersonalDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || (!docTitleBn.trim() && !docTitleEn.trim())) return;
    setSavingDoc(true);
    try {
      const payload: UploadedDocument = {
        id: '',
        titleBn: (docTitleBn || docTitleEn).trim(),
        titleEn: (docTitleEn || docTitleBn).trim(),
        category: docCategory,
        fileType: docFileType,
        fileSizeLabel: docSize.trim() || 'Metadata Record',
        summary: docSummary.trim(),
        uploadedByUid: user.uid,
        isPublic: false,
      };
      await saveDocumentMeta(payload);
      setDocTitleBn('');
      setDocTitleEn('');
      setDocSize('');
      setDocSummary('');
    } finally {
      setSavingDoc(false);
    }
  };

  if (!authReady) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center text-slate-600 dark:text-slate-300">
        {bn ? 'ব্যবহারকারী সেশন লোড হচ্ছে...' : 'Loading user session...'}
      </div>
    );
  }

  if (!user && authMode === 'credentials') {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-full bg-[#DCEFE5] dark:bg-[#006A4E]/25 flex items-center justify-center text-[#006A4E] dark:text-[#6ee7b7]">
            <Shield className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-[#102A43] dark:text-white">
            {bn ? 'অ্যাডমিন সেশন সক্রিয় রয়েছে' : 'Admin Session Active'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto">
            {bn
              ? `আপনি বর্তমানে "${userProfile?.displayName || 'Admin'}" হিসেবে ইউজারনেম-পাসওয়ার্ড অ্যাডমিন মোডে লগইন আছেন। অ্যাডমিন কার্যক্রমের জন্য অ্যাডমিন সেন্টারে যান অথবা নাগরিক আবেদন দেখতে গুগল দিয়ে সাইন-ইন করুন।`
              : `You are signed in as "${userProfile?.displayName || 'Admin'}" via username/password admin credentials. Open the Admin Control Center for staff tools, or sign in with Google for a citizen account.`}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#006A4E] text-white text-sm font-semibold hover:bg-[#00553e] transition-colors"
            >
              <Shield className="w-4 h-4" />
              {bn ? 'অ্যাডমিন সেন্টারে যান' : 'Open Admin Center'}
            </button>
            <button
              type="button"
              onClick={signInWithGoogle}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-[#102A43] dark:text-slate-200 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <LogIn className="w-4 h-4" />
              {bn ? 'গুগল নাগরিক সাইন-ইন' : 'Google Citizen Sign-In'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center">
          <div className="w-14 h-14 mx-auto rounded-full bg-[#DCEFE5] dark:bg-[#006A4E]/25 flex items-center justify-center text-[#006A4E] dark:text-[#6ee7b7] mb-4">
            <UserIcon className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-[#102A43] dark:text-white">
            {bn ? 'নাগরিক ও ব্যবহারকারী ড্যাশবোর্ড' : 'Citizen & User Dashboard'}
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto">
            {bn
              ? 'আপনার জমাকৃত ই-সেবা আবেদন ট্র্যাক করতে, নোটিফিকেশন দেখতে এবং ব্যক্তিগত প্রোফাইল ও নথি পরিচালনা করতে গুগল দিয়ে সাইন-ইন করুন।'
              : 'Sign in with Google to track your submitted e-service applications, view status notifications, and manage your profile and document records.'}
          </p>
          <button
            type="button"
            onClick={signInWithGoogle}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#006A4E] text-white text-sm font-semibold hover:bg-[#00553e] transition-colors"
          >
            <LogIn className="w-4 h-4" />
            {bn ? 'গুগল দিয়ে সাইন-ইন করুন' : 'Sign In with Google'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Card */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-4">
          {userProfile?.photoURL || user.photoURL ? (
            <img
              src={userProfile?.photoURL || user.photoURL || ''}
              alt={userProfile?.displayName || 'User'}
              className="w-14 h-14 rounded-full object-cover border border-slate-200 dark:border-slate-700"
            />
          ) : (
            <div className="w-14 h-14 rounded-full bg-[#006A4E] text-white flex items-center justify-center text-lg font-bold">
              {(userProfile?.displayName || user.email || 'U').slice(0, 2).toUpperCase()}
            </div>
          )}
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#102A43] dark:text-white">
              {userProfile?.displayName || user.displayName || 'Portal User'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
              {user.email} · {bn ? 'ভূমিকা' : 'Role'}: {userProfile?.role || 'CITIZEN'} ·{' '}
              {userProfile?.district || 'Dhaka'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('services')}
            className="px-4 py-2 rounded-lg bg-[#006A4E] text-white text-sm font-medium hover:bg-[#00553e] transition-colors"
          >
            {bn ? 'নতুন ই-সেবা আবেদন' : 'New E-Service Application'}
          </button>
          {isStaff && (
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#102A43] dark:border-slate-600 text-[#102A43] dark:text-slate-200 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <Shield className="w-4 h-4" />
              {bn ? 'অ্যাডমিন সেন্টার' : 'Admin Center'}
            </button>
          )}
        </div>
      </div>

      {/* Metrics Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {bn ? 'মোট আবেদন' : 'Total Applications'}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-[#102A43] dark:text-white">
            {applications.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {bn ? 'চলমান পর্যালোচনা' : 'In Review'}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-[#006A4E] dark:text-[#6ee7b7]">
            {applications.filter((a) => a.status === 'submitted' || a.status === 'under_review').length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {bn ? 'অনুমোদিত' : 'Approved'}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            {applications.filter((a) => a.status === 'approved').length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {bn ? 'অপঠিত নোটিফিকেশন' : 'Unread Alerts'}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400">
            {unreadNotifs}
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {(
          [
            { id: 'applications', labelBn: 'আমার আবেদনসমূহ', labelEn: 'My Applications', icon: FileText },
            {
              id: 'notifications',
              labelBn: `নোটিফিকেশন (${unreadNotifs})`,
              labelEn: `Notifications (${unreadNotifs})`,
              icon: Bell,
            },
            { id: 'documents', labelBn: 'ব্যক্তিগত নথি', labelEn: 'My Document Records', icon: FolderPlus },
            { id: 'profile', labelBn: 'প্রোফাইল সেটিংস', labelEn: 'Profile Settings', icon: UserIcon },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? 'bg-[#006A4E] text-white'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              {bn ? tab.labelBn : tab.labelEn}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'applications' && (
        <div className="space-y-4">
          {applications.length === 0 ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center">
              <Clock className="w-10 h-10 mx-auto text-slate-400 mb-3" />
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {bn
                  ? 'আপনি এখনো কোনো ই-সেবা আবেদন জমা দেননি। অনলাইন আবেদন জমা দিয়ে এখানে অবস্থা ট্র্যাক করতে পারেন।'
                  : 'You have not submitted any e-service applications yet. Submit an application to track it here.'}
              </p>
              <button
                type="button"
                onClick={() => navigate('services')}
                className="mt-4 px-4 py-2 rounded-lg bg-[#006A4E] text-white text-sm font-medium hover:bg-[#00553e]"
              >
                {bn ? 'ই-সেবা পোর্টাল দেখুন' : 'Browse E-Services'}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {applications.map((app) => {
                const st = statusMeta(app.status);
                const canEdit = app.status !== 'approved' && app.status !== 'rejected';
                const isEditing = editingAppId === app.id;
                return (
                  <div
                    key={app.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-mono text-xs font-semibold px-2.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[#102A43] dark:text-slate-200">
                            {app.trackingCode}
                          </span>
                          <span className={`text-xs font-semibold px-2.5 py-0.5 rounded border ${st.cls}`}>
                            {bn ? st.bn : st.en}
                          </span>
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            {app.district} · {app.organization || (bn ? 'ব্যক্তিগত' : 'Individual')}
                          </span>
                        </div>
                        <h3 className="text-base font-semibold text-[#102A43] dark:text-white">
                          {bn ? app.serviceTitleBn : app.serviceTitleEn}
                        </h3>
                        {(app.nidNumber || app.applicationSubject || app.upazila) && (
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {app.applicationSubject ? `${app.applicationSubject} · ` : ''}
                            {app.nidNumber ? `NID: ${app.nidNumber} · ` : ''}
                            {app.upazila ? `${app.upazila}, ` : ''}
                            {app.district}
                          </p>
                        )}
                        <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                          {app.summary}
                        </p>
                        {app.adminNotes && (
                          <p className="text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-lg px-3 py-2 mt-2">
                            <span className="font-semibold">
                              {bn ? 'পর্যালোচক মন্তব্য:' : 'Reviewer Note:'}
                            </span>{' '}
                            {app.adminNotes}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setViewingApp(app)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#006A4E] text-white text-xs font-medium hover:bg-[#00553e]"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          {bn ? 'পূর্ণাঙ্গ ফরম দেখুন' : 'View Full Form'}
                        </button>
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => (isEditing ? setEditingAppId(null) : startEditApplication(app))}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors ${
                              app.status === 'info_requested'
                                ? 'border-amber-400 bg-amber-50 text-amber-900 dark:bg-amber-950/50 dark:text-amber-200 dark:border-amber-700'
                                : 'border-slate-200 dark:border-slate-700 text-[#102A43] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                            }`}
                          >
                            {isEditing ? <X className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
                            {isEditing
                              ? bn
                                ? 'বাতিল'
                                : 'Cancel'
                              : app.status === 'info_requested'
                              ? bn
                                ? 'তথ্য হালনাগাদ করুন'
                                : 'Provide Info'
                              : bn
                              ? 'তথ্য সম্পাদনা'
                              : 'Edit Details'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDownloadReceipt(app)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-[#102A43] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                        >
                          <Download className="w-3.5 h-3.5" />
                          {bn ? 'স্লিপ ডাউনলোড' : 'Download Slip'}
                        </button>
                      </div>
                    </div>

                    {isEditing && (
                      <form
                        onSubmit={(e) => handleSaveApplicationEdit(e, app.id)}
                        className="border-t border-slate-200 dark:border-slate-800 pt-4 grid grid-cols-1 md:grid-cols-2 gap-3 bg-[#F7FAF8] dark:bg-slate-950/60 p-4 rounded-xl"
                      >
                        <div>
                          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                            {bn ? 'মোবাইল নম্বর' : 'Mobile Number'}
                          </label>
                          <input
                            type="text"
                            value={editPhone}
                            onChange={(e) => setEditPhone(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                            {bn ? 'প্রতিষ্ঠান / সংস্থা' : 'Organization'}
                          </label>
                          <input
                            type="text"
                            value={editOrg}
                            onChange={(e) => setEditOrg(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                            {bn ? 'সংযুক্ত নথির রেফারেন্স' : 'Attachment Reference'}
                          </label>
                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              type="text"
                              value={editAttachment}
                              onChange={(e) => setEditAttachment(e.target.value)}
                              className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
                            />
                            <label className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 text-center">
                              {bn ? 'ফাইল নির্বাচন' : 'Pick File'}
                              <input
                                type="file"
                                className="hidden"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) setEditAttachment(f.name);
                                }}
                              />
                            </label>
                          </div>
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                            {bn ? 'আবেদনের বিস্তারিত বিবরণ (কমপক্ষে ১০ অক্ষর)' : 'Application Summary (min 10 chars)'}
                          </label>
                          <textarea
                            rows={3}
                            required
                            minLength={10}
                            value={editSummary}
                            onChange={(e) => setEditSummary(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white"
                          />
                        </div>
                        <div className="md:col-span-2 flex justify-end gap-2">
                          <button
                            type="submit"
                            disabled={savingAppEdit}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#006A4E] text-white text-xs font-semibold hover:bg-[#00553e] disabled:opacity-60"
                          >
                            <Save className="w-3.5 h-3.5" />
                            {savingAppEdit ? (bn ? 'সংরক্ষণ হচ্ছে...' : 'Saving...') : bn ? 'তথ্য সংরক্ষণ করুন' : 'Save Update'}
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'notifications' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800">
          {notifications.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {bn ? 'কোনো নতুন নোটিফিকেশন নেই।' : 'No notifications yet.'}
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`p-4 flex items-start justify-between gap-4 ${
                  n.read ? 'opacity-70' : 'bg-[#F7FAF8] dark:bg-slate-800/40'
                }`}
              >
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[#102A43] dark:text-white">
                    {bn ? n.titleBn : n.titleEn}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {bn ? n.messageBn : n.messageEn}
                  </p>
                </div>
                {!n.read ? (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(n.id)}
                    className="shrink-0 inline-flex items-center gap-1 text-xs font-medium text-[#006A4E] dark:text-[#6ee7b7] hover:underline"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {bn ? 'পঠিত' : 'Mark read'}
                  </button>
                ) : (
                  <span className="text-xs text-slate-400">{bn ? 'পঠিত' : 'Read'}</span>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'documents' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={handleCreatePersonalDoc}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
          >
            <h2 className="text-base font-bold text-[#102A43] dark:text-white">
              {bn ? 'ব্যক্তিগত নথির তথ্য যোগ করুন' : 'Add Personal Document Record'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {bn
                ? 'এটি কেবল আপনার ব্যক্তিগত ড্যাশবোর্ডে সংরক্ষিত মেটাডাটা রেকর্ড (সর্বসাধারণের জন্য উন্মুক্ত নয়)।'
                : 'Stored privately as personal document metadata in your dashboard (not publicly listed).'}
            </p>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {bn ? 'ফাইল থেকে তথ্য অটো-ফিল (ঐচ্ছিক)' : 'Auto-fill from File (Optional)'}
              </label>
              <input
                type="file"
                onChange={(e) => handleDocFilePicked(e.target.files?.[0])}
                className="w-full text-xs text-slate-600 dark:text-slate-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-[#DCEFE5] file:text-[#006A4E] file:font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {bn ? 'নথির নাম (বাংলা)' : 'Document Title (Bangla)'}
              </label>
              <input
                type="text"
                value={docTitleBn}
                onChange={(e) => setDocTitleBn(e.target.value)}
                required
                placeholder={bn ? 'যেমন: স্নাতক সনদ কপি' : 'e.g. Graduation Certificate'}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {bn ? 'নথির নাম (ইংরেজি)' : 'Document Title (English)'}
              </label>
              <input
                type="text"
                value={docTitleEn}
                onChange={(e) => setDocTitleEn(e.target.value)}
                placeholder="e.g. University Certificate Reference"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {bn ? 'ধরন' : 'Type'}
                </label>
                <select
                  value={docFileType}
                  onChange={(e) => setDocFileType(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                >
                  <option value="PDF">PDF</option>
                  <option value="DOCX">DOCX</option>
                  <option value="PNG">PNG</option>
                  <option value="ZIP">ZIP</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {bn ? 'আকার' : 'Size Label'}
                </label>
                <input
                  type="text"
                  value={docSize}
                  onChange={(e) => setDocSize(e.target.value)}
                  placeholder="e.g. 420 KB"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {bn ? 'বিভাগ' : 'Category'}
              </label>
              <input
                type="text"
                value={docCategory}
                onChange={(e) => setDocCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {bn ? 'সংক্ষিপ্ত নোট' : 'Notes'}
              </label>
              <textarea
                rows={2}
                value={docSummary}
                onChange={(e) => setDocSummary(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>
            <button
              type="submit"
              disabled={savingDoc}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#006A4E] text-white text-sm font-semibold hover:bg-[#00553e] disabled:opacity-60"
            >
              <FolderPlus className="w-4 h-4" />
              {savingDoc ? (bn ? 'সংরক্ষণ হচ্ছে...' : 'Saving...') : bn ? 'নথি রেকর্ড সংরক্ষণ' : 'Save Record'}
            </button>
          </form>

          <div className="lg:col-span-2 min-w-0 space-y-3">
            {personalDocs.length === 0 ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                {bn ? 'এখনো কোনো ব্যক্তিগত নথি রেকর্ড যোগ করা হয়নি।' : 'No personal document records added yet.'}
              </div>
            ) : (
              personalDocs.map((docItem) => (
                <div
                  key={docItem.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-start justify-between gap-4"
                >
                  <div>
                    <h3 className="text-sm font-semibold text-[#102A43] dark:text-white">
                      {bn ? docItem.titleBn : docItem.titleEn}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {docItem.category} · {docItem.fileType} · {docItem.fileSizeLabel || 'N/A'}
                    </p>
                    {docItem.summary && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5">
                        {docItem.summary}
                      </p>
                    )}
                  </div>
                  {confirmDeleteDocId === docItem.id ? (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteDocumentMeta(docItem.id);
                          setConfirmDeleteDocId(null);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
                      >
                        {bn ? 'নিশ্চিত করুন' : 'Confirm'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteDocId(null)}
                        className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300"
                      >
                        {bn ? 'না' : 'Cancel'}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteDocId(docItem.id)}
                      className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                      title={bn ? 'মুছে ফেলুন' : 'Delete'}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="max-w-2xl rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
        >
          <h2 className="text-lg font-bold text-[#102A43] dark:text-white">
            {bn ? 'ব্যক্তিগত প্রোফাইল তথ্য' : 'Personal Profile Information'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {bn ? 'পূর্ণ নাম' : 'Display Name'}
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {bn ? 'মোবাইল নম্বর' : 'Phone Number'}
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+8801XXXXXXXXX"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {bn ? 'জেলা' : 'District'}
              </label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              >
                {BANGLADESH_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {bn ? 'প্রতিষ্ঠান / বিশ্ববিদ্যালয়' : 'Organization / Institution'}
              </label>
              <input
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>
          </div>
          <div className="pt-2">
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#006A4E] text-white text-sm font-semibold hover:bg-[#00553e] disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {savingProfile ? (bn ? 'সংরক্ষণ হচ্ছে...' : 'Saving...') : bn ? 'প্রোফাইল সংরক্ষণ করুন' : 'Save Profile'}
            </button>
          </div>
        </form>
      )}

      <OfficialApplicationViewModal
        application={viewingApp}
        bn={bn}
        onClose={() => setViewingApp(null)}
      />
    </div>
  );
}
