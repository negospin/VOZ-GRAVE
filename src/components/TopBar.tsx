import React from 'react';
import { Cloud, Mic, RefreshCw, UserCheck, UserX } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { NavView, PractitionerProfile } from '../types/training';

interface TopBarProps {
  activeView: NavView;
  onSelectView: (view: NavView) => void;
  profile: PractitionerProfile | null;
  cloudUser?: User | null;
  pendingSyncCount: number;
  isSyncing: boolean;
  isRecording: boolean;
  onSyncPending: () => void;
  onLogout: () => void;
}

const NAV_ITEMS: Array<{ id: NavView; label: string }> = [
  { id: 'visao-geral', label: 'Visão geral' },
  { id: 'treino', label: 'Treino' },
  { id: 'evolucao', label: 'Evolução' },
  { id: 'perfil', label: 'Perfil' },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  onSelectView,
  profile,
  cloudUser,
  pendingSyncCount,
  isSyncing,
  isRecording,
  onSyncPending,
  onLogout,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#071020]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectView('treino')}
          className="flex items-center gap-3 text-left focus:outline-none"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#d48655]/40 bg-gradient-to-br from-[#d48655]/25 to-[#0b182c] text-[#f5cfb6]">
            <Mic className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <span className="font-editorial text-lg tracking-wide text-[#f7f3ee] sm:text-xl">
                MEU GRAVE
              </span>
              <span className="text-xs font-medium tracking-wider text-[#f5cfb6]/80 uppercase">
                Treino Vocal
              </span>
            </div>
            <p className="hidden text-[11px] text-[#f7f3ee]/55 sm:block">
              Construir profundidade com controle, não com força.
            </p>
          </div>
        </button>

        {/* Zone 2: Primary 4-view navigation */}
        <nav
          aria-label="Navegação principal"
          className="order-3 flex w-full items-center gap-1 overflow-x-auto border-t border-white/10 pt-2 md:order-2 md:w-auto md:border-t-0 md:pt-0"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`mg-btn-press whitespace-nowrap shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold sm:text-sm ${
                  active
                    ? 'bg-[#d48655] text-[#1a0d06] shadow-sm'
                    : 'text-[#f7f3ee]/75 hover:bg-white/6 hover:text-[#f7f3ee]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          {isRecording && (
            <span className="ml-2 whitespace-nowrap shrink-0 text-xs font-semibold text-[#f5cfb6]">
              Gravação ativa
            </span>
          )}
        </nav>

        {/* Zone 3: Account & Cloud Sync status */}
        <div className="order-2 flex items-center gap-2 md:order-3">
          {cloudUser && (
            <button
              type="button"
              onClick={() => onSelectView('perfil')}
              title={`Nuvem conectada: ${cloudUser.email || cloudUser.uid}`}
              className="mg-btn-press inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border border-emerald-400/35 bg-emerald-500/12 px-2.5 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/20"
            >
              <Cloud className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Nuvem ativa</span>
            </button>
          )}
          {profile ? (
            <div className="flex items-center gap-2">
              {pendingSyncCount > 0 && (
                <button
                  type="button"
                  onClick={onSyncPending}
                  disabled={isSyncing}
                  className="mg-btn-press inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border border-[#d48655]/40 bg-[#d48655]/15 px-3 py-1.5 text-xs font-semibold text-[#f5cfb6] hover:bg-[#d48655]/25 disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                  <span>Sincronizar ({pendingSyncCount})</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onSelectView('perfil')}
                className="mg-btn-press inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-white/12 bg-white/5 px-3 py-1.5 text-xs text-[#f7f3ee] hover:bg-white/10"
                title={profile.email}
              >
                <UserCheck className="h-3.5 w-3.5 text-[#d48655]" />
                <span className="max-w-[120px] truncate font-semibold">{profile.name}</span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="mg-btn-press hidden whitespace-nowrap shrink-0 rounded-xl border border-white/10 px-2.5 py-1.5 text-xs text-[#f7f3ee]/70 hover:bg-white/8 hover:text-[#f7f3ee] sm:inline-flex"
              >
                Sair
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onSelectView('perfil')}
              className="mg-btn-press inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-white/12 bg-white/5 px-3 py-1.5 text-xs font-medium text-[#f5cfb6] hover:border-[#d48655]/45 hover:bg-white/10"
            >
              <UserX className="h-3.5 w-3.5 text-[#d48655]" />
              <span>Treino público</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
