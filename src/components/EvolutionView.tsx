import React, { useMemo, useRef, useState } from 'react';
import { Award, Download, Play, RefreshCw, TrendingUp, Upload } from 'lucide-react';
import type { AttemptRecord, CatalogBlock } from '../types/training';
import { BLOCKS_META } from '../data/blocksMeta';
import {
  BLOCK1_MAX_RECENT_RESULTS,
  computeBlock1Progress,
  computeBlock1RecentSummary,
  computeBlock3Mastery,
  computeBlock11Progress,
  computeBlockCompletionStats,
} from '../lib/progress';
import { getLocalAudioBlob } from '../lib/storage';

interface EvolutionViewProps {
  catalog: CatalogBlock[];
  attempts: AttemptRecord[];
  canUseAi: boolean;
  isRetryingAi: boolean;
  onRetryAiAnalysis: (attempt: AttemptRecord) => void;
  onExportHistory: () => Promise<{ exportedCount: number }>;
  onImportHistory: (file: File) => Promise<{ added: number; updated: number; total: number }>;
  onJumpToExercise: (blockNumber: number, exerciseId: string) => void;
}

export const EvolutionView: React.FC<EvolutionViewProps> = ({
  catalog,
  attempts,
  canUseAi,
  isRetryingAi,
  onRetryAiAnalysis,
  onExportHistory,
  onImportHistory,
  onJumpToExercise,
}) => {
  const [blockFilter, setBlockFilter] = useState<number>(0);
  const [playingId, setPlayingId] = useState<string | null>(null);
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

  const sortedAttempts = useMemo(
    () =>
      [...attempts].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
    [attempts]
  );

  const filteredAttempts = useMemo(
    () =>
      blockFilter === 0
        ? sortedAttempts
        : sortedAttempts.filter((a) => a.blockNumber === blockFilter),
    [sortedAttempts, blockFilter]
  );

  const b1Levels = useMemo(
    () => computeBlock1Progress(attempts, BLOCK1_MAX_RECENT_RESULTS),
    [attempts]
  );
  const b1Recent = useMemo(
    () => computeBlock1RecentSummary(attempts, BLOCK1_MAX_RECENT_RESULTS),
    [attempts]
  );
  const b3Mastery = useMemo(() => computeBlock3Mastery(attempts), [attempts]);
  const b11Progress = useMemo(() => {
    const b11 = catalog.find((b) => b.blockNumber === 11);
    return computeBlock11Progress(attempts, b11);
  }, [catalog, attempts]);
  const blockStats = useMemo(
    () => computeBlockCompletionStats(catalog, attempts),
    [catalog, attempts]
  );
  const totalCatalogExercises = useMemo(
    () => catalog.reduce((sum, b) => sum + b.exercises.length, 0),
    [catalog]
  );

  const recentChronological = useMemo(
    () => [...sortedAttempts].slice(0, 16).reverse(),
    [sortedAttempts]
  );

  const avgOverall =
    attempts.length > 0
      ? attempts.reduce((s, a) => s + a.evaluation.overallScore, 0) / attempts.length
      : null;

  const playAudio = async (rec: AttemptRecord) => {
    try {
      setPlayingId(rec.id);
      const localBlob = await getLocalAudioBlob(rec.id);
      const url = localBlob ? URL.createObjectURL(localBlob) : `/api/audio/${rec.id}`;
      const audio = new Audio(url);
      audio.onended = () => {
        setPlayingId(null);
        if (localBlob) URL.revokeObjectURL(url);
      };
      audio.onerror = () => setPlayingId(null);
      await audio.play();
    } catch {
      setPlayingId(null);
    }
  };

  // SVG chart coordinates
  const chartW = 720;
  const chartH = 190;
  const padX = 36;
  const padY = 20;
  const innerW = chartW - padX * 2;
  const innerH = chartH - padY * 2;

  const buildPolyline = (values: number[]) => {
    if (values.length === 0) return '';
    if (values.length === 1) {
      const y = padY + innerH - (values[0] / 10) * innerH;
      return `${padX},${y} ${padX + innerW},${y}`;
    }
    return values
      .map((val, idx) => {
        const x = padX + (idx / (values.length - 1)) * innerW;
        const y = padY + innerH - (Math.max(0, Math.min(10, val)) / 10) * innerH;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  };

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-widest text-[#f5cfb6] uppercase">Evolução</p>
          <h1 className="font-editorial mt-1 text-3xl text-[#f7f3ee]">
            Histórico, consistência e maestria
          </h1>
          <p className="mt-1 text-xs text-[#f7f3ee]/65">
            Acompanhamento longitudinal das tentativas locais e sincronizadas.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="mg-card-subtle rounded-2xl px-4 py-3">
            <div className="text-[11px] text-[#f7f3ee]/60">Tentativas registradas</div>
            <div className="tabular-nums text-xl font-extrabold text-[#f7f3ee]">
              {attempts.length}
            </div>
          </div>
          <div className="mg-card-subtle rounded-2xl px-4 py-3">
            <div className="text-[11px] text-[#f7f3ee]/60">Média geral</div>
            <div className="tabular-nums text-xl font-extrabold text-[#f5cfb6]">
              {avgOverall !== null ? avgOverall.toFixed(1) : '—'}
            </div>
          </div>
          <div className="mg-card-subtle rounded-2xl px-4 py-3">
            <div className="text-[11px] text-[#f7f3ee]/60">Exercícios únicos</div>
            <div className="tabular-nums text-xl font-extrabold text-[#f7f3ee]">
              {new Set(attempts.map((a) => a.exerciseId)).size} / {totalCatalogExercises}
            </div>
          </div>
        </div>
      </header>

      {/* Trend Chart */}
      <section className="mg-card rounded-[1.5rem] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-[#d48655]" />
            <h2 className="text-xs font-bold tracking-widest text-[#f5cfb6] uppercase">
              Curva recente · Nota geral, IES e IRL
            </h2>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-[#f7f3ee]/70">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-4 rounded-sm bg-[#d48655]" />
              Nota geral
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-4 rounded-sm bg-[#7ec8e3]" />
              IES (Fluxo)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-4 rounded-sm bg-[#a7e3b2]" />
              IRL (Relaxamento)
            </span>
          </div>
        </div>

        {recentChronological.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-white/10 bg-[#071020]/60 p-8 text-center">
            <p className="text-sm text-[#f7f3ee]/75">
              Nenhuma gravação registrada ainda. Realize sua primeira tentativa no painel de Treino para visualizar sua evolução.
            </p>
            <button
              type="button"
              onClick={() => onJumpToExercise(1, 'b1-001')}
              className="mg-btn-press mt-4 rounded-xl bg-[#d48655] px-4 py-2 text-xs font-bold text-[#1a0d06]"
            >
              Iniciar no Bloco 1
            </button>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <svg viewBox={`0 0 ${chartW} ${chartH}`} className="h-48 w-full min-w-[460px]">
              {[2, 4, 6, 8, 10].map((tick) => {
                const y = padY + innerH - (tick / 10) * innerH;
                return (
                  <g key={tick}>
                    <line
                      x1={padX}
                      y1={y}
                      x2={chartW - padX}
                      y2={y}
                      stroke="rgba(255,255,255,0.08)"
                      strokeDasharray="3 3"
                    />
                    <text
                      x={10}
                      y={y + 4}
                      fill="rgba(247,243,238,0.45)"
                      fontSize="10"
                      className="tabular-nums"
                    >
                      {tick}
                    </text>
                  </g>
                );
              })}

              <polyline
                fill="none"
                stroke="#7ec8e3"
                strokeWidth="2"
                points={buildPolyline(
                  recentChronological.map((a) => a.evaluation.mainMetrics.IES.score)
                )}
              />
              <polyline
                fill="none"
                stroke="#a7e3b2"
                strokeWidth="2"
                points={buildPolyline(
                  recentChronological.map((a) => a.evaluation.mainMetrics.IRL.score)
                )}
              />
              <polyline
                fill="none"
                stroke="#d48655"
                strokeWidth="3"
                points={buildPolyline(
                  recentChronological.map((a) => a.evaluation.overallScore)
                )}
              />
            </svg>
          </div>
        )}
      </section>

      {/* Bloco 1 & Bloco 3 Special Progression */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="mg-card-subtle rounded-[1.5rem] p-5 space-y-3">
          <h3 className="text-xs font-bold tracking-widest text-[#f5cfb6] uppercase">
            Bloco 1 · Últimos {BLOCK1_MAX_RECENT_RESULTS} resultados por nível (IES &amp; IRL &gt; 8,5)
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {b1Levels.map((lv) => (
              <div
                key={lv.level}
                className="rounded-xl border border-white/10 bg-[#071020]/65 p-3 text-xs"
              >
                <div className="flex items-center justify-between font-bold text-[#f7f3ee]">
                  <span>{lv.level}</span>
                  {lv.dominated && <Award className="h-4 w-4 text-[#d48655]" />}
                </div>
                <div className="mt-1 tabular-nums text-[#f7f3ee]/75">
                  {lv.attemptsCount > 0
                    ? `${lv.attemptsCount}/${BLOCK1_MAX_RECENT_RESULTS} · Média ${lv.avgOverall?.toFixed(1)} · IES ${lv.avgIes?.toFixed(1)} · IRL ${lv.avgIrl?.toFixed(1)}`
                    : 'Sem sessões neste nível'}
                </div>
                {lv.attemptsCount > 0 && (
                  <div className="mt-0.5 tabular-nums text-[11px] text-[#f7f3ee]/55">
                    CET {lv.avgCet?.toFixed(1)} · EAC {lv.avgEac?.toFixed(1)} · FTR {lv.avgFtr?.toFixed(1)}
                  </div>
                )}
              </div>
            ))}
          </div>
          {b1Recent.count > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#071020]/65 px-3.5 py-2.5 text-xs tabular-nums">
              <span className="font-semibold text-[#f5cfb6]">
                Médias gerais ({b1Recent.count}/{BLOCK1_MAX_RECENT_RESULTS} últimas): {b1Recent.avgOverall?.toFixed(1)}
              </span>
              <span className="text-[#f7f3ee]/75">
                IES {b1Recent.criteriaAverages.IES?.toFixed(1)} · CET {b1Recent.criteriaAverages.CET?.toFixed(1)} · IRL {b1Recent.criteriaAverages.IRL?.toFixed(1)} · EAC {b1Recent.criteriaAverages.EAC?.toFixed(1)} · FTR {b1Recent.criteriaAverages.FTR?.toFixed(1)}
              </span>
            </div>
          )}
        </section>

        <section className="mg-card-subtle rounded-[1.5rem] p-5">
          <h3 className="text-xs font-bold tracking-widest text-[#f5cfb6] uppercase">
            Bloco 3 · Maestria de nível (&gt; 9,0 x3) e expressiva (&gt; 8,5)
          </h3>
          <div className="mt-3 grid grid-cols-3 gap-2.5 text-xs">
            {(['Fácil', 'Médio', 'Difícil'] as const).map((lvl) => (
              <div key={lvl} className="rounded-xl border border-white/10 bg-[#071020]/65 p-3">
                <div className="font-bold text-[#f7f3ee]">{lvl}</div>
                <div className="mt-1 tabular-nums text-[#f5cfb6]">
                  {b3Mastery.byLevel[lvl].countAbove9}/3 (&gt;9,0)
                </div>
                <div className="mt-0.5 text-[11px] text-[#f7f3ee]/55">
                  {b3Mastery.byLevel[lvl].mastered ? 'Dominado' : 'Em progresso'}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#071020]/65 px-3.5 py-2.5 text-xs">
            <span className="text-[#f7f3ee]/75">
              Estilos &gt; 8,5: Neutro ({b3Mastery.byStyle.neutro.bestScore.toFixed(1)}) ·
              Jornalístico ({b3Mastery.byStyle.jornalistico.bestScore.toFixed(1)}) · Teatral (
              {b3Mastery.byStyle.teatral.bestScore.toFixed(1)})
            </span>
            <span className="font-bold text-[#f5cfb6]">
              {b3Mastery.expressiveMastery ? 'Maestria expressiva' : 'Em aberto'}
            </span>
          </div>
        </section>
      </div>

      {/* Bloco 11 Consolidation Summary */}
      <section className="mg-card-subtle rounded-[1.5rem] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-bold tracking-widest text-[#f5cfb6] uppercase">
            Bloco 11 · Voz grave expressiva por intenção (Consolidação por fase)
          </h3>
          <span className="tabular-nums text-xs text-[#f7f3ee]/70">
            Consolidado = 3+ gravações válidas e média geral ≥ 8,0 (não bloqueante)
          </span>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {[b11Progress.phase1, b11Progress.phase2].map((phaseSum) => (
            <div
              key={phaseSum.phase}
              className="rounded-xl border border-white/10 bg-[#071020]/65 p-3.5 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-[#f7f3ee]">
                <span>{phaseSum.shortLabel}</span>
                <span className="tabular-nums text-[#f5cfb6]">
                  {phaseSum.consolidatedCount}/{phaseSum.totalExercises} consolidados · {phaseSum.recordingsCount} gravações
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-[#d48655] transition-all"
                  style={{ width: `${phaseSum.percentConsolidated}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Blocks Completion Summary */}
      <section className="mg-card-subtle rounded-[1.5rem] p-5">
        <h3 className="text-xs font-bold tracking-widest text-[#f5cfb6] uppercase">
          Cobertura por bloco
        </h3>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[540px] text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-[#f7f3ee]/55">
                <th className="py-2 pr-4 font-semibold">Bloco</th>
                <th className="py-2 pr-4 text-right font-semibold">Exercícios praticados</th>
                <th className="py-2 pr-4 text-right font-semibold">Tentativas</th>
                <th className="py-2 text-right font-semibold">Média</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {blockStats.map((st) => {
                const meta = BLOCKS_META.find((m) => m.number === st.blockNumber);
                return (
                  <tr key={st.blockNumber} className="hover:bg-white/4">
                    <td className="py-2.5 pr-4 font-semibold text-[#f7f3ee]">
                      {meta?.navLabel || `Bloco ${st.blockNumber}`}
                    </td>
                    <td className="tabular-nums py-2.5 pr-4 text-right text-[#f7f3ee]/80">
                      {st.practicedExercises} / {st.totalExercises}
                    </td>
                    <td className="tabular-nums py-2.5 pr-4 text-right text-[#f7f3ee]/80">
                      {st.totalAttempts}
                    </td>
                    <td className="tabular-nums py-2.5 text-right font-bold text-[#f5cfb6]">
                      {st.avgScore !== null ? st.avgScore.toFixed(1) : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Detailed Attempts Log */}
      <section className="mg-card rounded-[1.5rem] p-5 sm:p-6">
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
              <option value={0}>Todos os {catalog.length} blocos</option>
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

        <div className="mt-4 space-y-2.5">
          {filteredAttempts.slice(0, 40).map((rec) => (
            <div
              key={rec.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#071020]/65 p-3.5 text-xs"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-[#f5cfb6]">
                  <span className="font-bold">Bloco {rec.blockNumber}</span>
                  {rec.exerciseCode && (
                    <>
                      <span className="text-white/30">·</span>
                      <span className="font-semibold">{rec.exerciseCode}</span>
                    </>
                  )}
                  <span className="text-white/30">·</span>
                  <span>Parte {rec.part}</span>
                  <span className="text-white/30">·</span>
                  <span>{rec.evaluation.origin}</span>
                  <span className="text-white/30">·</span>
                  <span className="tabular-nums text-[#f7f3ee]/60">
                    {new Date(rec.createdAt).toLocaleString('pt-BR')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onJumpToExercise(rec.blockNumber, rec.exerciseId)}
                  className="mt-1 text-left text-sm font-semibold text-[#f7f3ee] hover:text-[#f5cfb6]"
                >
                  {rec.exerciseTitle}
                  {rec.excerptTitle ? ` — ${rec.excerptTitle}` : ''}
                </button>
                {rec.phase && (
                  <p className="mt-0.5 text-[11px] text-[#f7f3ee]/60">{rec.phase}</p>
                )}
              </div>

              <div className="flex items-center gap-3">
                <span className="tabular-nums text-base font-extrabold text-[#f5cfb6]">
                  {rec.evaluation.overallScore.toFixed(1)}
                </span>
                <button
                  type="button"
                  onClick={() => playAudio(rec)}
                  className="mg-btn-press inline-flex items-center gap-1 rounded-xl border border-white/12 bg-white/5 px-3 py-1.5 font-semibold text-[#f7f3ee] hover:bg-white/10"
                >
                  <Play className="h-3 w-3" />
                  <span>{playingId === rec.id ? 'Tocando' : 'Ouvir'}</span>
                </button>
                {canUseAi && rec.evaluation.origin !== 'Analisado por IA' && (
                  <button
                    type="button"
                    disabled={isRetryingAi}
                    onClick={() => onRetryAiAnalysis(rec)}
                    className="mg-btn-press inline-flex items-center gap-1 rounded-xl border border-[#d48655]/45 bg-[#d48655]/15 px-3 py-1.5 font-semibold text-[#f5cfb6] hover:bg-[#d48655]/25 disabled:opacity-50"
                  >
                    <RefreshCw className={`h-3 w-3 ${isRetryingAi ? 'animate-spin' : ''}`} />
                    <span>IA</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
