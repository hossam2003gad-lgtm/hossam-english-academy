import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Cloud,
  Eye,
  EyeOff,
  GraduationCap,
  HardDrive,
  KeyRound,
  Lock,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
} from 'lucide-react';
import type { AppState } from '@/types/coach';
import { ENGLISH_LEVEL_METADATA } from '@/data/curriculum';
import { isSupabaseConfigured } from '@/lib/supabase';
import {
  DEFAULT_TEACHER_PIN,
  decodeShareableMonitorToken,
  fetchTeacherMonitorView,
  hashTeacherPin,
} from '@/utils/cloudSync';
import {
  getLearnerProgressReport,
  getScheduleMetrics,
} from '@/utils/scheduler';

export type TeacherMonitorSource = 'cloud' | 'snapshot' | 'local';

export interface EnterTeacherPayload {
  source: TeacherMonitorSource;
  studentState: AppState;
  roomCode?: string;
  teacherPin: string;
  teacherName?: string;
  lastSyncedAt?: string;
}

export interface EntryRoleGateProps {
  localState: AppState;
  initialMode?: 'choose' | 'teacher';
  initialRoomCode?: string;
  initialRememberStudent?: boolean;
  theme?: 'light' | 'dark';
  onToggleTheme?: (nextTheme: 'light' | 'dark') => void;
  onEnterStudent: (options: { rememberOnDevice: boolean }) => void;
  onEnterTeacher: (payload: EnterTeacherPayload) => void;
}

