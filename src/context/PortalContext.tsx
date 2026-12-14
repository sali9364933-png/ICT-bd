import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  getProvisionerAuth,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  DEFAULT_WEBSITE_SETTINGS,
  INITIAL_DOCUMENTS,
  INITIAL_KB,
  INITIAL_NEWS,
  INITIAL_PROJECTS,
  INITIAL_SERVICES,
  INITIAL_STARTUPS,
  INITIAL_TRAINING,
} from '../data/seedData';
import {
  AiConversationLog,
  AiKnowledgeItem,
  ApplicationStatus,
  AuditLog,
  BulkDeletableKind,
  CredentialAdminAccount,
  DigitalService,
  IctProject,
  Language,
  NewsNotice,
  RouteId,
  ServiceApplication,
  StartupEntry,
  ThemeMode,
  TrainingProgram,
  UploadedDocument,
  UploadedFileAsset,
  UserNotification,
  UserProfile,
  UserRole,
  WebsiteSettings,
} from '../types/portal';

interface AccessibilitySettings {
  highContrast: boolean;
  largeText: boolean;
  reduceMotion: boolean;
}

interface PortalContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  accessibility: AccessibilitySettings;
  toggleAccessibility: (key: keyof AccessibilitySettings) => void;
  route: RouteId;
  selectedServiceId: string | null;
  navigate: (route: RouteId, options?: { serviceId?: string }) => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  // Auth
  authReady: boolean;
  isAuthenticated: boolean;
  authMode: 'firebase' | 'credentials' | null;
  user: User | null;
  userProfile: UserProfile | null;
  isStaff: boolean;
  isSuperAdmin: boolean;
  hasRole: (roles: UserRole[]) => boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithAdminCredentials: (username: string, password: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  updateOwnProfile: (patch: Partial<Pick<UserProfile, 'displayName' | 'phone' | 'district' | 'organization'>>) => Promise<void>;
  // Credentialed Admins (Super Admin)
  credentialAdmins: CredentialAdminAccount[];
  loadingCredentialAdmins: boolean;
  refreshCredentialAdmins: () => Promise<void>;
  createCredentialAdmin: (payload: {
    username: string;
    displayName: string;
    role: Exclude<UserRole, 'CITIZEN'>;
    password: string;
    email?: string;
  }) => Promise<CredentialAdminAccount>;
  updateCredentialAdmin: (
    id: string,
    patch: {
      displayName?: string;
      role?: Exclude<UserRole, 'CITIZEN'>;
      status?: 'active' | 'suspended';
      newPassword?: string;
    }
  ) => Promise<void>;
  deleteCredentialAdmin: (id: string) => Promise<void>;
  // Uploaded Files
  uploadedFiles: UploadedFileAsset[];
  loadingUploadedFiles: boolean;
  refreshUploadedFiles: () => Promise<void>;
  uploadAdminFile: (file: File) => Promise<UploadedFileAsset>;
  deleteAdminFile: (storedName: string) => Promise<void>;
  // Data
  settings: WebsiteSettings;
  services: DigitalService[];
  projects: IctProject[];
  news: NewsNotice[];
  startups: StartupEntry[];
  trainingPrograms: TrainingProgram[];
  knowledgeBase: AiKnowledgeItem[];
  documents: UploadedDocument[];
  applications: ServiceApplication[];
  allApplications: ServiceApplication[];
  allUsers: UserProfile[];
  notifications: UserNotification[];
  aiLogs: AiConversationLog[];
  auditLogs: AuditLog[];
  loadingData: boolean;
  // Actions
  submitApplication: (
    payload: {
      service: DigitalService;
      applicantName: string;
      applicantPhone: string;
      district: string;
      organization: string;
      summary: string;
      attachmentName: string;
    } & Partial<
      Omit<
        ServiceApplication,
        | 'id'
        | 'trackingCode'
        | 'serviceId'
        | 'serviceTitleBn'
        | 'serviceTitleEn'
        | 'applicantUid'
        | 'applicantEmail'
        | 'status'
        | 'adminNotes'
        | 'reviewedBy'
        | 'createdAt'
        | 'updatedAt'
      >
    >
  ) => Promise<ServiceApplication>;
  updateOwnApplication: (
    applicationId: string,
    patch: {
      applicantPhone: string;
      organization: string;
      summary: string;
      attachmentName: string;
    }
  ) => Promise<void>;
  updateApplicationStatus: (
    applicationId: string,
    status: ApplicationStatus,
    adminNotes: string
  ) => Promise<void>;
  deleteApplication: (applicationId: string) => Promise<void>;
  bulkDeleteAdminItems: (kind: BulkDeletableKind, ids: string[]) => Promise<number>;
  updateWebsiteSettings: (patch: Partial<WebsiteSettings>) => Promise<void>;
  saveService: (item: DigitalService) => Promise<void>;
  deleteService: (id: string) => Promise<void>;
  saveProject: (item: IctProject) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  saveNews: (item: NewsNotice) => Promise<void>;
  deleteNews: (id: string) => Promise<void>;
  saveStartup: (item: StartupEntry) => Promise<void>;
  deleteStartup: (id: string) => Promise<void>;
  saveTrainingProgram: (item: TrainingProgram) => Promise<void>;
  deleteTrainingProgram: (id: string) => Promise<void>;
  saveKnowledgeItem: (item: AiKnowledgeItem) => Promise<void>;
  deleteKnowledgeItem: (id: string) => Promise<void>;
  saveDocumentMeta: (item: UploadedDocument) => Promise<void>;
  deleteDocumentMeta: (id: string) => Promise<void>;
  updateUserRoleStatus: (uid: string, role: UserRole, status: 'active' | 'suspended') => Promise<void>;
  logAiConversation: (entry: {
    question: string;
    answerSnippet: string;
    language: Language;
    unanswered: boolean;
  }) => Promise<string | null>;
  rateAiConversation: (convId: string, helpful: 'up' | 'down') => Promise<void>;
  markNotificationRead: (notifId: string) => Promise<void>;
  seedDemoCatalogToFirestore: () => Promise<number>;
  // AI Floating Drawer control
  aiOpen: boolean;
  setAiOpen: (open: boolean) => void;
  toast: { type: 'success' | 'error'; text: string } | null;
  showToast: (type: 'success' | 'error', text: string) => void;
}

const PortalContext = createContext<PortalContextValue | null>(null);

const VALID_ROUTES: RouteId[] = [
  'home',
  'about',
  'services',
  'education',
  'startup',
  'industry',
  'projects',
  'news',
  'policies',
  'transparency',
  'contact',
  'dashboard',
  'admin',
];

