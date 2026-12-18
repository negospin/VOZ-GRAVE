import type { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db } from '../firebase';
import type { AttemptEvaluation, AttemptRecord } from '../types/training';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function normalizeFirestoreId(rawId: string): string {
  const cleaned = rawId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  return cleaned || `att_${Date.now()}`;
}

function clampStr(val: string | undefined, maxLen: number): string | undefined {
  if (typeof val !== 'string') return undefined;
  return val.length > maxLen ? val.slice(0, maxLen) : val;
}

function stripUndefined<T>(obj: T): T {
  if (Array.isArray(obj)) {
    return obj.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (obj !== null && typeof obj === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return obj;
}

function sanitizeEvaluation(ev: AttemptEvaluation): Record<string, unknown> {
  const origin =
    ev.origin === 'Analisado por IA' ||
    ev.origin === 'Estimativa local' ||
    ev.origin === 'Aguardando análise IA'
      ? ev.origin
      : 'Estimativa local';

  const payload: Record<string, unknown> = {
    overallScore: Number.isFinite(ev.overallScore)
      ? Math.max(0, Math.min(10, Number(ev.overallScore)))
      : 0,
    reliability: clampStr(ev.reliability || 'Média', 30)!,
    reliabilityNote: clampStr(ev.reliabilityNote || '', 500)!,
    origin,
    mainMetrics: stripUndefined(ev.mainMetrics || {}),
    additionalCriteria: stripUndefined((ev.additionalCriteria || []).slice(0, 30)),
    legacyUniqueCriteria: stripUndefined((ev.legacyUniqueCriteria || []).slice(0, 20)),
    feedback: clampStr(ev.feedback || '', 2000)!,
    evaluatedAt: clampStr(ev.evaluatedAt || new Date().toISOString(), 64)!,
  };

  if (ev.block11Criteria?.length) {
    payload.block11Criteria = stripUndefined(ev.block11Criteria.slice(0, 10));
  }
  if (ev.respiratoryControl) {
    payload.respiratoryControl = stripUndefined(ev.respiratoryControl);
  }
  if (typeof ev.overallRecommendedAction === 'string') {
    payload.overallRecommendedAction = clampStr(ev.overallRecommendedAction, 1000);
  }
  if (ev.strengths?.length) {
    payload.strengths = ev.strengths.slice(0, 10).map((s) => String(s).slice(0, 200));
  }
  if (ev.priorityImprovements?.length) {
    payload.priorityImprovements = ev.priorityImprovements
      .slice(0, 10)
      .map((s) => String(s).slice(0, 200));
  }
  if (typeof ev.criteriaRelations === 'string') {
    payload.criteriaRelations = clampStr(ev.criteriaRelations, 1500);
  }
  if (typeof ev.nextAttemptGuidance === 'string') {
    payload.nextAttemptGuidance = clampStr(ev.nextAttemptGuidance, 1500);
  }
  if (ev.appliedWeights) {
    payload.appliedWeights = stripUndefined(ev.appliedWeights);
  }
  if (typeof ev.transcription === 'string') {
    payload.transcription = clampStr(ev.transcription, 15000);
  }
  if (ev.wordDiffs?.length) {
    payload.wordDiffs = stripUndefined(ev.wordDiffs.slice(0, 600));
  }
  if (ev.signalStats) {
    payload.signalStats = stripUndefined(ev.signalStats);
  }
  if (typeof ev.errorMessage === 'string') {
    payload.errorMessage = clampStr(ev.errorMessage, 500);
  }

  return payload;
}

export function sanitizeAttemptForFirestore(
  attempt: AttemptRecord,
  uid: string
): Record<string, unknown> {
  const safeId = normalizeFirestoreId(attempt.id);
  const part =
    attempt.part === 'A' || attempt.part === 'B' || attempt.part === 'unica'
      ? attempt.part
      : 'unica';

  const docData: Record<string, unknown> = {
    id: safeId,
    uid,
    exerciseId: clampStr(attempt.exerciseId || 'unknown', 64)!,
    blockNumber: Math.max(1, Math.min(20, Number(attempt.blockNumber) || 1)),
    exerciseTitle: clampStr(attempt.exerciseTitle || 'Exercício', 250)!,
    part,
    createdAt: clampStr(attempt.createdAt || new Date().toISOString(), 64)!,
    durationSec: Math.max(0, Math.min(3600, Number(attempt.durationSec) || 0)),
    mimeType: clampStr(attempt.mimeType || 'audio/webm', 80)!,
    evaluation: sanitizeEvaluation(attempt.evaluation),
    syncedAt: serverTimestamp(),
  };

  if (attempt.exerciseCode) {
    docData.exerciseCode = clampStr(attempt.exerciseCode, 32);
  }
  if (attempt.phase) {
    docData.phase = clampStr(attempt.phase, 120);
  }
  if (attempt.expectedText) {
    docData.expectedText = clampStr(attempt.expectedText, 12000);
  }
  if (attempt.excerptId) {
    docData.excerptId = clampStr(attempt.excerptId, 64);
  }
  if (attempt.excerptTitle) {
    docData.excerptTitle = clampStr(attempt.excerptTitle, 200);
  }
  if (attempt.mode) {
    docData.mode = clampStr(attempt.mode, 64);
  }
  if (attempt.levelLabel) {
    docData.levelLabel = clampStr(attempt.levelLabel, 64);
  }
  if (typeof attempt.bpm === 'number' && Number.isFinite(attempt.bpm)) {
    docData.bpm = Math.max(0, Math.min(400, attempt.bpm));
  }
  if (attempt.style) {
    docData.style = clampStr(attempt.style, 64);
  }
  if (Array.isArray(attempt.selfObservationChecked)) {
    docData.selfObservationChecked = attempt.selfObservationChecked
      .slice(0, 30)
      .map((item) => String(item).slice(0, 200));
  }

  return docData;
}

export async function ensureCloudUserProfile(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  const displayName = (user.displayName || user.email?.split('@')[0] || 'Praticante').slice(0, 120);
  const email = (user.email || '').slice(0, 200);

  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        displayName,
        email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const data = snap.data();
      if (data.displayName !== displayName || data.email !== email) {
        await updateDoc(userRef, {
          displayName,
          email,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeCloudAttempts(
  uid: string,
  onAttempts: (records: AttemptRecord[]) => void,
  onListenerError: (error: Error) => void
): () => void {
  const path = `users/${uid}/attempts`;
  const q = query(collection(db, path), where('uid', '==', uid), limit(500));

  return onSnapshot(
    q,
    (snapshot) => {
      const records: AttemptRecord[] = [];
      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        if (d && d.id && d.exerciseId && d.evaluation) {
          records.push({
            id: String(d.id),
            exerciseId: String(d.exerciseId),
            exerciseCode: d.exerciseCode ? String(d.exerciseCode) : undefined,
            phase: d.phase ? String(d.phase) : undefined,
            blockNumber: Number(d.blockNumber),
            exerciseTitle: String(d.exerciseTitle || ''),
            part: d.part as AttemptRecord['part'],
            expectedText: d.expectedText ? String(d.expectedText) : undefined,
            excerptId: d.excerptId ? String(d.excerptId) : undefined,
            excerptTitle: d.excerptTitle ? String(d.excerptTitle) : undefined,
            mode: d.mode ? String(d.mode) : undefined,
            levelLabel: d.levelLabel ? String(d.levelLabel) : undefined,
            bpm: typeof d.bpm === 'number' ? d.bpm : undefined,
            style: d.style ? String(d.style) : undefined,
            selfObservationChecked: Array.isArray(d.selfObservationChecked)
              ? d.selfObservationChecked.map(String)
              : undefined,
            createdAt: String(d.createdAt),
            durationSec: Number(d.durationSec || 0),
            mimeType: String(d.mimeType || 'audio/webm'),
            hasLocalAudio: false,
            synced: true,
            practitionerId: uid,
            evaluation: d.evaluation as AttemptEvaluation,
          });
        }
      });
      records.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      onAttempts(records);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, path);
      } catch (wrapped) {
        onListenerError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function pushAttemptToCloud(
  uid: string,
  attempt: AttemptRecord,
  existingCloudOrigin?: AttemptEvaluation['origin']
): Promise<void> {
  const safeId = normalizeFirestoreId(attempt.id);
  const path = `users/${uid}/attempts/${safeId}`;
  const ref = doc(db, 'users', uid, 'attempts', safeId);

  try {
    if (!existingCloudOrigin) {
      await setDoc(ref, sanitizeAttemptForFirestore(attempt, uid));
      return;
    }

    if (
      existingCloudOrigin !== 'Analisado por IA' &&
      attempt.evaluation.origin !== existingCloudOrigin
    ) {
      await updateDoc(ref, {
        evaluation: sanitizeEvaluation(attempt.evaluation),
        syncedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function pushMissingAttemptsBatch(
  uid: string,
  localAttempts: AttemptRecord[],
  cloudMap: Map<string, AttemptRecord>
): Promise<{ uploaded: number; upgraded: number }> {
  const path = `users/${uid}/attempts`;
  const toCreate: AttemptRecord[] = [];
  const toUpgrade: AttemptRecord[] = [];

  for (const att of localAttempts.slice(0, 500)) {
    const safeId = normalizeFirestoreId(att.id);
    const cloudRec = cloudMap.get(safeId);
    if (!cloudRec) {
      toCreate.push(att);
    } else if (
      cloudRec.evaluation.origin !== 'Analisado por IA' &&
      att.evaluation.origin === 'Analisado por IA'
    ) {
      toUpgrade.push(att);
    }
  }

  let uploaded = 0;
  let upgraded = 0;

  try {
    const ops: Array<{ type: 'set' | 'update'; rec: AttemptRecord }> = [
      ...toCreate.map((rec) => ({ type: 'set' as const, rec })),
      ...toUpgrade.map((rec) => ({ type: 'update' as const, rec })),
    ];

    for (let i = 0; i < ops.length; i += 250) {
      const slice = ops.slice(i, i + 250);
      const batch = writeBatch(db);
      for (const item of slice) {
        const safeId = normalizeFirestoreId(item.rec.id);
        const ref = doc(db, path, safeId);
        if (item.type === 'set') {
          batch.set(ref, sanitizeAttemptForFirestore(item.rec, uid));
          uploaded++;
        } else {
          batch.update(ref, {
            evaluation: sanitizeEvaluation(item.rec.evaluation),
            syncedAt: serverTimestamp(),
          });
          upgraded++;
        }
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }

  return { uploaded, upgraded };
}

export async function loadCloudPartAIds(uid: string): Promise<Record<string, boolean>> {
  const path = `users/${uid}/progress/partA`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'progress', 'partA'));
    if (!snap.exists()) return {};
    const data = snap.data();
    if (!data?.completedIds || typeof data.completedIds !== 'object') return {};
    const out: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(data.completedIds as Record<string, unknown>)) {
      if (v === true) out[k] = true;
    }
    return out;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function syncPartAIdsToCloud(
  uid: string,
  completedIds: Record<string, boolean>
): Promise<void> {
  const path = `users/${uid}/progress/partA`;
  const ref = doc(db, 'users', uid, 'progress', 'partA');
  const bounded: Record<string, boolean> = {};
  let count = 0;
  for (const [k, v] of Object.entries(completedIds)) {
    if (v === true && count < 500) {
      bounded[k.slice(0, 64)] = true;
      count++;
    }
  }

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid,
        completedIds: bounded,
        updatedAt: serverTimestamp(),
      });
    } else {
      const existing = (snap.data()?.completedIds || {}) as Record<string, boolean>;
      const hasNew = Object.keys(bounded).some((k) => !existing[k]);
      if (hasNew) {
        const merged = { ...existing, ...bounded };
        await updateDoc(ref, {
          completedIds: merged,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
