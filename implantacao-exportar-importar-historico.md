# Implantação idêntica: Exportar e Importar histórico e evolução

Este arquivo reúne exatamente todas as alterações necessárias nos **4 arquivos** do aplicativo para implantar a mesma função de **Exportar e Importar histórico e evolução** (unificando todas as sessões, notas, critérios, progresso da Parte A e áudios locais até 15 MB no usuário ativo sem duplicar registros).

> **Como usar no outro app:**
> 1. Abra o outro projeto no AI Studio.
> 2. Envie este arquivo (ou cole o conteúdo dele no chat do outro app) pedindo: *"Aplique esta função de Exportar e Importar histórico e evolução no projeto (adaptando os nomes dos arquivos se algum componente tiver nome diferente) e compile."*

---

## 1. `src/lib/storage.ts`

Substitua o arquivo inteiro pelo código abaixo:

```ts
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
```

---

## 2. `src/App.tsx`

### 2.1. Atualize os imports de `./lib/storage`:
```ts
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
```

### 2.2. Adicione as duas funções logo após `handleUpdateAnalysisEngine`:
```ts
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
              evaluation: incoming.evaluation,
              hasLocalAudio: hasAudio,
            });
            updated++;
          } else if (hasAudio && !existing.hasLocalAudio) {
            byId.set(incoming.id, { ...existing, hasLocalAudio: true });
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

      return { added, updated, total: merged.length };
    },
    [attempts, completedPartAIds, profile?.id]
  );
```

### 2.3. Passe as props para `<EvolutionView />` e `<ProfileView />`:
```tsx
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
          onLinkProfile={handleLinkProfile}
          onLogout={handleLogout}
          onUpdateAnalysisEngine={handleUpdateAnalysisEngine}
          onSyncPending={handleSyncPending}
          onExportHistory={handleExportHistory}
          onImportHistory={handleImportHistory}
        />
      )}
```

---

## 3. `src/components/ProfileView.tsx`

### 3.1. Imports, props e handlers no topo do componente:
```tsx
import React, { useRef, useState } from 'react';
import {
  Download,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Upload,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import type { PractitionerProfile } from '../types/training';
import { MANDATORY_SAFETY_NOTICES } from '../data/blocksMeta';

interface ProfileViewProps {
  profile: PractitionerProfile | null;
  savedProfiles: PractitionerProfile[];
  aiConfiguredOnServer: boolean;
  pendingSyncCount: number;
  attemptsCount: number;
  isSyncing: boolean;
  onLinkProfile: (name: string, email: string) => Promise<void>;
  onLogout: () => Promise<void>;
  onUpdateAnalysisEngine: (engine: 'gemini' | 'local') => Promise<void>;
  onSyncPending: () => Promise<void>;
  onExportHistory: () => Promise<{ exportedCount: number }>;
  onImportHistory: (file: File) => Promise<{ added: number; updated: number; total: number }>;
}
```

Dentro de `ProfileView`, adicione aos parâmetros (`attemptsCount`, `onExportHistory`, `onImportHistory`) e crie os estados/handlers:
```tsx
  const [backupBusy, setBackupBusy] = useState(false);
  const [backupMessage, setBackupMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleExportClick = async () => {
    setBackupBusy(true);
    setBackupMessage(null);
    try {
      const { exportedCount } = await onExportHistory();
      setBackupMessage(
        `Histórico exportado com sucesso (${exportedCount} sessões salvas no arquivo).`
      );
    } catch (err) {
      setBackupMessage(err instanceof Error ? err.message : 'Falha ao exportar histórico.');
    } finally {
      setBackupBusy(false);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBackupBusy(true);
    setBackupMessage(null);
    try {
      const { added, updated, total } = await onImportHistory(file);
      setBackupMessage(
        `Importação concluída: ${added} novas sessões adicionadas, ${updated} atualizadas. Total unificado: ${total} sessões.`
      );
    } catch (err) {
      setBackupMessage(err instanceof Error ? err.message : 'Falha ao importar arquivo.');
    } finally {
      setBackupBusy(false);
    }
  };
```

