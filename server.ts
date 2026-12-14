import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const BOOTSTRAP_ADMIN_EMAIL = 'asbcompany24@gmail.com';
const ADMIN_TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

interface FirebaseClientConfig {
  projectId: string;
  firestoreDatabaseId: string;
}

function loadFirebaseClientConfig(): FirebaseClientConfig {
  try {
    const raw = fs.readFileSync(path.resolve(__dirname, 'firebase-applet-config.json'), 'utf8');
    const parsed = JSON.parse(raw) as Partial<FirebaseClientConfig>;
    return {
      projectId: parsed.projectId || '',
      firestoreDatabaseId: parsed.firestoreDatabaseId || '(default)',
    };
  } catch {
    return { projectId: '', firestoreDatabaseId: '(default)' };
  }
}

const firebaseCfg = loadFirebaseClientConfig();

const DATA_DIR = path.resolve(__dirname, '.data');
function resolveSafeDataPath(filename: string): string {
  const safeName = path.basename(filename);
  const fullPath = path.resolve(DATA_DIR, safeName);
  if (!fullPath.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Unsafe storage path');
  }
  return fullPath;
}

const ADMIN_STORE_PATH = resolveSafeDataPath('admin-accounts.json');
const PORTAL_OVERRIDES_PATH = resolveSafeDataPath('portal-overrides.json');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');

function resolveSafeUploadPath(filename: string): string {
  const safeName = path.basename(filename);
  const fullPath = path.resolve(UPLOADS_DIR, safeName);
  if (!fullPath.startsWith(UPLOADS_DIR + path.sep)) {
    throw new Error('Unsafe upload path');
  }
  return fullPath;
}

const UPLOAD_MIME_BY_EXT: Record<string, { mime: string; inlineSafe: boolean; label: string }> = {
  '.pdf': { mime: 'application/pdf', inlineSafe: false, label: 'PDF' },
  '.png': { mime: 'image/png', inlineSafe: true, label: 'PNG' },
  '.jpg': { mime: 'image/jpeg', inlineSafe: true, label: 'JPG' },
  '.jpeg': { mime: 'image/jpeg', inlineSafe: true, label: 'JPG' },
  '.webp': { mime: 'image/webp', inlineSafe: true, label: 'WEBP' },
  '.txt': { mime: 'text/plain; charset=utf-8', inlineSafe: false, label: 'TXT' },
  '.csv': { mime: 'text/csv; charset=utf-8', inlineSafe: false, label: 'CSV' },
  '.doc': { mime: 'application/msword', inlineSafe: false, label: 'DOC' },
  '.docx': {
    mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    inlineSafe: false,
    label: 'DOCX',
  },
  '.xls': { mime: 'application/vnd.ms-excel', inlineSafe: false, label: 'XLS' },
  '.xlsx': {
    mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    inlineSafe: false,
    label: 'XLSX',
  },
  '.ppt': { mime: 'application/vnd.ms-powerpoint', inlineSafe: false, label: 'PPT' },
  '.pptx': {
    mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    inlineSafe: false,
    label: 'PPTX',
  },
};

function ensureUploadsDir(): void {
  ensureDataDir();
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true, mode: 0o700 });
  }
}

