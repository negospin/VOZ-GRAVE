import React from 'react';
import { Award, BookOpen, CheckCircle2, Layers, Wind } from 'lucide-react';
import type {
  AttemptRecord,
  Block11NarrativeExcerpt,
  Block11Phase,
  CatalogBlock,
  ExerciseItem,
} from '../types/training';
import { computeBlock11Progress } from '../lib/progress';

interface Block11PanelProps {
  block11Catalog: CatalogBlock;
  exercise: ExerciseItem;
  attempts: AttemptRecord[];
  selectedPhase: Block11Phase;
  onSelectPhase: (phase: Block11Phase) => void;
  selectedExcerptId: string;
  onSelectExcerptId: (excerptId: string) => void;
  activeExcerpt: Block11NarrativeExcerpt | null;
}

export const Block11Panel: React.FC<Block11PanelProps> = ({
  block11Catalog,
  exercise,
  attempts,
  selectedPhase,
  onSelectPhase,
  selectedExcerptId,
  onSelectExcerptId,
  activeExcerpt,
}) => {
  const progress = computeBlock11Progress(attempts, block11Catalog);
  const currentStats = progress.byExerciseId[exercise.id];
  const latestForExercise = attempts
    .filter((a) => a.blockNumber === 11 && a.exerciseId === exercise.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];

  const latestResp =
    latestForExercise?.evaluation.respiratoryControl ||
    (currentStats?.avgRespiratory !== null && currentStats?.avgRespiratory !== undefined
      ? {
          label: 'Controle respiratório e resistência',
          score: currentStats.avgRespiratory,
          comment: 'Média de sustentação respiratória registrada neste exercício.',
        }
      : null);

  return (
    <div className="space-y-4">
      {/* Phase Selector (Always unlocked free mode) */}
      <section className="mg-card-subtle rounded-[1.4rem] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[#f5cfb6] uppercase">
            <Layers className="h-3.5 w-3.5 text-[#d48655]" />
            <span>Seleção de fase · Modo livre</span>
          </div>
          <span className="text-[11px] text-[#f7f3ee]/65">
            Ambas as fases liberadas para escolha e repetição sem bloqueios
          </span>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {([
            {
              phase: 'Fase 1 · Fundamentos expressivos' as const,
              desc: 'Exercícios básicos (11.1 a 11.9) · Frases curtas e intenções vocais',
              summary: progress.phase1,
            },
            {
              phase: 'Fase 2 · Sustentação narrativa' as const,
              desc: 'Exercícios avançados (11.10 a 11.17) · 5 trechos longos com beats',
              summary: progress.phase2,
            },
          ]).map((item) => {
            const active = selectedPhase === item.phase;
            return (
              <button
                key={item.phase}
                type="button"
                onClick={() => onSelectPhase(item.phase)}
                className={`mg-btn-press flex flex-col justify-between rounded-2xl border p-3.5 text-left ${
                  active
                    ? 'border-[#d48655] bg-[#d48655]/16'
                    : 'border-white/10 bg-[#071020]/60 hover:border-white/25 hover:bg-white/5'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#f5cfb6]">{item.phase}</span>
                  <span className="tabular-nums text-[11px] font-semibold text-[#f7f3ee]/75">
                    {item.summary.consolidatedCount}/{item.summary.totalExercises} consolidados
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#f7f3ee]/70">{item.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Progress & Consolidation Dashboard (Fase 1 & Fase 2 separate bars + Current Exercise + Respiratory Indicator) */}
      <section className="mg-card-subtle rounded-[1.4rem] p-4 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold tracking-wider text-[#f5cfb6]/90 uppercase">
            Progressão e consolidação do Bloco 11
          </span>
          <span className="text-[11px] text-[#f7f3ee]/60">
            Consolidação: mínimo 3 gravações válidas e média geral ≥ 8,0 (não bloqueia novas tentativas)
          </span>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {[progress.phase1, progress.phase2].map((ph) => (
            <div
              key={ph.phase}
              className="rounded-xl border border-white/10 bg-[#071020]/70 p-3.5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#f7f3ee]">{ph.shortLabel}</span>
                <span className="tabular-nums font-bold text-[#f5cfb6]">
                  {ph.consolidatedCount}/{ph.totalExercises} consolidados
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-[#d48655] transition-all duration-300"
                  style={{ width: `${ph.percentConsolidated}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] tabular-nums text-[#f7f3ee]/65">
                <span>{ph.recordingsCount} gravações registradas</span>
                <span>{ph.percentConsolidated}% da fase consolidada</span>
              </div>
            </div>
          ))}
        </div>

        {/* Current Exercise Progress + Complementary Respiratory Indicator */}
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-[#060e1c]/80 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#f5cfb6]">
                Exercício atual · {exercise.code} — {exercise.title}
              </span>
              {currentStats?.consolidated ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300">
                  <Award className="h-3.5 w-3.5" />
                  <span>Consolidado</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] text-[#f7f3ee]/60">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#d48655]" />
                  <span>Livre para prática</span>
                </span>
              )}
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] tabular-nums text-[#f7f3ee]/75">
              <span>Gravações: {currentStats?.recordingsCount ?? 0}</span>
              <span className="text-white/30">·</span>
              <span>
                Média geral:{' '}
                {currentStats?.avgOverall !== null && currentStats?.avgOverall !== undefined
                  ? `${currentStats.avgOverall.toFixed(1)}/10`
                  : '—'}
              </span>
              {currentStats && currentStats.pendingAiCount > 0 && (
                <>
                  <span className="text-white/30">·</span>
                  <span className="text-amber-200">
                    {currentStats.pendingAiCount} pendente(s) de IA
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-[#d48655]/25 bg-[#060e1c]/80 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#f5cfb6]">
                <Wind className="h-3.5 w-3.5 text-[#d48655]" />
                <span>Controle respiratório e resistência</span>
              </div>
              <span className="tabular-nums text-sm font-extrabold text-[#f7f3ee]">
                {latestResp ? `${latestResp.score.toFixed(1)}/10` : '—'}
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-snug text-[#f7f3ee]/70">
              {latestResp
                ? latestResp.comment
                : 'Indicador complementar: acompanha a sustentação da voz e a capacidade de manter o fluxo até o fim do texto.'}
            </p>
          </div>
        </div>
      </section>

      {/* Phase 2 Narrative Excerpt Selector (5 trechos + optional L-cluster excerpt on 11.10) */}
      {exercise.excerpts && exercise.excerpts.length > 0 && (
        <section className="mg-card-subtle rounded-[1.4rem] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[#f5cfb6] uppercase">
              <BookOpen className="h-3.5 w-3.5 text-[#d48655]" />
              <span>Trechos narrativos ({exercise.excerpts.length})</span>
            </div>
            <span className="text-[11px] text-[#f7f3ee]/65">
              Escolha o trecho longo para leitura sustentada (Parte A: abertura · Parte B: texto integral)
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {exercise.excerpts.map((exc) => {
              const active = exc.id === selectedExcerptId;
              return (
                <button
                  key={exc.id}
                  type="button"
                  onClick={() => onSelectExcerptId(exc.id)}
                  className={`mg-btn-press rounded-xl px-3 py-2 text-left text-xs font-semibold ${
                    active
                      ? 'bg-[#d48655] text-[#1a0d06]'
                      : 'border border-white/12 bg-[#071020]/65 text-[#f7f3ee]/85 hover:bg-white/10'
                  }`}
                >
                  {exc.isOptional ? 'Trecho opcional (BL/FL/CL)' : `Trecho ${exc.index}`}
                </button>
              );
            })}
          </div>

          {activeExcerpt && (
            <div className="rounded-xl border border-white/10 bg-[#071020]/70 p-3.5 space-y-2.5 text-xs">
              <div className="font-bold text-[#f5cfb6]">{activeExcerpt.title}</div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <div className="text-[11px] font-semibold text-[#f7f3ee]/60 uppercase">
                    Unidades de sentido (Beats)
                  </div>
                  <ul className="mt-1 space-y-0.5 text-[11px] leading-snug text-[#f7f3ee]/85">
                    {activeExcerpt.beats.map((b, i) => (
                      <li key={i}>• {b}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <div>
                    <div className="text-[11px] font-semibold text-[#f7f3ee]/60 uppercase">
                      Palavras-chave de ênfase
                    </div>
                    <p className="mt-0.5 text-[11px] font-medium text-[#f5cfb6]">
                      {activeExcerpt.emphasisWords.join(' · ')}
                    </p>
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-[#f7f3ee]/60 uppercase">
                      Alvos articulatórios
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#f7f3ee]/85">
                      {activeExcerpt.articulatoryTargets.join(' · ')}
                    </p>
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-[#f7f3ee]/60 uppercase">
                      Observação de interpretação
                    </div>
                    <p className="mt-0.5 text-[11px] leading-snug text-[#f7f3ee]/80">
                      {activeExcerpt.interpretationNotes}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
