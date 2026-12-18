import type { AttemptRecord } from '../types/training';

const DB_NAME = 'meugrave_audio_store_v1';
const STORE_NAME = 'blobs';
const ATTEMPTS_KEY = 'meugrave_attempts_v1';
const PARTA_DONE_KEY = 'meugrave_parta_done_v1';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB indisponível'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveLocalAudioBlob(attemptId: string, blob: Blob): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(blob, attemptId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Non-fatal fallback if IndexedDB restricted
  }
}

export async function getLocalAudioBlob(attemptId: string): Promise<Blob | null> {
  try {
    const db = await openDb();
    const result = await new Promise<Blob | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(attemptId);
      req.onsuccess = () => resolve((req.result as Blob) || null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return result;
  } catch {
    return null;
  }
}

export function loadLocalAttempts(): AttemptRecord[] {
  try {
    const raw = localStorage.getItem(ATTEMPTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalAttempts(attempts: AttemptRecord[]): void {
  const limits = [500, 250, 100];
  for (const limit of limits) {
    try {
      localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(attempts.slice(0, limit)));
      return;
    } catch {
      // Try smaller slice if browser storage quota is tight
    }
  }
}

export function loadCompletedPartAIds(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(PARTA_DONE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveCompletedPartAIds(map: Record<string, boolean>): void {
  try {
    localStorage.setItem(PARTA_DONE_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function markPartACompleted(exerciseId: string): Record<string, boolean> {
  const current = loadCompletedPartAIds();
  const next = { ...current, [exerciseId]: true };
  saveCompletedPartAIds(next);
  return next;
}

export interface HistoryBackupPayload {
  format: 'meugrave-backup-v1';
  exportedAt: string;
  attempts: AttemptRecord[];
  completedPartAIds: Record<string, boolean>;
  audioBlobs?: Record<string, { mimeType: string; dataBase64: string }>;
}

function blobToBase64Local(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const res = typeof reader.result === 'string' ? reader.result : '';
      resolve(res.includes(',') ? res.split(',')[1] : res);
    };
    reader.onerror = () => reject(reader.error || new Error('Erro ao converter áudio'));
    reader.readAsDataURL(blob);
  });
}

export function base64ToBlobLocal(dataBase64: string, mimeType: string): Blob {
  const binary = atob(dataBase64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType || 'audio/webm' });
}

export async function buildHistoryBackup(
  attempts: AttemptRecord[],
  completedPartAIds: Record<string, boolean>
): Promise<HistoryBackupPayload> {
  const sorted = [...attempts].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  const audioBlobs: Record<string, { mimeType: string; dataBase64: string }> = {};
  const maxAudioBytes = 15 * 1024 * 1024;
  let accumulatedBytes = 0;

  for (const att of sorted) {
    if (accumulatedBytes >= maxAudioBytes) break;
    const blob = await getLocalAudioBlob(att.id);
    if (blob && blob.size > 0 && accumulatedBytes + blob.size <= maxAudioBytes) {
      try {
        const dataBase64 = await blobToBase64Local(blob);
        audioBlobs[att.id] = {
          mimeType: blob.type || att.mimeType || 'audio/webm',
          dataBase64,
        };
        accumulatedBytes += blob.size;
      } catch {
        // Ignore single blob read error
      }
    }
  }

  return {
    format: 'meugrave-backup-v1',
    exportedAt: new Date().toISOString(),
    attempts: sorted,
    completedPartAIds,
    ...(Object.keys(audioBlobs).length > 0 ? { audioBlobs } : {}),
  };
}

export function parseHistoryBackup(rawText: string): {
  attempts: AttemptRecord[];
  completedPartAIds: Record<string, boolean>;
  audioBlobs: Record<string, { mimeType: string; dataBase64: string }>;
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('O arquivo selecionado não é um JSON válido.');
  }

  let rawAttempts: unknown[] = [];
  let completedPartAIds: Record<string, boolean> = {};
  let audioBlobs: Record<string, { mimeType: string; dataBase64: string }> = {};

  if (Array.isArray(parsed)) {
    rawAttempts = parsed;
  } else if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    if (!Array.isArray(obj.attempts)) {
      throw new Error('Arquivo de backup inválido: lista de sessões não encontrada.');
    }
    rawAttempts = obj.attempts;
    if (obj.completedPartAIds && typeof obj.completedPartAIds === 'object') {
      for (const [k, v] of Object.entries(obj.completedPartAIds as Record<string, unknown>)) {
        if (v === true) completedPartAIds[k] = true;
      }
    }
    if (obj.audioBlobs && typeof obj.audioBlobs === 'object') {
      for (const [k, v] of Object.entries(obj.audioBlobs as Record<string, unknown>)) {
        if (
          v &&
          typeof v === 'object' &&
          typeof (v as Record<string, unknown>).dataBase64 === 'string'
        ) {
          audioBlobs[k] = {
            mimeType: String((v as Record<string, unknown>).mimeType || 'audio/webm'),
            dataBase64: String((v as Record<string, unknown>).dataBase64),
          };
        }
      }
    }
  } else {
    throw new Error('Formato de backup não reconhecido.');
  }

  const validAttempts = rawAttempts.filter((item): item is AttemptRecord => {
    if (!item || typeof item !== 'object') return false;
    const rec = item as Record<string, unknown>;
    const ev = rec.evaluation as Record<string, unknown> | undefined;
    const mm = ev?.mainMetrics as Record<string, unknown> | undefined;
    return (
      typeof rec.id === 'string' &&
      typeof rec.exerciseId === 'string' &&
      typeof rec.blockNumber === 'number' &&
      Boolean(ev && typeof ev.overallScore === 'number' && mm?.IES && mm?.CET && mm?.IRL && mm?.EAC && mm?.FTR)
    );
  });

  if (rawAttempts.length > 0 && validAttempts.length === 0) {
    throw new Error('Nenhuma sessão válida foi encontrada neste arquivo.');
  }

  return { attempts: validAttempts, completedPartAIds, audioBlobs };
}
