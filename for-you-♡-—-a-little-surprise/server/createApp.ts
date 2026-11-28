import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { SURPRISE_CONFIG, type SurpriseConfig } from '../src/data/surpriseConfig.ts';
import { normalizeSurpriseConfig } from '../src/utils/surpriseLogic.ts';

interface StoredAdminAuth {
  salt: string;
  hash: string;
  claimedAt: string;
}

interface SupabaseConfig {
  url: string;
  serviceRoleKey: string;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const DB_FILE = path.resolve(DATA_DIR, 'surprise-db.json');
const AUTH_FILE = path.resolve(DATA_DIR, 'admin-auth.json');

const SUPABASE_BUCKET = 'surprise-uploads';
const MAX_UPLOAD_BYTES = 3 * 1024 * 1024;

function getSupabaseConfig(): SupabaseConfig | null {
  const rawUrl = process.env.SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!rawUrl || !serviceRoleKey) return null;

  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return {
      url: parsed.origin,
      serviceRoleKey,
    };
  } catch {
    return null;
  }
}

function resolveSessionSecret(): string {
  const configured = process.env.ADMIN_SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  const supaKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (supaKey) {
    return crypto.createHmac('sha256', supaKey).update('for-you-admin-session-v1').digest('hex');
  }
  return crypto.randomBytes(32).toString('hex');
}

const SESSION_SECRET = resolveSessionSecret();

function hashPasscode(passcode: string, salt: string): string {
  return crypto.scryptSync(passcode, salt, 64).toString('hex');
}

function createAdminToken(): string {
  const exp = Date.now() + 12 * 60 * 60 * 1000;
  const payload = Buffer.from(JSON.stringify({ role: 'admin', exp }), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;

  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return false;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

// ---------- Local Filesystem Storage Adapter ----------

function readLocalConfig(): SurpriseConfig {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      return normalizeSurpriseConfig(JSON.parse(raw));
    }
  } catch {
    // Fall back to default config if unreadable
  }
  return normalizeSurpriseConfig(SURPRISE_CONFIG);
}

function writeLocalConfig(config: SurpriseConfig): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DB_FILE, JSON.stringify(config, null, 2), 'utf8');
}

function readLocalAuth(): StoredAdminAuth | null {
  try {
    if (fs.existsSync(AUTH_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(AUTH_FILE, 'utf8')) as Partial<StoredAdminAuth>;
      if (typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
        return {
          salt: parsed.salt,
          hash: parsed.hash,
          claimedAt: typeof parsed.claimedAt === 'string' ? parsed.claimedAt : new Date().toISOString(),
        };
      }
    }
  } catch {
    return null;
  }
  return null;
}

// ---------- Supabase REST & Storage Adapter ----------

function supabaseHeaders(serviceRoleKey: string, extra?: Record<string, string>): Record<string, string> {
  return {
    apikey: serviceRoleKey,
    Authorization: `Bearer ${serviceRoleKey}`,
    'Content-Type': 'application/json',
    ...extra,
  };
}

async function readSupabaseConfig(sb: SupabaseConfig): Promise<SurpriseConfig> {
  try {
    const res = await fetch(`${sb.url}/rest/v1/surprise_configs?id=eq.default&select=config`, {
      headers: supabaseHeaders(sb.serviceRoleKey),
    });
    if (!res.ok) {
      return normalizeSurpriseConfig(SURPRISE_CONFIG);
    }
    const rows = (await res.json()) as Array<{ config?: unknown }>;
    if (Array.isArray(rows) && rows[0]?.config) {
      return normalizeSurpriseConfig(rows[0].config);
    }
  } catch {
    // Fall back to default config
  }
  return normalizeSurpriseConfig(SURPRISE_CONFIG);
}

async function writeSupabaseConfig(sb: SupabaseConfig, config: SurpriseConfig): Promise<void> {
  const res = await fetch(`${sb.url}/rest/v1/surprise_configs`, {
    method: 'POST',
    headers: supabaseHeaders(sb.serviceRoleKey, {
      Prefer: 'resolution=merge-duplicates,return=minimal',
    }),
    body: JSON.stringify({
      id: 'default',
      config,
      updated_at: new Date().toISOString(),
    }),
  });
  if (!res.ok) {
    throw new Error('Failed to persist config to Supabase');
  }
}