function parseBrowserRoute(): RouteId {
  const hashRaw = window.location.hash
    .replace(/^#\/?/, '')
    .split('?')[0]
    .replace(/\/+$/, '')
    .toLowerCase();
  if (hashRaw === 'admin-panel' || hashRaw === 'adminpanel') return 'admin';
  if (VALID_ROUTES.includes(hashRaw as RouteId)) return hashRaw as RouteId;

  const pathSeg = window.location.pathname
    .replace(/^\/+|\/+$/g, '')
    .split('/')[0]
    .toLowerCase();
  if (pathSeg === 'admin-panel' || pathSeg === 'adminpanel') return 'admin';
  if (VALID_ROUTES.includes(pathSeg as RouteId)) return pathSeg as RouteId;

  return 'home';
}

function makeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`;
}

function usernameToDocId(username: string): string {
  const normalized = username.trim().replace(/^@+/, '').toLowerCase();
  const bytes = new TextEncoder().encode(normalized);
  let hex = '';
  for (const b of bytes) {
    hex += b.toString(16).padStart(2, '0');
  }
  return `u_${hex}`;
}

function toMillis(value: unknown): number {
  if (!value) return 0;
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const t = Date.parse(value);
    return Number.isNaN(t) ? 0 : t;
  }
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'object') {
    const v = value as { toMillis?: () => number; seconds?: number };
    if (typeof v.toMillis === 'function') {
      try {
        return v.toMillis();
      } catch {
        return 0;
      }
    }
    if (typeof v.seconds === 'number') return v.seconds * 1000;
  }
  return 0;
}

function sortByCreatedDesc<T extends { createdAt?: unknown }>(list: T[]): T[] {
  return [...list].sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
}

function mergeCatalog<T extends { id: string }>(
  seed: T[],
  remote: T[],
  deletedIds: Set<string>,
  overrideList?: T[]
): T[] {
  if (Array.isArray(overrideList)) {
    return overrideList.filter((item) => item && typeof item.id === 'string' && !deletedIds.has(item.id));
  }
  const map = new Map<string, T>();
  for (const item of seed) {
    if (!deletedIds.has(item.id)) map.set(item.id, item);
  }
  for (const item of remote) {
    if (!deletedIds.has(item.id)) map.set(item.id, item);
  }
  return Array.from(map.values());
}

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('ict_portal_lang');
    return saved === 'en' ? 'en' : 'bn';
  });

  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('ict_portal_theme');
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [accessibility, setAccessibility] = useState<AccessibilitySettings>({
    highContrast: false,
    largeText: false,
    reduceMotion: false,
  });

  const [route, setRoute] = useState<RouteId>(() => parseBrowserRoute());
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
  const [globalSearch, setGlobalSearch] = useState('');

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [firebaseProfile, setFirebaseProfile] = useState<UserProfile | null>(null);
  const [customAdminToken, setCustomAdminToken] = useState<string | null>(null);
  const [customAdminProfile, setCustomAdminProfile] = useState<CredentialAdminAccount | null>(null);
  const [credentialAdmins, setCredentialAdmins] = useState<CredentialAdminAccount[]>([]);
  const [loadingCredentialAdmins, setLoadingCredentialAdmins] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFileAsset[]>([]);
  const [loadingUploadedFiles, setLoadingUploadedFiles] = useState(false);

  const [settings, setSettings] = useState<WebsiteSettings>(DEFAULT_WEBSITE_SETTINGS);
  const [services, setServices] = useState<DigitalService[]>(INITIAL_SERVICES);
  const [projects, setProjects] = useState<IctProject[]>(INITIAL_PROJECTS);
  const [news, setNews] = useState<NewsNotice[]>(INITIAL_NEWS);
  const [startups, setStartups] = useState<StartupEntry[]>(INITIAL_STARTUPS);
  const [trainingPrograms, setTrainingPrograms] = useState<TrainingProgram[]>(INITIAL_TRAINING);
  const [knowledgeBase, setKnowledgeBase] = useState<AiKnowledgeItem[]>(INITIAL_KB);
  const [documents, setDocuments] = useState<UploadedDocument[]>(INITIAL_DOCUMENTS);

  const [applications, setApplications] = useState<ServiceApplication[]>([]);
  const [allApplications, setAllApplications] = useState<ServiceApplication[]>([]);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [notifications, setNotifications] = useState<UserNotification[]>([]);
  const [aiLogs, setAiLogs] = useState<AiConversationLog[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [deletedCatalogIds, setDeletedCatalogIds] = useState<Record<string, string[]>>({});
  const [loadingData, setLoadingData] = useState(true);

  const [aiOpen, setAiOpen] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (type: 'success' | 'error', text: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast({ type, text });
    toastTimerRef.current = window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
      toastTimerRef.current = null;
    }, 4500);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('ict_portal_lang', lang);
    document.documentElement.lang = lang;
  };

  const toggleLanguage = () => setLanguage(language === 'bn' ? 'en' : 'bn');

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      localStorage.setItem('ict_portal_theme', next);
      return next;
    });
  };

  const toggleAccessibility = (key: keyof AccessibilitySettings) => {
    setAccessibility((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.classList.toggle('high-contrast', accessibility.highContrast);
    root.classList.toggle('large-text', accessibility.largeText);
    root.classList.toggle('reduce-motion', accessibility.reduceMotion);
    root.lang = language;
    if (/^#[0-9a-fA-F]{6}$/.test(settings.primaryColor)) {
      root.style.setProperty('--gov-green', settings.primaryColor);
    }
    if (/^#[0-9a-fA-F]{6}$/.test(settings.accentColor)) {
      root.style.setProperty('--gov-gold', settings.accentColor);
    }
    const nextTitle = language === 'bn' ? settings.siteNameBn : settings.siteNameEn;
    if (nextTitle) {
      document.title = nextTitle;
    }
  }, [
    theme,
    accessibility,
    language,
    settings.primaryColor,
    settings.accentColor,
    settings.siteNameBn,
    settings.siteNameEn,
  ]);

  useEffect(() => {
    const onRouteChange = () => setRoute(parseBrowserRoute());
    window.addEventListener('popstate', onRouteChange);
    window.addEventListener('hashchange', onRouteChange);
    return () => {
      window.removeEventListener('popstate', onRouteChange);
      window.removeEventListener('hashchange', onRouteChange);
    };
  }, []);

  const navigate = (nextRoute: RouteId, options?: { serviceId?: string }) => {
    setRoute(nextRoute);
    if (options?.serviceId !== undefined) {
      setSelectedServiceId(options.serviceId);
    }
    const targetPath = nextRoute === 'home' ? '/' : `/${nextRoute}`;
    if (window.location.pathname !== targetPath || window.location.hash) {
      try {
        window.history.pushState({ route: nextRoute }, '', targetPath);
      } catch {
        window.location.hash = `#${nextRoute}`;
      }
    }
    window.scrollTo({ top: 0, behavior: accessibility.reduceMotion ? 'auto' : 'smooth' });
  };

  const userProfile: UserProfile | null = useMemo(() => {
    if (firebaseProfile) return firebaseProfile;
    if (customAdminProfile) {
      return {
        uid: customAdminProfile.uid,
        email: customAdminProfile.email || customAdminProfile.username,
        displayName: customAdminProfile.displayName,
        role: customAdminProfile.role,
        status: customAdminProfile.status,
        district: 'Dhaka',
        organization: 'ICT Division Portal Admin',
        createdAt: customAdminProfile.createdAt,
        updatedAt: customAdminProfile.updatedAt,
      };
    }
    return null;
  }, [firebaseProfile, customAdminProfile]);

  const isAuthenticated = Boolean(user || customAdminProfile);
  const authMode: 'firebase' | 'credentials' | null = user ? 'firebase' : customAdminProfile ? 'credentials' : null;

  const isStaff = useMemo(() => {
    if (!userProfile || userProfile.status !== 'active') return false;
    return userProfile.role !== 'CITIZEN';
  }, [userProfile]);

  const isSuperAdmin = useMemo(() => {
    if (!userProfile || userProfile.status !== 'active') return false;
    return (
      userProfile.role === 'SUPER_ADMIN' ||
      (user?.email === BOOTSTRAP_ADMIN_EMAIL && Boolean(user?.emailVerified))
    );
  }, [userProfile, user]);

  const hasRole = (roles: UserRole[]) => {
    if (!userProfile || userProfile.status !== 'active') return false;
    if (userProfile.role === 'SUPER_ADMIN') return true;
    return roles.includes(userProfile.role);
  };

  // Auth listener + user profile bootstrap
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        setFirebaseProfile(null);
        setApplications([]);
        setNotifications([]);
        setAllApplications([]);
        setAllUsers([]);
        setAuditLogs([]);
        setDocuments((prev) => prev.filter((d) => d.isPublic));
        setAuthReady(true);
        return;
      }

      // Clear any prior credential session when signing in via Firebase Google
      setCustomAdminToken(null);
      setCustomAdminProfile(null);

      try {
        const userRef = doc(db, 'users', firebaseUser.uid);
        const snap = await getDoc(userRef);
        const isBootstrap =
          firebaseUser.email === BOOTSTRAP_ADMIN_EMAIL && firebaseUser.emailVerified;

        if (snap.exists()) {
          const data = snap.data() as UserProfile;
          if (isBootstrap && data.role !== 'SUPER_ADMIN') {
            setFirebaseProfile({ ...data, role: 'SUPER_ADMIN' });
          } else {
            setFirebaseProfile(data);
          }
        } else {
          const newProfile: UserProfile = {
            uid: firebaseUser.uid,
            email: firebaseUser.email || '',
            displayName: firebaseUser.displayName || 'Portal User',
            photoURL: firebaseUser.photoURL || '',
            role: isBootstrap ? 'SUPER_ADMIN' : 'CITIZEN',
            status: 'active',
            phone: '',
            district: 'Dhaka',
            organization: '',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(userRef, newProfile);
          setFirebaseProfile(newProfile);
        }
      } catch (err) {
        console.error('Auth profile sync error:', err);
      } finally {
        setAuthReady(true);
      }
    });
    return unsub;
  }, []);

  // Load public catalog once (quota-efficient bounded getDocs)
  useEffect(() => {
    let active = true;
    async function loadPublicCatalog() {
      setLoadingData(true);
      try {
        const settingsSnap = await getDoc(doc(db, 'websiteSettings', 'global'));
        if (active && settingsSnap.exists()) {
          setSettings({ ...DEFAULT_WEBSITE_SETTINGS, ...(settingsSnap.data() as WebsiteSettings) });
        }

        const mergeById = <T extends { id: string }>(seed: T[], remote: T[]): T[] => {
          if (remote.length === 0) return seed;
          const map = new Map<string, T>();
          seed.forEach((s) => map.set(s.id, s));
          remote.forEach((r) => map.set(r.id, r));
          return Array.from(map.values());
        };

        const [srvSnap, projSnap, newsSnap, stSnap, trSnap, kbSnap, docSnap, overridesResp] = await Promise.all([
          getDocs(query(collection(db, 'services'), where('isPublished', '==', true), limit(40))).catch(() => null),
          getDocs(query(collection(db, 'projects'), where('isPublished', '==', true), limit(40))).catch(() => null),
          getDocs(query(collection(db, 'news'), where('isPublished', '==', true), limit(50))).catch(() => null),
          getDocs(query(collection(db, 'startups'), where('isPublished', '==', true), limit(40))).catch(() => null),
          getDocs(query(collection(db, 'trainingPrograms'), where('isPublished', '==', true), limit(40))).catch(() => null),
          getDocs(query(collection(db, 'aiKnowledgeBase'), where('isApproved', '==', true), limit(50))).catch(() => null),
          getDocs(query(collection(db, 'uploadedDocuments'), where('isPublic', '==', true), limit(40))).catch(() => null),
          fetch('/api/portal-overrides').then((r) => (r.ok ? r.json() : null)).catch(() => null),
        ]);

        if (!active) return;
        const overrides = (overridesResp?.overrides || {}) as Record<string, unknown>;
        const rawDeleted =
          overrides.deletedIds && typeof overrides.deletedIds === 'object' && !Array.isArray(overrides.deletedIds)
            ? (overrides.deletedIds as Record<string, string[]>)
            : {};
        setDeletedCatalogIds(rawDeleted);
        const delSet = (section: string) => new Set(Array.isArray(rawDeleted[section]) ? rawDeleted[section] : []);

        if (overrides.websiteSettings && typeof overrides.websiteSettings === 'object') {
          setSettings((prev) => ({ ...prev, ...(overrides.websiteSettings as WebsiteSettings) }));
        }
        setServices(
          mergeCatalog(
            INITIAL_SERVICES,
            srvSnap ? srvSnap.docs.map((d) => ({ ...(d.data() as DigitalService), id: d.id })) : [],
            delSet('services'),
            Array.isArray(overrides.services) ? (overrides.services as DigitalService[]) : undefined
          )
        );
        setProjects(
          mergeCatalog(
            INITIAL_PROJECTS,
            projSnap ? projSnap.docs.map((d) => ({ ...(d.data() as IctProject), id: d.id })) : [],
            delSet('projects'),
            Array.isArray(overrides.projects) ? (overrides.projects as IctProject[]) : undefined
          )
        );
        setNews(
          mergeCatalog(
            INITIAL_NEWS,
            newsSnap ? newsSnap.docs.map((d) => ({ ...(d.data() as NewsNotice), id: d.id })) : [],
            delSet('news'),
            Array.isArray(overrides.news) ? (overrides.news as NewsNotice[]) : undefined
          )
        );
        setStartups(
          mergeCatalog(
            INITIAL_STARTUPS,
            stSnap ? stSnap.docs.map((d) => ({ ...(d.data() as StartupEntry), id: d.id })) : [],
            delSet('startups'),
            Array.isArray(overrides.startups) ? (overrides.startups as StartupEntry[]) : undefined
          )
        );
        setTrainingPrograms(
          mergeCatalog(
            INITIAL_TRAINING,
            trSnap ? trSnap.docs.map((d) => ({ ...(d.data() as TrainingProgram), id: d.id })) : [],
            delSet('trainingPrograms'),
            Array.isArray(overrides.trainingPrograms) ? (overrides.trainingPrograms as TrainingProgram[]) : undefined
          )
        );
        setKnowledgeBase(
          mergeCatalog(
            INITIAL_KB,
            kbSnap ? kbSnap.docs.map((d) => ({ ...(d.data() as AiKnowledgeItem), id: d.id })) : [],
            delSet('knowledgeBase'),
            Array.isArray(overrides.knowledgeBase) ? (overrides.knowledgeBase as AiKnowledgeItem[]) : undefined
          )
        );
        setDocuments(
          mergeCatalog(
            INITIAL_DOCUMENTS,
            docSnap ? docSnap.docs.map((d) => ({ ...(d.data() as UploadedDocument), id: d.id })) : [],
            delSet('documents'),
            Array.isArray(overrides.documents)
              ? (overrides.documents as UploadedDocument[]).filter((d) => d.isPublic !== false)
              : undefined
          )
        );
      } catch (err) {
        console.error('Public catalog load warning:', err);
      } finally {
        if (active) setLoadingData(false);
      }
    }
    loadPublicCatalog();
    return () => {
      active = false;
    };
  }, []);

  // Authenticated user's own applications, notifications & personal documents (gated on authReady + uid)
  const uid = user?.uid;
  useEffect(() => {
    if (!authReady || !uid) return;
    let active = true;

    const appQuery = query(
      collection(db, 'applications'),
      where('applicantUid', '==', uid),
      limit(50)
    );
    const unsubApps = onSnapshot(
      appQuery,
      (snap) => {
        const items = snap.docs.map((d) => ({ ...(d.data() as ServiceApplication), id: d.id }));
        setApplications(sortByCreatedDesc(items));
      },
      (err) => {
        console.error('Applications listener error:', err);
      }
    );

    const notifQuery = query(
      collection(db, 'notifications'),
      where('uid', '==', uid),
      limit(30)
    );
    const unsubNotifs = onSnapshot(
      notifQuery,
      (snap) => {
        const items = snap.docs.map((d) => ({ ...(d.data() as UserNotification), id: d.id }));
        setNotifications(sortByCreatedDesc(items));
      },
      (err) => {
        console.error('Notifications listener error:', err);
      }
    );

    getDocs(query(collection(db, 'uploadedDocuments'), where('uploadedByUid', '==', uid), limit(50)))
      .then((snap) => {
        if (!active || snap.empty) return;
        const ownDocs = snap.docs.map((d) => ({ ...(d.data() as UploadedDocument), id: d.id }));
        setDocuments((prev) => {
          const map = new Map<string, UploadedDocument>();
          prev.forEach((docItem) => map.set(docItem.id, docItem));
          ownDocs.forEach((docItem) => map.set(docItem.id, docItem));
          return sortByCreatedDesc(Array.from(map.values()));
        });
      })
      .catch(() => {});

    return () => {
      active = false;
      unsubApps();
      unsubNotifs();
    };
  }, [authReady, uid]);

  // Admin operational feeds (gated on authReady + uid + isStaff)
  useEffect(() => {
    if (!authReady || !uid || !isStaff) return;
    let active = true;

    async function loadAdminFeeds() {
      try {
        const [appsSnap, usersSnap, logsSnap, aiSnap, docsSnap, srvSnap, projSnap, newsSnap, stSnap, trSnap, kbSnap] =
          await Promise.all([
            getDocs(query(collection(db, 'applications'), limit(100))).catch(() => null),
            getDocs(query(collection(db, 'users'), limit(100))).catch(() => null),
            getDocs(query(collection(db, 'auditLogs'), orderBy('createdAt', 'desc'), limit(50))).catch(() => null),
            getDocs(query(collection(db, 'aiConversations'), limit(80))).catch(() => null),
            getDocs(query(collection(db, 'uploadedDocuments'), limit(60))).catch(() => null),
            getDocs(query(collection(db, 'services'), limit(60))).catch(() => null),
            getDocs(query(collection(db, 'projects'), limit(60))).catch(() => null),
            getDocs(query(collection(db, 'news'), limit(60))).catch(() => null),
            getDocs(query(collection(db, 'startups'), limit(60))).catch(() => null),
            getDocs(query(collection(db, 'trainingPrograms'), limit(60))).catch(() => null),
            getDocs(query(collection(db, 'aiKnowledgeBase'), limit(60))).catch(() => null),
          ]);
        if (!active) return;
        if (appsSnap) {
          setAllApplications(sortByCreatedDesc(appsSnap.docs.map((d) => ({ ...(d.data() as ServiceApplication), id: d.id }))));
        }
        if (usersSnap) setAllUsers(usersSnap.docs.map((d) => d.data() as UserProfile));
        if (logsSnap) setAuditLogs(sortByCreatedDesc(logsSnap.docs.map((d) => ({ ...(d.data() as AuditLog), id: d.id }))));
        if (aiSnap) setAiLogs(sortByCreatedDesc(aiSnap.docs.map((d) => ({ ...(d.data() as AiConversationLog), id: d.id }))));

        const mergeRemote = <T extends { id: string }>(current: T[], snap: typeof srvSnap, section: string): T[] => {
          if (!snap || snap.empty) return current;
          const delSet = new Set(deletedCatalogIds[section] || []);
          const map = new Map<string, T>();
          current.forEach((item) => {
            if (!delSet.has(item.id)) map.set(item.id, item);
          });
          snap.docs.forEach((d) => {
            if (!delSet.has(d.id)) map.set(d.id, { ...(d.data() as T), id: d.id });
          });
          return Array.from(map.values());
        };

        if (docsSnap) setDocuments((prev) => mergeRemote(prev, docsSnap, 'documents'));
        if (srvSnap) setServices((prev) => mergeRemote(prev, srvSnap, 'services'));
        if (projSnap) setProjects((prev) => mergeRemote(prev, projSnap, 'projects'));
        if (newsSnap) setNews((prev) => mergeRemote(prev, newsSnap, 'news'));
        if (stSnap) setStartups((prev) => mergeRemote(prev, stSnap, 'startups'));
        if (trSnap) setTrainingPrograms((prev) => mergeRemote(prev, trSnap, 'trainingPrograms'));
        if (kbSnap) setKnowledgeBase((prev) => mergeRemote(prev, kbSnap, 'knowledgeBase'));
      } catch (err) {
        console.error('Admin feed error:', err);
      }
    }
    loadAdminFeeds();
    return () => {
      active = false;
    };
  }, [authReady, uid, isStaff]);

  const handleUnauthorized = () => {
    if (!customAdminToken && !customAdminProfile) return;
    setCustomAdminToken(null);
    setCustomAdminProfile(null);
    setCredentialAdmins([]);
    setUploadedFiles([]);
    setAllApplications([]);
    showToast(
      'error',
      language === 'bn'
        ? 'অ্যাডমিন সেশনের মেয়াদ শেষ হয়েছে। অনুগ্রহ করে পুনরায় সাইন-ইন করুন।'
        : 'Admin session expired. Please sign in again.'
    );
  };

  const recordSectionDeletion = (sectionName: string, ids: string[]): string[] => {
    const existing = deletedCatalogIds[sectionName] || [];
    const next = Array.from(new Set([...existing, ...ids]));
    setDeletedCatalogIds((prev) => ({ ...prev, [sectionName]: next }));
    return next;
  };

  const clearSectionDeletion = (sectionName: string, ids: string[]): string[] => {
    const removeSet = new Set(ids);
    const existing = deletedCatalogIds[sectionName] || [];
    const next = existing.filter((x) => !removeSet.has(x));
    setDeletedCatalogIds((prev) => ({ ...prev, [sectionName]: next }));
    return next;
  };

  const getAdminAuthHeader = async (): Promise<string | null> => {
    if (customAdminToken) return `Bearer ${customAdminToken}`;
    if (auth.currentUser) {
      const idToken = await auth.currentUser.getIdToken();
      return `Bearer ${idToken}`;
    }
    return null;
  };

  const parseJsonSafe = async <T,>(
    resp: Response
  ): Promise<{ parsed: T | null; isHtmlOrMissingApi: boolean }> => {
    const raw = await resp.text().catch(() => '');
    const trimmed = raw.trim();
    const contentType = (resp.headers.get('content-type') || '').toLowerCase();
    const isHtmlResponse =
      contentType.includes('text/html') ||
      trimmed.startsWith('<!doctype') ||
      trimmed.startsWith('<html') ||
      trimmed.startsWith('<');
    if (resp.status === 404 || resp.status === 405 || isHtmlResponse) {
      return { parsed: null, isHtmlOrMissingApi: true };
    }
    if (!trimmed) {
      return { parsed: null, isHtmlOrMissingApi: false };
    }
    try {
      return { parsed: JSON.parse(trimmed) as T, isHtmlOrMissingApi: false };
    } catch {
      return { parsed: null, isHtmlOrMissingApi: false };
    }
  };

  const getMissingApiMessage = () =>
    language === 'bn'
      ? 'সার্ভার API (/api) চালু নেই। Vercel-এ রিডিপ্লয় করে /api ফাংশন এবং SESSION_SECRET এনভায়রনমেন্ট ভেরিয়েবল নিশ্চিত করুন।'
      : 'Backend API (/api) is unreachable on this host. Please redeploy with the /api serverless handler enabled.';

  const persistPortalOverride = async (sectionName: string, data: unknown, deletedIdsForSection?: string[]) => {
    const authHeader = await getAdminAuthHeader();
    if (!authHeader) return;
    const resp = await fetch('/api/admin/portal-overrides', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authHeader,
      },
      body: JSON.stringify({
        section: sectionName,
        data,
        ...(Array.isArray(deletedIdsForSection) ? { deletedIds: deletedIdsForSection } : {}),
      }),
    });
    if (resp.status === 401 && customAdminToken) {
      handleUnauthorized();
    }
    if (!resp.ok) {
      const { parsed, isHtmlOrMissingApi } = await parseJsonSafe<{ error?: string }>(resp);
      if (isHtmlOrMissingApi) {
        throw new Error(getMissingApiMessage());
      }
      throw new Error(parsed?.error || 'Failed to save changes.');
    }
  };

  const syncPortalOverrideBestEffort = (sectionName: string, data: unknown, deletedIdsForSection?: string[]) => {
    persistPortalOverride(sectionName, data, deletedIdsForSection).catch(() => {});
  };

  const refreshUploadedFiles = async () => {
    const authHeader = await getAdminAuthHeader();
    if (!authHeader) return;
    setLoadingUploadedFiles(true);
    try {
      const resp = await fetch('/api/admin/uploads', {
        headers: { Authorization: authHeader },
      });
      if (resp.status === 401 && customAdminToken) {
        handleUnauthorized();
        return;
      }
      if (!resp.ok) return;
      const { parsed } = await parseJsonSafe<{ files?: UploadedFileAsset[] }>(resp);
      if (parsed && Array.isArray(parsed.files)) {
        setUploadedFiles(parsed.files);
      }
    } catch {
      // ignore non-fatal upload list errors
    } finally {
      setLoadingUploadedFiles(false);
    }
  };

  useEffect(() => {
    if (!authReady || !isStaff) {
      setUploadedFiles([]);
      return;
    }
    refreshUploadedFiles();
  }, [authReady, isStaff, user?.uid, customAdminProfile?.uid]);

  useEffect(() => {
    if (!authReady || !isStaff || uid || !customAdminToken) return;
    let active = true;
    fetch('/api/admin/portal-overrides', {
      headers: { Authorization: `Bearer ${customAdminToken}` },
    })
      .then((r) => {
        if (r.status === 401) {
          handleUnauthorized();
          return null;
        }
        return r.ok ? r.json() : null;
      })
      .then((res) => {
        if (!active || !res?.overrides) return;
        const ov = res.overrides as Record<string, unknown>;
        if (Array.isArray(ov.applications)) {
          setAllApplications(sortByCreatedDesc(ov.applications as ServiceApplication[]));
        }
        if (Array.isArray(ov.documents)) {
          setDocuments(ov.documents as UploadedDocument[]);
        }
        if (ov.deletedIds && typeof ov.deletedIds === 'object' && !Array.isArray(ov.deletedIds)) {
          setDeletedCatalogIds(ov.deletedIds as Record<string, string[]>);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [authReady, isStaff, uid, customAdminProfile?.uid, customAdminToken]);

  const uploadAdminFile = async (file: File): Promise<UploadedFileAsset> => {
    if (file.size === 0 || file.size > 8 * 1024 * 1024) {
      const msg =
        language === 'bn'
          ? 'ফাইলের আকার সর্বোচ্চ ৮ মেগাবাইট (MB) হতে পারবে।'
          : 'File size must be between 1 byte and 8 MB.';
      showToast('error', msg);
      throw new Error(msg);
    }
    const authHeader = await getAdminAuthHeader();
    if (!authHeader) {
      const msg = language === 'bn' ? 'অথেনটিকেশন অনুপস্থিত।' : 'Authentication required.';
      showToast('error', msg);
      throw new Error(msg);
    }

    const base64Data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Failed to read file.'));
      reader.readAsDataURL(file);
    });

    const resp = await fetch('/api/admin/upload', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authHeader,
      },
      body: JSON.stringify({ fileName: file.name, base64Data }),
    });
    const { parsed: body, isHtmlOrMissingApi } = await parseJsonSafe<UploadedFileAsset & { error?: string }>(resp);
    if (resp.status === 401 && customAdminToken) {
      handleUnauthorized();
    }
    if (isHtmlOrMissingApi) {
      const msg = getMissingApiMessage();
      showToast('error', msg);
      throw new Error(msg);
    }
    if (!resp.ok || !body?.url || !body?.storedName) {
      const msg = body?.error || (language === 'bn' ? 'ফাইল আপলোড ব্যর্থ হয়েছে।' : 'File upload failed.');
      showToast('error', msg);
      throw new Error(msg);
    }

    const uploadedAsset: UploadedFileAsset = {
      storedName: body.storedName,
      fileName: body.fileName,
      url: body.url,
      sizeBytes: body.sizeBytes,
      sizeLabel: body.sizeLabel,
      fileType: body.fileType,
      isImage: body.isImage,
      uploadedAt: new Date().toISOString(),
    };
    setUploadedFiles((prev) => [uploadedAsset, ...prev.filter((f) => f.storedName !== uploadedAsset.storedName)]);
    await writeAuditLog('UPLOAD_FILE', 'uploads', uploadedAsset.storedName, uploadedAsset.fileName);
    showToast(
      'success',
      language === 'bn' ? `"${uploadedAsset.fileName}" আপলোড সম্পন্ন হয়েছে।` : `Uploaded "${uploadedAsset.fileName}".`
    );
    return uploadedAsset;
  };

  const deleteAdminFile = async (storedName: string) => {
    const authHeader = await getAdminAuthHeader();
    if (!authHeader) {
      throw new Error(language === 'bn' ? 'অথেনটিকেশন অনুপস্থিত।' : 'Authentication required.');
    }
    const resp = await fetch(`/api/admin/upload/${encodeURIComponent(storedName)}`, {
      method: 'DELETE',
      headers: { Authorization: authHeader },
    });
    const { parsed: body, isHtmlOrMissingApi } = await parseJsonSafe<{ error?: string }>(resp);
    if (resp.status === 401 && customAdminToken) {
      handleUnauthorized();
    }
    if (isHtmlOrMissingApi) {
      const msg = getMissingApiMessage();
      showToast('error', msg);
      throw new Error(msg);
    }
    if (!resp.ok) {
      const msg = body?.error || (language === 'bn' ? 'ফাইল মুছতে সমস্যা হয়েছে।' : 'Failed to delete file.');
      showToast('error', msg);
      throw new Error(msg);
    }
    setUploadedFiles((prev) => prev.filter((f) => f.storedName !== storedName));
    await writeAuditLog('DELETE_FILE', 'uploads', storedName);
    showToast('success', language === 'bn' ? 'ফাইল মুছে ফেলা হয়েছে।' : 'File deleted.');
  };

  const normalizeCredentialAdminDoc = (raw: Record<string, unknown>, docId: string): CredentialAdminAccount => {
    const createdMs = toMillis(raw.createdAt);
    const updatedMs = toMillis(raw.updatedAt);
    return {
      uid: typeof raw.uid === 'string' && raw.uid ? raw.uid : docId,
      username: typeof raw.username === 'string' ? raw.username : '',
      email: typeof raw.email === 'string' ? raw.email : '',
      displayName: typeof raw.displayName === 'string' ? raw.displayName : 'Admin User',
      role: (typeof raw.role === 'string' && raw.role !== 'CITIZEN'
        ? raw.role
        : 'WEBSITE_ADMIN') as Exclude<UserRole, 'CITIZEN'>,
      status: raw.status === 'suspended' ? 'suspended' : 'active',
      authProvider: 'credentials',
      createdBy: typeof raw.createdBy === 'string' ? raw.createdBy : 'super_admin',
      createdAt: createdMs ? new Date(createdMs).toISOString() : new Date().toISOString(),
      updatedAt: updatedMs ? new Date(updatedMs).toISOString() : new Date().toISOString(),
    };
  };

  const refreshCredentialAdmins = async () => {
    setLoadingCredentialAdmins(true);
    try {
      const merged = new Map<string, CredentialAdminAccount>();

      if (auth.currentUser) {
        try {
          const snap = await getDocs(query(collection(db, 'credentialAdmins'), limit(100)));
          snap.docs.forEach((d) => {
            const item = normalizeCredentialAdminDoc(d.data() as Record<string, unknown>, d.id);
            merged.set(item.uid, item);
          });
        } catch {
          // non-fatal if Firestore read is unavailable
        }
      }

      const authHeader = await getAdminAuthHeader();
      if (authHeader) {
        try {
          const resp = await fetch('/api/admin/accounts', {
            headers: { Authorization: authHeader },
          });
          if (resp.status === 401 && customAdminToken) {
            handleUnauthorized();
          } else if (resp.ok) {
            const { parsed } = await parseJsonSafe<{ accounts?: CredentialAdminAccount[] }>(resp);
            if (parsed && Array.isArray(parsed.accounts)) {
              parsed.accounts.forEach((acc) => {
                if (acc?.uid && !merged.has(acc.uid)) {
                  merged.set(acc.uid, acc);
                }
              });
            }
          }
        } catch {
          // non-fatal if backend /api is unavailable
        }
      }

      const sorted = Array.from(merged.values()).sort(
        (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)
      );
      setCredentialAdmins(sorted);
    } finally {
      setLoadingCredentialAdmins(false);
    }
  };

  useEffect(() => {
    if (!authReady || !isSuperAdmin) {
      setCredentialAdmins([]);
      return;
    }
    refreshCredentialAdmins();
  }, [authReady, isSuperAdmin, user?.uid, customAdminProfile?.uid]);

  const createCredentialAdmin = async (payload: {
    username: string;
    displayName: string;
    role: Exclude<UserRole, 'CITIZEN'>;
    password: string;
    email?: string;
  }): Promise<CredentialAdminAccount> => {
    const normalizedUsername = payload.username.trim().replace(/^@+/, '').toLowerCase();
    const displayName = payload.displayName.trim();
    const password = payload.password;
    const contactEmail =
      payload.email?.trim().toLowerCase() ||
      (normalizedUsername.includes('@') ? normalizedUsername : `${normalizedUsername}@admin.portal.local`);

    if (auth.currentUser) {
      const dirDocId = usernameToDocId(normalizedUsername);
      const existingDir = await getDoc(doc(db, 'adminDirectory', dirDocId)).catch(() => null);
      if (
        existingDir?.exists() ||
        credentialAdmins.some((a) => a.username.toLowerCase() === normalizedUsername)
      ) {
        throw new Error(
          language === 'bn'
            ? 'এই ইউজারনেম দিয়ে ইতোমধ্যে একটি অ্যাডমিন অ্যাকাউন্ট রয়েছে।'
            : 'An admin account with this username already exists.'
        );
      }

      const randomSuffix = Math.random().toString(36).slice(2, 8);
      const internalAuthEmail = `adm.${Date.now().toString(36)}.${randomSuffix}@admin.ictd.local`;
      const provisionerAuth = getProvisionerAuth();
      let newUid = '';

      try {
        const cred = await createUserWithEmailAndPassword(provisionerAuth, internalAuthEmail, password);
        newUid = cred.user.uid;
      } catch (err: unknown) {
        const code = (err as { code?: string })?.code || '';
        if (code === 'auth/weak-password') {
          throw new Error(
            language === 'bn'
              ? 'পাসওয়ার্ডটি আরও শক্তিশালী হতে হবে (কমপক্ষে ৮ অক্ষর)।'
              : 'Password is too weak (minimum 8 characters).'
          );
        }
        if (code === 'auth/operation-not-allowed') {
          throw new Error(
            language === 'bn'
              ? 'Firebase Console-এ Email/Password সাইন-ইন সক্রিয় করুন।'
              : 'Please enable Email/Password sign-in in Firebase Console.'
          );
        }
        throw new Error(
          err instanceof Error
            ? err.message
            : language === 'bn'
              ? 'নতুন অ্যাডমিন অ্যাকাউন্ট তৈরি করা যায়নি।'
              : 'Unable to create admin account.'
        );
      } finally {
        await signOut(provisionerAuth).catch(() => {});
      }

      const nowIso = new Date().toISOString();
      const createdBy = user?.email || userProfile?.displayName || 'super_admin';

      const newUserDoc: UserProfile = {
        uid: newUid,
        email: contactEmail,
        displayName,
        photoURL: '',
        role: payload.role,
        status: 'active',
        phone: '',
        district: 'Dhaka',
        organization: 'ICT Division Portal Admin',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const adminDocPayload = {
        uid: newUid,
        username: normalizedUsername,
        email: contactEmail,
        displayName,
        role: payload.role,
        status: 'active' as const,
        authProvider: 'credentials' as const,
        createdBy,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      try {
        await Promise.all([
          setDoc(doc(db, 'users', newUid), newUserDoc),
          setDoc(doc(db, 'credentialAdmins', newUid), adminDocPayload),
          setDoc(doc(db, 'adminDirectory', dirDocId), {
            authEmail: internalAuthEmail,
            status: 'active',
            updatedAt: serverTimestamp(),
          }),
        ]);
      } catch (err: unknown) {
        await deleteDoc(doc(db, 'credentialAdmins', newUid)).catch(() => {});
        await deleteDoc(doc(db, 'adminDirectory', dirDocId)).catch(() => {});
        throw new Error(
          err instanceof Error
            ? err.message
            : language === 'bn'
              ? 'অ্যাডমিন তথ্য সংরক্ষণে সমস্যা হয়েছে।'
              : 'Failed to save admin profile to Firestore.'
        );
      }

      const createdAccount: CredentialAdminAccount = {
        uid: newUid,
        username: normalizedUsername,
        email: contactEmail,
        displayName,
        role: payload.role,
        status: 'active',
        authProvider: 'credentials',
        createdBy,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      setCredentialAdmins((prev) => [createdAccount, ...prev.filter((a) => a.uid !== newUid)]);
      setAllUsers((prev) => [{ ...newUserDoc, createdAt: nowIso, updatedAt: nowIso }, ...prev.filter((u) => u.uid !== newUid)]);
      await writeAuditLog(
        'CREATE_ADMIN_ACCOUNT',
        'credentialAdmins',
        newUid,
        `username=${normalizedUsername},role=${payload.role}`
      );
      showToast(
        'success',
        language === 'bn'
          ? `নতুন অ্যাডমিন "${createdAccount.username}" যুক্ত হয়েছে।`
          : `Admin "${createdAccount.username}" created successfully.`
      );
      return createdAccount;
    }

    const authHeader = await getAdminAuthHeader();
    if (!authHeader) {
      throw new Error(language === 'bn' ? 'অথেনটিকেশন অনুপস্থিত।' : 'Authentication required.');
    }
    const resp = await fetch('/api/admin/accounts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authHeader,
      },
      body: JSON.stringify({
        username: normalizedUsername,
        displayName,
        role: payload.role,
        password,
        email: payload.email?.trim() || undefined,
      }),
    });
    const { parsed: body, isHtmlOrMissingApi } = await parseJsonSafe<{
      account?: CredentialAdminAccount;
      error?: string;
    }>(resp);
    if (resp.status === 401 && customAdminToken) {
      handleUnauthorized();
    }
    if (isHtmlOrMissingApi) {
      throw new Error(getMissingApiMessage());
    }
    if (!resp.ok || !body?.account) {
      throw new Error(body?.error || 'Unable to create admin account.');
    }
    setCredentialAdmins((prev) => [body.account!, ...prev]);
    await writeAuditLog(
      'CREATE_ADMIN_ACCOUNT',
      'adminAccounts',
      body.account.uid,
      `username=${body.account.username},role=${body.account.role}`
    );
    showToast(
      'success',
      language === 'bn'
        ? `নতুন অ্যাডমিন "${body.account.username}" যুক্ত হয়েছে।`
        : `Admin "${body.account.username}" created successfully.`
    );
    return body.account;
  };

  const updateCredentialAdmin = async (
    id: string,
    patch: {
      displayName?: string;
      role?: Exclude<UserRole, 'CITIZEN'>;
      status?: 'active' | 'suspended';
      newPassword?: string;
    }
  ) => {
    const existing = credentialAdmins.find((a) => a.uid === id);

    if (auth.currentUser && existing) {
      const credRef = doc(db, 'credentialAdmins', id);
      const credSnap = await getDoc(credRef).catch(() => null);
      if (credSnap?.exists()) {
        if (patch.newPassword) {
          throw new Error(
            language === 'bn'
              ? 'ক্লাউড অ্যাডমিনের পাসওয়ার্ড সরাসরি রিসেট করা যায় না। পাসওয়ার্ড বদলাতে অ্যাকাউন্টটি মুছে নতুন পাসওয়ার্ডসহ যুক্ত করুন।'
              : 'Cloud-synced admin passwords cannot be overwritten directly. Delete and recreate the account with a new password.'
          );
        }
        const nextRole = patch.role || existing.role;
        const nextStatus = patch.status || existing.status;
        const nextDisplayName = patch.displayName?.trim() || existing.displayName;
        if (id === user?.uid && (nextStatus === 'suspended' || nextRole !== 'SUPER_ADMIN')) {
          throw new Error(
            language === 'bn'
              ? 'আপনি নিজের সক্রিয় সুপার অ্যাডমিন সেশন স্থগিত বা ডাউনগ্রেড করতে পারবেন না।'
              : 'You cannot suspend or demote your own active Super Admin session.'
          );
        }

        const dirRef = doc(db, 'adminDirectory', usernameToDocId(existing.username));
        await Promise.all([
          updateDoc(credRef, {
            displayName: nextDisplayName,
            role: nextRole,
            status: nextStatus,
            updatedAt: serverTimestamp(),
          }),
          updateDoc(doc(db, 'users', id), {
            displayName: nextDisplayName,
            role: nextRole,
            status: nextStatus,
            updatedAt: serverTimestamp(),
          }).catch(() => {}),
          updateDoc(dirRef, {
            status: nextStatus,
            updatedAt: serverTimestamp(),
          }).catch(() => {}),
        ]);

        const updatedAcc: CredentialAdminAccount = {
          ...existing,
          displayName: nextDisplayName,
          role: nextRole,
          status: nextStatus,
          updatedAt: new Date().toISOString(),
        };
        setCredentialAdmins((prev) => prev.map((a) => (a.uid === id ? updatedAcc : a)));
        setAllUsers((prev) =>
          prev.map((u) => (u.uid === id ? { ...u, displayName: nextDisplayName, role: nextRole, status: nextStatus } : u))
        );
        await writeAuditLog('UPDATE_ADMIN_ACCOUNT', 'credentialAdmins', id, `role=${nextRole},status=${nextStatus}`);
        showToast('success', language === 'bn' ? 'অ্যাডমিন অ্যাকাউন্ট হালনাগাদ হয়েছে।' : 'Admin account updated.');
        return;
      }
    }

    const authHeader = await getAdminAuthHeader();
    if (!authHeader) {
      throw new Error(language === 'bn' ? 'অথেনটিকেশন অনুপস্থিত।' : 'Authentication required.');
    }
    const resp = await fetch(`/api/admin/accounts/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authHeader,
      },
      body: JSON.stringify(patch),
    });
    const { parsed: body, isHtmlOrMissingApi } = await parseJsonSafe<{
      account?: CredentialAdminAccount;
      error?: string;
    }>(resp);
    if (resp.status === 401 && customAdminToken) {
      handleUnauthorized();
    }
    if (isHtmlOrMissingApi) {
      throw new Error(getMissingApiMessage());
    }
    if (!resp.ok || !body?.account) {
      throw new Error(body?.error || 'Unable to update admin account.');
    }
    setCredentialAdmins((prev) => prev.map((a) => (a.uid === id ? body.account! : a)));
    await writeAuditLog('UPDATE_ADMIN_ACCOUNT', 'adminAccounts', id, `role=${body.account.role},status=${body.account.status}`);
    showToast('success', language === 'bn' ? 'অ্যাডমিন অ্যাকাউন্ট হালনাগাদ হয়েছে।' : 'Admin account updated.');
  };

  const deleteCredentialAdmin = async (id: string) => {
    const activeUid = user?.uid || customAdminProfile?.uid;
    if (activeUid === id) {
      throw new Error(
        language === 'bn'
          ? 'আপনি নিজের বর্তমানে লগইন করা অ্যাকাউন্ট মুছে ফেলতে পারবেন না।'
          : 'You cannot delete your own currently logged-in account.'
      );
    }

    const existing = credentialAdmins.find((a) => a.uid === id);
    if (auth.currentUser && existing) {
      const credRef = doc(db, 'credentialAdmins', id);
      const credSnap = await getDoc(credRef).catch(() => null);
      if (credSnap?.exists()) {
        await Promise.all([
          deleteDoc(credRef),
          deleteDoc(doc(db, 'adminDirectory', usernameToDocId(existing.username))).catch(() => {}),
          updateDoc(doc(db, 'users', id), {
            status: 'suspended',
            role: 'CITIZEN',
            updatedAt: serverTimestamp(),
          }).catch(() => {}),
        ]);
        setCredentialAdmins((prev) => prev.filter((a) => a.uid !== id));
        setAllUsers((prev) =>
          prev.map((u) => (u.uid === id ? { ...u, status: 'suspended', role: 'CITIZEN' } : u))
        );
        await writeAuditLog('DELETE_ADMIN_ACCOUNT', 'credentialAdmins', id);
        showToast('success', language === 'bn' ? 'অ্যাডমিন অ্যাকাউন্ট মুছে ফেলা হয়েছে।' : 'Admin account deleted.');
        return;
      }
    }

    const authHeader = await getAdminAuthHeader();
    if (!authHeader) {
      throw new Error(language === 'bn' ? 'অথেনটিকেশন অনুপস্থিত।' : 'Authentication required.');
    }
    const resp = await fetch(`/api/admin/accounts/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: authHeader },
    });
    const { parsed: body, isHtmlOrMissingApi } = await parseJsonSafe<{ error?: string }>(resp);
    if (resp.status === 401 && customAdminToken) {
      handleUnauthorized();
    }
    if (isHtmlOrMissingApi) {
      throw new Error(getMissingApiMessage());
    }
    if (!resp.ok) {
      throw new Error(body?.error || 'Unable to delete admin account.');
    }
    setCredentialAdmins((prev) => prev.filter((a) => a.uid !== id));
    await writeAuditLog('DELETE_ADMIN_ACCOUNT', 'adminAccounts', id);
    showToast('success', language === 'bn' ? 'অ্যাডমিন অ্যাকাউন্ট মুছে ফেলা হয়েছে।' : 'Admin account deleted.');
  };

  const writeAuditLog = async (action: string, targetCollection: string, targetId: string, details?: string) => {
    const actorUid = user?.uid || customAdminProfile?.uid;
    const actorEmail = user?.email || customAdminProfile?.username || '';
    if (!actorUid) return;
    const id = makeId('log');
    const logData: AuditLog = {
      id,
      actorUid,
      actorEmail,
      action,
      targetCollection,
      targetId,
      details: details || '',
      createdAt: user ? serverTimestamp() : new Date().toISOString(),
    };
    if (!user) {
      setAuditLogs((prev) => [logData, ...prev].slice(0, 50));
      return;
    }
    try {
      await setDoc(doc(db, 'auditLogs', id), logData);
      setAuditLogs((prev) => [{ ...logData, createdAt: new Date().toISOString() }, ...prev].slice(0, 50));
    } catch {
      // ignore if non-staff
    }
  };

  const signInWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('success', language === 'bn' ? 'সফলভাবে সাইন-ইন সম্পন্ন হয়েছে।' : 'Signed in successfully.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Sign-in failed.';
      showToast('error', msg);
    }
  };

  const signInWithAdminCredentials = async (username: string, password: string) => {
    const normalized = username.trim().replace(/^@+/, '').toLowerCase();
    if (!normalized || !password) {
      throw new Error(language === 'bn' ? 'ইউজারনেম ও পাসওয়ার্ড দিন।' : 'Username and password are required.');
    }

    const dirSnap = await getDoc(doc(db, 'adminDirectory', usernameToDocId(normalized))).catch(() => null);
    if (dirSnap?.exists()) {
      const dirData = dirSnap.data() as { authEmail?: string; status?: string };
      if (dirData.status !== 'active' || !dirData.authEmail) {
        throw new Error(
          language === 'bn'
            ? 'এই অ্যাডমিন অ্যাকাউন্টটি বর্তমানে স্থগিত (Suspended) রয়েছে।'
            : 'This admin account is currently suspended.'
        );
      }
      try {
        const cred = await signInWithEmailAndPassword(auth, dirData.authEmail, password);
        const uSnap = await getDoc(doc(db, 'users', cred.user.uid)).catch(() => null);
        const uData = uSnap?.exists() ? (uSnap.data() as UserProfile) : null;
        if (!uData || uData.status !== 'active' || uData.role === 'CITIZEN') {
          await signOut(auth);
          throw new Error(
            language === 'bn'
              ? 'এই অ্যাডমিন অ্যাকাউন্টটির অনুমোদন বাতিল বা স্থগিত করা হয়েছে।'
              : 'This admin account has been suspended or revoked.'
          );
        }
        setCustomAdminToken(null);
        setCustomAdminProfile(null);
        showToast(
          'success',
          language === 'bn'
            ? `স্বাগতম, ${uData.displayName}! অ্যাডমিন সেশন চালু হয়েছে।`
            : `Welcome, ${uData.displayName}! Admin session active.`
        );
        return;
      } catch (err: unknown) {
        const code = (err as { code?: string })?.code || '';
        if (
          code === 'auth/invalid-credential' ||
          code === 'auth/wrong-password' ||
          code === 'auth/user-not-found'
        ) {
          throw new Error(
            language === 'bn' ? 'ইউজারনেম বা পাসওয়ার্ড সঠিক নয়।' : 'Invalid username or password.'
          );
        }
        throw err;
      }
    }

    const resp = await fetch('/api/admin/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: normalized, password }),
    });
    const { parsed: body, isHtmlOrMissingApi } = await parseJsonSafe<{
      token?: string;
      admin?: CredentialAdminAccount;
      error?: string;
    }>(resp);
    if (isHtmlOrMissingApi) {
      throw new Error(language === 'bn' ? 'ইউজারনেম বা পাসওয়ার্ড সঠিক নয়।' : 'Invalid username or password.');
    }
    if (!resp.ok || !body?.token || !body?.admin) {
      throw new Error(
        body?.error || (language === 'bn' ? 'ইউজারনেম বা পাসওয়ার্ড সঠিক নয়।' : 'Invalid username or password.')
      );
    }
    if (auth.currentUser) {
      await signOut(auth);
    }
    setCustomAdminToken(body.token);
    setCustomAdminProfile(body.admin);
    showToast(
      'success',
      language === 'bn'
        ? `স্বাগতম, ${body.admin.displayName}! অ্যাডমিন সেশন চালু হয়েছে।`
        : `Welcome, ${body.admin.displayName}! Admin session active.`
    );
  };

  const signOutUser = async () => {
    if (customAdminToken) {
      fetch('/api/admin/auth/logout', { method: 'POST' }).catch(() => {});
      setCustomAdminToken(null);
      setCustomAdminProfile(null);
      setCredentialAdmins([]);
      setUploadedFiles([]);
      setAllApplications([]);
    }
    setDocuments((prev) => prev.filter((d) => d.isPublic));
    if (auth.currentUser) {
      await signOut(auth);
    }
    showToast('success', language === 'bn' ? 'সাইন-আউট সম্পন্ন হয়েছে।' : 'Signed out.');
    if (route === 'dashboard') {
      navigate('home');
    }
  };

  const updateOwnProfile = async (
    patch: Partial<Pick<UserProfile, 'displayName' | 'phone' | 'district' | 'organization'>>
  ) => {
    if (!user || !userProfile) return;
    const path = `users/${user.uid}`;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        displayName: (patch.displayName ?? userProfile.displayName).slice(0, 120),
        phone: (patch.phone ?? userProfile.phone ?? '').slice(0, 32),
        district: (patch.district ?? userProfile.district ?? '').slice(0, 64),
        organization: (patch.organization ?? userProfile.organization ?? '').slice(0, 120),
        updatedAt: serverTimestamp(),
      });
      setFirebaseProfile((prev) => (prev ? { ...prev, ...patch } : prev));
      showToast('success', language === 'bn' ? 'প্রোফাইল হালনাগাদ হয়েছে।' : 'Profile updated.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const submitApplication = async (
    payload: {
      service: DigitalService;
      applicantName: string;
      applicantPhone: string;
      district: string;
      organization: string;
      summary: string;
      attachmentName: string;
    } & Partial<
      Omit<
        ServiceApplication,
        | 'id'
        | 'trackingCode'
        | 'serviceId'
        | 'serviceTitleBn'
        | 'serviceTitleEn'
        | 'applicantUid'
        | 'applicantEmail'
        | 'status'
        | 'adminNotes'
        | 'reviewedBy'
        | 'createdAt'
        | 'updatedAt'
      >
    >
  ): Promise<ServiceApplication> => {
    if (!user) {
      throw new Error(language === 'bn' ? 'আবেদন জমা দিতে অনুগ্রহ করে গুগল দিয়ে সাইন-ইন করুন।' : 'Please sign in with Google to submit an application.');
    }
    const clean = (val?: string, max = 160) => (val || '').trim().slice(0, max);
    const id = makeId('app');
    const trackingCode = `ICT-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const samePerm = Boolean(payload.sameAsPresentAddress);
    const record: ServiceApplication = {
      id,
      trackingCode,
      serviceId: payload.service.id,
      serviceTitleBn: payload.service.titleBn.slice(0, 180),
      serviceTitleEn: payload.service.titleEn.slice(0, 180),
      applicantUid: user.uid,
      applicantName: clean(payload.applicantName, 120),
      applicantEmail: (user.email || '').slice(0, 160),
      applicantPhone: clean(payload.applicantPhone, 32),
      district: clean(payload.district, 64) || 'Dhaka',
      organization: clean(payload.organization, 140),
      summary: clean(payload.summary, 2000),
      attachmentName: clean(payload.attachmentName, 180),
      receivingAuthority: clean(payload.receivingAuthority, 200),
      applicationDate: clean(payload.applicationDate, 32) || new Date().toISOString().slice(0, 10),
      applicationSubject: clean(payload.applicationSubject, 240),
      applicantNameBn: clean(payload.applicantNameBn, 120),
      fatherName: clean(payload.fatherName, 120),
      motherName: clean(payload.motherName, 120),
      dateOfBirth: clean(payload.dateOfBirth, 32),
      gender: clean(payload.gender, 24),
      religion: clean(payload.religion, 40),
      nationality: clean(payload.nationality, 60) || 'Bangladeshi',
      maritalStatus: clean(payload.maritalStatus, 32),
      nidNumber: clean(payload.nidNumber, 40),
      alternatePhone: clean(payload.alternatePhone, 32),
      occupation: clean(payload.occupation, 100),
      designation: clean(payload.designation, 100),
      applicantCategory: clean(payload.applicantCategory, 80),
      applicantPhotoName: clean(payload.applicantPhotoName, 160),
      division: clean(payload.division, 64),
      upazila: clean(payload.upazila, 80),
      postOffice: clean(payload.postOffice, 80),
      postalCode: clean(payload.postalCode, 16),
      presentAddress: clean(payload.presentAddress, 300),
      sameAsPresentAddress: samePerm,
      permanentDivision: samePerm ? clean(payload.division, 64) : clean(payload.permanentDivision, 64),
      permanentDistrict: samePerm ? clean(payload.district, 64) : clean(payload.permanentDistrict, 64),
      permanentUpazila: samePerm ? clean(payload.upazila, 80) : clean(payload.permanentUpazila, 80),
      permanentPostOffice: samePerm ? clean(payload.postOffice, 80) : clean(payload.permanentPostOffice, 80),
      permanentPostalCode: samePerm ? clean(payload.postalCode, 16) : clean(payload.permanentPostalCode, 16),
      permanentAddress: samePerm ? clean(payload.presentAddress, 300) : clean(payload.permanentAddress, 300),
      orgRegNumber: clean(payload.orgRegNumber, 100),
      educationQualification: clean(payload.educationQualification, 120),
      institutionBoard: clean(payload.institutionBoard, 160),
      passingYear: clean(payload.passingYear, 40),
      requestedSupportDetail: clean(payload.requestedSupportDetail, 240),
      challanNumber: clean(payload.challanNumber, 80),
      challanDate: clean(payload.challanDate, 32),
      bankBranch: clean(payload.bankBranch, 140),
      feeAmount: clean(payload.feeAmount, 40),
      enclosedDocs: Array.isArray(payload.enclosedDocs)
        ? payload.enclosedDocs.map((d) => String(d).trim().slice(0, 120)).filter(Boolean).slice(0, 20)
        : [],
      declarationAccepted: Boolean(payload.declarationAccepted),
      signatureName: clean(payload.signatureName, 120),
      status: 'submitted',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'applications', id), record);
      const localRecord: ServiceApplication = {
        ...record,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setAllApplications((prev) => [localRecord, ...prev.filter((a) => a.id !== id)]);
      showToast(
        'success',
        language === 'bn'
          ? `আবেদন সফলভাবে জমা হয়েছে! ট্র্যাকিং কোড: ${trackingCode}`
          : `Application submitted! Tracking Code: ${trackingCode}`
      );
      return localRecord;
    } catch (err) {
      showToast('error', language === 'bn' ? 'আবেদন জমা দিতে সমস্যা হয়েছে।' : 'Failed to submit application.');
      handleFirestoreError(err, OperationType.CREATE, `applications/${id}`);
    }
  };

  const updateOwnApplication = async (
    applicationId: string,
    patch: {
      applicantPhone: string;
      organization: string;
      summary: string;
      attachmentName: string;
    }
  ) => {
    if (!user) {
      throw new Error(language === 'bn' ? 'সাইন-ইন প্রয়োজন।' : 'Authentication required.');
    }
    const trimmedSummary = patch.summary.trim().slice(0, 2000);
    if (trimmedSummary.length < 10) {
      const msg =
        language === 'bn'
          ? 'আবেদনের সারসংক্ষেপ কমপক্ষে ১০ অক্ষরের হতে হবে।'
          : 'Application summary must be at least 10 characters.';
      showToast('error', msg);
      throw new Error(msg);
    }
    const cleanPatch = {
      applicantPhone: patch.applicantPhone.trim().slice(0, 32),
      organization: patch.organization.trim().slice(0, 140),
      summary: trimmedSummary,
      attachmentName: patch.attachmentName.trim().slice(0, 180),
      updatedAt: serverTimestamp(),
    };
    try {
      await updateDoc(doc(db, 'applications', applicationId), cleanPatch);
      const nowIso = new Date().toISOString();
      const applyPatch = (list: ServiceApplication[]) =>
        list.map((a) =>
          a.id === applicationId
            ? {
                ...a,
                applicantPhone: cleanPatch.applicantPhone,
                organization: cleanPatch.organization,
                summary: cleanPatch.summary,
                attachmentName: cleanPatch.attachmentName,
                updatedAt: nowIso,
              }
            : a
        );
      setApplications(applyPatch);
      setAllApplications(applyPatch);
      showToast('success', language === 'bn' ? 'আবেদনের তথ্য হালনাগাদ হয়েছে।' : 'Application details updated.');
    } catch (err) {
      showToast('error', language === 'bn' ? 'আবেদন হালনাগাদ ব্যর্থ হয়েছে।' : 'Failed to update application.');
      handleFirestoreError(err, OperationType.UPDATE, `applications/${applicationId}`);
    }
  };

  const updateApplicationStatus = async (
    applicationId: string,
    status: ApplicationStatus,
    adminNotes: string
  ) => {
    const reviewer = user?.email || user?.uid || customAdminProfile?.username;
    if (!reviewer) return;
    if (!user && customAdminToken) {
      const nextApps = allApplications.map((a) =>
        a.id === applicationId ? { ...a, status, adminNotes: adminNotes.slice(0, 1000), reviewedBy: reviewer } : a
      );
      await persistPortalOverride('applications', nextApps);
      setAllApplications(nextApps);
      await writeAuditLog('UPDATE_APPLICATION_STATUS', 'applications', applicationId, `status=${status}`);
      showToast('success', language === 'bn' ? 'আবেদনের অবস্থা হালনাগাদ হয়েছে।' : 'Application status updated.');
      return;
    }
    try {
      await updateDoc(doc(db, 'applications', applicationId), {
        status,
        adminNotes: adminNotes.slice(0, 1000),
        reviewedBy: reviewer,
        updatedAt: serverTimestamp(),
      });
      const target = allApplications.find((a) => a.id === applicationId);
      setAllApplications((prev) =>
        prev.map((a) => (a.id === applicationId ? { ...a, status, adminNotes, reviewedBy: reviewer } : a))
      );
      if (target) {
        const notifId = makeId('ntf');
        await setDoc(doc(db, 'notifications', notifId), {
          uid: target.applicantUid,
          titleBn: `আবেদনের অবস্থা হালনাগাদ (${target.trackingCode})`,
          titleEn: `Application Status Updated (${target.trackingCode})`,
          messageBn: `আপনার "${target.serviceTitleBn}" আবেদনের বর্তমান অবস্থা: ${status}`,
          messageEn: `Your application for "${target.serviceTitleEn}" is now: ${status}`,
          read: false,
          createdAt: serverTimestamp(),
        }).catch(() => {});
      }
      await writeAuditLog('UPDATE_APPLICATION_STATUS', 'applications', applicationId, `status=${status}`);
      showToast('success', language === 'bn' ? 'আবেদনের অবস্থা হালনাগাদ হয়েছে।' : 'Application status updated.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `applications/${applicationId}`);
    }
  };

  const deleteApplication = async (applicationId: string) => {
    const nextApps = allApplications.filter((a) => a.id !== applicationId);
    if (!user && customAdminToken) {
      await persistPortalOverride('applications', nextApps);
      setAllApplications(nextApps);
      setApplications((prev) => prev.filter((a) => a.id !== applicationId));
      await writeAuditLog('DELETE_APPLICATION', 'applications', applicationId);
      showToast('success', language === 'bn' ? 'আবেদন মুছে ফেলা হয়েছে।' : 'Application deleted.');
      return;
    }
    try {
      await deleteDoc(doc(db, 'applications', applicationId));
      setAllApplications(nextApps);
      setApplications((prev) => prev.filter((a) => a.id !== applicationId));
      await writeAuditLog('DELETE_APPLICATION', 'applications', applicationId);
      showToast('success', language === 'bn' ? 'আবেদন মুছে ফেলা হয়েছে।' : 'Application deleted.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `applications/${applicationId}`);
    }
  };

  const updateWebsiteSettings = async (patch: Partial<WebsiteSettings>) => {
    const actorId = user?.uid || customAdminProfile?.uid;
    if (!actorId) return;
    const merged: WebsiteSettings = {
      ...settings,
      ...patch,
      updatedAt: user ? serverTimestamp() : new Date().toISOString(),
      updatedBy: actorId,
    };
    if (!user && customAdminToken) {
      await persistPortalOverride('websiteSettings', { ...merged, updatedAt: new Date().toISOString() });
      setSettings(merged);
      await writeAuditLog('UPDATE_SETTINGS', 'websiteSettings', 'global', Object.keys(patch).join(','));
      showToast('success', language === 'bn' ? 'ওয়েবসাইট সেটিংস সংরক্ষিত হয়েছে।' : 'Website settings saved.');
      return;
    }
    try {
      await setDoc(doc(db, 'websiteSettings', 'global'), merged);
      syncPortalOverrideBestEffort('websiteSettings', { ...merged, updatedAt: new Date().toISOString() });
      setSettings(merged);
      await writeAuditLog('UPDATE_SETTINGS', 'websiteSettings', 'global', Object.keys(patch).join(','));
      showToast('success', language === 'bn' ? 'ওয়েবসাইট সেটিংস সংরক্ষিত হয়েছে।' : 'Website settings saved.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'websiteSettings/global');
    }
  };

  const saveService = async (item: DigitalService) => {
    const id = item.id || makeId('srv');
    const nowValue = user ? serverTimestamp() : new Date().toISOString();
    const payload: DigitalService = { ...item, id, createdAt: item.createdAt || nowValue, updatedAt: nowValue };
    const nextList = services.some((s) => s.id === id) ? services.map((s) => (s.id === id ? payload : s)) : [payload, ...services];
    const nextDeleted = clearSectionDeletion('services', [id]);
    if (!user && customAdminToken) {
      await persistPortalOverride('services', nextList, nextDeleted);
      setServices(nextList);
      await writeAuditLog('SAVE_SERVICE', 'services', id, item.titleEn);
      showToast('success', language === 'bn' ? 'সেবা সংরক্ষিত হয়েছে।' : 'Service saved.');
      return;
    }
    try {
      await setDoc(doc(db, 'services', id), payload);
      syncPortalOverrideBestEffort('services', nextList, nextDeleted);
      setServices(nextList);
      await writeAuditLog('SAVE_SERVICE', 'services', id, item.titleEn);
      showToast('success', language === 'bn' ? 'সেবা সংরক্ষিত হয়েছে।' : 'Service saved.');
    } catch (err) {
      showToast('error', language === 'bn' ? 'সেবা সংরক্ষণে সমস্যা হয়েছে।' : 'Failed to save service.');
      handleFirestoreError(err, OperationType.WRITE, `services/${id}`);
    }
  };

  const deleteService = async (id: string) => {
    const nextList = services.filter((s) => s.id !== id);
    const nextDeleted = recordSectionDeletion('services', [id]);
    if (!user && customAdminToken) {
      await persistPortalOverride('services', nextList, nextDeleted);
      setServices(nextList);
      await writeAuditLog('DELETE_SERVICE', 'services', id);
      showToast('success', language === 'bn' ? 'সেবা মুছে ফেলা হয়েছে।' : 'Service deleted.');
      return;
    }
    try {
      await deleteDoc(doc(db, 'services', id));
      syncPortalOverrideBestEffort('services', nextList, nextDeleted);
      setServices(nextList);
      await writeAuditLog('DELETE_SERVICE', 'services', id);
      showToast('success', language === 'bn' ? 'সেবা মুছে ফেলা হয়েছে।' : 'Service deleted.');
    } catch (err) {
      showToast('error', language === 'bn' ? 'সেবা মুছতে সমস্যা হয়েছে।' : 'Failed to delete service.');
      handleFirestoreError(err, OperationType.DELETE, `services/${id}`);
    }
  };

  const saveProject = async (item: IctProject) => {
    const id = item.id || makeId('proj');
    const nowValue = user ? serverTimestamp() : new Date().toISOString();
    const payload: IctProject = { ...item, id, createdAt: item.createdAt || nowValue, updatedAt: nowValue };
    const nextList = projects.some((p) => p.id === id) ? projects.map((p) => (p.id === id ? payload : p)) : [payload, ...projects];
    const nextDeleted = clearSectionDeletion('projects', [id]);
    if (!user && customAdminToken) {
      await persistPortalOverride('projects', nextList, nextDeleted);
      setProjects(nextList);
      await writeAuditLog('SAVE_PROJECT', 'projects', id, item.titleEn);
      showToast('success', language === 'bn' ? 'প্রকল্প সংরক্ষিত হয়েছে।' : 'Project saved.');
      return;
    }
    try {
      await setDoc(doc(db, 'projects', id), payload);
      syncPortalOverrideBestEffort('projects', nextList, nextDeleted);
      setProjects(nextList);
      await writeAuditLog('SAVE_PROJECT', 'projects', id, item.titleEn);
      showToast('success', language === 'bn' ? 'প্রকল্প সংরক্ষিত হয়েছে।' : 'Project saved.');
    } catch (err) {
      showToast('error', language === 'bn' ? 'প্রকল্প সংরক্ষণে সমস্যা হয়েছে।' : 'Failed to save project.');
      handleFirestoreError(err, OperationType.WRITE, `projects/${id}`);
    }
  };

  const deleteProject = async (id: string) => {
    const nextList = projects.filter((p) => p.id !== id);
    const nextDeleted = recordSectionDeletion('projects', [id]);
    if (!user && customAdminToken) {
      await persistPortalOverride('projects', nextList, nextDeleted);
      setProjects(nextList);
      await writeAuditLog('DELETE_PROJECT', 'projects', id);
      showToast('success', language === 'bn' ? 'প্রকল্প মুছে ফেলা হয়েছে।' : 'Project deleted.');
      return;
    }
    try {
      await deleteDoc(doc(db, 'projects', id));
      syncPortalOverrideBestEffort('projects', nextList, nextDeleted);
      setProjects(nextList);
      await writeAuditLog('DELETE_PROJECT', 'projects', id);
      showToast('success', language === 'bn' ? 'প্রকল্প মুছে ফেলা হয়েছে।' : 'Project deleted.');
    } catch (err) {
      showToast('error', language === 'bn' ? 'প্রকল্প মুছতে সমস্যা হয়েছে।' : 'Failed to delete project.');
      handleFirestoreError(err, OperationType.DELETE, `projects/${id}`);
    }
  };

  const saveNews = async (item: NewsNotice) => {
    const id = item.id || makeId('news');
    const nowValue = user ? serverTimestamp() : new Date().toISOString();
    const payload: NewsNotice = { ...item, id, createdAt: item.createdAt || nowValue, updatedAt: nowValue };
    const nextList = news.some((n) => n.id === id) ? news.map((n) => (n.id === id ? payload : n)) : [payload, ...news];
    const nextDeleted = clearSectionDeletion('news', [id]);
    if (!user && customAdminToken) {
      await persistPortalOverride('news', nextList, nextDeleted);
      setNews(nextList);
      await writeAuditLog('SAVE_NEWS', 'news', id, item.titleEn);
      showToast('success', language === 'bn' ? 'সংবাদ/বিজ্ঞপ্তি সংরক্ষিত হয়েছে।' : 'Notice saved.');
      return;
    }
    try {
      await setDoc(doc(db, 'news', id), payload);
      syncPortalOverrideBestEffort('news', nextList, nextDeleted);
      setNews(nextList);
      await writeAuditLog('SAVE_NEWS', 'news', id, item.titleEn);
      showToast('success', language === 'bn' ? 'সংবাদ/বিজ্ঞপ্তি সংরক্ষিত হয়েছে।' : 'Notice saved.');
    } catch (err) {
      showToast('error', language === 'bn' ? 'সংবাদ সংরক্ষণে সমস্যা হয়েছে।' : 'Failed to save notice.');
      handleFirestoreError(err, OperationType.WRITE, `news/${id}`);
    }
  };

  const deleteNews = async (id: string) => {
    const nextList = news.filter((n) => n.id !== id);
    const nextDeleted = recordSectionDeletion('news', [id]);
    if (!user && customAdminToken) {
      await persistPortalOverride('news', nextList, nextDeleted);
      setNews(nextList);
      await writeAuditLog('DELETE_NEWS', 'news', id);
      showToast('success', language === 'bn' ? 'সংবাদ মুছে ফেলা হয়েছে।' : 'Notice deleted.');
      return;
    }
    try {
      await deleteDoc(doc(db, 'news', id));
      syncPortalOverrideBestEffort('news', nextList, nextDeleted);
      setNews(nextList);
      await writeAuditLog('DELETE_NEWS', 'news', id);
      showToast('success', language === 'bn' ? 'সংবাদ মুছে ফেলা হয়েছে।' : 'Notice deleted.');
    } catch (err) {
      showToast('error', language === 'bn' ? 'সংবাদ মুছতে সমস্যা হয়েছে।' : 'Failed to delete notice.');
      handleFirestoreError(err, OperationType.DELETE, `news/${id}`);
    }
  };

  const saveStartup = async (item: StartupEntry) => {
    const id = item.id || makeId('st');
    const nowValue = user ? serverTimestamp() : new Date().toISOString();
    const payload: StartupEntry = { ...item, id, createdAt: item.createdAt || nowValue, updatedAt: nowValue };
    const nextList = startups.some((s) => s.id === id) ? startups.map((s) => (s.id === id ? payload : s)) : [payload, ...startups];
    const nextDeleted = clearSectionDeletion('startups', [id]);
    if (!user && customAdminToken) {
      await persistPortalOverride('startups', nextList, nextDeleted);
      setStartups(nextList);
      await writeAuditLog('SAVE_STARTUP', 'startups', id, item.name);
      showToast('success', language === 'bn' ? 'স্টার্টআপ সংরক্ষিত হয়েছে।' : 'Startup saved.');
      return;
    }
    try {
      await setDoc(doc(db, 'startups', id), payload);
      syncPortalOverrideBestEffort('startups', nextList, nextDeleted);
      setStartups(nextList);
      await writeAuditLog('SAVE_STARTUP', 'startups', id, item.name);
      showToast('success', language === 'bn' ? 'স্টার্টআপ সংরক্ষিত হয়েছে।' : 'Startup saved.');
    } catch (err) {
      showToast('error', language === 'bn' ? 'স্টার্টআপ সংরক্ষণে সমস্যা হয়েছে।' : 'Failed to save startup.');
      handleFirestoreError(err, OperationType.WRITE, `startups/${id}`);
    }
  };

  const deleteStartup = async (id: string) => {
    const nextList = startups.filter((s) => s.id !== id);
    const nextDeleted = recordSectionDeletion('startups', [id]);
    if (!user && customAdminToken) {
      await persistPortalOverride('startups', nextList, nextDeleted);
      setStartups(nextList);
      await writeAuditLog('DELETE_STARTUP', 'startups', id);
      showToast('success', language === 'bn' ? 'স্টার্টআপ মুছে ফেলা হয়েছে।' : 'Startup deleted.');
      return;
    }
    try {
      await deleteDoc(doc(db, 'startups', id));
      syncPortalOverrideBestEffort('startups', nextList, nextDeleted);
      setStartups(nextList);
      await writeAuditLog('DELETE_STARTUP', 'startups', id);
      showToast('success', language === 'bn' ? 'স্টার্টআপ মুছে ফেলা হয়েছে।' : 'Startup deleted.');
    } catch (err) {
      showToast('error', language === 'bn' ? 'স্টার্টআপ মুছতে সমস্যা হয়েছে।' : 'Failed to delete startup.');
      handleFirestoreError(err, OperationType.DELETE, `startups/${id}`);
    }
  };

  const saveTrainingProgram = async (item: TrainingProgram) => {
    const id = item.id || makeId('tr');
    const nowValue = user ? serverTimestamp() : new Date().toISOString();
    const payload: TrainingProgram = { ...item, id, createdAt: item.createdAt || nowValue, updatedAt: nowValue };
    const nextList = trainingPrograms.some((t) => t.id === id)
      ? trainingPrograms.map((t) => (t.id === id ? payload : t))
      : [payload, ...trainingPrograms];
    const nextDeleted = clearSectionDeletion('trainingPrograms', [id]);
    if (!user && customAdminToken) {
      await persistPortalOverride('trainingPrograms', nextList, nextDeleted);
      setTrainingPrograms(nextList);
      await writeAuditLog('SAVE_TRAINING', 'trainingPrograms', id, item.titleEn);
      showToast('success', language === 'bn' ? 'প্রশিক্ষণ সংরক্ষিত হয়েছে।' : 'Program saved.');
      return;
    }
    try {
      await setDoc(doc(db, 'trainingPrograms', id), payload);
      syncPortalOverrideBestEffort('trainingPrograms', nextList, nextDeleted);
      setTrainingPrograms(nextList);
      await writeAuditLog('SAVE_TRAINING', 'trainingPrograms', id, item.titleEn);
      showToast('success', language === 'bn' ? 'প্রশিক্ষণ সংরক্ষিত হয়েছে।' : 'Program saved.');
    } catch (err) {
      showToast('error', language === 'bn' ? 'প্রশিক্ষণ সংরক্ষণে সমস্যা হয়েছে।' : 'Failed to save program.');
      handleFirestoreError(err, OperationType.WRITE, `trainingPrograms/${id}`);
    }
  };

  const deleteTrainingProgram = async (id: string) => {
    const nextList = trainingPrograms.filter((t) => t.id !== id);
    const nextDeleted = recordSectionDeletion('trainingPrograms', [id]);
    if (!user && customAdminToken) {
      await persistPortalOverride('trainingPrograms', nextList, nextDeleted);
      setTrainingPrograms(nextList);
      await writeAuditLog('DELETE_TRAINING', 'trainingPrograms', id);
      showToast('success', language === 'bn' ? 'প্রশিক্ষণ মুছে ফেলা হয়েছে।' : 'Program deleted.');
      return;
    }
    try {
      await deleteDoc(doc(db, 'trainingPrograms', id));
      syncPortalOverrideBestEffort('trainingPrograms', nextList, nextDeleted);
      setTrainingPrograms(nextList);
      await writeAuditLog('DELETE_TRAINING', 'trainingPrograms', id);
      showToast('success', language === 'bn' ? 'প্রশিক্ষণ মুছে ফেলা হয়েছে।' : 'Program deleted.');
    } catch (err) {
      showToast('error', language === 'bn' ? 'প্রশিক্ষণ মুছতে সমস্যা হয়েছে।' : 'Failed to delete program.');
      handleFirestoreError(err, OperationType.DELETE, `trainingPrograms/${id}`);
    }
  };

  const saveKnowledgeItem = async (item: AiKnowledgeItem) => {
    const id = item.id || makeId('kb');
    const nowValue = user ? serverTimestamp() : new Date().toISOString();
    const payload: AiKnowledgeItem = { ...item, id, createdAt: item.createdAt || nowValue, updatedAt: nowValue };
    const nextList = knowledgeBase.some((k) => k.id === id)
      ? knowledgeBase.map((k) => (k.id === id ? payload : k))
      : [payload, ...knowledgeBase];
    const nextDeleted = clearSectionDeletion('knowledgeBase', [id]);
    if (!user && customAdminToken) {
      await persistPortalOverride('knowledgeBase', nextList, nextDeleted);
      setKnowledgeBase(nextList);
      await writeAuditLog('SAVE_AI_KNOWLEDGE', 'aiKnowledgeBase', id, item.title);
      showToast('success', language === 'bn' ? 'AI নলেজ বেস হালনাগাদ হয়েছে।' : 'AI knowledge item saved.');
      return;
    }
    try {
      await setDoc(doc(db, 'aiKnowledgeBase', id), payload);
      syncPortalOverrideBestEffort('knowledgeBase', nextList, nextDeleted);
      setKnowledgeBase(nextList);
      await writeAuditLog('SAVE_AI_KNOWLEDGE', 'aiKnowledgeBase', id, item.title);
      showToast('success', language === 'bn' ? 'AI নলেজ বেস হালনাগাদ হয়েছে।' : 'AI knowledge item saved.');
    } catch (err) {
      showToast('error', language === 'bn' ? 'নলেজ আইটেম সংরক্ষণে সমস্যা হয়েছে।' : 'Failed to save knowledge item.');
      handleFirestoreError(err, OperationType.WRITE, `aiKnowledgeBase/${id}`);
    }
  };

  const deleteKnowledgeItem = async (id: string) => {
    const nextList = knowledgeBase.filter((k) => k.id !== id);
    const nextDeleted = recordSectionDeletion('knowledgeBase', [id]);
    if (!user && customAdminToken) {
      await persistPortalOverride('knowledgeBase', nextList, nextDeleted);
      setKnowledgeBase(nextList);
      await writeAuditLog('DELETE_AI_KNOWLEDGE', 'aiKnowledgeBase', id);
      showToast('success', language === 'bn' ? 'নলেজ এন্ট্রি মুছে ফেলা হয়েছে।' : 'Knowledge item deleted.');
      return;
    }
    try {
      await deleteDoc(doc(db, 'aiKnowledgeBase', id));
      syncPortalOverrideBestEffort('knowledgeBase', nextList, nextDeleted);
      setKnowledgeBase(nextList);
      await writeAuditLog('DELETE_AI_KNOWLEDGE', 'aiKnowledgeBase', id);
      showToast('success', language === 'bn' ? 'নলেজ এন্ট্রি মুছে ফেলা হয়েছে।' : 'Knowledge item deleted.');
    } catch (err) {
      showToast('error', language === 'bn' ? 'নলেজ এন্ট্রি মুছতে সমস্যা হয়েছে।' : 'Failed to delete knowledge item.');
      handleFirestoreError(err, OperationType.DELETE, `aiKnowledgeBase/${id}`);
    }
  };

  const saveDocumentMeta = async (item: UploadedDocument) => {
    const actorId = user?.uid || customAdminProfile?.uid;
    if (!actorId) return;
    const id = item.id || makeId('doc');
    const payload: UploadedDocument = {
      ...item,
      id,
      uploadedByUid: item.uploadedByUid || actorId,
      createdAt: item.createdAt || (user ? serverTimestamp() : new Date().toISOString()),
    };
    const nextList = documents.some((d) => d.id === id) ? documents.map((d) => (d.id === id ? payload : d)) : [payload, ...documents];
    const nextDeleted = isStaff ? clearSectionDeletion('documents', [id]) : undefined;
    const publicOverrideDocs = nextList.filter((d) => d.isPublic);
    if (!user && customAdminToken) {
      await persistPortalOverride('documents', nextList, nextDeleted);
      setDocuments(nextList);
      await writeAuditLog('SAVE_DOCUMENT', 'uploadedDocuments', id, item.titleEn);
      showToast('success', language === 'bn' ? 'নথি সংরক্ষিত হয়েছে।' : 'Document saved.');
      return;
    }
    try {
      await setDoc(doc(db, 'uploadedDocuments', id), payload);
      if (isStaff) {
        syncPortalOverrideBestEffort('documents', publicOverrideDocs, nextDeleted);
      }
      setDocuments(nextList);
      await writeAuditLog('SAVE_DOCUMENT', 'uploadedDocuments', id, item.titleEn);
      showToast('success', language === 'bn' ? 'নথি সংরক্ষিত হয়েছে।' : 'Document saved.');
    } catch (err) {
      showToast('error', language === 'bn' ? 'নথি সংরক্ষণে সমস্যা হয়েছে।' : 'Failed to save document.');
      handleFirestoreError(err, OperationType.WRITE, `uploadedDocuments/${id}`);
    }
  };

  const deleteDocumentMeta = async (id: string) => {
    const nextList = documents.filter((d) => d.id !== id);
    const nextDeleted = isStaff ? recordSectionDeletion('documents', [id]) : undefined;
    const publicOverrideDocs = nextList.filter((d) => d.isPublic);
    if (!user && customAdminToken) {
      await persistPortalOverride('documents', nextList, nextDeleted);
      setDocuments(nextList);
      await writeAuditLog('DELETE_DOCUMENT', 'uploadedDocuments', id);
      showToast('success', language === 'bn' ? 'নথি মুছে ফেলা হয়েছে।' : 'Document deleted.');
      return;
    }
    try {
      await deleteDoc(doc(db, 'uploadedDocuments', id));
      if (isStaff) {
        syncPortalOverrideBestEffort('documents', publicOverrideDocs, nextDeleted);
      }
      setDocuments(nextList);
      await writeAuditLog('DELETE_DOCUMENT', 'uploadedDocuments', id);
      showToast('success', language === 'bn' ? 'নথি মুছে ফেলা হয়েছে।' : 'Document deleted.');
    } catch (err) {
      showToast('error', language === 'bn' ? 'নথি মুছতে সমস্যা হয়েছে।' : 'Failed to delete document.');
      handleFirestoreError(err, OperationType.DELETE, `uploadedDocuments/${id}`);
    }
  };

  const bulkDeleteAdminItems = async (kind: BulkDeletableKind, ids: string[]): Promise<number> => {
    const idSet = new Set(ids);
    if (idSet.size === 0) return 0;

    const collectionMap: Record<BulkDeletableKind, string> = {
      news: 'news',
      startups: 'startups',
      trainingPrograms: 'trainingPrograms',
      documents: 'uploadedDocuments',
      services: 'services',
      projects: 'projects',
      knowledgeBase: 'aiKnowledgeBase',
      applications: 'applications',
    };

    const getNextList = () => {
      switch (kind) {
        case 'news':
          return news.filter((x) => !idSet.has(x.id));
        case 'startups':
          return startups.filter((x) => !idSet.has(x.id));
        case 'trainingPrograms':
          return trainingPrograms.filter((x) => !idSet.has(x.id));
        case 'documents':
          return documents.filter((x) => !idSet.has(x.id));
        case 'services':
          return services.filter((x) => !idSet.has(x.id));
        case 'projects':
          return projects.filter((x) => !idSet.has(x.id));
        case 'knowledgeBase':
          return knowledgeBase.filter((x) => !idSet.has(x.id));
        case 'applications':
          return allApplications.filter((x) => !idSet.has(x.id));
      }
    };

    const applyLocal = (nextList: unknown[]) => {
      switch (kind) {
        case 'news':
          setNews(nextList as NewsNotice[]);
          break;
        case 'startups':
          setStartups(nextList as StartupEntry[]);
          break;
        case 'trainingPrograms':
          setTrainingPrograms(nextList as TrainingProgram[]);
          break;
        case 'documents':
          setDocuments(nextList as UploadedDocument[]);
          break;
        case 'services':
          setServices(nextList as DigitalService[]);
          break;
        case 'projects':
          setProjects(nextList as IctProject[]);
          break;
        case 'knowledgeBase':
          setKnowledgeBase(nextList as AiKnowledgeItem[]);
          break;
        case 'applications':
          setAllApplications(nextList as ServiceApplication[]);
          setApplications((prev) => prev.filter((x) => !idSet.has(x.id)));
          break;
      }
    };

    const nextList = getNextList();
    const nextDeleted = kind !== 'applications' ? recordSectionDeletion(kind, ids) : undefined;
    const overrideList =
      kind === 'documents' && user
        ? (nextList as UploadedDocument[]).filter((d) => d.isPublic)
        : nextList;

    if (!user && customAdminToken) {
      await persistPortalOverride(kind, overrideList, nextDeleted);
      applyLocal(nextList);
    } else {
      await Promise.allSettled(ids.map((id) => deleteDoc(doc(db, collectionMap[kind], id))));
      if (kind !== 'applications') {
        syncPortalOverrideBestEffort(kind, overrideList, nextDeleted);
      }
      applyLocal(nextList);
    }

    await writeAuditLog('BULK_DELETE', collectionMap[kind], `${ids.length}-items`, ids.slice(0, 6).join(','));
    showToast(
      'success',
      language === 'bn' ? `${ids.length}টি আইটেম সফলভাবে মুছে ফেলা হয়েছে।` : `Deleted ${ids.length} item(s).`
    );
    return ids.length;
  };

  const updateUserRoleStatus = async (targetUid: string, role: UserRole, status: 'active' | 'suspended') => {
    try {
      await updateDoc(doc(db, 'users', targetUid), {
        role,
        status,
        updatedAt: serverTimestamp(),
      });
      setAllUsers((prev) => prev.map((u) => (u.uid === targetUid ? { ...u, role, status } : u)));
      await writeAuditLog('UPDATE_USER_RBAC', 'users', targetUid, `role=${role},status=${status}`);
      showToast('success', language === 'bn' ? 'ব্যবহারকারীর ভূমিকা হালনাগাদ হয়েছে।' : 'User role updated.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${targetUid}`);
    }
  };

  const logAiConversation = async (entry: {
    question: string;
    answerSnippet: string;
    language: Language;
    unanswered: boolean;
  }): Promise<string | null> => {
    if (!user) return null;
    const id = makeId('ai');
    const logItem: AiConversationLog = {
      id,
      uid: user.uid,
      question: entry.question.slice(0, 600),
      answerSnippet: entry.answerSnippet.slice(0, 600),
      language: entry.language,
      helpful: 'none',
      unanswered: entry.unanswered,
      createdAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'aiConversations', id), logItem);
      setAiLogs((prev) => [logItem, ...prev]);
      return id;
    } catch {
      return null;
    }
  };

  const rateAiConversation = async (convId: string, helpful: 'up' | 'down') => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'aiConversations', convId), { helpful });
      setAiLogs((prev) => prev.map((c) => (c.id === convId ? { ...c, helpful } : c)));
    } catch {
      // ignore
    }
  };

  const markNotificationRead = async (notifId: string) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'notifications', notifId), { read: true });
      setNotifications((prev) => prev.map((n) => (n.id === notifId ? { ...n, read: true } : n)));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `notifications/${notifId}`);
    }
  };

  const seedDemoCatalogToFirestore = async (): Promise<number> => {
    if (!user || !isStaff) return 0;
    let count = 0;
    const now = serverTimestamp();
    try {
      await setDoc(doc(db, 'websiteSettings', 'global'), { ...settings, updatedAt: now, updatedBy: user.uid });
      count += 1;

      const collectionsToSeed: Array<{
        col: string;
        section: string;
        items: Array<{ id: string }>;
      }> = [
        { col: 'services', section: 'services', items: INITIAL_SERVICES },
        { col: 'projects', section: 'projects', items: INITIAL_PROJECTS },
        { col: 'news', section: 'news', items: INITIAL_NEWS },
        { col: 'startups', section: 'startups', items: INITIAL_STARTUPS },
        { col: 'trainingPrograms', section: 'trainingPrograms', items: INITIAL_TRAINING },
        { col: 'aiKnowledgeBase', section: 'knowledgeBase', items: INITIAL_KB },
        { col: 'uploadedDocuments', section: 'documents', items: INITIAL_DOCUMENTS },
      ];

      for (const group of collectionsToSeed) {
        for (const item of group.items) {
          const docPayload =
            group.col === 'uploadedDocuments'
              ? { ...item, uploadedByUid: user.uid, createdAt: now, updatedAt: now }
              : { ...item, createdAt: now, updatedAt: now };
          await setDoc(doc(db, group.col, item.id), docPayload);
          count += 1;
        }
        clearSectionDeletion(group.section, group.items.map((i) => i.id));
      }

      setServices(INITIAL_SERVICES);
      setProjects(INITIAL_PROJECTS);
      setNews(INITIAL_NEWS);
      setStartups(INITIAL_STARTUPS);
      setTrainingPrograms(INITIAL_TRAINING);
      setKnowledgeBase(INITIAL_KB);
      setDocuments(INITIAL_DOCUMENTS);

      syncPortalOverrideBestEffort('services', INITIAL_SERVICES, []);
      syncPortalOverrideBestEffort('projects', INITIAL_PROJECTS, []);
      syncPortalOverrideBestEffort('news', INITIAL_NEWS, []);
      syncPortalOverrideBestEffort('startups', INITIAL_STARTUPS, []);
      syncPortalOverrideBestEffort('trainingPrograms', INITIAL_TRAINING, []);
      syncPortalOverrideBestEffort('knowledgeBase', INITIAL_KB, []);
      syncPortalOverrideBestEffort('documents', INITIAL_DOCUMENTS, []);

      await writeAuditLog('SEED_DEMO_DATA', 'multiple', 'batch', `count=${count}`);
      showToast(
        'success',
        language === 'bn'
          ? `${count}টি ক্যাটালগ রেকর্ড Firestore-এ সংরক্ষিত হয়েছে।`
          : `Synced ${count} catalog records to Firestore.`
      );
      return count;
    } catch (err) {
      showToast('error', language === 'bn' ? 'ক্যাটালগ সিঙ্ক ব্যর্থ হয়েছে।' : 'Failed to sync catalog.');
      handleFirestoreError(err, OperationType.WRITE, 'catalogSeed');
    }
  };

  return (
    <PortalContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        theme,
        toggleTheme,
        accessibility,
        toggleAccessibility,
        route,
        selectedServiceId,
        navigate,
        globalSearch,
        setGlobalSearch,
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
        signOutUser,
        updateOwnProfile,
        credentialAdmins,
        loadingCredentialAdmins,
        refreshCredentialAdmins,
        createCredentialAdmin,
        updateCredentialAdmin,
        deleteCredentialAdmin,
        uploadedFiles,
        loadingUploadedFiles,
        refreshUploadedFiles,
        uploadAdminFile,
        deleteAdminFile,
        settings,
        services,
        projects,
        news,
        startups,
        trainingPrograms,
        knowledgeBase,
        documents,
        applications,
        allApplications,
        allUsers,
        notifications,
        aiLogs,
        auditLogs,
        loadingData,
        submitApplication,
        updateOwnApplication,
        updateApplicationStatus,
        deleteApplication,
        bulkDeleteAdminItems,
        updateWebsiteSettings,
        saveService,
        deleteService,
        saveProject,
        deleteProject,
        saveNews,
        deleteNews,
        saveStartup,
        deleteStartup,
        saveTrainingProgram,
        deleteTrainingProgram,
        saveKnowledgeItem,
        deleteKnowledgeItem,
        saveDocumentMeta,
        deleteDocumentMeta,
        updateUserRoleStatus,
        logAiConversation,
        rateAiConversation,
        markNotificationRead,
        seedDemoCatalogToFirestore,
        aiOpen,
        setAiOpen,
        toast,
        showToast,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
}

export function usePortal(): PortalContextValue {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used inside PortalProvider');
  return ctx;
}
