import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import catalogJson from './data/catalog.json';
import { BLOCK_11_CATALOG } from './data/block11Catalog';
import type {
  AttemptRecord,
  Block11NarrativeExcerpt,
  CatalogBlock,
  ExerciseItem,
  ExercisePart,
  NavView,
  PractitionerProfile,
} from './types/training';
import { TopBar } from './components/TopBar';
import { TrainingView } from './components/TrainingView';
import { OverviewView } from './components/OverviewView';
import { EvolutionView } from './components/EvolutionView';
import { ProfileView } from './components/ProfileView';
import { analyzeAudioBlobLocally, blobToBase64 } from './lib/audioAnalyzer';
import { evaluateLocally, getMainMetricWeights } from './lib/criteriaEngine';
import { auth, googleProvider } from './firebase';
import {
  ensureCloudUserProfile,
  loadCloudPartAIds,
  normalizeFirestoreId,
  pushAttemptToCloud,
  pushMissingAttemptsBatch,
  subscribeCloudAttempts,
  syncPartAIdsToCloud,
} from './lib/firebaseSync';
import {
  base64ToBlobLocal,
  buildHistoryBackup,
  getLocalAudioBlob,
  loadCompletedPartAIds,
  loadLocalAttempts,
  markPartACompleted,
  parseHistoryBackup,
  saveCompletedPartAIds,
  saveLocalAttempts,
  saveLocalAudioBlob,
} from './lib/storage';

const SESSION_TOKEN_KEY = 'meugrave_session_token_v1';
const CATALOG: CatalogBlock[] = [...(catalogJson as CatalogBlock[]), BLOCK_11_CATALOG];

function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem(SESSION_TOKEN_KEY);
  return token ? { 'X-Practitioner-Session': token } : {};
}