async function readSupabaseAuth(sb: SupabaseConfig): Promise<StoredAdminAuth | null> {
  try {
    const res = await fetch(`${sb.url}/rest/v1/admin_auth?id=eq.default&select=salt,hash,claimed_at`, {
      headers: supabaseHeaders(sb.serviceRoleKey),
    });
    if (!res.ok) return null;
    const rows = (await res.json()) as Array<{ salt?: string; hash?: string; claimed_at?: string }>;
    const row = rows[0];
    if (row && typeof row.salt === 'string' && typeof row.hash === 'string') {
      return {
        salt: row.salt,
        hash: row.hash,
        claimedAt: typeof row.claimed_at === 'string' ? row.claimed_at : new Date().toISOString(),
      };
    }
  } catch {
    return null;
  }
  return null;
}

async function claimSupabaseAuth(sb: SupabaseConfig, record: StoredAdminAuth): Promise<boolean> {
  const res = await fetch(`${sb.url}/rest/v1/admin_auth`, {
    method: 'POST',
    headers: supabaseHeaders(sb.serviceRoleKey, {
      Prefer: 'return=minimal',
    }),
    body: JSON.stringify({
      id: 'default',
      salt: record.salt,
      hash: record.hash,
      claimed_at: record.claimedAt,
    }),
  });
  return res.ok;
}

async function uploadToSupabaseStorage(
  sb: SupabaseConfig,
  filename: string,
  buffer: Buffer,
  contentType: string,
): Promise<string> {
  const res = await fetch(`${sb.url}/storage/v1/object/${SUPABASE_BUCKET}/${filename}`, {
    method: 'POST',
    headers: {
      apikey: sb.serviceRoleKey,
      Authorization: `Bearer ${sb.serviceRoleKey}`,
      'Content-Type': contentType,
      'x-upsert': 'false',
    },
    body: new Uint8Array(buffer),
  });
  if (!res.ok) {
    throw new Error('Supabase Storage upload failed');
  }
  return `${sb.url}/storage/v1/object/public/${SUPABASE_BUCKET}/${filename}`;
}

// ---------- Unified Storage Operations ----------

async function readStoredAuth(sb: SupabaseConfig | null): Promise<StoredAdminAuth | null> {
  return sb ? readSupabaseAuth(sb) : readLocalAuth();
}

async function verifyPasscode(passcode: string, sb: SupabaseConfig | null): Promise<boolean> {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  if (envPass) {
    const a = Buffer.from(passcode, 'utf8');
    const b = Buffer.from(envPass, 'utf8');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }

  const stored = await readStoredAuth(sb);
  if (!stored) return false;

  const computed = Buffer.from(hashPasscode(passcode, stored.salt), 'hex');
  const expected = Buffer.from(stored.hash, 'hex');
  if (computed.length !== expected.length) return false;
  return crypto.timingSafeEqual(computed, expected);
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'กรุณาเข้าสู่ระบบหลังบ้านก่อนแก้ไขข้อมูล' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่อีกครั้ง' });
    return;
  }
  next();
}