### 3.2. Adicione o cartão de Backup logo após a seção *Preferência de análise* (antes de fechar `</div>`):
```tsx
      {/* Unified Local Backup: Export / Import History & Evolution */}
      <section className="mg-card-subtle rounded-[1.5rem] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-[#f5cfb6] uppercase">
            <Download className="h-4 w-4 text-[#d48655]" />
            <span>Backup e unificação do histórico local</span>
          </div>
          <span className="tabular-nums text-xs font-semibold text-[#f7f3ee]/70">
            {attemptsCount} {attemptsCount === 1 ? 'sessão registrada' : 'sessões registradas'}
          </span>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-[#f7f3ee]/70">
          Exporte todas as suas tentativas, notas, critérios e evolução em um arquivo JSON ou importe registros de outro navegador/ambiente para manter tudo unificado no seu usuário atual sem duplicar sessões.
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={backupBusy || attemptsCount === 0}
            onClick={handleExportClick}
            className="mg-btn-press inline-flex items-center gap-2 rounded-xl bg-[#d48655] px-4 py-2.5 text-xs font-bold text-[#1a0d06] hover:bg-[#e09362] disabled:opacity-45"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Exportar histórico e evolução</span>
          </button>

          <button
            type="button"
            disabled={backupBusy}
            onClick={() => fileInputRef.current?.click()}
            className="mg-btn-press inline-flex items-center gap-2 rounded-xl border border-[#d48655]/45 bg-[#d48655]/15 px-4 py-2.5 text-xs font-semibold text-[#f5cfb6] hover:bg-[#d48655]/25 disabled:opacity-45"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Importar e unificar arquivo</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>

        {backupMessage && (
          <p className="mt-3 rounded-xl border border-[#d48655]/30 bg-[#d48655]/10 px-3.5 py-2.5 text-xs font-medium text-[#f5cfb6]">
            {backupMessage}
          </p>
        )}
      </section>
```

---

## 4. `src/components/EvolutionView.tsx`

### 4.1. Imports, props e handlers:
```tsx
import React, { useMemo, useRef, useState } from 'react';
import { Award, Download, Play, RefreshCw, TrendingUp, Upload } from 'lucide-react';
```

Adicione na interface `EvolutionViewProps` e parâmetros do componente:
```tsx
  onExportHistory: () => Promise<{ exportedCount: number }>;
  onImportHistory: (file: File) => Promise<{ added: number; updated: number; total: number }>;
```

Estados e handlers dentro de `EvolutionView`:
```tsx
  const [backupBusy, setBackupBusy] = useState(false);
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleExport = async () => {
    setBackupBusy(true);
    setBackupNotice(null);
    try {
      const { exportedCount } = await onExportHistory();
      setBackupNotice(`Backup exportado com ${exportedCount} sessões.`);
    } catch (err) {
      setBackupNotice(err instanceof Error ? err.message : 'Erro ao exportar histórico.');
    } finally {
      setBackupBusy(false);
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBackupBusy(true);
    setBackupNotice(null);
    try {
      const { added, updated, total } = await onImportHistory(file);
      setBackupNotice(
        `Histórico unificado: +${added} novas, ${updated} atualizadas (${total} sessões no total).`
      );
    } catch (err) {
      setBackupNotice(err instanceof Error ? err.message : 'Erro ao importar histórico.');
    } finally {
      setBackupBusy(false);
    }
  };
```

### 4.2. Substitua o cabeçalho de *Sessões gravadas*:
```tsx
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-xs font-bold tracking-widest text-[#f5cfb6] uppercase">
            Sessões gravadas ({filteredAttempts.length})
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={backupBusy || attempts.length === 0}
              onClick={handleExport}
              className="mg-btn-press inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/5 px-3 py-1.5 text-xs font-semibold text-[#f5cfb6] hover:bg-white/10 disabled:opacity-45"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Exportar</span>
            </button>
            <button
              type="button"
              disabled={backupBusy}
              onClick={() => fileInputRef.current?.click()}
              className="mg-btn-press inline-flex items-center gap-1.5 rounded-xl border border-[#d48655]/45 bg-[#d48655]/15 px-3 py-1.5 text-xs font-semibold text-[#f5cfb6] hover:bg-[#d48655]/25 disabled:opacity-45"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Importar</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImport}
              className="hidden"
            />
            <select
              aria-label="Filtrar histórico por bloco"
              value={blockFilter}
              onChange={(e) => setBlockFilter(Number(e.target.value))}
              className="rounded-xl border border-white/12 bg-[#071020]/80 px-3 py-1.5 text-xs text-[#f7f3ee] focus:border-[#d48655] focus:outline-none"
            >
              <option value={0}>Todos os 10 blocos</option>
              {BLOCKS_META.map((bm) => (
                <option key={bm.number} value={bm.number}>
                  {bm.navLabel}
                </option>
              ))}
            </select>
          </div>
        </div>

        {backupNotice && (
          <p className="mt-3 rounded-xl border border-[#d48655]/30 bg-[#d48655]/10 px-3.5 py-2 text-xs font-medium text-[#f5cfb6]">
            {backupNotice}
          </p>
        )}
```
