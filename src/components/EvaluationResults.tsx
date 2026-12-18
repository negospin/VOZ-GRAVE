import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Play,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Cpu,
  Clock,
} from 'lucide-react';
import type { AttemptRecord, MainMetricKey } from '../types/training';
import { MANDATORY_SAFETY_NOTICES } from '../data/blocksMeta';
import { getLocalAudioBlob } from '../lib/storage';
import {
  BLOCK1_MAX_RECENT_RESULTS,
  computeBlock1ExerciseRecentSummary,
} from '../lib/progress';
import { BLOCK11_CRITERIA_META, BLOCK11_RESPIRATORY_META } from '../lib/criteriaEngine';

interface EvaluationResultsProps {
  attempt: AttemptRecord;
  previousAttempts: AttemptRecord[];
  allAttempts?: AttemptRecord[];
  isRetryingAi: boolean;
  canUseAi: boolean;
  onRetryAiAnalysis: (attempt: AttemptRecord) => void;
}

const MAIN_KEYS: MainMetricKey[] = ['IES', 'CET', 'IRL', 'EAC', 'FTR'];

export const EvaluationResults: React.FC<EvaluationResultsProps> = ({
  attempt,
  previousAttempts,
  allAttempts,
  isRetryingAi,
  canUseAi,
  onRetryAiAnalysis,
}) => {
  const [showAllCriteria, setShowAllCriteria] = useState(false);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const ev = attempt.evaluation;
  const b1ExerciseRecent =
    attempt.blockNumber === 1
      ? computeBlock1ExerciseRecentSummary(
          allAttempts && allAttempts.length > 0 ? allAttempts : [attempt],
          attempt.exerciseId,
          BLOCK1_MAX_RECENT_RESULTS
        )
      : null;

  const playSessionAudio = async (rec: AttemptRecord) => {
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

  const originLabel =
    ev.origin === 'Analisado por IA'
      ? 'Análise por IA'
      : ev.origin === 'Aguardando análise IA'
      ? 'Estimativa local exibida'
      : 'Análise local';

  return (
    <div className="space-y-5">
      {/* Main Result Header Card */}
      <section className="mg-card rounded-[1.5rem] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#f5cfb6]">
              {ev.origin === 'Analisado por IA' ? (
                <Sparkles className="h-3.5 w-3.5 text-[#d48655]" />
              ) : ev.origin === 'Aguardando análise IA' ? (
                <Clock className="h-3.5 w-3.5 text-[#f5cfb6]" />
              ) : (
                <Cpu className="h-3.5 w-3.5 text-[#d48655]" />
              )}
              <span>{ev.origin}</span>
              <span className="text-white/30">·</span>
              <span className="text-[#f7f3ee]/70">{originLabel}</span>
              <span className="text-white/30">·</span>
              <span className="text-[#f7f3ee]/70">Confiabilidade: {ev.reliability}</span>
            </div>
            <h3 className="font-editorial mt-2 text-2xl text-[#f7f3ee]">
              Resultado da tentativa
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#f7f3ee]/65">{ev.reliabilityNote}</p>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            <div className="rounded-2xl border border-[#d48655]/35 bg-[#d48655]/12 px-5 py-3 text-right">
              <div className="text-[11px] font-semibold tracking-wider text-[#f5cfb6]/80 uppercase">
                Nota geral
              </div>
              <div className="tabular-nums text-3xl font-extrabold text-[#f5cfb6]">
                {ev.overallScore.toFixed(1)}
                <span className="text-sm font-medium text-[#f7f3ee]/50">/10</span>
              </div>
            </div>
            {ev.appliedWeights && (
              <div className="tabular-nums text-[10px] text-[#f7f3ee]/55 text-right">
                Pesos: IES {Math.round(ev.appliedWeights.IES * 100)}% · CET{' '}
                {Math.round(ev.appliedWeights.CET * 100)}% · IRL{' '}
                {Math.round(ev.appliedWeights.IRL * 100)}% · EAC{' '}
                {Math.round(ev.appliedWeights.EAC * 100)}% · FTR{' '}
                {Math.round(ev.appliedWeights.FTR * 100)}%
              </div>
            )}
          </div>
        </div>

        {/* AI Error / Retry Banner if AI failed or pending */}
        {(ev.errorMessage || ev.origin !== 'Analisado por IA') && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#071020]/70 px-4 py-3 text-xs">
            <span className="text-[#f7f3ee]/80">
              {ev.errorMessage
                ? ev.errorMessage
                : ev.origin === 'Aguardando análise IA'
                ? 'Os resultados abaixo já são a estimativa local imediata do seu áudio e serão substituídos assim que a análise por IA concluir.'
                : 'Resultado gerado por estimativa local do sinal no dispositivo.'}
            </span>
            {canUseAi && (
              <button
                type="button"
                disabled={isRetryingAi}
                onClick={() => onRetryAiAnalysis(attempt)}
                className="mg-btn-press inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border border-[#d48655]/45 bg-[#d48655]/18 px-3 py-1.5 font-semibold text-[#f5cfb6] hover:bg-[#d48655]/30 disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isRetryingAi ? 'animate-spin' : ''}`} />
                <span>{isRetryingAi ? 'Analisando...' : 'Analisar com IA'}</span>
              </button>
            )}
          </div>
        )}

        {/* Coach feedback */}
        <p className="mt-4 text-sm leading-relaxed text-[#f7f3ee]/90">{ev.feedback}</p>

        {/* Block 1 Structured Technical Synthesis + Overall Recommended Action */}
        {(ev.overallRecommendedAction ||
          ev.strengths?.length ||
          ev.priorityImprovements?.length ||
          ev.criteriaRelations ||
          ev.nextAttemptGuidance) && (
          <div className="mt-4 space-y-3 rounded-2xl border border-[#d48655]/25 bg-[#071020]/70 p-4">
            {ev.overallRecommendedAction && (
              <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-100">
                <span className="font-bold text-amber-200">Principal ação recomendada geral: </span>
                {ev.overallRecommendedAction}
              </div>
            )}

            {(ev.strengths?.length || ev.priorityImprovements?.length) && (
              <div className="grid gap-3 sm:grid-cols-2">
                {ev.strengths && ev.strengths.length > 0 && (
                  <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/8 p-3">
                    <h4 className="text-[11px] font-bold tracking-wider text-emerald-200 uppercase">
                      Pontos fortes
                    </h4>
                    <ul className="mt-1.5 space-y-1 text-xs leading-snug text-[#f7f3ee]/85">
                      {ev.strengths.map((item, idx) => (
                        <li key={idx}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {ev.priorityImprovements && ev.priorityImprovements.length > 0 && (
                  <div className="rounded-xl border border-amber-400/20 bg-amber-500/8 p-3">
                    <h4 className="text-[11px] font-bold tracking-wider text-amber-200 uppercase">
                      Pontos prioritários de melhoria
                    </h4>
                    <ul className="mt-1.5 space-y-1 text-xs leading-snug text-[#f7f3ee]/85">
                      {ev.priorityImprovements.map((item, idx) => (
                        <li key={idx}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {ev.criteriaRelations && (
              <div className="rounded-xl border border-white/10 bg-[#060e1c]/70 p-3 text-xs leading-relaxed text-[#f7f3ee]/80">
                <span className="font-bold text-[#f5cfb6]">Relações entre critérios: </span>
                {ev.criteriaRelations}
              </div>
            )}

            {ev.nextAttemptGuidance && (
              <div className="rounded-xl border border-[#d48655]/35 bg-[#d48655]/10 p-3 text-xs leading-relaxed text-[#f5cfb6]">
                <span className="font-bold">Próxima tentativa: </span>
                <span className="text-[#f7f3ee]/90">{ev.nextAttemptGuidance}</span>
              </div>
            )}
          </div>
        )}

        {/* F0 & Acoustic Signal Summary */}
        {ev.signalStats && (
          <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl border border-white/10 bg-[#060e1c]/80 p-4 sm:grid-cols-4">
            <div>
              <div className="text-[11px] text-[#f7f3ee]/55">Duração captada</div>
              <div className="tabular-nums text-base font-bold text-[#f7f3ee]">
                {ev.signalStats.durationSec.toFixed(1)}s
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#f7f3ee]/55">F0 observado (média)</div>
              <div className="tabular-nums text-base font-bold text-[#f5cfb6]">
                {ev.signalStats.f0MeanHz ? `${Math.round(ev.signalStats.f0MeanHz)} Hz` : 'Não periódico'}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#f7f3ee]/55">Faixa de F0 (mín–máx)</div>
              <div className="tabular-nums text-base font-bold text-[#f7f3ee]">
                {ev.signalStats.f0MinHz && ev.signalStats.f0MaxHz
                  ? `${Math.round(ev.signalStats.f0MinHz)}–${Math.round(ev.signalStats.f0MaxHz)} Hz`
                  : '—'}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#f7f3ee]/55">Energia grave (&lt;300 Hz)</div>
              <div className="tabular-nums text-base font-bold text-[#f7f3ee]">
                {Math.round(ev.signalStats.lowFreqRatio * 100)}%
              </div>
            </div>
          </div>
        )}

        {/* Block 11: 5 Main Expressive Criteria + Complementary Respiratory Indicator */}
        {attempt.blockNumber === 11 ? (
          <div className="mt-6 space-y-4">
            <div>
              <h4 className="text-xs font-bold tracking-widest text-[#f5cfb6]/80 uppercase">
                Cinco critérios principais do Bloco 11
              </h4>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {(ev.block11Criteria && ev.block11Criteria.length === 5
                  ? ev.block11Criteria
                  : [
                      {
                        ...BLOCK11_CRITERIA_META[0],
                        score: ev.mainMetrics.CET.score,
                        comment: ev.mainMetrics.CET.comment,
                      },
                      {
                        ...BLOCK11_CRITERIA_META[1],
                        score: ev.mainMetrics.FTR.score,
                        comment: ev.mainMetrics.FTR.comment,
                      },
                      {
                        ...BLOCK11_CRITERIA_META[2],
                        score: ev.mainMetrics.IES.score,
                        comment: ev.mainMetrics.IES.comment,
                      },
                      {
                        ...BLOCK11_CRITERIA_META[3],
                        score: ev.mainMetrics.EAC.score,
                        comment: ev.mainMetrics.EAC.comment,
                      },
                      {
                        ...BLOCK11_CRITERIA_META[4],
                        score: ev.mainMetrics.IRL.score,
                        comment: ev.mainMetrics.IRL.comment,
                      },
                    ]
                ).map((crit) => {
                  const pct = Math.min(100, Math.max(0, crit.score * 10));
                  return (
                    <div
                      key={crit.key}
                      className="mg-card-subtle flex flex-col justify-between rounded-2xl p-3.5"
                    >
                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-xs font-bold text-[#f5cfb6]">{crit.label}</span>
                          <span className="tabular-nums text-lg font-extrabold text-[#f7f3ee]">
                            {crit.score.toFixed(1)}
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full bg-[#d48655]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <p className="mt-2 text-[10px] leading-snug text-[#f7f3ee]/60">
                          {crit.description}
                        </p>
                      </div>
                      <p className="mt-2 text-[11px] leading-snug text-[#f7f3ee]/80">
                        {crit.comment}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-[#d48655]/30 bg-[#071020]/75 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-bold tracking-wider text-[#f5cfb6] uppercase">
                    Indicador complementar
                  </div>
                  <div className="text-sm font-bold text-[#f7f3ee]">
                    {ev.respiratoryControl?.label || BLOCK11_RESPIRATORY_META.label}
                  </div>
                </div>
                <div className="tabular-nums text-2xl font-extrabold text-[#f5cfb6]">
                  {(
                    ev.respiratoryControl?.score ??
                    ev.additionalCriteria.find((c) => c.name === 'Respiração')?.score ??
                    ev.overallScore
                  ).toFixed(1)}
                  <span className="text-xs font-medium text-[#f7f3ee]/50">/10</span>
                </div>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#f7f3ee]/80">
                {ev.respiratoryControl?.comment || BLOCK11_RESPIRATORY_META.description}
              </p>
            </div>
          </div>
        ) : (
          /* 5 Main Metrics for Blocks 1-10 */
          <div className="mt-6">
            <h4 className="text-xs font-bold tracking-widest text-[#f5cfb6]/80 uppercase">
              Cinco métricas principais
            </h4>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {MAIN_KEYS.map((key) => {
                const m = ev.mainMetrics[key];
                const pct = Math.min(100, Math.max(0, m.score * 10));
                return (
                  <div
                    key={key}
                    className="mg-card-subtle flex flex-col justify-between rounded-2xl p-3.5"
                  >
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs font-bold text-[#f5cfb6]">{key}</span>
                        <span className="tabular-nums text-lg font-extrabold text-[#f7f3ee]">
                          {m.score.toFixed(1)}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-[#d48655]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="mt-2 text-[11px] font-medium text-[#f7f3ee]/80">
                        {m.label.replace(`${key} · `, '')}
                      </div>
                    </div>
                    <div className="mt-2 space-y-1">
                      <p className="text-[11px] leading-snug text-[#f7f3ee]/70">{m.comment}</p>
                      {m.audibleEvidence && (
                        <p className="text-[10px] leading-snug text-[#f7f3ee]/55">
                          <span className="font-semibold text-[#f5cfb6]/80">Evidência:</span>{' '}
                          {m.audibleEvidence}
                        </p>
                      )}
                      {m.recommendedAction && (
                        <p className="text-[10px] leading-snug text-amber-200/85">
                          <span className="font-semibold">Ação:</span> {m.recommendedAction}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Unique contextual legacy criteria if any */}
        {ev.legacyUniqueCriteria && ev.legacyUniqueCriteria.length > 0 && (
          <div className="mt-5">
            <h4 className="text-xs font-bold tracking-widest text-[#f5cfb6]/80 uppercase">
              Critérios específicos da trilha
            </h4>
            <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {ev.legacyUniqueCriteria.map((c) => (
                <div key={c.name} className="mg-card-subtle rounded-xl p-3">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-[#f7f3ee]">{c.name}</span>
                    <span className="tabular-nums text-[#f5cfb6]">{c.score.toFixed(1)}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#f7f3ee]/60">{c.comment}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Transcription & Word Diffs (when available from AI) */}
        {(ev.transcription || (ev.wordDiffs && ev.wordDiffs.length > 0)) && (
          <div className="mt-5 rounded-2xl border border-white/10 bg-[#060e1c]/80 p-4">
            <h4 className="text-xs font-bold tracking-widest text-[#f5cfb6]/80 uppercase">
              Transcrição e comparação de palavras
            </h4>
            {ev.transcription && (
              <p className="font-editorial mt-2 text-base leading-relaxed text-[#f7f3ee]/90">
                “{ev.transcription}”
              </p>
            )}
            {ev.wordDiffs && ev.wordDiffs.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                {ev.wordDiffs.map((wd, idx) => (
                  <span
                    key={idx}
                    className={`rounded-lg border px-2 py-1 ${
                      wd.status === 'ok'
                        ? 'border-emerald-400/25 bg-emerald-500/10 text-emerald-200'
                        : wd.status === 'omitida'
                        ? 'border-amber-400/30 bg-amber-500/10 text-amber-200'
                        : 'border-rose-400/30 bg-rose-500/10 text-rose-200'
                    }`}
                  >
                    {wd.status === 'ok'
                      ? wd.expected
                      : wd.status === 'omitida'
                      ? `Omitida: ${wd.expected}`
                      : wd.status === 'extra'
                      ? `Extra: ${wd.actual}`
                      : `${wd.expected} → ${wd.actual}`}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Toggle 18 Additional Criteria */}
        <div className="mt-5 border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={() => setShowAllCriteria((v) => !v)}
            className="mg-btn-press flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/4 px-4 py-2.5 text-left text-xs font-semibold text-[#f5cfb6] hover:bg-white/8"
          >
            <span>Dezoito critérios adicionais de avaliação ({ev.additionalCriteria.length})</span>
            {showAllCriteria ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>

          {showAllCriteria && (
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {ev.additionalCriteria.map((c) => {
                const hist =
                  attempt.blockNumber === 1 && b1ExerciseRecent
                    ? b1ExerciseRecent.additionalCriteriaHistory[c.name]
                    : undefined;
                return (
                  <div
                    key={c.name}
                    className={`mg-card-subtle rounded-xl p-3 ${
                      c.isContextualPriority ? 'border-[#d48655]/45' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#f7f3ee]">
                        {c.name}
                        {c.isContextualPriority ? ' · foco' : ''}
                      </span>
                      <span className="tabular-nums text-xs font-bold text-[#f5cfb6]">
                        {c.score.toFixed(1)}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-[#f7f3ee]/70">{c.comment}</p>
                    {c.audibleEvidence && (
                      <p className="mt-1 text-[10px] leading-snug text-[#f7f3ee]/55">
                        <span className="font-semibold text-[#f5cfb6]/80">Evidência:</span>{' '}
                        {c.audibleEvidence}
                      </p>
                    )}
                    {c.recommendedAction && (
                      <p className="mt-0.5 text-[10px] leading-snug text-amber-200/85">
                        <span className="font-semibold">Ação:</span> {c.recommendedAction}
                      </p>
                    )}
                    {hist && hist.scores.length > 0 && (
                      <div className="mt-2 border-t border-white/8 pt-1.5 text-[10px] tabular-nums">
                        <div className="flex items-center justify-between text-[#f5cfb6]/85 font-semibold">
                          <span>Média ({hist.scores.length}/{BLOCK1_MAX_RECENT_RESULTS})</span>
                          <span>{hist.avg.toFixed(1)}</span>
                        </div>
                        <div className="mt-1 flex flex-wrap gap-1">
                          {hist.scores.map((sc, i) => (
                            <span
                              key={i}
                              className={`rounded px-1 py-0.5 ${
                                i === hist.scores.length - 1
                                  ? 'bg-[#d48655]/25 font-bold text-[#f5cfb6]'
                                  : 'bg-white/6 text-[#f7f3ee]/70'
                              }`}
                            >
                              {sc.toFixed(1)}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Block 1: up to 13 recent results for each criterion and overall average of the SAME exercise */}
      {b1ExerciseRecent && b1ExerciseRecent.count > 0 && (
        <section className="mg-card-subtle rounded-[1.4rem] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-xs font-bold tracking-widest text-[#f5cfb6]/85 uppercase">
                Bloco 1 · Últimos {BLOCK1_MAX_RECENT_RESULTS} resultados neste exercício (por critério e média)
              </h4>
              <p className="mt-0.5 text-[11px] text-[#f7f3ee]/60">
                {attempt.exerciseTitle} · Exibindo {b1ExerciseRecent.count} de até{' '}
                {BLOCK1_MAX_RECENT_RESULTS} resultados mais recentes deste mesmo exercício (ordem cronológica nos cartões).
              </p>
            </div>
            <div className="rounded-xl border border-[#d48655]/35 bg-[#d48655]/12 px-3 py-1.5 text-xs tabular-nums font-bold text-[#f5cfb6]">
              Média ({b1ExerciseRecent.count}/{BLOCK1_MAX_RECENT_RESULTS}):{' '}
              {b1ExerciseRecent.avgOverall?.toFixed(1)}/10
            </div>
          </div>

          {/* 13 recent results per criterion & overall average */}
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {/* Overall Average card */}
            <div className="rounded-xl border border-[#d48655]/35 bg-[#d48655]/10 p-3">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[11px] font-bold tracking-wider text-[#f5cfb6] uppercase">
                  Média do exercício
                </span>
                <span className="tabular-nums text-base font-extrabold text-[#f5cfb6]">
                  {b1ExerciseRecent.avgOverall?.toFixed(1)}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-1 tabular-nums text-[11px]">
                {b1ExerciseRecent.overallScores.map((sc, i) => (
                  <span
                    key={i}
                    title={`Resultado ${i + 1}`}
                    className={`rounded px-1.5 py-0.5 ${
                      i === b1ExerciseRecent.overallScores.length - 1
                        ? 'border border-[#d48655]/50 bg-[#d48655]/25 font-bold text-[#f5cfb6]'
                        : 'bg-[#071020]/70 text-[#f7f3ee]/80'
                    }`}
                  >
                    {sc.toFixed(1)}
                  </span>
                ))}
              </div>
            </div>

            {MAIN_KEYS.map((key) => {
              const series = b1ExerciseRecent.criteriaHistory[key];
              return (
                <div
                  key={key}
                  className="rounded-xl border border-white/10 bg-[#071020]/70 p-3"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[11px] font-bold tracking-wider text-[#f5cfb6]/90 uppercase">
                      {key} · Média ({series.length}/{BLOCK1_MAX_RECENT_RESULTS})
                    </span>
                    <span className="tabular-nums text-base font-extrabold text-[#f7f3ee]">
                      {b1ExerciseRecent.criteriaAverages[key]?.toFixed(1)}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1 tabular-nums text-[11px]">
                    {series.map((sc, i) => (
                      <span
                        key={i}
                        title={`${key} · Resultado ${i + 1}`}
                        className={`rounded px-1.5 py-0.5 ${
                          i === series.length - 1
                            ? 'border border-[#d48655]/45 bg-[#d48655]/20 font-bold text-[#f5cfb6]'
                            : 'bg-white/6 text-[#f7f3ee]/80'
                        }`}
                      >
                        {sc.toFixed(1)}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-[11px] text-[#f7f3ee]/55">
                  <th className="py-2 pr-3 font-semibold">#</th>
                  <th className="py-2 pr-3 font-semibold">Data</th>
                  <th className="py-2 pr-3 font-semibold">Parte</th>
                  <th className="py-2 pr-3 font-semibold">Origem</th>
                  <th className="py-2 px-2 text-right font-semibold text-[#f5cfb6]">Média</th>
                  {MAIN_KEYS.map((k) => (
                    <th key={k} className="py-2 px-2 text-right font-semibold">
                      {k}
                    </th>
                  ))}
                  <th className="py-2 pl-2 text-right font-semibold">Áudio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8 tabular-nums">
                {b1ExerciseRecent.sessions.map((sess, idx) => {
                  const isCurrent = sess.id === attempt.id;
                  return (
                    <tr
                      key={sess.id}
                      className={isCurrent ? 'bg-[#d48655]/10' : 'hover:bg-white/4'}
                    >
                      <td className="py-2 pr-3 text-[#f7f3ee]/55">{idx + 1}</td>
                      <td className="py-2 pr-3 whitespace-nowrap text-[#f7f3ee]/75">
                        {new Date(sess.createdAt).toLocaleDateString('pt-BR')}
                        {isCurrent && (
                          <span className="ml-1.5 text-[10px] font-bold text-[#d48655]">
                            (Atual)
                          </span>
                        )}
                      </td>
                      <td className="py-2 pr-3 text-[#f7f3ee]/80">Parte {sess.part}</td>
                      <td className="py-2 pr-3 text-[#f7f3ee]/65">{sess.evaluation.origin}</td>
                      <td className="py-2 px-2 text-right font-bold text-[#f5cfb6]">
                        {sess.evaluation.overallScore.toFixed(1)}
                      </td>
                      {MAIN_KEYS.map((k) => (
                        <td key={k} className="py-2 px-2 text-right text-[#f7f3ee]/80">
                          {sess.evaluation.mainMetrics[k].score.toFixed(1)}
                        </td>
                      ))}
                      <td className="py-2 pl-2 text-right">
                        <button
                          type="button"
                          onClick={() => playSessionAudio(sess)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#f5cfb6] hover:text-[#d48655]"
                        >
                          <Play className="h-3 w-3" />
                          <span>{playingId === sess.id ? '...' : 'Ouvir'}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Previous up to 3 sessions comparison */}
      {previousAttempts.length > 0 && (
        <section className="mg-card-subtle rounded-[1.4rem] p-5">
          <h4 className="text-xs font-bold tracking-widest text-[#f5cfb6]/80 uppercase">
            Comparação com sessões anteriores deste exercício (até 3)
          </h4>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {previousAttempts.map((prev) => (
              <div
                key={prev.id}
                className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#071020]/70 p-3.5"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[#f7f3ee]/65">
                    <span>{new Date(prev.createdAt).toLocaleDateString('pt-BR')}</span>
                    <span className="tabular-nums font-bold text-[#f5cfb6]">
                      {prev.evaluation.overallScore.toFixed(1)}/10
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] text-[#f7f3ee]/75">
                    {prev.evaluation.origin} · Parte {prev.part}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-x-2.5 gap-y-1 text-[11px] tabular-nums text-[#f7f3ee]/65">
                    <span>IES {prev.evaluation.mainMetrics.IES.score.toFixed(1)}</span>
                    <span>CET {prev.evaluation.mainMetrics.CET.score.toFixed(1)}</span>
                    <span>IRL {prev.evaluation.mainMetrics.IRL.score.toFixed(1)}</span>
                    <span>EAC {prev.evaluation.mainMetrics.EAC.score.toFixed(1)}</span>
                    <span>FTR {prev.evaluation.mainMetrics.FTR.score.toFixed(1)}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => playSessionAudio(prev)}
                  className="mg-btn-press mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#f5cfb6] hover:text-[#d48655]"
                >
                  <Play className="h-3 w-3" />
                  <span>{playingId === prev.id ? 'Reproduzindo...' : 'Ouvir sessão'}</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Mandatory Safety & Transparency Notice */}
      <footer className="flex items-start gap-2.5 rounded-2xl border border-white/10 bg-[#060e1c]/75 p-4 text-xs leading-relaxed text-[#f7f3ee]/65">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#d48655]" />
        <p>
          {MANDATORY_SAFETY_NOTICES.localSignal} {MANDATORY_SAFETY_NOTICES.tongueAnatomy}{' '}
          {MANDATORY_SAFETY_NOTICES.noMedicalDiagnosis}
        </p>
      </footer>
    </div>
  );
};