export default function App() {
  const [activeView, setActiveView] = useState<NavView>('treino');
  const [selectedBlockNum, setSelectedBlockNum] = useState<number>(1);
  const [selectedExerciseId, setSelectedExerciseId] = useState<string>(
    CATALOG[0]?.exercises[0]?.id || 'b1-001'
  );
  const [attempts, setAttempts] = useState<AttemptRecord[]>(() => loadLocalAttempts());
  const [completedPartAIds, setCompletedPartAIds] = useState<Record<string, boolean>>(() =>
    loadCompletedPartAIds()
  );
  const [profile, setProfile] = useState<PractitionerProfile | null>(null);
  const [savedProfiles, setSavedProfiles] = useState<PractitionerProfile[]>([]);
  const [aiConfiguredOnServer, setAiConfiguredOnServer] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [isRetryingAi, setIsRetryingAi] = useState<boolean>(false);
  const [navGuardNotice, setNavGuardNotice] = useState<string | null>(null);
  const [cloudUser, setCloudUser] = useState<User | null>(null);
  const [cloudAuthReady, setCloudAuthReady] = useState<boolean>(false);
  const [cloudSyncBusy, setCloudSyncBusy] = useState<boolean>(false);
  const [cloudSyncedCount, setCloudSyncedCount] = useState<number>(0);
  const [cloudError, setCloudError] = useState<string | null>(null);
  const inFlightAiIdsRef = useRef<Set<string>>(new Set());
  const cloudUserRef = useRef<User | null>(null);
  const cloudProfileReadyUidRef = useRef<string | null>(null);
  const cloudAttemptMapRef = useRef<Map<string, AttemptRecord>>(new Map());
  const initialCloudReconciledUidRef = useRef<string | null>(null);
  const attemptsRef = useRef<AttemptRecord[]>(attempts);
  const completedPartARef = useRef<Record<string, boolean>>(completedPartAIds);

  useEffect(() => {
    attemptsRef.current = attempts;
  }, [attempts]);

  useEffect(() => {
    completedPartARef.current = completedPartAIds;
  }, [completedPartAIds]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      cloudUserRef.current = user;
      setCloudUser(user);
      setCloudAuthReady(true);
      if (!user) {
        cloudProfileReadyUidRef.current = null;
        cloudAttemptMapRef.current = new Map();
        initialCloudReconciledUidRef.current = null;
        setCloudSyncedCount(0);
        setCloudError(null);
      }
    });
    return unsubscribe;
  }, []);

  const syncSingleRecordToCloud = useCallback(async (record: AttemptRecord) => {
    const user = cloudUserRef.current;
    if (!user) return;
    try {
      if (cloudProfileReadyUidRef.current !== user.uid) {
        await ensureCloudUserProfile(user);
        cloudProfileReadyUidRef.current = user.uid;
      }
      const existingCloud = cloudAttemptMapRef.current.get(normalizeFirestoreId(record.id));
      await pushAttemptToCloud(user.uid, record, existingCloud?.evaluation.origin);
    } catch (err) {
      setCloudError(err instanceof Error ? err.message : 'Erro ao sincronizar sessão na nuvem.');
    }
  }, []);

  useEffect(() => {
    if (!cloudAuthReady || !cloudUser) return;
    let active = true;
    let unsubscribeAttempts: (() => void) | null = null;

    const startCloudSync = async () => {
      setCloudSyncBusy(true);
      setCloudError(null);
      try {
        await ensureCloudUserProfile(cloudUser);
        if (!active) return;
        cloudProfileReadyUidRef.current = cloudUser.uid;

        const cloudPartA = await loadCloudPartAIds(cloudUser.uid);
        if (!active) return;
        const mergedPartA = { ...completedPartARef.current, ...cloudPartA };
        saveCompletedPartAIds(mergedPartA);
        setCompletedPartAIds(mergedPartA);
        if (Object.keys(completedPartARef.current).some((k) => !cloudPartA[k])) {
          await syncPartAIdsToCloud(cloudUser.uid, mergedPartA);
        }

        unsubscribeAttempts = subscribeCloudAttempts(
          cloudUser.uid,
          (cloudRecords) => {
            if (!active) return;
            const cloudMap = new Map<string, AttemptRecord>();
            for (const rec of cloudRecords) {
              cloudMap.set(normalizeFirestoreId(rec.id), rec);
            }
            cloudAttemptMapRef.current = cloudMap;
            setCloudSyncedCount(cloudRecords.length);

            setAttempts((local) => {
              const byId = new Map<string, AttemptRecord>();
              for (const l of local) {
                byId.set(normalizeFirestoreId(l.id), l);
              }
              for (const c of cloudRecords) {
                const key = normalizeFirestoreId(c.id);
                const existing = byId.get(key);
                if (!existing) {
                  byId.set(key, c);
                } else {
                  const cloudIsAi = c.evaluation?.origin === 'Analisado por IA';
                  const localIsAi = existing.evaluation?.origin === 'Analisado por IA';
                  if (cloudIsAi && !localIsAi) {
                    byId.set(key, {
                      ...existing,
                      exerciseCode: existing.exerciseCode || c.exerciseCode,
                      phase: existing.phase || c.phase,
                      expectedText: existing.expectedText || c.expectedText,
                      excerptId: existing.excerptId || c.excerptId,
                      excerptTitle: existing.excerptTitle || c.excerptTitle,
                      evaluation: {
                        ...c.evaluation,
                        signalStats: c.evaluation.signalStats || existing.evaluation.signalStats,
                      },
                      synced: true,
                    });
                  }
                }
              }
              const merged = Array.from(byId.values()).sort(
                (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
              );
              saveLocalAttempts(merged);
              return merged;
            });

            if (initialCloudReconciledUidRef.current !== cloudUser.uid) {
              initialCloudReconciledUidRef.current = cloudUser.uid;
              void pushMissingAttemptsBatch(
                cloudUser.uid,
                attemptsRef.current,
                cloudMap
              ).catch((err) => {
                if (active) {
                  setCloudError(
                    err instanceof Error ? err.message : 'Falha na reconciliação inicial.'
                  );
                }
              });
            }
          },
          (err) => {
            if (active) setCloudError(err.message);
          }
        );
      } catch (err) {
        if (active) {
          setCloudError(
            err instanceof Error ? err.message : 'Não foi possível conectar ao Firebase.'
          );
        }
      } finally {
        if (active) setCloudSyncBusy(false);
      }
    };

    void startCloudSync();

    return () => {
      active = false;
      if (unsubscribeAttempts) unsubscribeAttempts();
    };
  }, [cloudAuthReady, cloudUser]);

  const loadSessionAndProfiles = useCallback(async () => {
    try {
      const [meRes, profRes] = await Promise.all([
        fetch('/api/auth/me', { headers: getAuthHeaders() }),
        fetch('/api/profiles'),
      ]);
      if (meRes.ok) {
        const me = await meRes.json();
        setAiConfiguredOnServer(Boolean(me.aiConfigured));
        setProfile(me.authenticated ? me.profile : null);
        if (me.authenticated) {
          const sessRes = await fetch('/api/sessions', { headers: getAuthHeaders() });
          if (sessRes.ok) {
            const { sessions } = await sessRes.json();
            if (Array.isArray(sessions)) {
              setAttempts((local) => {
                const byId = new Map<string, AttemptRecord>();
                for (const s of sessions) {
                  byId.set(s.id, { ...s, hasLocalAudio: false, synced: true });
                }
                for (const l of local) {
                  if (!byId.has(l.id)) byId.set(l.id, l);
                  else {
                    const existing = byId.get(l.id)!;
                    byId.set(l.id, {
                      ...existing,
                      hasLocalAudio: l.hasLocalAudio,
                    });
                  }
                }
                const merged = Array.from(byId.values()).sort(
                  (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                );
                saveLocalAttempts(merged);
                if (cloudUserRef.current && cloudProfileReadyUidRef.current === cloudUserRef.current.uid) {
                  void pushMissingAttemptsBatch(
                    cloudUserRef.current.uid,
                    merged,
                    cloudAttemptMapRef.current
                  ).catch(() => {});
                }
                return merged;
              });
            }
          }
        }
      }
      if (profRes.ok) {
        const pData = await profRes.json();
        if (Array.isArray(pData.profiles)) setSavedProfiles(pData.profiles);
      }
    } catch {
      // Offline mode continues silently using local persistence
    }
  }, []);

  useEffect(() => {
    loadSessionAndProfiles();
  }, [loadSessionAndProfiles]);

  const updateAttemptInState = useCallback((updated: AttemptRecord) => {
    setAttempts((prev) => {
      const idx = prev.findIndex((a) => a.id === updated.id);
      const next = idx >= 0 ? prev.map((a) => (a.id === updated.id ? updated : a)) : [updated, ...prev];
      saveLocalAttempts(next);
      return next;
    });
  }, []);

  const canUseAi = Boolean(
    profile && aiConfiguredOnServer && profile.analysisEngine === 'gemini'
  );

  const pendingSyncCount = useMemo(
    () => attempts.filter((a) => !a.synced).length,
    [attempts]
  );

  const requestAiAnalysisForRecord = useCallback(
    async (
      record: AttemptRecord,
      audioBlob: Blob | null,
      exerciseContext: ExerciseItem
    ): Promise<AttemptRecord> => {
      setIsRetryingAi(true);
      inFlightAiIdsRef.current.add(record.id);

      const refText =
        record.expectedText ||
        (record.part === 'A'
          ? exerciseContext.partA
          : record.part === 'B'
          ? exerciseContext.partB || exerciseContext.partA
          : exerciseContext.partB || exerciseContext.partA);

      const matchedExcerpt =
        record.excerptId && exerciseContext.excerpts
          ? exerciseContext.excerpts.find((exc) => exc.id === record.excerptId)
          : undefined;

      const weights = getMainMetricWeights(exerciseContext, record.part, record.mode);
      const exercisePayload = {
        id: exerciseContext.id,
        code: record.exerciseCode || exerciseContext.code,
        phase: record.phase || exerciseContext.phase,
        blockNumber: exerciseContext.blockNumber,
        title: exerciseContext.title,
        group: exerciseContext.group,
        frontFocus: exerciseContext.frontFocus,
        technicalGroup: exerciseContext.technicalGroup,
        front: exerciseContext.front,
        instructions: exerciseContext.instructions,
        intention: exerciseContext.intention,
        prosodyProfile: exerciseContext.prosodyProfile,
        calibration: exerciseContext.calibration,
        excerptTitle: record.excerptTitle || matchedExcerpt?.title,
        beats: matchedExcerpt?.beats,
        emphasisWords: matchedExcerpt?.emphasisWords,
        articulatoryTargets: matchedExcerpt?.articulatoryTargets,
        referenceText: refText || '',
        part: record.part,
        mode: record.mode,
        level: record.levelLabel || exerciseContext.level,
        bpm: record.bpm,
        style: record.style,
        contextualCriteria: exerciseContext.contextualCriteria || [],
        partBMode: exerciseContext.partBMode,
        weights,
      };

      const runAttempt = async (includeBlob: boolean) => {
        const audioBase64 =
          includeBlob && audioBlob ? await blobToBase64(audioBlob) : undefined;
        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), 40000);
        try {
          const res = await fetch('/api/analyze', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...getAuthHeaders(),
            },
            signal: controller.signal,
            body: JSON.stringify({
              sessionId: record.id,
              audioBase64,
              mimeType: record.mimeType,
              exercise: exercisePayload,
            }),
          });
          const data = await res.json().catch(() => ({}));
          return { res, data };
        } finally {
          window.clearTimeout(timer);
        }
      };

      try {
        // Avoid re-uploading audioBase64 if already synced to server disk
        let { res, data } = await runAttempt(!record.synced);

        // If server lacked stored audio (400) and we have local blob, retry with blob
        if (res.status === 400 && audioBlob && record.synced) {
          ({ res, data } = await runAttempt(true));
        }

        // Single automatic retry on transient 5xx/timeout/network failure
        if (!res.ok && res.status >= 500) {
          await new Promise((r) => setTimeout(r, 1200));
          ({ res, data } = await runAttempt(!record.synced));
        }

        if (!res.ok || !data.evaluation) {
          throw new Error(data.error || 'Não foi possível concluir a análise por IA.');
        }

        // Replace local estimate ONLY upon successful AI response, preserving signalStats
        const aiRecord: AttemptRecord = {
          ...record,
          synced: true,
          evaluation: {
            ...data.evaluation,
            signalStats: record.evaluation.signalStats,
          },
        };
        updateAttemptInState(aiRecord);
        void syncSingleRecordToCloud(aiRecord);
        return aiRecord;
      } catch (firstErr) {
        // Retry once on network/abort error before falling back
        const isAbortOrNetwork =
          firstErr instanceof Error &&
          (firstErr.name === 'AbortError' || firstErr.message.toLowerCase().includes('fetch'));

        if (isAbortOrNetwork) {
          try {
            await new Promise((r) => setTimeout(r, 1200));
            const { res, data } = await runAttempt(!record.synced);
            if (res.ok && data.evaluation) {
              const aiRecord: AttemptRecord = {
                ...record,
                synced: true,
                evaluation: {
                  ...data.evaluation,
                  signalStats: record.evaluation.signalStats,
                },
              };
              updateAttemptInState(aiRecord);
              void syncSingleRecordToCloud(aiRecord);
              return aiRecord;
            }
          } catch {
            // Proceed to local fallback below
          }
        }

        const isAbort = firstErr instanceof Error && firstErr.name === 'AbortError';
        const errMsg = isAbort
          ? 'A análise por IA demorou mais que o esperado. Mantida a estimativa local.'
          : firstErr instanceof Error
          ? firstErr.message
          : 'Falha ao conectar para análise por IA. A gravação e a estimativa local foram mantidas.';

        const fallbackRecord: AttemptRecord = {
          ...record,
          evaluation: {
            ...record.evaluation,
            origin: 'Estimativa local',
            errorMessage: errMsg,
          },
        };
        updateAttemptInState(fallbackRecord);
        void syncSingleRecordToCloud(fallbackRecord);

        // Keep server record aligned so reload won't revive "Aguardando análise IA"
        if (record.synced && profile) {
          fetch('/api/sessions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
            body: JSON.stringify(fallbackRecord),
          }).catch(() => {});
        }

        return fallbackRecord;
      } finally {
        inFlightAiIdsRef.current.delete(record.id);
        setIsRetryingAi(false);
      }
    },
    [profile, syncSingleRecordToCloud, updateAttemptInState]
  );

  const handleCaptureComplete = async ({
    blob,
    durationSec,
    mimeType,
    exercise,
    part,
    expectedText,
    excerpt,
    mode,
    levelLabel,
    bpm,
    style,
    selfObservationChecked,
  }: {
    blob: Blob;
    durationSec: number;
    mimeType: string;
    exercise: ExerciseItem;
    part: ExercisePart;
    expectedText?: string;
    excerpt?: Block11NarrativeExcerpt | null;
    mode?: string;
    levelLabel?: string;
    bpm?: number;
    style?: string;
    selfObservationChecked?: string[];
  }): Promise<AttemptRecord | null> => {
    const attemptId =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `att_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    await saveLocalAudioBlob(attemptId, blob);

    if (part === 'A') {
      const nextPartA = markPartACompleted(exercise.id);
      setCompletedPartAIds(nextPartA);
      if (cloudUserRef.current) {
        void syncPartAIdsToCloud(cloudUserRef.current.uid, nextPartA).catch(() => {});
      }
    }

    // Step 1: Immediate local acoustic analysis
    const stats = await analyzeAudioBlobLocally(blob);
    const localEval = evaluateLocally(stats, exercise, part, mode, bpm);

    const initialRecord: AttemptRecord = {
      id: attemptId,
      exerciseId: exercise.id,
      exerciseCode: exercise.code || undefined,
      phase: exercise.phase || undefined,
      blockNumber: exercise.blockNumber,
      exerciseTitle: exercise.title,
      part,
      expectedText,
      excerptId: excerpt?.id,
      excerptTitle: excerpt?.title,
      mode,
      levelLabel,
      bpm,
      style,
      selfObservationChecked,
      createdAt: new Date().toISOString(),
      durationSec: stats.durationSec || durationSec,
      mimeType,
      hasLocalAudio: true,
      synced: false,
      practitionerId: profile?.id || null,
      evaluation: canUseAi
        ? { ...localEval, origin: 'Aguardando análise IA' }
        : localEval,
    };

    if (canUseAi && profile) {
      inFlightAiIdsRef.current.add(attemptId);
    }
    updateAttemptInState(initialRecord);
    void syncSingleRecordToCloud(initialRecord);

    // Step 2: If authenticated online profile is linked, sync & run AI in background
    // so the immediate local result renders right away without blocking UI.
    if (profile) {
      void (async () => {
        const recordForAi: AttemptRecord = { ...initialRecord };
        try {
          const audioBase64 = await blobToBase64(blob);
          const syncRes = await fetch('/api/sessions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
            body: JSON.stringify({ ...initialRecord, audioBase64 }),
          });
          if (syncRes.ok) {
            recordForAi.synced = true;
            updateAttemptInState({ ...recordForAi });
          }
        } catch {
          // Keep local attempt unsynced for manual retry later
        }

        if (canUseAi) {
          try {
            await requestAiAnalysisForRecord(recordForAi, blob, exercise);
          } finally {
            inFlightAiIdsRef.current.delete(attemptId);
          }
        }
      })();
    }

    return initialRecord;
  };

  const handleRetryAiAnalysis = useCallback(
    async (attempt: AttemptRecord) => {
      if (!canUseAi || inFlightAiIdsRef.current.has(attempt.id)) return;
      const blob = await getLocalAudioBlob(attempt.id);
      if (!blob && !attempt.synced) {
        updateAttemptInState({
          ...attempt,
          evaluation: {
            ...attempt.evaluation,
            origin: 'Estimativa local',
            errorMessage: 'Áudio local não encontrado neste dispositivo para reenviar.',
          },
        });
        return;
      }
      const block = CATALOG.find((b) => b.blockNumber === attempt.blockNumber);
      const ex: ExerciseItem = block?.exercises.find((e) => e.id === attempt.exerciseId) || {
        id: attempt.exerciseId,
        order: 1,
        title: attempt.exerciseTitle,
        blockNumber: attempt.blockNumber,
        code: attempt.exerciseCode || '',
        phase: attempt.phase as ExerciseItem['phase'],
        group: '',
        frontFocus: '',
        level: attempt.levelLabel || 'Iniciante',
        internalLevel: 'iniciante',
        instructions: '',
      };
      const pendingAttempt: AttemptRecord = {
        ...attempt,
        evaluation: {
          ...attempt.evaluation,
          origin: 'Aguardando análise IA',
          errorMessage: undefined,
        },
      };
      updateAttemptInState(pendingAttempt);
      await requestAiAnalysisForRecord(pendingAttempt, blob, ex);
    },
    [canUseAi, requestAiAnalysisForRecord, updateAttemptInState]
  );

  // Auto-resume stalled "Aguardando análise IA" sessions when online AI is ready
  useEffect(() => {
    if (!canUseAi || isRetryingAi) return;
    const stalled = attempts.find(
      (a) =>
        a.evaluation.origin === 'Aguardando análise IA' &&
        !a.evaluation.errorMessage &&
        !inFlightAiIdsRef.current.has(a.id)
    );
    if (stalled && (stalled.synced || stalled.hasLocalAudio)) {
      void handleRetryAiAnalysis(stalled);
    }
  }, [canUseAi, attempts, isRetryingAi, handleRetryAiAnalysis]);

  const handleSyncPending = async () => {
    if (!profile) return;
    const pending = attempts.filter((a) => !a.synced);
    if (pending.length === 0) return;

    setIsSyncing(true);
    try {
      const payloadSessions = await Promise.all(
        pending.map(async (item) => {
          const blob = await getLocalAudioBlob(item.id);
          const audioBase64 = blob ? await blobToBase64(blob) : undefined;
          return { ...item, practitionerId: profile.id, audioBase64 };
        })
      );
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({ sessions: payloadSessions }),
      });
      if (res.ok) {
        const { savedIds } = await res.json();
        const savedSet = new Set<string>(savedIds || []);
        setAttempts((prev) => {
          const next = prev.map((a) =>
            savedSet.has(a.id) ? { ...a, synced: true, practitionerId: profile.id } : a
          );
          saveLocalAttempts(next);
          return next;
        });
      }
    } finally {
      setIsSyncing(false);
    }
  };

  const handleLinkProfile = async (name: string, email: string) => {
    const res = await fetch('/api/auth/link', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Erro ao vincular perfil');
    if (data.token) {
      localStorage.setItem(SESSION_TOKEN_KEY, data.token);
    }
    setProfile(data.profile);
    await loadSessionAndProfiles();
  };

  const handleLogout = async () => {
    if (isRecording) {
      setNavGuardNotice('Conclua ou cancele a gravação em andamento antes de sair da conta.');
      return;
    }
    await fetch('/api/auth/logout', { method: 'POST', headers: getAuthHeaders() }).catch(() => {});
    localStorage.removeItem(SESSION_TOKEN_KEY);
    setProfile(null);
  };

  const handleUpdateAnalysisEngine = async (engine: 'gemini' | 'local') => {
    const res = await fetch('/api/profile/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify({ analysisEngine: engine }),
    });
    if (res.ok) {
      const data = await res.json();
      setProfile(data.profile);
    }
  };

  const handleExportHistory = useCallback(async () => {
    const payload = await buildHistoryBackup(attempts, completedPartAIds);
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `meugrave-historico-${dateStamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    return { exportedCount: payload.attempts.length };
  }, [attempts, completedPartAIds]);

  const handleImportHistory = useCallback(
    async (file: File) => {
      const rawText = await file.text();
      const parsed = parseHistoryBackup(rawText);

      // Restore embedded local audio blobs (if included in backup)
      const restoredAudioIds = new Set<string>();
      for (const [attemptId, entry] of Object.entries(parsed.audioBlobs)) {
        try {
          const blob = base64ToBlobLocal(entry.dataBase64, entry.mimeType);
          await saveLocalAudioBlob(attemptId, blob);
          restoredAudioIds.add(attemptId);
        } catch {
          // Ignore invalid single blob
        }
      }

      let added = 0;
      let updated = 0;
      const targetPractitionerId = profile?.id || null;

      const byId = new Map<string, AttemptRecord>();
      for (const item of attempts) {
        byId.set(item.id, item);
      }

      for (const incoming of parsed.attempts) {
        const existing = byId.get(incoming.id);
        const hasAudio = restoredAudioIds.has(incoming.id) || Boolean(existing?.hasLocalAudio);
        const unifiedRecord: AttemptRecord = {
          ...incoming,
          practitionerId: targetPractitionerId,
          hasLocalAudio: hasAudio,
          synced: existing ? existing.synced : false,
        };

        if (!existing) {
          byId.set(incoming.id, unifiedRecord);
          added++;
        } else {
          const incomingIsAi = incoming.evaluation?.origin === 'Analisado por IA';
          const existingIsAi = existing.evaluation?.origin === 'Analisado por IA';
          if (incomingIsAi && !existingIsAi) {
            byId.set(incoming.id, {
              ...existing,
              exerciseCode: existing.exerciseCode || incoming.exerciseCode,
              phase: existing.phase || incoming.phase,
              expectedText: existing.expectedText || incoming.expectedText,
              excerptId: existing.excerptId || incoming.excerptId,
              excerptTitle: existing.excerptTitle || incoming.excerptTitle,
              evaluation: incoming.evaluation,
              hasLocalAudio: hasAudio,
            });
            updated++;
          } else if (hasAudio && !existing.hasLocalAudio) {
            byId.set(incoming.id, {
              ...existing,
              exerciseCode: existing.exerciseCode || incoming.exerciseCode,
              phase: existing.phase || incoming.phase,
              expectedText: existing.expectedText || incoming.expectedText,
              excerptId: existing.excerptId || incoming.excerptId,
              excerptTitle: existing.excerptTitle || incoming.excerptTitle,
              hasLocalAudio: true,
            });
            updated++;
          }
        }
      }

      const merged = Array.from(byId.values()).sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      saveLocalAttempts(merged);
      setAttempts(merged);

      const nextPartA = { ...completedPartAIds, ...parsed.completedPartAIds };
      for (const att of parsed.attempts) {
        if (att.part === 'A') {
          nextPartA[att.exerciseId] = true;
        }
      }
      saveCompletedPartAIds(nextPartA);
      setCompletedPartAIds(nextPartA);

      if (cloudUserRef.current) {
        void (async () => {
          const uid = cloudUserRef.current!.uid;
          try {
            if (cloudProfileReadyUidRef.current !== uid) {
              await ensureCloudUserProfile(cloudUserRef.current!);
              cloudProfileReadyUidRef.current = uid;
            }
            await pushMissingAttemptsBatch(uid, merged, cloudAttemptMapRef.current);
            await syncPartAIdsToCloud(uid, nextPartA);
          } catch (err) {
            setCloudError(
              err instanceof Error ? err.message : 'Erro ao enviar backup importado para a nuvem.'
            );
          }
        })();
      }

      return { added, updated, total: merged.length };
    },
    [attempts, completedPartAIds, profile?.id]
  );

  const handleCloudSignIn = async () => {
    setCloudError(null);
    await signInWithPopup(auth, googleProvider);
  };

  const handleCloudSignOut = async () => {
    if (isRecording) {
      setNavGuardNotice('Conclua ou cancele a gravação em andamento antes de desconectar a nuvem.');
      return;
    }
    await signOut(auth);
  };

  const handleCloudSyncNow = async () => {
    const user = cloudUserRef.current;
    if (!user) return;
    setCloudSyncBusy(true);
    setCloudError(null);
    try {
      await ensureCloudUserProfile(user);
      cloudProfileReadyUidRef.current = user.uid;
      const res = await pushMissingAttemptsBatch(
        user.uid,
        attemptsRef.current,
        cloudAttemptMapRef.current
      );
      await syncPartAIdsToCloud(user.uid, completedPartARef.current);
      return res;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Falha na sincronização com a nuvem.';
      setCloudError(msg);
      throw new Error(msg);
    } finally {
      setCloudSyncBusy(false);
    }
  };

  const handleSelectBlock = (blockNum: number) => {
    setSelectedBlockNum(blockNum);
    const blk = CATALOG.find((b) => b.blockNumber === blockNum);
    if (blk && blk.exercises[0]) {
      setSelectedExerciseId(blk.exercises[0].id);
    }
    setActiveView('treino');
  };

  const handleSelectView = (view: NavView) => {
    if (isRecording && view !== activeView) {
      setNavGuardNotice(
        'Conclua ou cancele a gravação em andamento antes de mudar de tela.'
      );
      return;
    }
    setNavGuardNotice(null);
    setActiveView(view);
  };

  return (
    <div className="min-h-screen bg-[#071020] text-[#f7f3ee]">
      <TopBar
        activeView={activeView}
        onSelectView={handleSelectView}
        profile={profile}
        cloudUser={cloudUser}
        pendingSyncCount={pendingSyncCount}
        isSyncing={isSyncing || cloudSyncBusy}
        isRecording={isRecording}
        onSyncPending={handleSyncPending}
        onLogout={handleLogout}
      />

      {navGuardNotice && (
        <div className="mx-auto mt-3 max-w-[1440px] px-4 sm:px-6">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-amber-400/35 bg-amber-500/15 px-4 py-2.5 text-xs text-amber-100">
            <span>{navGuardNotice}</span>
            <button
              type="button"
              onClick={() => setNavGuardNotice(null)}
              className="font-bold underline"
            >
              Fechar
            </button>
          </div>
        </div>
      )}

      {activeView === 'treino' && (
        <TrainingView
          catalog={CATALOG}
          selectedBlockNum={selectedBlockNum}
          selectedExerciseId={selectedExerciseId}
          onSelectBlock={handleSelectBlock}
          onSelectExercise={setSelectedExerciseId}
          attempts={attempts}
          completedPartAIds={completedPartAIds}
          isRecording={isRecording}
          onRecordingStateChange={setIsRecording}
          onCaptureComplete={handleCaptureComplete}
          isRetryingAi={isRetryingAi}
          canUseAi={canUseAi}
          onRetryAiAnalysis={handleRetryAiAnalysis}
        />
      )}

      {activeView === 'visao-geral' && (
        <OverviewView
          catalog={CATALOG}
          attempts={attempts}
          onStartBlock={handleSelectBlock}
        />
      )}

      {activeView === 'evolucao' && (
        <EvolutionView
          catalog={CATALOG}
          attempts={attempts}
          canUseAi={canUseAi}
          isRetryingAi={isRetryingAi}
          onRetryAiAnalysis={handleRetryAiAnalysis}
          onExportHistory={handleExportHistory}
          onImportHistory={handleImportHistory}
          onJumpToExercise={(blkNum, exId) => {
            setSelectedBlockNum(blkNum);
            setSelectedExerciseId(exId);
            setActiveView('treino');
          }}
        />
      )}

      {activeView === 'perfil' && (
        <ProfileView
          profile={profile}
          savedProfiles={savedProfiles}
          aiConfiguredOnServer={aiConfiguredOnServer}
          pendingSyncCount={pendingSyncCount}
          attemptsCount={attempts.length}
          isSyncing={isSyncing}
          cloudUser={cloudUser}
          cloudSyncBusy={cloudSyncBusy}
          cloudSyncedCount={cloudSyncedCount}
          cloudError={cloudError}
          onCloudSignIn={handleCloudSignIn}
          onCloudSignOut={handleCloudSignOut}
          onCloudSyncNow={handleCloudSyncNow}
          onLinkProfile={handleLinkProfile}
          onLogout={handleLogout}
          onUpdateAnalysisEngine={handleUpdateAnalysisEngine}
          onSyncPending={handleSyncPending}
          onExportHistory={handleExportHistory}
          onImportHistory={handleImportHistory}
        />
      )}
    </div>
  );
}