export function createApiApp(): express.Express {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  app.get('/api/health', (_req, res) => {
    const sb = getSupabaseConfig();
    res.json({ ok: true, storage: sb ? 'supabase' : 'local' });
  });

  // Public: read current surprise config
  app.get('/api/surprise', async (_req, res) => {
    const sb = getSupabaseConfig();
    const config = sb ? await readSupabaseConfig(sb) : readLocalConfig();
    res.json(config);
  });

  // Admin status check (does not leak passcode)
  app.get('/api/admin/status', async (req, res) => {
    const sb = getSupabaseConfig();
    const envConfigured = Boolean(process.env.ADMIN_PASSCODE?.trim());
    const claimed = Boolean(await readStoredAuth(sb));
    const authHeader = req.headers.authorization;
    const authenticated =
      typeof authHeader === 'string' &&
      authHeader.startsWith('Bearer ') &&
      verifyAdminToken(authHeader.slice('Bearer '.length).trim());

    res.json({
      needsSetup: !envConfigured && !claimed,
      usingEnvPasscode: envConfigured,
      authenticated,
    });
  });

  // First-run atomic passcode claim when ADMIN_PASSCODE env var is unset
  app.post('/api/admin/claim', async (req, res) => {
    const sb = getSupabaseConfig();
    if (process.env.ADMIN_PASSCODE?.trim()) {
      res.status(409).json({ error: 'ระบบตั้งค่ารหัสผ่านจาก Environment แล้ว' });
      return;
    }
    if (await readStoredAuth(sb)) {
      res.status(409).json({ error: 'รหัสผ่านหลังบ้านถูกตั้งค่าไว้แล้ว' });
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 4 || passcode.length > 64) {
      res.status(400).json({ error: 'กรุณาตั้งรหัสผ่านความยาว 4–64 ตัวอักษร' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const authRecord: StoredAdminAuth = {
      salt,
      hash: hashPasscode(passcode, salt),
      claimedAt: new Date().toISOString(),
    };

    if (sb) {
      const claimed = await claimSupabaseAuth(sb, authRecord);
      if (!claimed) {
        res.status(409).json({ error: 'รหัสผ่านหลังบ้านถูกตั้งค่าไว้แล้ว หรือยังไม่ได้สร้างตารางใน Supabase' });
        return;
      }
    } else {
      try {
        fs.mkdirSync(DATA_DIR, { recursive: true });
        fs.writeFileSync(AUTH_FILE, JSON.stringify(authRecord, null, 2), { encoding: 'utf8', flag: 'wx' });
      } catch {
        res.status(409).json({ error: 'รหัสผ่านหลังบ้านถูกตั้งค่าไว้แล้ว' });
        return;
      }
    }

    res.json({ token: createAdminToken() });
  });

  // Login with admin passcode
  app.post('/api/admin/login', async (req, res) => {
    const sb = getSupabaseConfig();
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode || !(await verifyPasscode(passcode, sb))) {
      res.status(401).json({ error: 'รหัสผ่านไม่ถูกต้อง' });
      return;
    }
    res.json({ token: createAdminToken() });
  });

  // Update surprise configuration
  app.put('/api/surprise', requireAdmin, async (req, res) => {
    const sb = getSupabaseConfig();
    const normalized = normalizeSurpriseConfig(req.body);
    try {
      if (sb) {
        await writeSupabaseConfig(sb, normalized);
      } else {
        writeLocalConfig(normalized);
      }
      res.json(normalized);
    } catch {
      res.status(500).json({ error: 'ไม่สามารถบันทึกข้อมูลลงฐานข้อมูลได้ กรุณาตรวจสอบการตั้งค่า Supabase' });
    }
  });

  // Reset to default romantic template
  app.post('/api/surprise/reset', requireAdmin, async (_req, res) => {
    const sb = getSupabaseConfig();
    const defaults = normalizeSurpriseConfig(SURPRISE_CONFIG);
    try {
      if (sb) {
        await writeSupabaseConfig(sb, defaults);
      } else {
        writeLocalConfig(defaults);
      }
      res.json(defaults);
    } catch {
      res.status(500).json({ error: 'ไม่สามารถรีเซ็ตข้อมูลในฐานข้อมูลได้' });
    }
  });

  // Upload couple photo (Supabase Storage when configured, else safe path in data/uploads)
  app.post('/api/upload', requireAdmin, async (req, res) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl.trim() : '';
    const match = /^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=]+)$/i.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'รองรับเฉพาะไฟล์รูปภาพ PNG, JPG, WEBP หรือ GIF เท่านั้น' });
      return;
    }

    const extRaw = match[1].toLowerCase();
    const ext = extRaw === 'jpeg' ? 'jpg' : extRaw;
    const mimeType = `image/${ext === 'jpg' ? 'jpeg' : ext}`;
    const buffer = Buffer.from(match[2], 'base64');

    if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
      res.status(400).json({ error: 'ขนาดไฟล์รูปภาพต้องไม่เกิน 3 MB' });
      return;
    }

    const filename = `photo_${Date.now()}_${crypto.randomBytes(6).toString('hex')}.${ext}`;
    const sb = getSupabaseConfig();

    if (sb) {
      try {
        const publicUrl = await uploadToSupabaseStorage(sb, filename, buffer, mimeType);
        res.json({ url: publicUrl });
      } catch {
        res.status(500).json({ error: 'อัปโหลดไปยัง Supabase Storage ไม่สำเร็จ กรุณาตรวจสอบ Bucket surprise-uploads' });
      }
      return;
    }

    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    const targetPath = path.resolve(UPLOADS_DIR, filename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'เส้นทางไฟล์ไม่ถูกต้อง' });
      return;
    }

    fs.writeFileSync(targetPath, buffer);
    res.json({ url: `/uploads/${filename}` });
  });

  // Safely serve local uploaded couple photos
  app.get('/uploads/:filename', (req, res) => {
    const rawName = req.params.filename ?? '';
    if (!/^photo_[0-9]+_[a-f0-9]+\.(png|jpg|jpeg|webp|gif)$/i.test(rawName)) {
      res.status(404).end();
      return;
    }
    const resolved = path.resolve(UPLOADS_DIR, rawName);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).end();
      return;
    }
    res.sendFile(resolved);
  });

  return app;
}
