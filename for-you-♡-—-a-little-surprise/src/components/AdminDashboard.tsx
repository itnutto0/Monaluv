import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  Gift,
  HeartHandshake,
  Images,
  Lock,
  MessageCircleHeart,
  Music,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  ChatStepItem,
  CouplePhotoItem,
  GameRewardItem,
  MemoryItem,
  SurpriseConfig,
} from '../data/surpriseConfig';
import { extractYouTubeId, sanitizeImageUrl } from '../utils/surpriseLogic';
import { SunsetCoupleArtwork } from './RomanticIllustrations';

interface AdminDashboardProps {
  config: SurpriseConfig;
  adminToken: string | null;
  onAuthenticated: (token: string) => void;
  onConfigSaved: (nextConfig: SurpriseConfig) => void;
  onCloseAdmin: () => void;
}

type AdminTab = 'intro-song' | 'photos' | 'chat' | 'memories' | 'game';

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์รูปภาพได้'));
    reader.readAsDataURL(file);
  });
}

export function AdminDashboard({
  config,
  adminToken,
  onAuthenticated,
  onConfigSaved,
  onCloseAdmin,
}: AdminDashboardProps) {
  const [draft, setDraft] = useState<SurpriseConfig>(() => structuredClone(config));
  const [activeTab, setActiveTab] = useState<AdminTab>('intro-song');

  // Auth state
  const [authStatusLoading, setAuthStatusLoading] = useState(!adminToken);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Save / upload feedback
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setDraft(structuredClone(config));
  }, [config]);

  useEffect(() => {
    if (adminToken) {
      setAuthStatusLoading(false);
      return;
    }
    let cancelled = false;
    setAuthStatusLoading(true);
    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((data: { needsSetup?: boolean }) => {
        if (!cancelled) {
          setNeedsSetup(Boolean(data.needsSetup));
          setAuthStatusLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setAuthStatusLoading(false);
          setAuthError('ไม่สามารถเชื่อมต่อระบบหลังบ้านได้');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [adminToken]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const trimmed = passcodeInput.trim();
    if (trimmed.length < 4) {
      setAuthError('รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร');
      return;
    }
    if (needsSetup && trimmed !== confirmPasscode.trim()) {
      setAuthError('รหัสผ่านทั้งสองช่องไม่ตรงกัน');
      return;
    }

    setAuthSubmitting(true);
    try {
      const endpoint = needsSetup ? '/api/admin/claim' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: trimmed }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'ไม่สามารถเข้าสู่ระบบได้');
        return;
      }
      setPasscodeInput('');
      setConfirmPasscode('');
      onAuthenticated(data.token);
    } catch {
      setAuthError('เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const uploadImage = async (file: File, targetId: string, onSuccessUrl: (url: string) => void) => {
    if (!adminToken) return;
    setFeedback(null);
    setUploadingId(targetId);
    try {
      const dataUrl = await fileToDataUrl(file);
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ dataUrl }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setFeedback({ type: 'error', text: data.error || 'อัปโหลดรูปภาพไม่สำเร็จ' });
        return;
      }
      onSuccessUrl(data.url);
      setFeedback({ type: 'success', text: 'อัปโหลดรูปภาพเรียบร้อยแล้ว กด "บันทึกทั้งหมด" เพื่อใช้งานได้เลยค่ะ' });
    } catch {
      setFeedback({ type: 'error', text: 'ไม่สามารถอัปโหลดรูปภาพได้ (ขนาดไฟล์สูงสุด 3 MB)' });
    } finally {
      setUploadingId(null);
    }
  };

  const handleSaveAll = async () => {
    if (!adminToken) return;
    setIsSaving(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/surprise', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(draft),
      });
      const data = (await res.json()) as SurpriseConfig & { error?: string };
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'บันทึกข้อมูลไม่สำเร็จ' });
        return;
      }
      onConfigSaved(data);
      setDraft(structuredClone(data));
      setFeedback({ type: 'success', text: 'บันทึกข้อมูลเรียบร้อยแล้ว หน้าเว็บอัปเดตทันทีค่ะ ♡' });
    } catch {
      setFeedback({ type: 'error', text: 'เกิดข้อผิดพลาดระหว่างบันทึกข้อมูล' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    if (!adminToken) return;
    setIsSaving(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/surprise/reset', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const data = (await res.json()) as SurpriseConfig & { error?: string };
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'รีเซ็ตข้อมูลไม่สำเร็จ' });
        return;
      }
      onConfigSaved(data);
      setDraft(structuredClone(data));
      setFeedback({ type: 'success', text: 'รีเซ็ตข้อมูลเป็นค่าเริ่มต้นเรียบร้อยแล้วค่ะ' });
    } catch {
      setFeedback({ type: 'error', text: 'ไม่สามารถรีเซ็ตข้อมูลได้' });
    } finally {
      setIsSaving(false);
    }
  };

  // Auth Gate Screen
  if (!adminToken) {
    return (
      <section className="animate-scene-in relative z-20 flex min-h-[calc(100dvh-76px)] items-center justify-center px-4 py-6">
        <div className="w-full max-w-md glass-panel rounded-3xl p-6 sm:p-8 text-[#80536c]">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f8d9ea] text-[#80536c] mb-4">
              <Lock className="w-6 h-6" aria-hidden="true" />
            </div>
            <h1 className="text-xl sm:text-2xl font-semibold">
              {authStatusLoading
                ? 'กำลังตรวจสอบสิทธิ์...'
                : needsSetup
                  ? 'ตั้งรหัสผ่านหลังบ้านครั้งแรก'
                  : 'เข้าสู่ระบบหลังบ้าน'}
            </h1>
            <p className="mt-1.5 text-sm text-[#957e9c]">
              {needsSetup
                ? 'กำหนดรหัสผ่านสำหรับแก้ไขรูปคู่ เพลง YouTube แชทไลน์ และความทรงจำ'
                : 'กรอกรหัสผ่านเพื่อแก้ไขข้อมูลทั้งหมดบนหน้าเว็บ'}
            </p>
          </div>

          {!authStatusLoading && (
            <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="admin-passcode" className="block text-xs font-medium text-[#80536c] mb-1.5">
                  รหัสผ่านหลังบ้าน
                </label>
                <input
                  id="admin-passcode"
                  type="password"
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder="กรอกรหัสผ่านอย่างน้อย 4 ตัวอักษร"
                  className="w-full h-11 rounded-xl bg-white/90 px-3.5 text-sm text-[#80536c] border border-[#e2c6da] focus:outline-2 focus:outline-[#ea7cb4]"
                  required
                />
              </div>

              {needsSetup && (
                <div>
                  <label htmlFor="admin-passcode-confirm" className="block text-xs font-medium text-[#80536c] mb-1.5">
                    ยืนยันรหัสผ่านอีกครั้ง
                  </label>
                  <input
                    id="admin-passcode-confirm"
                    type="password"
                    value={confirmPasscode}
                    onChange={(e) => setConfirmPasscode(e.target.value)}
                    placeholder="กรอกรหัสผ่านเดิมอีกครั้ง"
                    className="w-full h-11 rounded-xl bg-white/90 px-3.5 text-sm text-[#80536c] border border-[#e2c6da] focus:outline-2 focus:outline-[#ea7cb4]"
                    required
                  />
                </div>
              )}

              {authError && (
                <p role="alert" className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
                  {authError}
                </p>
              )}

              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onCloseAdmin}
                  className="inline-flex h-11 flex-1 items-center justify-center rounded-full bg-white/80 text-sm font-medium text-[#80536c] border border-white hover:bg-white cursor-pointer"
                >
                  กลับหน้าเว็บ
                </button>
                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="inline-flex h-11 flex-1 items-center justify-center rounded-full bg-gradient-to-r from-[#f3a7cc] to-[#ea7cb4] text-sm font-medium text-white shadow-md hover:brightness-105 cursor-pointer disabled:opacity-60"
                >
                  {authSubmitting ? 'กำลังตรวจสอบ...' : needsSetup ? 'ตั้งรหัสและเข้าใช้งาน' : 'เข้าสู่ระบบ'}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    );
  }

  const youtubePreviewId = extractYouTubeId(draft.songSection.youtubeUrlOrId);

  const addPhoto = () => {
    const newPhoto: CouplePhotoItem = {
      id: `photo-${Date.now()}`,
      imageUrl: '',
      title: 'ความทรงจำใหม่ของเรา ♡',
      message: 'เขียนข้อความหวานๆ ถึงกันตรงนี้ได้เลย...',
      dateLabel: 'วันนี้',
    };
    setDraft((prev) => ({
      ...prev,
      specialMomentModal: {
        ...prev.specialMomentModal,
        photos: [...prev.specialMomentModal.photos, newPhoto],
      },
    }));
  };

  const addChatStep = () => {
    const idx = draft.chatSection.steps.length + 1;
    const stepId = `step-${Date.now()}`;
    const newStep: ChatStepItem = {
      id: stepId,
      prompt: `คำถามข้อที่ ${idx} อยากถามอะไรเธอดี?`,
      time: '20:20',
      choices: [
        { id: `${stepId}-c1`, label: 'ตัวเลือกที่ 1 ♡', reply: 'คำตอบกลับสำหรับตัวเลือกที่ 1' },
        { id: `${stepId}-c2`, label: 'ตัวเลือกที่ 2', reply: 'คำตอบกลับสำหรับตัวเลือกที่ 2' },
        { id: `${stepId}-c3`, label: 'ตัวเลือกที่ 3 ♡', reply: 'คำตอบกลับสำหรับตัวเลือกที่ 3' },
      ],
    };
    setDraft((prev) => ({
      ...prev,
      chatSection: {
        ...prev.chatSection,
        steps: [...prev.chatSection.steps, newStep],
      },
    }));
  };

  const moveChatStep = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= draft.chatSection.steps.length) return;
    setDraft((prev) => {
      const next = [...prev.chatSection.steps];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return {
        ...prev,
        chatSection: { ...prev.chatSection, steps: next },
      };
    });
  };

  const addMemoryCard = () => {
    const newCard: MemoryItem = {
      id: `card-${Date.now()}`,
      icon: 'star',
      title: 'ช่วงเวลาพิเศษ',
      value: 'หัวข้อสั้นๆ',
      detail: 'รายละเอียดความทรงจำดีๆ ของเรา ♡',
    };
    setDraft((prev) => ({
      ...prev,
      memoriesSection: {
        ...prev.memoriesSection,
        cards: [...prev.memoriesSection.cards, newCard],
      },
    }));
  };

  const addReward = () => {
    const newReward: GameRewardItem = {
      id: `reward-${Date.now()}`,
      icon: 'heart',
      title: 'รางวัลพิเศษใหม่ ♡',
      description: 'เขียนรายละเอียดของรางวัลตรงนี้ได้เลยนะ',
    };
    setDraft((prev) => ({
      ...prev,
      gameSection: {
        ...prev.gameSection,
        rewards: [...prev.gameSection.rewards, newReward],
      },
    }));
  };

  return (
    <section
      data-scene="admin"
      className="animate-scene-in relative z-20 w-full max-w-5xl mx-auto px-4 pb-12 pt-2 sm:px-8"
    >
      <div className="glass-panel rounded-3xl p-5 sm:p-7 text-[#80536c]">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#80536c]/10">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold">ระบบหลังบ้าน — จัดการหน้าเซอร์ไพรส์</h1>
            <p className="text-xs sm:text-sm text-[#957e9c] mt-0.5">
              แก้ไขข้อความ ลิงก์ YouTube แชทไลน์ เพิ่ม/ลบรูปคู่ และบันทึกขึ้นระบบได้ทันที
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onCloseAdmin}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white/85 px-4 text-xs sm:text-sm font-medium text-[#80536c] border border-white shadow-sm hover:bg-white cursor-pointer"
            >
              <Eye className="w-4 h-4" aria-hidden="true" />
              <span>ดูหน้าเว็บจริง</span>
            </button>
            <button
              type="button"
              onClick={handleResetDefaults}
              disabled={isSaving}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white/75 px-4 text-xs sm:text-sm font-medium text-[#957e9c] hover:text-[#80536c] hover:bg-white cursor-pointer disabled:opacity-50"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>รีเซ็ต</span>
            </button>
            <button
              type="button"
              onClick={handleSaveAll}
              disabled={isSaving}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#f3a7cc] to-[#ea7cb4] px-5 text-xs sm:text-sm font-medium text-white shadow-md hover:brightness-105 cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>{isSaving ? 'กำลังบันทึก...' : 'บันทึกทั้งหมด'}</span>
            </button>
          </div>
        </div>

        {/* Feedback Banner */}
        {feedback && (
          <div
            role="status"
            className={`mt-4 flex items-center gap-2 rounded-2xl px-4 py-3 text-xs sm:text-sm font-medium ${
              feedback.type === 'success'
                ? 'bg-emerald-50/90 text-emerald-800 border border-emerald-200'
                : 'bg-rose-50/90 text-rose-800 border border-rose-200'
            }`}
          >
            {feedback.type === 'success' && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Section Tabs */}
        <div className="mt-5 flex items-center gap-2 overflow-x-auto sm:flex-wrap p-1.5 rounded-2xl bg-white/60 border border-white/80">
          {[
            { id: 'intro-song' as const, label: 'หน้าแรก & เพลง YouTube', icon: Music },
            { id: 'photos' as const, label: `รูปคู่พิเศษ (${draft.specialMomentModal.photos.length})`, icon: Images },
            { id: 'chat' as const, label: `แชทไลน์ (${draft.chatSection.steps.length} ข้อ)`, icon: MessageCircleHeart },
            { id: 'memories' as const, label: `ความทรงจำ (${draft.memoriesSection.cards.length})`, icon: HeartHandshake },
            { id: 'game' as const, label: `เกมสุ่มรางวัล (${draft.gameSection.rewards.length})`, icon: Gift },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-xl px-3.5 sm:px-4 text-xs sm:text-sm font-medium whitespace-nowrap transition cursor-pointer ${
                  active
                    ? 'bg-[#80536c] text-white shadow-sm'
                    : 'text-[#80536c] hover:bg-white/80'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: Intro & Our Song */}
        {activeTab === 'intro-song' && (
          <div className="mt-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">ชื่อหัวมุมซ้ายบน</label>
                <input
                  type="text"
                  value={draft.brandLabel}
                  onChange={(e) => setDraft((p) => ({ ...p, brandLabel: e.target.value }))}
                  className="w-full h-10 rounded-xl bg-white/90 px-3 text-sm border border-[#e7d4e2]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">หัวข้อหน้าแรก (ซองจดหมาย)</label>
                <input
                  type="text"
                  value={draft.intro.heading}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, intro: { ...p.intro, heading: e.target.value } }))
                  }
                  className="w-full h-10 rounded-xl bg-white/90 px-3 text-sm border border-[#e7d4e2]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium mb-1">คำแนะนำใต้หัวข้อหน้าแรก</label>
                <input
                  type="text"
                  value={draft.intro.prompt}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, intro: { ...p.intro, prompt: e.target.value } }))
                  }
                  className="w-full h-10 rounded-xl bg-white/90 px-3 text-sm border border-[#e7d4e2]"
                />
              </div>
            </div>

            <hr className="border-[#80536c]/10" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">หัวข้อหน้าเพลง</label>
                <input
                  type="text"
                  value={draft.songSection.heading}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, songSection: { ...p.songSection, heading: e.target.value } }))
                  }
                  className="w-full h-10 rounded-xl bg-white/90 px-3 text-sm border border-[#e7d4e2]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">คำโปรยหน้าเพลง</label>
                <input
                  type="text"
                  value={draft.songSection.subtitle}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, songSection: { ...p.songSection, subtitle: e.target.value } }))
                  }
                  className="w-full h-10 rounded-xl bg-white/90 px-3 text-sm border border-[#e7d4e2]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">ชื่อเพลงบนตลับเทป</label>
                <input
                  type="text"
                  value={draft.songSection.cassetteTitle}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      songSection: { ...p.songSection, cassetteTitle: e.target.value },
                    }))
                  }
                  className="w-full h-10 rounded-xl bg-white/90 px-3 text-sm border border-[#e7d4e2]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">ชื่อศิลปิน / ข้อความรองใต้เทป</label>
                <input
                  type="text"
                  value={draft.songSection.cassetteArtist}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      songSection: { ...p.songSection, cassetteArtist: e.target.value },
                    }))
                  }
                  className="w-full h-10 rounded-xl bg-white/90 px-3 text-sm border border-[#e7d4e2]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium mb-1">
                  ลิงก์ YouTube สำหรับเล่นในหน้า Our Song{' '}
                  <span className="text-[#957e9c] font-normal">
                    ({youtubePreviewId ? `ตรวจพบ Video ID: ${youtubePreviewId}` : 'กรุณาวางลิงก์ YouTube เช่น https://www.youtube.com/watch?v=...'})
                  </span>
                </label>
                <input
                  type="text"
                  value={draft.songSection.youtubeUrlOrId}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      songSection: { ...p.songSection, youtubeUrlOrId: e.target.value },
                    }))
                  }
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full h-10 rounded-xl bg-white/90 px-3 text-sm border border-[#e7d4e2]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium mb-1">ชื่อคลิปที่แสดงใต้กรอบ YouTube</label>
                <input
                  type="text"
                  value={draft.songSection.videoTitle}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, songSection: { ...p.songSection, videoTitle: e.target.value } }))
                  }
                  className="w-full h-10 rounded-xl bg-white/90 px-3 text-sm border border-[#e7d4e2]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium mb-1">ข้อความในกล่องความรู้สึกหน้าเพลง</label>
                <textarea
                  rows={3}
                  value={draft.songSection.note}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, songSection: { ...p.songSection, note: e.target.value } }))
                  }
                  className="w-full rounded-xl bg-white/90 p-3 text-sm border border-[#e7d4e2]"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Couple Photos in Special Moment Modal */}
        {activeTab === 'photos' && (
          <div className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold">รูปคู่ & ข้อความเมื่อคลิก &ldquo;เปิดดูความทรงจำพิเศษ&rdquo;</h2>
                <p className="text-xs text-[#957e9c]">
                  อัปโหลดรูปภาพจากเครื่องหรือวางลิงก์รูปภาพ พร้อมเพิ่ม/ลบได้ไม่จำกัด
                </p>
              </div>
              <button
                type="button"
                onClick={addPhoto}
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#80536c] px-4 text-xs sm:text-sm font-medium text-white hover:brightness-110 cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>เพิ่มรูปคู่</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-2">
              <div>
                <label className="block text-xs font-medium mb-1">หัวข้อป๊อปอัป</label>
                <input
                  type="text"
                  value={draft.specialMomentModal.title}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      specialMomentModal: { ...p.specialMomentModal, title: e.target.value },
                    }))
                  }
                  className="w-full h-10 rounded-xl bg-white/90 px-3 text-sm border border-[#e7d4e2]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">ข้อความบนป้ายช่อดอกไม้</label>
                <input
                  type="text"
                  value={draft.specialMomentModal.bouquetTag}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      specialMomentModal: { ...p.specialMomentModal, bouquetTag: e.target.value },
                    }))
                  }
                  className="w-full h-10 rounded-xl bg-white/90 px-3 text-sm border border-[#e7d4e2]"
                />
              </div>
            </div>

            <div className="space-y-4">
              {draft.specialMomentModal.photos.map((photo, idx) => {
                const safeSrc = sanitizeImageUrl(photo.imageUrl);
                return (
                  <div
                    key={photo.id}
                    className="rounded-2xl bg-white/80 p-4 border border-[#ecd9e7] grid grid-cols-1 md:grid-cols-12 gap-4 items-start"
                  >
                    <div className="md:col-span-4 space-y-2">
                      <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#f8d9ea]/40 border border-white">
                        {safeSrc ? (
                          <img src={safeSrc} alt={photo.title} className="w-full h-full object-cover" />
                        ) : (
                          <SunsetCoupleArtwork className="w-full h-full" />
                        )}
                      </div>
                      <label className="inline-flex w-full h-9 items-center justify-center gap-1.5 rounded-xl bg-[#f8d9ea]/80 text-xs font-medium text-[#80536c] hover:bg-[#f8d9ea] cursor-pointer">
                        <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{uploadingId === photo.id ? 'กำลังอัปโหลด...' : 'อัปโหลดรูปจากเครื่อง'}</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          className="sr-only"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              void uploadImage(file, photo.id, (url) => {
                                setDraft((p) => ({
                                  ...p,
                                  specialMomentModal: {
                                    ...p.specialMomentModal,
                                    photos: p.specialMomentModal.photos.map((item) =>
                                      item.id === photo.id ? { ...item, imageUrl: url } : item,
                                    ),
                                  },
                                }));
                              });
                            }
                          }}
                        />
                      </label>
                    </div>

                    <div className="md:col-span-8 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#957e9c]">รูปคู่ที่ {idx + 1}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((p) => ({
                              ...p,
                              specialMomentModal: {
                                ...p.specialMomentModal,
                                photos: p.specialMomentModal.photos.filter((item) => item.id !== photo.id),
                              },
                            }))
                          }
                          aria-label={`ลบรูปที่ ${idx + 1}`}
                          className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>ลบ</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-medium mb-1">หัวข้อภาพ</label>
                          <input
                            type="text"
                            value={photo.title}
                            onChange={(e) =>
                              setDraft((p) => ({
                                ...p,
                                specialMomentModal: {
                                  ...p.specialMomentModal,
                                  photos: p.specialMomentModal.photos.map((item) =>
                                    item.id === photo.id ? { ...item, title: e.target.value } : item,
                                  ),
                                },
                              }))
                            }
                            className="w-full h-9 rounded-xl bg-white px-3 text-sm border border-[#e7d4e2]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1">วันที่</label>
                          <input
                            type="text"
                            value={photo.dateLabel}
                            onChange={(e) =>
                              setDraft((p) => ({
                                ...p,
                                specialMomentModal: {
                                  ...p.specialMomentModal,
                                  photos: p.specialMomentModal.photos.map((item) =>
                                    item.id === photo.id ? { ...item, dateLabel: e.target.value } : item,
                                  ),
                                },
                              }))
                            }
                            className="w-full h-9 rounded-xl bg-white px-3 text-sm border border-[#e7d4e2]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium mb-1">ลิงก์รูปภาพ (หรือเว้นว่างเพื่อใช้ภาพตัวอย่าง)</label>
                        <input
                          type="text"
                          value={photo.imageUrl}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              specialMomentModal: {
                                ...p.specialMomentModal,
                                photos: p.specialMomentModal.photos.map((item) =>
                                  item.id === photo.id ? { ...item, imageUrl: e.target.value } : item,
                                ),
                              },
                            }))
                          }
                          placeholder="https://... หรือ /uploads/..."
                          className="w-full h-9 rounded-xl bg-white px-3 text-xs border border-[#e7d4e2]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium mb-1">ข้อความใต้รูป</label>
                        <textarea
                          rows={2}
                          value={photo.message}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              specialMomentModal: {
                                ...p.specialMomentModal,
                                photos: p.specialMomentModal.photos.map((item) =>
                                  item.id === photo.id ? { ...item, message: e.target.value } : item,
                                ),
                              },
                            }))
                          }
                          className="w-full rounded-xl bg-white p-2.5 text-sm border border-[#e7d4e2]"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 3: LINE Interactive 3-Choice Chat Steps */}
        {activeTab === 'chat' && (
          <div className="mt-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold">แชทไลน์แบบเลือกตอบ 3 ตัวเลือก</h2>
                <p className="text-xs text-[#957e9c]">
                  เพิ่ม/ลบจำนวนข้อคำถาม แก้ไข 3 ตัวเลือกฝั่งเรา และข้อความตอบกลับได้อิสระ เมื่อตอบครบทุกข้อจะพาไปหน้าความทรงจำอัตโนมัติ
                </p>
              </div>
              <button
                type="button"
                onClick={addChatStep}
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#80536c] px-4 text-xs sm:text-sm font-medium text-white hover:brightness-110 cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>เพิ่มข้อคำถาม</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-2xl bg-white/75 p-4 border border-[#ecd9e7]">
              <div>
                <label className="block text-xs font-medium mb-1">ชื่อในหัวแชท</label>
                <input
                  type="text"
                  value={draft.chatSection.partnerName}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      chatSection: { ...p.chatSection, partnerName: e.target.value },
                    }))
                  }
                  className="w-full h-9 rounded-xl bg-white px-3 text-sm border border-[#e7d4e2]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">สถานะใต้ชื่อในแชท</label>
                <input
                  type="text"
                  value={draft.chatSection.partnerStatus}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      chatSection: { ...p.chatSection, partnerStatus: e.target.value },
                    }))
                  }
                  className="w-full h-9 rounded-xl bg-white px-3 text-sm border border-[#e7d4e2]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">หน่วงเวลาไปหน้าความทรงจำ (วินาที)</label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={draft.chatSection.autoRedirectSeconds}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      chatSection: {
                        ...p.chatSection,
                        autoRedirectSeconds: Math.max(1, Math.min(30, Number(e.target.value) || 5)),
                      },
                    }))
                  }
                  className="w-full h-9 rounded-xl bg-white px-3 text-sm border border-[#e7d4e2] tabular-nums"
                />
              </div>
              <div className="sm:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">ข้อความเปิดแชท</label>
                  <input
                    type="text"
                    value={draft.chatSection.openingMessage}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        chatSection: { ...p.chatSection, openingMessage: e.target.value },
                      }))
                    }
                    className="w-full h-9 rounded-xl bg-white px-3 text-sm border border-[#e7d4e2]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">ข้อความปิดท้ายเมื่อตอบครบทุกข้อ</label>
                  <input
                    type="text"
                    value={draft.chatSection.endingMessage}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        chatSection: { ...p.chatSection, endingMessage: e.target.value },
                      }))
                    }
                    className="w-full h-9 rounded-xl bg-white px-3 text-sm border border-[#e7d4e2]"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {draft.chatSection.steps.map((step, idx) => (
                <div
                  key={step.id}
                  className="rounded-2xl bg-white/85 p-4 border border-[#ecd9e7] space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#80536c]">
                      คำถามข้อที่ {idx + 1}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        aria-label={`เวลาข้อที่ ${idx + 1}`}
                        value={step.time}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            chatSection: {
                              ...p.chatSection,
                              steps: p.chatSection.steps.map((s) =>
                                s.id === step.id ? { ...s, time: e.target.value } : s,
                              ),
                            },
                          }))
                        }
                        className="w-16 h-8 rounded-lg bg-white px-2 text-xs text-center border border-[#e7d4e2] tabular-nums"
                      />
                      <button
                        type="button"
                        onClick={() => moveChatStep(idx, -1)}
                        disabled={idx === 0}
                        aria-label={`เลื่อนข้อที่ ${idx + 1} ขึ้น`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-[#f8d9ea]/60 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveChatStep(idx, 1)}
                        disabled={idx === draft.chatSection.steps.length - 1}
                        aria-label={`เลื่อนข้อที่ ${idx + 1} ลง`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-[#f8d9ea]/60 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((p) => ({
                            ...p,
                            chatSection: {
                              ...p.chatSection,
                              steps:
                                p.chatSection.steps.length > 1
                                  ? p.chatSection.steps.filter((s) => s.id !== step.id)
                                  : p.chatSection.steps,
                            },
                          }))
                        }
                        disabled={draft.chatSection.steps.length <= 1}
                        aria-label={`ลบคำถามข้อที่ ${idx + 1}`}
                        className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs text-rose-600 hover:bg-rose-50 disabled:opacity-30 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>ลบ</span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">ข้อความคำถาม (ฝั่งแฟน)</label>
                    <input
                      type="text"
                      value={step.prompt}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          chatSection: {
                            ...p.chatSection,
                            steps: p.chatSection.steps.map((s) =>
                              s.id === step.id ? { ...s, prompt: e.target.value } : s,
                            ),
                          },
                        }))
                      }
                      className="w-full h-9 rounded-xl bg-white px-3 text-sm border border-[#e7d4e2]"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {step.choices.map((choice, cIdx) => (
                      <div key={choice.id} className="rounded-xl bg-[#fcf6fa] p-3 border border-[#f2dceb] space-y-2">
                        <span className="block text-[11px] font-semibold text-[#957e9c]">
                          ตัวเลือกฝั่งเรา #{cIdx + 1}
                        </span>
                        <input
                          type="text"
                          aria-label={`ข้อ ${idx + 1} ตัวเลือก ${cIdx + 1}`}
                          value={choice.label}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              chatSection: {
                                ...p.chatSection,
                                steps: p.chatSection.steps.map((s) => {
                                  if (s.id !== step.id) return s;
                                  const nextChoices = s.choices.map((ch, i) =>
                                    i === cIdx ? { ...ch, label: e.target.value } : ch,
                                  ) as ChatStepItem['choices'];
                                  return { ...s, choices: nextChoices };
                                }),
                              },
                            }))
                          }
                          placeholder="ข้อความปุ่มที่กด"
                          className="w-full h-8 rounded-lg bg-white px-2.5 text-xs font-medium border border-[#e7d4e2]"
                        />
                        <textarea
                          rows={2}
                          aria-label={`ข้อ ${idx + 1} คำตอบกลับ ${cIdx + 1}`}
                          value={choice.reply}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              chatSection: {
                                ...p.chatSection,
                                steps: p.chatSection.steps.map((s) => {
                                  if (s.id !== step.id) return s;
                                  const nextChoices = s.choices.map((ch, i) =>
                                    i === cIdx ? { ...ch, reply: e.target.value } : ch,
                                  ) as ChatStepItem['choices'];
                                  return { ...s, choices: nextChoices };
                                }),
                              },
                            }))
                          }
                          placeholder="ข้อความตอบกลับเมื่อกดเลือกข้อนี้"
                          className="w-full rounded-lg bg-white p-2 text-xs border border-[#e7d4e2]"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: Memories & Polaroid */}
        {activeTab === 'memories' && (
          <div className="mt-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center rounded-2xl bg-white/80 p-4 border border-[#ecd9e7]">
              <div className="md:col-span-4 space-y-2">
                <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#f8d9ea]/40 border border-white">
                  {sanitizeImageUrl(draft.memoriesSection.couplePhotoUrl) ? (
                    <img
                      src={sanitizeImageUrl(draft.memoriesSection.couplePhotoUrl)}
                      alt={draft.memoriesSection.couplePhotoAlt}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <SunsetCoupleArtwork className="w-full h-full" />
                  )}
                </div>
                <label className="inline-flex w-full h-9 items-center justify-center gap-1.5 rounded-xl bg-[#f8d9ea]/80 text-xs font-medium text-[#80536c] hover:bg-[#f8d9ea] cursor-pointer">
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{uploadingId === 'polaroid' ? 'กำลังอัปโหลด...' : 'อัปโหลดรูปโพลารอยด์'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        void uploadImage(file, 'polaroid', (url) => {
                          setDraft((p) => ({
                            ...p,
                            memoriesSection: { ...p.memoriesSection, couplePhotoUrl: url },
                          }));
                        });
                      }
                    }}
                  />
                </label>
              </div>

              <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">หัวข้อหน้าความทรงจำ</label>
                  <input
                    type="text"
                    value={draft.memoriesSection.heading}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        memoriesSection: { ...p.memoriesSection, heading: e.target.value },
                      }))
                    }
                    className="w-full h-9 rounded-xl bg-white px-3 text-sm border border-[#e7d4e2]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">ข้อความใต้ภาพโพลารอยด์</label>
                  <input
                    type="text"
                    value={draft.memoriesSection.polaroidCaption}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        memoriesSection: { ...p.memoriesSection, polaroidCaption: e.target.value },
                      }))
                    }
                    className="w-full h-9 rounded-xl bg-white px-3 text-sm border border-[#e7d4e2]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium mb-1">คำโปรยหน้าความทรงจำ</label>
                  <input
                    type="text"
                    value={draft.memoriesSection.subtitle}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        memoriesSection: { ...p.memoriesSection, subtitle: e.target.value },
                      }))
                    }
                    className="w-full h-9 rounded-xl bg-white px-3 text-sm border border-[#e7d4e2]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium mb-1">ลิงก์รูปภาพโพลารอยด์</label>
                  <input
                    type="text"
                    value={draft.memoriesSection.couplePhotoUrl ?? ''}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        memoriesSection: { ...p.memoriesSection, couplePhotoUrl: e.target.value },
                      }))
                    }
                    placeholder="https://... หรือ /uploads/..."
                    className="w-full h-9 rounded-xl bg-white px-3 text-xs border border-[#e7d4e2]"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">การ์ดความทรงจำ</h2>
              <button
                type="button"
                onClick={addMemoryCard}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#80536c] px-4 text-xs font-medium text-white hover:brightness-110 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>เพิ่มการ์ด</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {draft.memoriesSection.cards.map((card, idx) => (
                <div key={card.id} className="rounded-2xl bg-white/80 p-4 border border-[#ecd9e7] space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <select
                      aria-label={`ไอคอนการ์ดที่ ${idx + 1}`}
                      value={card.icon}
                      onChange={(e) => {
                        const icon = e.target.value as MemoryItem['icon'];
                        setDraft((p) => ({
                          ...p,
                          memoriesSection: {
                            ...p.memoriesSection,
                            cards: p.memoriesSection.cards.map((c) =>
                              c.id === card.id ? { ...c, icon } : c,
                            ),
                          },
                        }));
                      }}
                      className="h-8 rounded-lg bg-white px-2 text-xs border border-[#e7d4e2]"
                    >
                      <option value="calendar">ปฏิทิน (วันเริ่มรู้จัก)</option>
                      <option value="map-pin">หมุดสถานที่</option>
                      <option value="cake">เค้กวันเกิด</option>
                      <option value="star">ดาว (ความประทับใจ)</option>
                      <option value="infinity">อินฟินิตี้ (ตลอดไป)</option>
                    </select>

                    <button
                      type="button"
                      onClick={() =>
                        setDraft((p) => ({
                          ...p,
                          memoriesSection: {
                            ...p.memoriesSection,
                            cards:
                              p.memoriesSection.cards.length > 1
                                ? p.memoriesSection.cards.filter((c) => c.id !== card.id)
                                : p.memoriesSection.cards,
                          },
                        }))
                      }
                      disabled={draft.memoriesSection.cards.length <= 1}
                      aria-label={`ลบการ์ดที่ ${idx + 1}`}
                      className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs text-rose-600 hover:bg-rose-50 disabled:opacity-30 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>ลบ</span>
                    </button>
                  </div>

                  <input
                    type="text"
                    value={card.title}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        memoriesSection: {
                          ...p.memoriesSection,
                          cards: p.memoriesSection.cards.map((c) =>
                            c.id === card.id ? { ...c, title: e.target.value } : c,
                          ),
                        },
                      }))
                    }
                    placeholder="หัวข้อการ์ด"
                    className="w-full h-9 rounded-xl bg-white px-3 text-xs border border-[#e7d4e2]"
                  />
                  <input
                    type="text"
                    value={card.value}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        memoriesSection: {
                          ...p.memoriesSection,
                          cards: p.memoriesSection.cards.map((c) =>
                            c.id === card.id ? { ...c, value: e.target.value } : c,
                          ),
                        },
                      }))
                    }
                    placeholder="ข้อความหลัก"
                    className="w-full h-9 rounded-xl bg-white px-3 text-sm font-medium border border-[#e7d4e2]"
                  />
                  <input
                    type="text"
                    value={card.detail}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        memoriesSection: {
                          ...p.memoriesSection,
                          cards: p.memoriesSection.cards.map((c) =>
                            c.id === card.id ? { ...c, detail: e.target.value } : c,
                          ),
                        },
                      }))
                    }
                    placeholder="คำอธิบายสั้นๆ"
                    className="w-full h-9 rounded-xl bg-white px-3 text-xs border border-[#e7d4e2]"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 5: Candy Crush Game & Random Rewards */}
        {activeTab === 'game' && (
          <div className="mt-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold">เกมเรียงลูกกวาด & ของรางวัลสุ่มเมื่อทำลายครบ</h2>
                <p className="text-xs text-[#957e9c]">
                  เพิ่ม/ลบ หรือแก้ไขของรางวัล (เช่น จุ๊บ หอมแก้ม กอด) ที่จะสุ่มให้เมื่อเล่นชนะทำลายครบทุกช่อง
                </p>
              </div>
              <button
                type="button"
                onClick={addReward}
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#80536c] px-4 text-xs sm:text-sm font-medium text-white hover:brightness-110 cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>เพิ่มของรางวัล</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl bg-white/75 p-4 border border-[#ecd9e7]">
              <div>
                <label className="block text-xs font-medium mb-1">หัวข้อหน้าเกม</label>
                <input
                  type="text"
                  value={draft.gameSection.heading}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      gameSection: { ...p.gameSection, heading: e.target.value },
                    }))
                  }
                  className="w-full h-9 rounded-xl bg-white px-3 text-sm border border-[#e7d4e2]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">ข้อความเมื่อชนะทำลายครบ</label>
                <input
                  type="text"
                  value={draft.gameSection.rewardHeading}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      gameSection: { ...p.gameSection, rewardHeading: e.target.value },
                    }))
                  }
                  className="w-full h-9 rounded-xl bg-white px-3 text-sm border border-[#e7d4e2]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium mb-1">คำโปรยหน้าเกม</label>
                <input
                  type="text"
                  value={draft.gameSection.subtitle}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      gameSection: { ...p.gameSection, subtitle: e.target.value },
                    }))
                  }
                  className="w-full h-9 rounded-xl bg-white px-3 text-sm border border-[#e7d4e2]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium mb-1">คำอธิบายวิธีเล่น</label>
                <input
                  type="text"
                  value={draft.gameSection.instruction}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      gameSection: { ...p.gameSection, instruction: e.target.value },
                    }))
                  }
                  className="w-full h-9 rounded-xl bg-white px-3 text-sm border border-[#e7d4e2]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {draft.gameSection.rewards.map((reward, idx) => (
                <div
                  key={reward.id}
                  className="rounded-2xl bg-white/85 p-4 border border-[#ecd9e7] space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <select
                      aria-label={`ไอคอนของรางวัลที่ ${idx + 1}`}
                      value={reward.icon}
                      onChange={(e) => {
                        const icon = e.target.value as GameRewardItem['icon'];
                        setDraft((p) => ({
                          ...p,
                          gameSection: {
                            ...p.gameSection,
                            rewards: p.gameSection.rewards.map((rw) =>
                              rw.id === reward.id ? { ...rw, icon } : rw,
                            ),
                          },
                        }));
                      }}
                      className="h-8 rounded-lg bg-white px-2 text-xs border border-[#e7d4e2]"
                    >
                      <option value="kiss">จุ๊บ (Kiss)</option>
                      <option value="cheek">หอมแก้ม (Cheek)</option>
                      <option value="hug">กอด (Hug)</option>
                      <option value="gift">ของขวัญ / ตามใจ (Gift)</option>
                      <option value="heart">หัวใจพิเศษ (Heart)</option>
                    </select>

                    <button
                      type="button"
                      onClick={() =>
                        setDraft((p) => ({
                          ...p,
                          gameSection: {
                            ...p.gameSection,
                            rewards:
                              p.gameSection.rewards.length > 1
                                ? p.gameSection.rewards.filter((rw) => rw.id !== reward.id)
                                : p.gameSection.rewards,
                          },
                        }))
                      }
                      disabled={draft.gameSection.rewards.length <= 1}
                      aria-label={`ลบของรางวัลที่ ${idx + 1}`}
                      className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs text-rose-600 hover:bg-rose-50 disabled:opacity-30 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>ลบ</span>
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">ชื่อของรางวัลที่ {idx + 1}</label>
                    <input
                      type="text"
                      value={reward.title}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          gameSection: {
                            ...p.gameSection,
                            rewards: p.gameSection.rewards.map((rw) =>
                              rw.id === reward.id ? { ...rw, title: e.target.value } : rw,
                            ),
                          },
                        }))
                      }
                      placeholder="เช่น จุ๊บ 1 ที ♡"
                      className="w-full h-9 rounded-xl bg-white px-3 text-sm font-medium border border-[#e7d4e2]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">คำอธิบายของรางวัล</label>
                    <textarea
                      rows={2}
                      value={reward.description}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          gameSection: {
                            ...p.gameSection,
                            rewards: p.gameSection.rewards.map((rw) =>
                              rw.id === reward.id ? { ...rw, description: e.target.value } : rw,
                            ),
                          },
                        }))
                      }
                      placeholder="รายละเอียดน่ารักๆ ของรางวัลนี้"
                      className="w-full rounded-xl bg-white p-2.5 text-xs border border-[#e7d4e2]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