export function EntryRoleGate({
  localState,
  initialMode = 'choose',
  initialRoomCode,
  initialRememberStudent = false,
  theme = 'light',
  onToggleTheme,
  onEnterStudent,
  onEnterTeacher,
}: EntryRoleGateProps) {
  const [rememberStudent, setRememberStudent] = useState<boolean>(
    initialRememberStudent,
  );
  const [roomCode, setRoomCode] = useState<string>(
    () => initialRoomCode?.trim() || localState.teacherMonitor?.roomCode || '',
  );
  const [pinInput, setPinInput] = useState<string>('');
  const [showPin, setShowPin] = useState<boolean>(false);
  const [teacherNameInput, setTeacherNameInput] = useState<string>(
    () => localState.teacherMonitor?.teacherNameAr || '',
  );
  const [showSnapshotInput, setShowSnapshotInput] = useState<boolean>(false);
  const [snapshotToken, setSnapshotToken] = useState<string>('');
  const [isVerifyingTeacher, setIsVerifyingTeacher] = useState<boolean>(false);
  const [teacherErrorAr, setTeacherErrorAr] = useState<string | null>(null);
  const [defaultPinHash, setDefaultPinHash] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void hashTeacherPin(DEFAULT_TEACHER_PIN).then((hash) => {
      if (active) {
        setDefaultPinHash(hash);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (initialRoomCode?.trim()) {
      setRoomCode(initialRoomCode.trim());
    }
  }, [initialRoomCode]);

  const scheduleMetrics = useMemo(
    () => getScheduleMetrics(localState),
    [localState],
  );
  const progressReport = useMemo(
    () => getLearnerProgressReport(localState),
    [localState],
  );
  const activeDirectivesCount = useMemo(
    () =>
      (localState.teacherDirectives ?? []).filter((d) => d.status === 'active')
        .length,
    [localState.teacherDirectives],
  );

  const studentName = localState.settings.userName || 'حسام';
  const detectedCefr =
    localState.placementResult?.detectedCefr ?? progressReport.currentCefrLevel;
  const levelLabel =
    ENGLISH_LEVEL_METADATA[localState.settings.currentLevel]?.labelAr ??
    localState.settings.currentLevel;

  const localSavedPinHash = localState.teacherMonitor?.teacherPinHash;
  const hasCustomLocalPin = Boolean(
    localSavedPinHash && defaultPinHash && localSavedPinHash !== defaultPinHash,
  );
  const cloudConfigured = isSupabaseConfigured();

  const handleTeacherSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setTeacherErrorAr(null);

    const cleanPin = pinInput.trim();
    const cleanRoom = roomCode.trim().toUpperCase();
    const cleanToken = snapshotToken.trim();
    const cleanTeacherName = teacherNameInput.trim() || undefined;

    if (!/^\d{4,6}$/.test(cleanPin)) {
      setTeacherErrorAr('يرجى إدخال رمز المعلم المكون من ٤ إلى ٦ أرقام.');
      return;
    }

    setIsVerifyingTeacher(true);
    try {
      const [enteredPinHash, fallbackDefaultHash] = await Promise.all([
        hashTeacherPin(cleanPin),
        defaultPinHash
          ? Promise.resolve(defaultPinHash)
          : hashTeacherPin(DEFAULT_TEACHER_PIN),
      ]);

      // 1. Offline / portable snapshot token mode
      if (cleanToken) {
        const decoded = decodeShareableMonitorToken(cleanToken);
        if (!decoded.ok) {
          setTeacherErrorAr(decoded.errorAr);
          return;
        }
        const expectedSnapshotHash =
          decoded.state.teacherMonitor?.teacherPinHash || fallbackDefaultHash;
        if (enteredPinHash !== expectedSnapshotHash) {
          setTeacherErrorAr(
            'الرمز السري غير مطابق لكود المتابعة الفوري المُدخل.',
          );
          return;
        }
        onEnterTeacher({
          source: 'snapshot',
          studentState: decoded.state,
          roomCode: decoded.state.teacherMonitor?.roomCode || cleanRoom || undefined,
          teacherPin: cleanPin,
          teacherName:
            cleanTeacherName || decoded.state.teacherMonitor?.teacherNameAr,
          lastSyncedAt: decoded.state.updatedAt,
        });
        return;
      }

      // 2. Live Supabase cloud room lookup when roomCode + Supabase are available
      let cloudErrorAr: string | undefined;
      if (cleanRoom && cloudConfigured) {
        const cloudRes = await fetchTeacherMonitorView(cleanRoom, cleanPin);
        if (cloudRes.ok && cloudRes.state) {
          const mergedState: AppState = {
            ...cloudRes.state,
            teacherDirectives:
              cloudRes.teacherDirectives ?? cloudRes.state.teacherDirectives,
          };
          onEnterTeacher({
            source: 'cloud',
            studentState: mergedState,
            roomCode: cloudRes.roomCode || cleanRoom,
            teacherPin: cleanPin,
            teacherName:
              cleanTeacherName ||
              cloudRes.teacherName ||
              mergedState.teacherMonitor?.teacherNameAr,
            lastSyncedAt: cloudRes.updatedAt ?? mergedState.updatedAt,
          });
          return;
        }
        cloudErrorAr = cloudRes.errorAr;
      }

      // 3. Local browser state fallback verification
      const localRoom = localState.teacherMonitor?.roomCode?.trim().toUpperCase();
      const canVerifyLocally =
        !cleanRoom || !localRoom || cleanRoom === localRoom;
      const expectedLocalHash = localSavedPinHash || fallbackDefaultHash;

      if (canVerifyLocally && enteredPinHash === expectedLocalHash) {
        onEnterTeacher({
          source: 'local',
          studentState: localState,
          roomCode: cleanRoom || localRoom || undefined,
          teacherPin: cleanPin,
          teacherName:
            cleanTeacherName || localState.teacherMonitor?.teacherNameAr,
          lastSyncedAt: localState.updatedAt,
        });
        return;
      }

      if (cloudErrorAr) {
        setTeacherErrorAr(cloudErrorAr);
      } else if (!canVerifyLocally && !cloudConfigured) {
        setTeacherErrorAr(
          'كود الغرفة المُدخل يختلف عن الغرفة المحفوظة محلياً، ولم يتم ربط Supabase بعد. اترك الكود مطابقاً لهذا الجهاز أو الصق كود متابعة فوري.',
        );
      } else {
        setTeacherErrorAr(
          'الرمز السري غير صحيح. تأكد من رمز المعلم وحاول مرة أخرى.',
        );
      }
    } finally {
      setIsVerifyingTeacher(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-canvas text-ink flex flex-col justify-between px-4 py-6 sm:px-6 sm:py-10"
    >
      <div className="mx-auto w-full max-w-5xl space-y-6">
        {/* Top bar */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-primary-border bg-primary-tint text-primary">
              <GraduationCap className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-bold text-ink">
                أكاديمية حسام لتعلم الإنجليزية
              </p>
              <p className="text-xs text-ink-muted">
                منصة تعليمية مركّزة ببوابة موحّدة للطالب والمعلم المشرف
              </p>
            </div>
          </div>

          {onToggleTheme ? (
            <button
              type="button"
              onClick={() =>
                onToggleTheme(theme === 'dark' ? 'light' : 'dark')
              }
              aria-label={
                theme === 'dark'
                  ? 'التبديل إلى الوضع النهاري'
                  : 'التبديل إلى الوضع الداكن'
              }
              className="studio-btn min-h-[40px] px-3 text-xs"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-4 w-4 text-warning" aria-hidden="true" />
                  <span>الوضع النهاري</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>الوضع الداكن</span>
                </>
              )}
            </button>
          ) : null}
        </header>

        {/* Main title */}
        <section className="space-y-2 text-center sm:text-start">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary-border bg-primary-tint px-3 py-1 text-xs font-semibold text-primary">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>بوابة الدخول الذكية · مسار تأسيس وإشراف حقيقي</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink">
            أكاديمية حسام — اختر طريقة الدخول
          </h1>
          <p className="text-sm sm:text-base text-ink-muted max-w-2xl">
            اختر صفة الدخول المناسبة الآن: استئناف التعلم كطالب أو الدخول لبوابة
            المعلم المشرف لمتابعة الفيديوهات والاختبارات وإرسال التوجيهات.
          </p>
        </section>

        {/* Two role cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
          {/* Card 1: Student Hossam */}
          <section
            data-testid="entry-role-student-card"
            aria-labelledby="student-role-heading"
            className={`studio-card p-5 sm:p-6 flex flex-col justify-between gap-5 ${
              initialMode === 'choose'
                ? 'border-primary-border'
                : 'border-border-hairline'
            }`}
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-primary-border bg-primary-tint text-primary">
                    <User className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div>
                    <h2
                      id="student-role-heading"
                      className="text-lg sm:text-xl font-extrabold text-ink"
                    >
                      أنا حسام (الطالب الوحيد)
                    </h2>
                    <p className="text-xs text-ink-muted">
                      دخول مباشر لمساحة الدرس اليومي، الفيديوهات، الكيبورد، والمحادثة الصوتية
                    </p>
                  </div>
                </div>
              </div>

              {/* Quick real local student status */}
              <div className="rounded-xl border border-border-hairline bg-surface-muted p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-ink">
                    ملخص التقدم الحالي على هذا الجهاز
                  </span>
                  <span className="rounded-full border border-primary-border bg-primary-tint px-2.5 py-0.5 font-bold text-primary tabular-nums">
                    المستوى: {detectedCefr}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg border border-border-hairline bg-surface px-2 py-2">
                    <p className="text-[11px] text-ink-muted">إنجاز الخطة</p>
                    <p className="text-sm font-extrabold text-ink tabular-nums">
                      {scheduleMetrics.completionPct}%
                    </p>
                  </div>
                  <div className="rounded-lg border border-border-hairline bg-surface px-2 py-2">
                    <p className="text-[11px] text-ink-muted">الدروس المنجزة</p>
                    <p className="text-sm font-extrabold text-ink tabular-nums">
                      {progressReport.completedStepsCount}/{progressReport.totalStepsCount}
                    </p>
                  </div>
                  <div className="rounded-lg border border-border-hairline bg-surface px-2 py-2">
                    <p className="text-[11px] text-ink-muted">المسار</p>
                    <p className="text-xs font-bold text-ink truncate">
                      {levelLabel}
                    </p>
                  </div>
                </div>

                {activeDirectivesCount > 0 ? (
                  <div className="rounded-lg border border-warning-border bg-warning-tint px-3 py-2 text-xs font-semibold text-warning-hover">
                    لديك {activeDirectivesCount} توجيه نشط من معلمك المشرف بانتظارك في صفحتك الرئيسية.
                  </div>
                ) : null}
              </div>

              <p className="text-xs text-ink-muted leading-relaxed">
                بضغطة واحدة يفتح جدولك اليومي ومهامك من آخر نقطة توقفت عندها
                يا {studentName} دون فقدان أي تقدم.
              </p>
            </div>

            <div className="space-y-3 pt-2 border-t border-border-hairline">
              <label
                htmlFor="remember-student-checkbox"
                className="flex items-center gap-2.5 cursor-pointer select-none text-xs sm:text-sm text-ink-muted"
              >
                <input
                  id="remember-student-checkbox"
                  type="checkbox"
                  checked={rememberStudent}
                  onChange={(e) => setRememberStudent(e.target.checked)}
                  className="h-4 w-4 rounded border-border-strong text-primary accent-primary cursor-pointer"
                />
                <span>تذكّر دخولي كطالب على هذا الجهاز</span>
              </label>

              <button
                type="button"
                data-testid="enter-student-btn"
                onClick={() =>
                  onEnterStudent({ rememberOnDevice: rememberStudent })
                }
                className="studio-btn studio-btn-primary w-full min-h-[46px] text-sm sm:text-base font-bold"
              >
                <span>دخول حسام للتعلم الآن</span>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </section>

          {/* Card 2: Teacher / Supervisor */}
          <section
            data-testid="entry-role-teacher-card"
            aria-labelledby="teacher-role-heading"
            className={`studio-card p-5 sm:p-6 flex flex-col justify-between gap-4 ${
              initialMode === 'teacher'
                ? 'is-selected border-primary'
                : 'border-border-hairline'
            }`}
          >
            <form onSubmit={handleTeacherSubmit} className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-border-strong bg-slate-tint text-slate-accent">
                    <ShieldCheck className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div>
                    <h2
                      id="teacher-role-heading"
                      className="text-lg sm:text-xl font-extrabold text-ink"
                    >
                      أنا المعلم / المشرف (مراقبة التقدم والتوجيه الحقيقي)
                    </h2>
                    <p className="text-xs text-ink-muted">
                      تدقيق الفيديوهات والاختبارات، سجل النشاط الفعلي، وإرسال التكليفات لحسام
                    </p>
                  </div>
                </div>
              </div>

              {/* Connection mode pill */}
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-semibold ${
                    cloudConfigured
                      ? 'border-success-border bg-success-tint text-success'
                      : 'border-border-strong bg-surface-muted text-ink-muted'
                  }`}
                >
                  {cloudConfigured ? (
                    <>
                      <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>السحابة متصلة للمتابعة عن بُعد</span>
                    </>
                  ) : (
                    <>
                      <HardDrive className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>معاينة محلية أو عبر كود متابعة فوري</span>
                    </>
                  )}
                </span>
                {initialRoomCode ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-primary-border bg-primary-tint px-2.5 py-1 font-bold text-primary ltr-isolate">
                    Room: {initialRoomCode}
                  </span>
                ) : null}
              </div>

              {/* Room Code & Teacher Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label
                    htmlFor="teacher-room-input"
                    className="block text-xs font-bold text-ink"
                  >
                    كود غرفة الطالب
                  </label>
                  <input
                    id="teacher-room-input"
                    type="text"
                    dir="ltr"
                    value={roomCode}
                    onChange={(e) => setRoomCode(e.target.value)}
                    placeholder="HOSSAM-7K"
                    className="w-full min-h-[42px] rounded-xl border border-border-strong bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-subtle"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="teacher-name-input"
                    className="block text-xs font-bold text-ink"
                  >
                    اسم المعلم (اختياري)
                  </label>
                  <input
                    id="teacher-name-input"
                    type="text"
                    value={teacherNameInput}
                    onChange={(e) => setTeacherNameInput(e.target.value)}
                    placeholder="المعلم المشرف"
                    className="w-full min-h-[42px] rounded-xl border border-border-strong bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-subtle"
                  />
                </div>
              </div>

              {/* PIN input */}
              <div className="space-y-1.5">
                <label
                  htmlFor="teacher-pin-input"
                  className="flex items-center gap-1.5 text-xs font-bold text-ink"
                >
                  <KeyRound className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  <span>الرمز السري للمعلم (٤–٦ أرقام)</span>
                </label>
                <div className="relative flex items-center">
                  <input
                    id="teacher-pin-input"
                    data-testid="teacher-pin-input"
                    type={showPin ? 'text' : 'password'}
                    dir="ltr"
                    inputMode="numeric"
                    maxLength={6}
                    value={pinInput}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/[^\d]/g, '');
                      setPinInput(digits);
                      if (teacherErrorAr) setTeacherErrorAr(null);
                    }}
                    placeholder="••••"
                    className="w-full min-h-[44px] rounded-xl border border-border-strong bg-surface ps-3 pe-11 py-2 text-base font-bold tracking-widest text-ink placeholder:text-ink-subtle tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPin((prev) => !prev)}
                    aria-label={showPin ? 'إخفاء الرمز السري' : 'إظهار الرمز السري'}
                    className="absolute end-2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted"
                  >
                    {showPin ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>

                {!hasCustomLocalPin ? (
                  <p className="text-[11px] text-ink-muted flex items-center gap-1.5">
                    <Lock className="h-3 w-3 shrink-0 text-primary" aria-hidden="true" />
                    <span>الرمز الافتراضي للتجربة قبل تغييره: 2026</span>
                  </p>
                ) : (
                  <p className="text-[11px] text-ink-muted flex items-center gap-1.5">
                    <Lock className="h-3 w-3 shrink-0 text-success" aria-hidden="true" />
                    <span>تم تعيين رمز سري خاص للمعلم من إعدادات الطالب</span>
                  </p>
                )}
              </div>

              {/* Optional Snapshot Token paste */}
              <div className="rounded-xl border border-border-hairline bg-surface-muted/70 p-3 space-y-2">
                <button
                  type="button"
                  onClick={() => setShowSnapshotInput((prev) => !prev)}
                  className="flex w-full items-center justify-between gap-2 text-xs font-bold text-ink"
                >
                  <span>أو الصق كود متابعة فوري بدون سحابة</span>
                  {showSnapshotInput ? (
                    <ChevronUp className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                  )}
                </button>

                {showSnapshotInput ? (
                  <div className="space-y-1.5 pt-1">
                    <label
                      htmlFor="teacher-snapshot-token"
                      className="block text-[11px] text-ink-muted"
                    >
                      الصق كود الحالة المُرسَل من جهاز حسام (عبر واتساب مثلاً) ثم
                      أدخل الرمز السري أعلاه:
                    </label>
                    <textarea
                      id="teacher-snapshot-token"
                      dir="ltr"
                      rows={3}
                      value={snapshotToken}
                      onChange={(e) => setSnapshotToken(e.target.value)}
                      placeholder="HEA1...."
                      className="w-full rounded-lg border border-border-strong bg-surface p-2 text-xs font-mono text-ink placeholder:text-ink-subtle"
                    />
                  </div>
                ) : null}
              </div>

              {teacherErrorAr ? (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-danger-border bg-danger-tint px-3 py-2.5 text-xs font-semibold text-danger"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{teacherErrorAr}</span>
                </div>
              ) : null}

              <button
                type="submit"
                data-testid="enter-teacher-btn"
                disabled={isVerifyingTeacher}
                data-loading={isVerifyingTeacher ? 'true' : undefined}
                className="studio-btn w-full min-h-[46px] border-primary bg-surface-muted hover:bg-primary-tint text-primary font-bold text-sm sm:text-base"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>
                  {isVerifyingTeacher
                    ? 'جاري التحقق من غرفة المتابعة...'
                    : 'دخول بوابة المعلم المشرف'}
                </span>
              </button>
            </form>
          </section>
        </div>
      </div>

      <footer className="mx-auto w-full max-w-5xl pt-6 text-center text-xs text-ink-subtle">
        أكاديمية حسام — كل بيانات الطالب وتوجيهات المعلم محفوظة بأمان ويمكن التبديل
        بين الدورين في أي وقت.
      </footer>
    </div>
  );
}