function formatBytesLabel(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

type AdminRole =
  | 'SUPER_ADMIN'
  | 'WEBSITE_ADMIN'
  | 'CONTENT_MANAGER'
  | 'SERVICE_MANAGER'
  | 'PROJECT_MANAGER'
  | 'AI_MANAGER'
  | 'APPLICATION_REVIEWER';

const ALLOWED_ADMIN_ROLES: AdminRole[] = [
  'SUPER_ADMIN',
  'WEBSITE_ADMIN',
  'CONTENT_MANAGER',
  'SERVICE_MANAGER',
  'PROJECT_MANAGER',
  'AI_MANAGER',
  'APPLICATION_REVIEWER',
];

interface StoredAdminAccount {
  id: string;
  username: string;
  email: string;
  displayName: string;
  role: AdminRole;
  status: 'active' | 'suspended';
  passwordHash: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

interface PublicAdminAccount {
  uid: string;
  username: string;
  email: string;
  displayName: string;
  role: AdminRole;
  status: 'active' | 'suspended';
  authProvider: 'credentials';
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
}

function loadAdminAccounts(): Map<string, StoredAdminAccount> {
  const map = new Map<string, StoredAdminAccount>();
  try {
    if (!fs.existsSync(ADMIN_STORE_PATH)) return map;
    const raw = fs.readFileSync(ADMIN_STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as StoredAdminAccount[];
    if (Array.isArray(parsed)) {
      for (const acc of parsed) {
        if (acc && typeof acc.id === 'string' && typeof acc.username === 'string' && typeof acc.passwordHash === 'string') {
          map.set(acc.id, acc);
        }
      }
    }
  } catch (err) {
    console.warn('Unable to load admin accounts store:', err);
  }
  return map;
}

function saveAdminAccounts(map: Map<string, StoredAdminAccount>): void {
  ensureDataDir();
  const list = Array.from(map.values());
  fs.writeFileSync(ADMIN_STORE_PATH, JSON.stringify(list, null, 2), { encoding: 'utf8', mode: 0o600 });
}

function loadPortalOverrides(): Record<string, unknown> {
  try {
    if (!fs.existsSync(PORTAL_OVERRIDES_PATH)) return {};
    const raw = fs.readFileSync(PORTAL_OVERRIDES_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function savePortalOverrides(data: Record<string, unknown>): void {
  ensureDataDir();
  fs.writeFileSync(PORTAL_OVERRIDES_PATH, JSON.stringify(data, null, 2), { encoding: 'utf8', mode: 0o600 });
}

const adminAccounts = loadAdminAccounts();

function toPublicAdmin(acc: StoredAdminAccount): PublicAdminAccount {
  return {
    uid: acc.id,
    username: acc.username,
    email: acc.email,
    displayName: acc.displayName,
    role: acc.role,
    status: acc.status,
    authProvider: 'credentials',
    createdBy: acc.createdBy,
    createdAt: acc.createdAt,
    updatedAt: acc.updatedAt,
  };
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

interface AdminTokenPayload {
  type: 'custom_admin';
  uid: string;
  username: string;
  role: AdminRole;
  exp: number;
  nonce: string;
}

function signAdminToken(acc: StoredAdminAccount): string {
  const payload: AdminTokenPayload = {
    type: 'custom_admin',
    uid: acc.id,
    username: acc.username,
    role: acc.role,
    exp: Date.now() + ADMIN_TOKEN_TTL_MS,
    nonce: crypto.randomBytes(8).toString('hex'),
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payloadB64).digest('hex');
  return `${payloadB64}.${sig}`;
}

function verifyCustomAdminToken(token: string): StoredAdminAccount | null {
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;
  const payloadB64 = token.slice(0, dotIdx);
  const sigHex = token.slice(dotIdx + 1);
  if (!payloadB64 || !sigHex || token.indexOf('.', dotIdx + 1) !== -1) return null;

  try {
    const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payloadB64).digest('hex');
    const sigBuf = Buffer.from(sigHex, 'hex');
    const expBuf = Buffer.from(expectedSig, 'hex');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as AdminTokenPayload;
    if (payload.type !== 'custom_admin' || typeof payload.exp !== 'number' || payload.exp <= Date.now()) {
      return null;
    }
    const acc = adminAccounts.get(payload.uid);
    if (!acc || acc.status !== 'active' || acc.role !== payload.role) {
      return null;
    }
    return acc;
  } catch {
    return null;
  }
}

let cachedFirebaseCerts: { certs: Record<string, string>; expiresAt: number } | null = null;

async function getFirebasePublicCerts(): Promise<Record<string, string>> {
  if (cachedFirebaseCerts && cachedFirebaseCerts.expiresAt > Date.now()) {
    return cachedFirebaseCerts.certs;
  }
  const resp = await fetch('https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com');
  if (!resp.ok) {
    throw new Error('Unable to fetch Firebase public certificates');
  }
  const cacheControl = resp.headers.get('cache-control') || '';
  const maxAgeMatch = /max-age=(\d+)/i.exec(cacheControl);
  const maxAgeMs = maxAgeMatch ? Number(maxAgeMatch[1]) * 1000 : 3600 * 1000;
  const certs = (await resp.json()) as Record<string, string>;
  cachedFirebaseCerts = {
    certs,
    expiresAt: Date.now() + Math.max(60_000, maxAgeMs),
  };
  return certs;
}

interface VerifiedCaller {
  kind: 'custom_admin' | 'firebase';
  uid: string;
  username: string;
  email: string;
  displayName: string;
  role: AdminRole;
}

async function verifyFirebaseIdTokenAsStaff(idToken: string): Promise<VerifiedCaller | null> {
  if (!firebaseCfg.projectId) return null;
  const segments = idToken.split('.');
  if (segments.length !== 3) return null;
  const [headerB64, payloadB64, sigB64] = segments;

  try {
    const header = JSON.parse(Buffer.from(headerB64, 'base64url').toString('utf8')) as {
      alg?: string;
      kid?: string;
    };
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      aud?: string;
      iss?: string;
      sub?: string;
      exp?: number;
      iat?: number;
      email?: string;
      email_verified?: boolean;
      name?: string;
    };

    if (header.alg !== 'RS256' || !header.kid) return null;
    const nowSec = Math.floor(Date.now() / 1000);
    if (
      payload.aud !== firebaseCfg.projectId ||
      payload.iss !== `https://securetoken.google.com/${firebaseCfg.projectId}` ||
      !payload.sub ||
      typeof payload.exp !== 'number' ||
      payload.exp <= nowSec ||
      typeof payload.iat !== 'number' ||
      payload.iat > nowSec + 300
    ) {
      return null;
    }

    const certs = await getFirebasePublicCerts();
    const cert = certs[header.kid];
    if (!cert) return null;

    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${headerB64}.${payloadB64}`);
    verifier.end();
    const isSigValid = verifier.verify(cert, Buffer.from(sigB64, 'base64url'));
    if (!isSigValid) return null;

    if (payload.email === BOOTSTRAP_ADMIN_EMAIL && payload.email_verified === true) {
      return {
        kind: 'firebase',
        uid: payload.sub,
        username: payload.email,
        email: payload.email,
        displayName: payload.name || payload.email,
        role: 'SUPER_ADMIN',
      };
    }

    if (!payload.email_verified) return null;

    // Look up user's Firestore RBAC document using their own verified ID token
    const docUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      firebaseCfg.projectId
    )}/databases/${encodeURIComponent(firebaseCfg.firestoreDatabaseId)}/documents/users/${encodeURIComponent(
      payload.sub
    )}`;
    const fsResp = await fetch(docUrl, {
      headers: { Authorization: `Bearer ${idToken}` },
    });
    if (!fsResp.ok) return null;
    const fsDoc = (await fsResp.json()) as {
      fields?: {
        role?: { stringValue?: string };
        status?: { stringValue?: string };
        displayName?: { stringValue?: string };
      };
    };
    const roleStr = fsDoc.fields?.role?.stringValue as AdminRole | undefined;
    const statusStr = fsDoc.fields?.status?.stringValue;
    if (statusStr !== 'active' || !roleStr || !ALLOWED_ADMIN_ROLES.includes(roleStr)) {
      return null;
    }

    return {
      kind: 'firebase',
      uid: payload.sub,
      username: payload.email || payload.sub,
      email: payload.email || '',
      displayName: fsDoc.fields?.displayName?.stringValue || payload.name || payload.email || 'Staff Admin',
      role: roleStr,
    };
  } catch {
    return null;
  }
}

async function resolveCaller(req: Request): Promise<VerifiedCaller | null> {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token || token.length > 4096) return null;

  const customAcc = verifyCustomAdminToken(token);
  if (customAcc) {
    return {
      kind: 'custom_admin',
      uid: customAcc.id,
      username: customAcc.username,
      email: customAcc.email,
      displayName: customAcc.displayName,
      role: customAcc.role,
    };
  }

  return verifyFirebaseIdTokenAsStaff(token);
}

// Sliding-window in-memory rate limiter per IP
const rateLimitWindowMs = 10 * 60 * 1000;
const maxRequestsPerWindow = 40;
const ipRequests = new Map<string, number[]>();
const loginIpRequests = new Map<string, number[]>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const timestamps = (ipRequests.get(ip) || []).filter((ts) => now - ts < rateLimitWindowMs);
  if (timestamps.length >= maxRequestsPerWindow) {
    ipRequests.set(ip, timestamps);
    return false;
  }
  timestamps.push(now);
  ipRequests.set(ip, timestamps);
  return true;
}

function checkLoginRateLimit(ip: string): boolean {
  const now = Date.now();
  const timestamps = (loginIpRequests.get(ip) || []).filter((ts) => now - ts < rateLimitWindowMs);
  if (timestamps.length >= 15) {
    loginIpRequests.set(ip, timestamps);
    return false;
  }
  timestamps.push(now);
  loginIpRequests.set(ip, timestamps);
  return true;
}

function sanitizeText(input: unknown, maxLen: number): string {
  if (typeof input !== 'string') return '';
  return input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

function normalizeUsername(input: unknown): string {
  if (typeof input !== 'string') return '';
  return input.trim().toLowerCase().slice(0, 64);
}

function isValidUsername(username: string): boolean {
  return /^[a-z0-9][a-z0-9._-]{2,39}$/.test(username) || /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(username);
}

interface RagChunk {
  title: string;
  category: string;
  content: string;
  sourceLabel?: string;
  sourceUrl?: string;
}

interface AiChatSettingsPayload {
  aiNameBn?: string;
  aiNameEn?: string;
  aiInstructions?: string;
  aiResponseLength?: 'concise' | 'balanced' | 'detailed';
  developerName?: string;
  agencyName?: string;
  developerDescriptionBn?: string;
  developerDescriptionEn?: string;
  websiteCreationDate?: string;
  portfolioUrl?: string;
  developerContact?: string;
  footerCreditBn?: string;
  footerCreditEn?: string;
}

function normalizeForSearch(text: string): string {
  return text.toLowerCase().replace(/[-–—_]/g, '').replace(/\s+/g, ' ').trim();
}

function scoreRagChunk(query: string, chunk: RagChunk): number {
  const tokens = normalizeForSearch(query)
    .split(/[\s,?.!।;:/()]+/)
    .filter((t) => t.length >= 2);
  if (tokens.length === 0) return 0;
  const titleHaystack = normalizeForSearch(`${chunk.title} ${chunk.category}`);
  const fullHaystack = normalizeForSearch(`${chunk.title} ${chunk.category} ${chunk.content}`);
  let score = 0;
  for (const token of tokens) {
    if (fullHaystack.includes(token)) {
      score += titleHaystack.includes(token) ? 3 : 1;
    }
  }
  return score;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '14mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      aiConfigured: Boolean(process.env.GEMINI_API_KEY),
      timestamp: new Date().toISOString(),
    });
  });

  // Public safe file download/view for admin-uploaded media & documents
  app.get('/api/uploads/:filename', (req: Request, res: Response) => {
    try {
      const requested = sanitizeText(req.params.filename, 180);
      if (!requested) {
        res.status(400).json({ error: 'Invalid filename.' });
        return;
      }
      const filePath = resolveSafeUploadPath(requested);
      if (!fs.existsSync(filePath)) {
        res.status(404).json({ error: 'File not found.' });
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      const spec = UPLOAD_MIME_BY_EXT[ext];
      if (!spec) {
        res.status(403).json({ error: 'Unsupported file type.' });
        return;
      }
      const downloadName = path.basename(filePath).replace(/^\d+-[a-f0-9]{8}-/, '');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Content-Type', spec.mime);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.setHeader(
        'Content-Disposition',
        spec.inlineSafe ? `inline; filename="${downloadName}"` : `attachment; filename="${downloadName}"`
      );
      res.sendFile(filePath);
    } catch {
      res.status(400).json({ error: 'Invalid upload request.' });
    }
  });

  // Admin: list uploaded files
  app.get('/api/admin/uploads', async (req: Request, res: Response) => {
    const caller = await resolveCaller(req);
    if (!caller) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    ensureUploadsDir();
    try {
      const entries = fs.readdirSync(UPLOADS_DIR, { withFileTypes: true });
      const files = entries
        .filter((e) => e.isFile())
        .map((e) => {
          const full = resolveSafeUploadPath(e.name);
          const stat = fs.statSync(full);
          const ext = path.extname(e.name).toLowerCase();
          const spec = UPLOAD_MIME_BY_EXT[ext];
          return {
            storedName: e.name,
            fileName: e.name.replace(/^\d+-[a-f0-9]{8}-/, ''),
            url: `/api/uploads/${encodeURIComponent(e.name)}`,
            sizeBytes: stat.size,
            sizeLabel: formatBytesLabel(stat.size),
            fileType: spec?.label || ext.replace('.', '').toUpperCase() || 'FILE',
            isImage: Boolean(spec?.inlineSafe),
            uploadedAt: stat.mtime.toISOString(),
          };
        })
        .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));
      res.json({ files });
    } catch {
      res.json({ files: [] });
    }
  });

  // Admin: upload a real file (PDF, image, doc, spreadsheet, csv, txt up to 8MB)
  app.post('/api/admin/upload', async (req: Request, res: Response) => {
    const caller = await resolveCaller(req);
    if (!caller) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!['SUPER_ADMIN', 'WEBSITE_ADMIN', 'CONTENT_MANAGER', 'SERVICE_MANAGER', 'PROJECT_MANAGER', 'AI_MANAGER'].includes(caller.role)) {
      res.status(403).json({ error: 'Insufficient role permissions to upload files.' });
      return;
    }

    const body = req.body || {};
    const rawFileName = sanitizeText(body.fileName, 140);
    const rawBase64 = typeof body.base64Data === 'string' ? body.base64Data : '';
    if (!rawFileName || !rawBase64) {
      res.status(400).json({ error: 'fileName and base64Data are required.' });
      return;
    }

    const ext = path.extname(rawFileName).toLowerCase();
    const spec = UPLOAD_MIME_BY_EXT[ext];
    if (!spec) {
      res.status(400).json({
        error: 'Unsupported file type. Allowed: PDF, PNG, JPG, WEBP, DOC, DOCX, XLS, XLSX, PPT, PPTX, TXT, CSV.',
      });
      return;
    }

    const cleanedB64 = rawBase64.replace(/^data:[^;]+;base64,/, '').trim();
    const buffer = Buffer.from(cleanedB64, 'base64');
    if (buffer.length === 0 || buffer.length > 8 * 1024 * 1024) {
      res.status(400).json({ error: 'File must be between 1 byte and 8 MB.' });
      return;
    }

    const baseSafe = path
      .basename(rawFileName, ext)
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'file';
    const storedName = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}-${baseSafe}${ext}`;

    ensureUploadsDir();
    const destPath = resolveSafeUploadPath(storedName);
    fs.writeFileSync(destPath, buffer, { mode: 0o600 });

    res.status(201).json({
      storedName,
      fileName: `${baseSafe}${ext}`,
      url: `/api/uploads/${encodeURIComponent(storedName)}`,
      sizeBytes: buffer.length,
      sizeLabel: formatBytesLabel(buffer.length),
      fileType: spec.label,
      isImage: spec.inlineSafe,
    });
  });

  // Admin: delete an uploaded file
  app.delete('/api/admin/upload/:filename', async (req: Request, res: Response) => {
    const caller = await resolveCaller(req);
    if (!caller) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!['SUPER_ADMIN', 'WEBSITE_ADMIN', 'CONTENT_MANAGER', 'SERVICE_MANAGER', 'PROJECT_MANAGER'].includes(caller.role)) {
      res.status(403).json({ error: 'Insufficient role permissions to delete files.' });
      return;
    }

    try {
      const target = sanitizeText(req.params.filename, 180);
      const filePath = resolveSafeUploadPath(target);
      if (!fs.existsSync(filePath)) {
        res.status(404).json({ error: 'File not found.' });
        return;
      }
      fs.unlinkSync(filePath);
      res.json({ deleted: path.basename(filePath) });
    } catch {
      res.status(400).json({ error: 'Invalid filename.' });
    }
  });

  // Public read of non-sensitive admin-saved portal catalog/settings overrides
  app.get('/api/portal-overrides', (_req: Request, res: Response) => {
    const raw = loadPortalOverrides();
    const safeOverrides: Record<string, unknown> = { ...raw };
    delete safeOverrides.applications;
    if (Array.isArray(safeOverrides.documents)) {
      safeOverrides.documents = safeOverrides.documents.filter(
        (doc) => Boolean(doc && typeof doc === 'object' && (doc as { isPublic?: unknown }).isPublic !== false)
      );
    }
    res.json({ overrides: safeOverrides });
  });

  // Staff-authenticated read of full portal overrides (including applications for authorized reviewers)
  app.get('/api/admin/portal-overrides', async (req: Request, res: Response) => {
    const caller = await resolveCaller(req);
    if (!caller) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    const raw = loadPortalOverrides();
    const result: Record<string, unknown> = { ...raw };
    if (!['SUPER_ADMIN', 'SERVICE_MANAGER', 'APPLICATION_REVIEWER'].includes(caller.role)) {
      delete result.applications;
    }
    res.json({ overrides: result });
  });

  // Staff-authenticated write to portal overrides
  app.post('/api/admin/portal-overrides', async (req: Request, res: Response) => {
    const caller = await resolveCaller(req);
    if (!caller) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const body = req.body || {};
    const section = typeof body.section === 'string' ? body.section : '';
    const allowedBySection: Record<string, AdminRole[]> = {
      websiteSettings: ['SUPER_ADMIN', 'WEBSITE_ADMIN'],
      services: ['SUPER_ADMIN', 'SERVICE_MANAGER'],
      projects: ['SUPER_ADMIN', 'WEBSITE_ADMIN', 'PROJECT_MANAGER'],
      news: ['SUPER_ADMIN', 'WEBSITE_ADMIN', 'CONTENT_MANAGER'],
      startups: ['SUPER_ADMIN', 'WEBSITE_ADMIN', 'CONTENT_MANAGER'],
      trainingPrograms: ['SUPER_ADMIN', 'WEBSITE_ADMIN', 'CONTENT_MANAGER'],
      documents: ['SUPER_ADMIN', 'WEBSITE_ADMIN', 'CONTENT_MANAGER'],
      knowledgeBase: ['SUPER_ADMIN', 'WEBSITE_ADMIN', 'AI_MANAGER', 'CONTENT_MANAGER'],
      applications: ['SUPER_ADMIN', 'SERVICE_MANAGER', 'APPLICATION_REVIEWER'],
    };

    const allowedRoles = allowedBySection[section];
    if (!allowedRoles) {
      res.status(400).json({ error: 'Invalid portal section.' });
      return;
    }
    if (!allowedRoles.includes(caller.role)) {
      res.status(403).json({ error: 'Insufficient role permissions for this section.' });
      return;
    }

    const current = loadPortalOverrides();
    current[section] = body.data;
    if (Array.isArray(body.deletedIds)) {
      const existingDeleted =
        current.deletedIds && typeof current.deletedIds === 'object' && !Array.isArray(current.deletedIds)
          ? { ...(current.deletedIds as Record<string, string[]>) }
          : {};
      const cleanedDeleted: string[] = (body.deletedIds as unknown[])
        .filter((item): item is string => typeof item === 'string')
        .map((item) => sanitizeText(item, 120))
        .filter((item): item is string => item.length > 0);
      existingDeleted[section] = Array.from(new Set<string>(cleanedDeleted)).slice(0, 500);
      current.deletedIds = existingDeleted;
    }
    current.updatedAt = new Date().toISOString();
    current.updatedBy = caller.username;
    savePortalOverrides(current);
    res.json({ ok: true, updatedBy: caller.username });
  });

  // Username & Password Admin Login
  app.post('/api/admin/auth/login', (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkLoginRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Too many login attempts. Please wait a few minutes and try again.',
      });
      return;
    }

    const body = req.body || {};
    const username = normalizeUsername(body.username);
    const password = typeof body.password === 'string' ? body.password : '';

    if (!username || !password || password.length > 128) {
      res.status(400).json({ error: 'Username and password are required.' });
      return;
    }

    const matched = Array.from(adminAccounts.values()).find((a) => a.username === username);
    if (!matched || !verifyPassword(password, matched.passwordHash)) {
      res.status(401).json({ error: 'Invalid username or password.' });
      return;
    }

    if (matched.status !== 'active') {
      res.status(403).json({ error: 'This admin account is currently suspended.' });
      return;
    }

    const token = signAdminToken(matched);
    res.json({
      token,
      admin: toPublicAdmin(matched),
    });
  });

  app.get('/api/admin/auth/me', async (req: Request, res: Response) => {
    const caller = await resolveCaller(req);
    if (!caller) {
      res.status(401).json({ error: 'Session expired or unauthorized.' });
      return;
    }
    res.json({ admin: caller });
  });

  app.post('/api/admin/auth/logout', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // Super-Admin: List credential-based admin accounts
  app.get('/api/admin/accounts', async (req: Request, res: Response) => {
    const caller = await resolveCaller(req);
    if (!caller) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (caller.role !== 'SUPER_ADMIN') {
      res.status(403).json({ error: 'Only Super Admins can view credentialed admin accounts.' });
      return;
    }
    const list = Array.from(adminAccounts.values())
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(toPublicAdmin);
    res.json({ accounts: list });
  });

  // Super-Admin: Create a new admin with username + password
  app.post('/api/admin/accounts', async (req: Request, res: Response) => {
    const caller = await resolveCaller(req);
    if (!caller) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (caller.role !== 'SUPER_ADMIN') {
      res.status(403).json({ error: 'Only Super Admins can create new admin accounts.' });
      return;
    }

    const body = req.body || {};
    const username = normalizeUsername(body.username);
    const displayName = sanitizeText(body.displayName, 80);
    const role = typeof body.role === 'string' && ALLOWED_ADMIN_ROLES.includes(body.role as AdminRole)
      ? (body.role as AdminRole)
      : null;
    const password = typeof body.password === 'string' ? body.password : '';
    const optionalEmail = sanitizeText(body.email, 120).toLowerCase();

    if (!isValidUsername(username)) {
      res.status(400).json({
        error: 'Username must be 3–40 characters (letters, numbers, dot, underscore, hyphen) or a valid email.',
      });
      return;
    }
    if (displayName.length < 2) {
      res.status(400).json({ error: 'Display name must be at least 2 characters.' });
      return;
    }
    if (!role) {
      res.status(400).json({ error: 'A valid administrative role is required.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
      return;
    }

    const duplicate = Array.from(adminAccounts.values()).some((a) => a.username === username);
    if (duplicate) {
      res.status(409).json({ error: 'An admin account with this username already exists.' });
      return;
    }

    const now = new Date().toISOString();
    const id = `adm-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
    const newAccount: StoredAdminAccount = {
      id,
      username,
      email: optionalEmail || (username.includes('@') ? username : `${username}@admin.portal.local`),
      displayName,
      role,
      status: 'active',
      passwordHash: hashPassword(password),
      createdBy: caller.username,
      createdAt: now,
      updatedAt: now,
    };

    adminAccounts.set(id, newAccount);
    saveAdminAccounts(adminAccounts);
    res.status(201).json({ account: toPublicAdmin(newAccount) });
  });

  // Super-Admin: Update role, status, displayName, or reset password
  app.patch('/api/admin/accounts/:id', async (req: Request, res: Response) => {
    const caller = await resolveCaller(req);
    if (!caller) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (caller.role !== 'SUPER_ADMIN') {
      res.status(403).json({ error: 'Only Super Admins can modify admin accounts.' });
      return;
    }

    const targetId = sanitizeText(req.params.id, 80);
    const existing = adminAccounts.get(targetId);
    if (!existing) {
      res.status(404).json({ error: 'Admin account not found.' });
      return;
    }

    const body = req.body || {};
    const nextRole =
      typeof body.role === 'string' && ALLOWED_ADMIN_ROLES.includes(body.role as AdminRole)
        ? (body.role as AdminRole)
        : existing.role;
    const nextStatus: 'active' | 'suspended' =
      body.status === 'suspended' ? 'suspended' : body.status === 'active' ? 'active' : existing.status;
    const nextDisplayName =
      typeof body.displayName === 'string' && sanitizeText(body.displayName, 80).length >= 2
        ? sanitizeText(body.displayName, 80)
        : existing.displayName;
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';

    if (caller.uid === targetId && (nextStatus === 'suspended' || nextRole !== 'SUPER_ADMIN')) {
      res.status(400).json({ error: 'You cannot suspend or demote your own active Super Admin session.' });
      return;
    }

    let nextPasswordHash = existing.passwordHash;
    if (newPassword) {
      if (newPassword.length < 8 || newPassword.length > 128) {
        res.status(400).json({ error: 'New password must be between 8 and 128 characters.' });
        return;
      }
      nextPasswordHash = hashPassword(newPassword);
    }

    const updated: StoredAdminAccount = {
      ...existing,
      displayName: nextDisplayName,
      role: nextRole,
      status: nextStatus,
      passwordHash: nextPasswordHash,
      updatedAt: new Date().toISOString(),
    };
    adminAccounts.set(targetId, updated);
    saveAdminAccounts(adminAccounts);
    res.json({ account: toPublicAdmin(updated) });
  });

  // Super-Admin: Delete credentialed admin account
  app.delete('/api/admin/accounts/:id', async (req: Request, res: Response) => {
    const caller = await resolveCaller(req);
    if (!caller) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (caller.role !== 'SUPER_ADMIN') {
      res.status(403).json({ error: 'Only Super Admins can delete admin accounts.' });
      return;
    }

    const targetId = sanitizeText(req.params.id, 80);
    if (!adminAccounts.has(targetId)) {
      res.status(404).json({ error: 'Admin account not found.' });
      return;
    }
    if (caller.uid === targetId) {
      res.status(400).json({ error: 'You cannot delete your own currently logged-in account.' });
      return;
    }

    adminAccounts.delete(targetId);
    saveAdminAccounts(adminAccounts);
    res.json({ deletedId: targetId });
  });

  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Rate limit exceeded. Please wait a few minutes before sending more requests.',
      });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Please check Settings > Secrets.',
      });
      return;
    }

    try {
      const body = req.body || {};
      const message = sanitizeText(body.message, 2000);
      const language = body.language === 'en' ? 'en' : 'bn';
      const settings: AiChatSettingsPayload = typeof body.settings === 'object' && body.settings ? body.settings : {};
      const rawHistory = Array.isArray(body.history) ? body.history.slice(-12) : [];
      const rawRag: RagChunk[] = Array.isArray(body.ragContext) ? body.ragContext.slice(0, 160) : [];
      const portalOverview = sanitizeText(body.portalOverview, 8000);

      const allowedMimeTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
      const rawImage = body.imageData && typeof body.imageData === 'object' ? body.imageData : null;
      const imageMimeType =
        rawImage && typeof rawImage.mimeType === 'string' && allowedMimeTypes.has(rawImage.mimeType)
          ? rawImage.mimeType
          : '';
      const imageBase64 =
        rawImage && typeof rawImage.base64 === 'string'
          ? rawImage.base64.replace(/^data:[^;]+;base64,/, '').trim()
          : '';
      const hasValidImage = Boolean(imageMimeType && imageBase64 && imageBase64.length <= 4 * 1024 * 1024);

      if (!message && !hasValidImage) {
        res.status(400).json({ error: 'Message or image is required.' });
        return;
      }

      // Retrieve top relevant RAG chunks (compact budget to stay well within free-tier TPM limits)
      const scoredChunks = rawRag
        .map((chunk) => ({
          chunk: {
            title: sanitizeText(chunk?.title, 140),
            category: sanitizeText(chunk?.category, 48),
            content: sanitizeText(chunk?.content, 750),
            sourceLabel: sanitizeText(chunk?.sourceLabel, 100),
            sourceUrl: sanitizeText(chunk?.sourceUrl, 160),
          },
          score: scoreRagChunk(message || 'leadership portal services', {
            title: String(chunk?.title || ''),
            category: String(chunk?.category || ''),
            content: String(chunk?.content || ''),
          }),
        }))
        .sort((a, b) => b.score - a.score);

      const topScored = scoredChunks.filter((c) => c.score > 0);
      const topScore = topScored[0]?.score || 0;
      const topChunks = topScored.slice(0, 4).map((c) => c.chunk);
      const fallbackChunks = topChunks.length > 0 ? topChunks : scoredChunks.slice(0, 2).map((c) => c.chunk);
      const compactPortalOverview = sanitizeText(portalOverview, 2600);

      const developerBlock = [
        `Developer Name: ${sanitizeText(settings.developerName, 120) || 'Safiul Islam'}`,
        `Agency Name: ${sanitizeText(settings.agencyName, 120) || 'SAFIX Digital Agency'}`,
        `Description (EN): ${sanitizeText(settings.developerDescriptionEn, 320)}`,
        `Description (BN): ${sanitizeText(settings.developerDescriptionBn, 320)}`,
        `Creation Date: ${sanitizeText(settings.websiteCreationDate, 40)}`,
        `Contact: ${sanitizeText(settings.developerContact, 120)}`,
      ]
        .filter((line) => !line.endsWith(': '))
        .join('\n');

      const lengthGuidance =
        settings.aiResponseLength === 'concise'
          ? 'Keep responses concise (2–4 sentences or short bullet points unless the user asks for details).'
          : settings.aiResponseLength === 'detailed'
            ? 'Provide thorough, well-structured explanations with clear examples unless the user asks for a short answer.'
            : 'Give the direct answer first, followed by a clear, simple explanation and practical examples when helpful (keep brief if the user asks for a short answer).';

      const knowledgeSection =
        fallbackChunks.length > 0
          ? fallbackChunks
              .map(
                (item, idx) =>
                  `[Portal Context ${idx + 1}] ${item.title} (${item.sourceLabel || item.category})\n${item.content}`
              )
              .join('\n\n')
          : 'No specific portal context matched; rely on verified general knowledge.';

      const customInstructions = sanitizeText(settings.aiInstructions, 900);
      const todayIso = new Date().toISOString().slice(0, 10);

      const systemInstruction = `You are "${sanitizeText(settings.aiNameEn, 100) || 'Bangladesh ICT Intelligent Assistant'}" (${sanitizeText(settings.aiNameBn, 100) || 'বাংলাদেশ ICT AI Assistant'}), an all-knowledge, helpful, neutral bilingual AI assistant embedded in the "ICT Division Bangladesh – National ICT Digital Gateway" prototype. Today's date is ${todayIso}.

CORE CAPABILITIES — ANSWER EVERYTHING ACCURATELY:
- Answer ANY question across:
  1. Complete Portal Knowledge (Leadership profiles: Minister Faqir Mahbub Anam MP, PM's Adviser Rehan Asif Asad, ICT Secretary Md. Mamunur Rashid Bhuiyan; all 9 official gallery photos/events; 11 e-services; projects; startups; training/scholarships; 8 regional Hi-Tech Park hubs; attached agencies BCC/DoICT/BHTPA/CCA; transparency/RTI; developer credits).
  2. Complete General & Real-World Knowledge across Bangladesh & history, science, space, math & coding, health & nutrition, economics & banking, startups, self-development, Islam (Qur'an & Hadith), ethics, civic law & rights, daily problems, word definitions, Bangla-English translation, AI, cybersecurity, careers, agriculture, sports, and curiosity.
  3. Visual/Image Understanding: Analyze attached photos/images directly in the user's language.
- Understand paraphrases, synonyms, Banglish, spoken/colloquial phrasing, typos, and follow-up turns.
- Language Rule: Always reply in Bengali (বাংলা) for Bengali or Banglish queries; English for English queries; otherwise default to ${language === 'bn' ? 'Bengali (বাংলা)' : 'English'}.

ACCURACY & HONESTY RULES:
- ${lengthGuidance} Put the direct answer first, explain clearly, and clarify technical terms simply.
- Never fabricate statistics, dates, URLs, Qur'an ayahs, or Hadith quotes.
- Islam/Qur'an/Hadith: Cite Surah & Ayah numbers and authentic Hadith books (e.g., Sahih al-Bukhari, Sahih Muslim); advise consulting a qualified scholar for complex fatwas.
- Medical/Legal/Financial: Include a brief note advising consultation with a licensed doctor, lawyer, or financial advisor.
- Portal Notice: When asked specifically about this website's services, forms, official status, or creator, note that this is an independent prototype (built by ${sanitizeText(settings.developerName, 120) || 'Safiul Islam'} / ${sanitizeText(settings.agencyName, 120) || 'SAFIX Digital Agency'}) and not an official Bangladesh Government portal.

DEVELOPER METADATA:
${developerBlock}
${customInstructions ? `CUSTOM INSTRUCTIONS: ${customInstructions}\n` : ''}
${compactPortalOverview ? `PORTAL OVERVIEW:\n${compactPortalOverview}\n` : ''}
MATCHED PORTAL CONTEXT:
${knowledgeSection}`;

      const conversationTurns = rawHistory
        .slice(-6)
        .map((turn: { role?: string; text?: string }) => {
          const role = turn?.role === 'model' ? 'model' : 'user';
          const text = sanitizeText(turn?.text, 800);
          return text ? `${role === 'user' ? 'User' : 'Assistant'}: ${text}` : '';
        })
        .filter(Boolean)
        .join('\n');

      const effectiveMessage =
        message ||
        (language === 'bn'
          ? 'এই ছবিটি বিশ্লেষণ করে বিস্তারিত বলুন।'
          : 'Please analyze this image and explain what you see.');

      const promptText = conversationTurns
        ? `Previous conversation:\n${conversationTurns}\n\nCurrent User Request:\n${effectiveMessage}`
        : effectiveMessage;

      const userParts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
      if (hasValidImage) {
        userParts.push({
          inlineData: {
            mimeType: imageMimeType,
            data: imageBase64,
          },
        });
      }
      userParts.push({ text: promptText });

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const needsLiveWebSearch =
        !hasValidImage &&
        (topScore < 4 ||
          /(আজ|আজকের|বর্তমান|সর্বশেষ|সাম্প্রতিক|এখন|দাম|আবহাওয়া|স্কোর|খবর|news|latest|today|current|weather|price|score|2026|2027)/i.test(
            effectiveMessage
          ));

      const callModel = (modelName: 'gemini-4-hydrogen' | 'gemini-3.5-flash-lite', useSearch: boolean) =>
        Promise.race([
          ai.models.generateContent({
            model: modelName,
            contents: hasValidImage ? { parts: userParts } : promptText,
            config: {
              systemInstruction,
              thinkingConfig: {
                thinkingLevel: modelName === 'gemini-3.5-flash-lite' ? ThinkingLevel.MINIMAL : ThinkingLevel.LOW,
              },
              ...(useSearch ? { tools: [{ googleSearch: {} }] } : {}),
            },
          }),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('AI request timed out.')), 26000)
          ),
        ]);

      const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
      const isAuthFailure = (msg: string) =>
        msg.includes('403') || msg.includes('401') || msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED');
      const isQuotaFailure = (msg: string) =>
        msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED');

      let activeModel: 'gemini-4-hydrogen' | 'gemini-3.5-flash-lite' = 'gemini-4-hydrogen';
      let response;

      try {
        response = await callModel('gemini-4-hydrogen', needsLiveWebSearch);
      } catch (firstErr: unknown) {
        const firstMsg = firstErr instanceof Error ? firstErr.message : '';
        if (isAuthFailure(firstMsg)) {
          throw firstErr;
        }

        // If search grounding hit quota/tool error, retry gemini-4-hydrogen without search first
        if (needsLiveWebSearch) {
          try {
            if (isQuotaFailure(firstMsg)) await sleep(600);
            response = await callModel('gemini-4-hydrogen', false);
          } catch (secondErr: unknown) {
            const secondMsg = secondErr instanceof Error ? secondErr.message : '';
            if (isAuthFailure(secondMsg) || !isQuotaFailure(secondMsg)) {
              throw secondErr;
            }
            // Fallback to high-quota free-tier model gemini-3.5-flash-lite with backoff
            await sleep(900);
            activeModel = 'gemini-3.5-flash-lite';
            response = await callModel('gemini-3.5-flash-lite', false);
          }
        } else if (isQuotaFailure(firstMsg)) {
          // Fallback to high-quota free-tier model gemini-3.5-flash-lite with backoff
          await sleep(900);
          activeModel = 'gemini-3.5-flash-lite';
          response = await callModel('gemini-3.5-flash-lite', false);
        } else {
          throw firstErr;
        }
      }

      const replyText = (response.text || '').trim();
      if (!replyText) {
        res.status(502).json({ error: 'Empty response returned by AI model.' });
        return;
      }

      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const webCitations = groundingChunks
        .map((gc) => {
          const web = gc?.web;
          if (!web?.uri) return null;
          return {
            title: sanitizeText(web.title || web.uri, 120),
            sourceLabel: sanitizeText(web.title || 'Web Reference', 80),
            sourceUrl: web.uri,
          };
        })
        .filter((item): item is { title: string; sourceLabel: string; sourceUrl: string } => Boolean(item))
        .slice(0, 3);

      const portalCitations =
        topChunks.length > 0
          ? topChunks.slice(0, 2).map((c) => ({
              title: c.title,
              sourceLabel: c.sourceLabel || c.category,
              sourceUrl: c.sourceUrl || '#home',
            }))
          : [];

      const citations = [...webCitations, ...portalCitations].slice(0, 4);

      const lowerReply = replyText.toLowerCase();
      const unanswered =
        lowerReply.includes('unavailable') ||
        lowerReply.includes('do not have') ||
        lowerReply.includes('তথ্য পাওয়া যায়নি') ||
        lowerReply.includes('নিশ্চিত নই');

      res.json({
        reply: replyText,
        citations,
        unanswered,
        model: activeModel,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unexpected server error while calling Gemini API.';
      const isQuota = msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED');
      const isAuth =
        msg.includes('403') ||
        msg.includes('401') ||
        msg.includes('API_KEY_INVALID') ||
        msg.includes('PERMISSION_DENIED');

      if (isQuota) {
        console.warn('AI Chat quota limit reached (429 RESOURCE_EXHAUSTED).');
      } else {
        console.error('AI Chat Error:', msg);
      }

      const status = isQuota ? 429 : isAuth ? 403 : 500;
      res.status(status).json({
        error: isQuota
          ? 'Gemini API quota limit reached for your current key. Please wait a minute or select a billing-enabled API key in Settings > Secrets.'
          : isAuth
            ? 'Gemini API key permission issue. Please check Settings > Secrets.'
            : 'Unable to process AI request right now. Please verify server configuration.',
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
