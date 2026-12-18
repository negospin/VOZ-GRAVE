import React, { useRef, useState } from 'react';
import {
  Cloud,
  CloudOff,
  Download,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Upload,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { PractitionerProfile } from '../types/training';
import { MANDATORY_SAFETY_NOTICES } from '../data/blocksMeta';

interface ProfileViewProps {
  profile: PractitionerProfile | null;
  savedProfiles: PractitionerProfile[];
  aiConfiguredOnServer: boolean;
  pendingSyncCount: number;
  attemptsCount: number;
  isSyncing: boolean;
  cloudUser: User | null;
  cloudSyncBusy: boolean;
  cloudSyncedCount: number;
  cloudError: string | null;
  onCloudSignIn: () => Promise<void>;
  onCloudSignOut: () => Promise<void>;
  onCloudSyncNow: () => Promise<{ uploaded: number; upgraded: number } | undefined>;
  onLinkProfile: (name: string, email: string) => Promise<void>;
  onLogout: () => Promise<void>;
  onUpdateAnalysisEngine: (engine: 'gemini' | 'local') => Promise<void>;
  onSyncPending: () => Promise<void>;
  onExportHistory: () => Promise<{ exportedCount: number }>;
  onImportHistory: (file: File) => Promise<{ added: number; updated: number; total: number }>;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  savedProfiles,
  aiConfiguredOnServer,
  pendingSyncCount,
  attemptsCount,
  isSyncing,
  cloudUser,
  cloudSyncBusy,
  cloudSyncedCount,
  cloudError,
  onCloudSignIn,
  onCloudSignOut,
  onCloudSyncNow,
  onLinkProfile,
  onLogout,
  onUpdateAnalysisEngine,
  onSyncPending,
  onExportHistory,
  onImportHistory,
}) => {
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [backupBusy, setBackupBusy] = useState(false);
  const [backupMessage, setBackupMessage] = useState<string | null>(null);
  const [cloudNotice, setCloudNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleCloudSignInClick = async () => {
    setCloudNotice(null);
    try {
      await onCloudSignIn();
      setCloudNotice('Conta Google conectada à nuvem. Suas análises agora sincronizam automaticamente.');
    } catch (err) {
      setCloudNotice(
        err instanceof Error ? err.message : 'Não foi possível conectar sua conta Google.'
      );
    }
  };

  const handleCloudSyncNowClick = async () => {
    setCloudNotice(null);
    try {
      const res = await onCloudSyncNow();
      if (res) {
        setCloudNotice(
          `Nuvem atualizada: ${res.uploaded} novas sessões enviadas, ${res.upgraded} atualizadas com IA.`
        );
      }
    } catch (err) {
      setCloudNotice(
        err instanceof Error ? err.message : 'Não foi possível sincronizar agora.'
      );
    }
  };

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim() || !emailInput.includes('@')) {
      setStatusMessage('Informe um e-mail válido para vincular ou trocar o perfil.');
      return;
    }
    setSubmitting(true);
    setStatusMessage(null);
    try {
      await onLinkProfile(nameInput.trim(), emailInput.trim());
      setNameInput('');
      setEmailInput('');
      setStatusMessage('Perfil online vinculado com sucesso.');
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Falha ao vincular perfil.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6">
      <header>
        <p className="text-xs font-bold tracking-widest text-[#f5cfb6] uppercase">Perfil e conta</p>
        <h1 className="font-editorial mt-1 text-3xl text-[#f7f3ee]">
          {profile ? 'Perfil online vinculado' : 'Perfil local ativo'}
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-[#f7f3ee]/70">
          {MANDATORY_SAFETY_NOTICES.optionalAccount}
        </p>
      </header>

      {/* Current Account Status Card */}
      <section className="mg-card rounded-[1.5rem] p-5 sm:p-6">
        {profile ? (
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#d48655]/40 bg-[#d48655]/15 text-[#f5cfb6]">
                <UserCheck className="h-5 w-5" />
              </div>
              <div>
                <div className="text-base font-bold text-[#f7f3ee]">{profile.name}</div>
                <div className="text-xs text-[#f7f3ee]/65">{profile.email}</div>
                <div className="mt-1 text-[11px] text-[#f5cfb6]">
                  Histórico separado por praticante ativo
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={isSyncing || pendingSyncCount === 0}
                onClick={onSyncPending}
                className="mg-btn-press inline-flex items-center gap-2 rounded-xl border border-[#d48655]/45 bg-[#d48655]/15 px-3.5 py-2 text-xs font-semibold text-[#f5cfb6] hover:bg-[#d48655]/25 disabled:opacity-45"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>Sincronizar sessões pendentes ({pendingSyncCount})</span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="mg-btn-press inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-[#f7f3ee] hover:bg-white/10"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sair da conta</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-sm font-bold text-[#f5cfb6]">Treino público · Perfil local ativo</div>
              <p className="mt-1 text-xs leading-relaxed text-[#f7f3ee]/70">
                Suas gravações e estimativas locais permanecem salvas neste dispositivo mesmo sem
                internet ou login. Sessões pendentes de sincronização: {pendingSyncCount}.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Link / Switch Profile Form */}
      <section className="mg-card-subtle rounded-[1.5rem] p-5 sm:p-6">
        <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-[#f5cfb6] uppercase">
          <UserPlus className="h-4 w-4 text-[#d48655]" />
          <span>{profile ? 'Trocar de conta / praticante' : 'Vincular perfil online'}</span>
        </div>
        <p className="mt-1 text-xs text-[#f7f3ee]/65">
          Vincule seu nome e e-mail para separar seu histórico online por praticante e habilitar sincronização entre sessões.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 grid gap-3 sm:grid-cols-3">
          <input
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Nome do praticante"
            className="rounded-xl border border-white/12 bg-[#071020]/80 px-3.5 py-2.5 text-xs text-[#f7f3ee] placeholder-[#f7f3ee]/40 focus:border-[#d48655] focus:outline-none"
          />
          <input
            type="email"
            required
            value={emailInput}
            onChange={(e) => setEmailInput(e.target.value)}
            placeholder="E-mail (ex.: nome@exemplo.com)"
            className="rounded-xl border border-white/12 bg-[#071020]/80 px-3.5 py-2.5 text-xs text-[#f7f3ee] placeholder-[#f7f3ee]/40 focus:border-[#d48655] focus:outline-none"
          />
          <button
            type="submit"
            disabled={submitting}
            className="mg-btn-press rounded-xl bg-[#d48655] px-4 py-2.5 text-xs font-bold text-[#1a0d06] hover:bg-[#e09362] disabled:opacity-50"
          >
            {submitting
              ? 'Vinculando...'
              : profile
              ? 'Trocar de conta'
              : 'Vincular perfil online'}
          </button>
        </form>

        {statusMessage && (
          <p className="mt-3 text-xs font-medium text-[#f5cfb6]">{statusMessage}</p>
        )}

        {savedProfiles.length > 0 && (
          <div className="mt-4 border-t border-white/10 pt-4">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#f7f3ee]/65">
              <Users className="h-3.5 w-3.5" />
              <span>Perfis cadastrados neste servidor:</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {savedProfiles.map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => onLinkProfile(sp.name, sp.email)}
                  className={`mg-btn-press rounded-xl border px-3 py-1.5 text-xs ${
                    profile?.id === sp.id
                      ? 'border-[#d48655] bg-[#d48655]/15 text-[#f5cfb6]'
                      : 'border-white/12 bg-[#071020]/60 text-[#f7f3ee]/80 hover:border-white/30'
                  }`}
                >
                  {sp.name} ({sp.email})
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Analysis Engine Preference (no API key UI!) */}
      <section className="mg-card-subtle rounded-[1.5rem] p-5 sm:p-6">
        <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-[#f5cfb6] uppercase">
          <ShieldCheck className="h-4 w-4 text-[#d48655]" />
          <span>Preferência de análise</span>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-[#f7f3ee]/70">
          {MANDATORY_SAFETY_NOTICES.transparency}
        </p>

        {profile ? (
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={!aiConfiguredOnServer}
              onClick={() => onUpdateAnalysisEngine('gemini')}
              className={`mg-btn-press rounded-xl border px-4 py-2.5 text-xs font-semibold ${
                profile.analysisEngine === 'gemini' && aiConfiguredOnServer
                  ? 'border-[#d48655] bg-[#d48655] text-[#1a0d06]'
                  : 'border-white/12 bg-[#071020]/60 text-[#f7f3ee]/80 hover:border-white/25 disabled:opacity-45'
              }`}
            >
              Análise por IA {aiConfiguredOnServer ? '(disponível no servidor)' : '(indisponível)'}
            </button>
            <button
              type="button"
              onClick={() => onUpdateAnalysisEngine('local')}
              className={`mg-btn-press rounded-xl border px-4 py-2.5 text-xs font-semibold ${
                profile.analysisEngine === 'local' || !aiConfiguredOnServer
                  ? 'border-[#d48655] bg-[#d48655] text-[#1a0d06]'
                  : 'border-white/12 bg-[#071020]/60 text-[#f7f3ee]/80 hover:border-white/25'
              }`}
            >
              Análise local apenas
            </button>
          </div>
        ) : (
          <p className="mt-3 text-xs text-[#f5cfb6]">
            No modo público sem conta vinculada, todas as gravações usam imediatamente a Análise local no dispositivo.
          </p>
        )}
      </section>

      {/* Firebase Cloud Sync across App Copies */}
      <section className="mg-card-subtle rounded-[1.5rem] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-[#f5cfb6] uppercase">
            <Cloud className="h-4 w-4 text-[#d48655]" />
            <span>Sincronização em Nuvem (Firebase) · Entre cópias do app</span>
          </div>
          {cloudUser && (
            <span className="tabular-nums text-xs font-semibold text-emerald-200">
              {cloudSyncedCount} {cloudSyncedCount === 1 ? 'sessão na nuvem' : 'sessões na nuvem'}
            </span>
          )}
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-[#f7f3ee]/70">
          Conecte sua conta Google aqui para unificar automaticamente todas as análises, notas, critérios, conclusões da Parte A e evolução de <strong>todos os blocos do aplicativo (Blocos 1 a 11)</strong> entre diferentes cópias (mesmo usando contas de IA diferentes em cada cópia). Os resultados também permanecem salvos localmente no aparelho.
        </p>

        {cloudUser ? (
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-400/25 bg-emerald-500/8 px-4 py-3 text-xs">
              <div>
                <div className="font-bold text-[#f7f3ee]">
                  {cloudUser.displayName || 'Conta Google conectada'}
                </div>
                <div className="text-[#f7f3ee]/70">{cloudUser.email}</div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={cloudSyncBusy}
                  onClick={handleCloudSyncNowClick}
                  className="mg-btn-press inline-flex items-center gap-1.5 rounded-xl bg-[#d48655] px-3.5 py-2 text-xs font-bold text-[#1a0d06] hover:bg-[#e09362] disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${cloudSyncBusy ? 'animate-spin' : ''}`} />
                  <span>Sincronizar agora</span>
                </button>
                <button
                  type="button"
                  onClick={onCloudSignOut}
                  className="mg-btn-press inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-[#f7f3ee] hover:bg-white/10"
                >
                  <CloudOff className="h-3.5 w-3.5" />
                  <span>Desconectar nuvem</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-4">
            <button
              type="button"
              disabled={cloudSyncBusy}
              onClick={handleCloudSignInClick}
              className="mg-btn-press inline-flex items-center gap-2 rounded-xl bg-[#d48655] px-4 py-2.5 text-xs font-bold text-[#1a0d06] hover:bg-[#e09362] disabled:opacity-50"
            >
              <Cloud className="h-4 w-4" />
              <span>Conectar conta Google para sincronizar na nuvem</span>
            </button>
          </div>
        )}

        {(cloudNotice || cloudError) && (
          <p className="mt-3 rounded-xl border border-[#d48655]/30 bg-[#d48655]/10 px-3.5 py-2.5 text-xs font-medium text-[#f5cfb6]">
            {cloudError || cloudNotice}
          </p>
        )}
      </section>

      {/* Unified Local Backup: Export / Import History & Evolution (Optional Fallback) */}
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
    </div>
  );
};
