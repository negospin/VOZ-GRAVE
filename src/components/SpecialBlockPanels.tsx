import React, { useEffect, useState } from 'react';
import { CheckSquare, Square, ShieldAlert, Flame, Award, Play, Pause, RotateCcw } from 'lucide-react';
import type { AttemptRecord, ExerciseItem } from '../types/training';
import {
  BLOCK3_STYLES,
  BLOCK4_5_MODES,
  LARYNGEAL_MASSAGE_STEPS,
  MANDATORY_SAFETY_NOTICES,
  VOZ_DE_TROVAO_LIBRARY,
} from '../data/blocksMeta';
import {
  BLOCK1_MAX_RECENT_RESULTS,
  computeBlock1ExerciseRecentSummary,
  computeBlock1Progress,
  computeBlock3Mastery,
} from '../lib/progress';

interface SpecialBlockPanelsProps {
  blockNumber: number;
  exercise: ExerciseItem;
  attempts: AttemptRecord[];
  selectedLevel: string;
  onSelectLevel: (lvl: string) => void;
  selectedStyle: string;
  onSelectStyle: (style: string) => void;
  selectedMode: string;
  onSelectMode: (mode: string) => void;
  selfObsChecked: string[];
  onToggleSelfObs: (item: string) => void;
  bloco2SubMode: 'catalogo' | 'trovao' | 'massagem';
  onBloco2SubModeChange: (m: 'catalogo' | 'trovao' | 'massagem') => void;
  selectedTrovaoId: string;
  onSelectTrovaoId: (id: string) => void;
}

export const SpecialBlockPanels: React.FC<SpecialBlockPanelsProps> = ({
  blockNumber,
  exercise,
  attempts,
  selectedLevel,
  onSelectLevel,
  selectedStyle,
  onSelectStyle,
  selectedMode,
  onSelectMode,
  selfObsChecked,
  onToggleSelfObs,
  bloco2SubMode,
  onBloco2SubModeChange,
  selectedTrovaoId,
  onSelectTrovaoId,
}) => {
  const [massageIdx, setMassageIdx] = useState(0);
  const [massageRunning, setMassageRunning] = useState(false);
  const [massageRemaining, setMassageRemaining] = useState(LARYNGEAL_MASSAGE_STEPS[0].durationSec);

  useEffect(() => {
    if (!massageRunning) return;
    const id = window.setInterval(() => {
      setMassageRemaining((prev) => {
        if (prev <= 1) {
          setMassageRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [massageRunning]);

  const selectMassageStep = (idx: number) => {
    setMassageRunning(false);
    setMassageIdx(idx);
    setMassageRemaining(LARYNGEAL_MASSAGE_STEPS[idx].durationSec);
  };

  if (blockNumber === 1) {
    const b1Levels = computeBlock1Progress(attempts, BLOCK1_MAX_RECENT_RESULTS);
    const exerciseRecent = computeBlock1ExerciseRecentSummary(
      attempts,
      exercise.id,
      BLOCK1_MAX_RECENT_RESULTS
    );
    return (
      <section className="mg-card-subtle rounded-[1.3rem] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold tracking-wider text-[#f5cfb6]/85 uppercase">
            Progressão da rotina semanal (até {BLOCK1_MAX_RECENT_RESULTS} últimos resultados)
          </span>
          <span className="text-[11px] text-[#f7f3ee]/60">
            Acesso livre aos 4 níveis · Domínio confirmado acima de 8,5
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {b1Levels.map((lv) => (
            <div
              key={lv.level}
              className={`rounded-xl border p-2.5 text-xs ${
                lv.dominated
                  ? 'border-[#d48655]/50 bg-[#d48655]/12'
                  : 'border-white/10 bg-[#071020]/60'
              }`}
            >
              <div className="flex items-center justify-between font-semibold text-[#f7f3ee]">
                <span>{lv.level}</span>
                <div className="flex items-center gap-1.5">
                  {lv.attemptsCount > 0 && (
                    <span className="tabular-nums text-[10px] text-[#f7f3ee]/55">
                      {lv.attemptsCount}/{BLOCK1_MAX_RECENT_RESULTS}
                    </span>
                  )}
                  {lv.dominated && <Award className="h-3.5 w-3.5 text-[#d48655]" />}
                </div>
              </div>
              {lv.attemptsCount > 0 ? (
                <div className="mt-1 space-y-0.5 tabular-nums text-[11px]">
                  <div className="font-semibold text-[#f5cfb6]">
                    Média {lv.avgOverall?.toFixed(1)} · IES {lv.avgIes?.toFixed(1)} · IRL {lv.avgIrl?.toFixed(1)}
                  </div>
                  <div className="text-[10px] text-[#f7f3ee]/60">
                    CET {lv.avgCet?.toFixed(1)} · EAC {lv.avgEac?.toFixed(1)} · FTR {lv.avgFtr?.toFixed(1)}
                  </div>
                </div>
              ) : (
                <div className="mt-1 text-[11px] text-[#f7f3ee]/55">Sem registros ainda</div>
              )}
            </div>
          ))}
        </div>

        {exerciseRecent.count > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#071020]/65 px-3.5 py-2.5 text-[11px]">
            <span className="font-semibold text-[#f5cfb6]">
              Este exercício ({exerciseRecent.count}/{BLOCK1_MAX_RECENT_RESULTS} últimas):
            </span>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums text-[#f7f3ee]/85">
              <span className="font-bold text-[#f5cfb6]">
                Média {exerciseRecent.avgOverall?.toFixed(1)}
              </span>
              <span>IES {exerciseRecent.criteriaAverages.IES?.toFixed(1)}</span>
              <span>CET {exerciseRecent.criteriaAverages.CET?.toFixed(1)}</span>
              <span>IRL {exerciseRecent.criteriaAverages.IRL?.toFixed(1)}</span>
              <span>EAC {exerciseRecent.criteriaAverages.EAC?.toFixed(1)}</span>
              <span>FTR {exerciseRecent.criteriaAverages.FTR?.toFixed(1)}</span>
            </div>
          </div>
        )}
      </section>
    );
  }

  if (blockNumber === 2) {
    const currentStep = LARYNGEAL_MASSAGE_STEPS[massageIdx];
    return (
      <div className="space-y-4">
        {/* Sub-mode switcher for Bloco 2 */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onBloco2SubModeChange('catalogo')}
            className={`mg-btn-press whitespace-nowrap shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold ${
              bloco2SubMode === 'catalogo'
                ? 'bg-[#d48655] text-[#1a0d06]'
                : 'border border-white/12 bg-white/5 text-[#f7f3ee]/80 hover:bg-white/10'
            }`}
          >
            Exercícios de liberação (120)
          </button>
          <button
            type="button"
            onClick={() => onBloco2SubModeChange('trovao')}
            className={`mg-btn-press inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold ${
              bloco2SubMode === 'trovao'
                ? 'bg-[#d48655] text-[#1a0d06]'
                : 'border border-white/12 bg-white/5 text-[#f7f3ee]/80 hover:bg-white/10'
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            <span>Biblioteca livre · Voz de Trovão</span>
          </button>
          <button
            type="button"
            onClick={() => onBloco2SubModeChange('massagem')}
            className={`mg-btn-press whitespace-nowrap shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold ${
              bloco2SubMode === 'massagem'
                ? 'bg-[#d48655] text-[#1a0d06]'
                : 'border border-white/12 bg-white/5 text-[#f7f3ee]/80 hover:bg-white/10'
            }`}
          >
            Massagem laríngea guiada
          </button>
        </div>

        {bloco2SubMode === 'trovao' && (
          <section className="mg-card rounded-[1.4rem] p-5">
            <h3 className="font-editorial text-xl text-[#f7f3ee]">
              Biblioteca livre · Voz de Trovão
            </h3>
            <p className="mt-1 text-xs text-[#f7f3ee]/70">
              Práticas livres de profundidade ressonante sem força na garganta. Escolha uma guia e grave abaixo para receber estimativa local ou análise por IA.
            </p>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {VOZ_DE_TROVAO_LIBRARY.map((item) => {
                const active = item.id === selectedTrovaoId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectTrovaoId(item.id)}
                    className={`mg-btn-press rounded-2xl border p-3.5 text-left ${
                      active
                        ? 'border-[#d48655] bg-[#d48655]/15'
                        : 'border-white/10 bg-[#071020]/60 hover:border-white/25'
                    }`}
                  >
                    <div className="text-xs font-bold text-[#f5cfb6]">{item.title}</div>
                    <div className="mt-1 text-[11px] text-[#f7f3ee]/70">{item.focus}</div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {bloco2SubMode === 'massagem' && (
          <section className="mg-card rounded-[1.4rem] p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-editorial text-xl text-[#f7f3ee]">
                  Prática guiada de massagem laríngea
                </h3>
                <p className="mt-1 text-xs text-[#f7f3ee]/70">
                  Sequência suave de 4 etapas para soltura cervical e mandibular antes da emissão grave.
                </p>
              </div>
              <div className="tabular-nums rounded-xl border border-[#d48655]/40 bg-[#d48655]/12 px-4 py-2 text-lg font-extrabold text-[#f5cfb6]">
                {String(Math.floor(massageRemaining / 60)).padStart(2, '0')}:
                {String(massageRemaining % 60).padStart(2, '0')}
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-100">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <span>
                {MANDATORY_SAFETY_NOTICES.massageSafety} {MANDATORY_SAFETY_NOTICES.tongueAnatomy}
              </span>
            </div>

            <div className="grid gap-2 sm:grid-cols-4">
              {LARYNGEAL_MASSAGE_STEPS.map((st, idx) => (
                <button
                  key={st.step}
                  type="button"
                  onClick={() => selectMassageStep(idx)}
                  className={`mg-btn-press rounded-xl border p-2.5 text-left text-xs ${
                    idx === massageIdx
                      ? 'border-[#d48655] bg-[#d48655]/15 text-[#f5cfb6]'
                      : 'border-white/10 bg-[#071020]/60 text-[#f7f3ee]/75 hover:bg-white/5'
                  }`}
                >
                  <div className="font-bold">Etapa {st.step}</div>
                  <div className="mt-0.5 line-clamp-2 text-[11px] opacity-80">{st.title}</div>
                </button>
              ))}
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#060e1c]/80 p-4">
              <div className="text-xs font-bold text-[#f5cfb6]">
                Etapa {currentStep.step} · {currentStep.title}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#f7f3ee]/90">
                {currentStep.instruction}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setMassageRunning((r) => !r)}
                  className="mg-btn-press inline-flex items-center gap-1.5 rounded-xl bg-[#d48655] px-4 py-2 text-xs font-bold text-[#1a0d06]"
                >
                  {massageRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{massageRunning ? 'Pausar etapa' : 'Iniciar temporizador'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => selectMassageStep(massageIdx)}
                  className="mg-btn-press inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-[#f7f3ee]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reiniciar etapa</span>
                </button>
              </div>
            </div>
          </section>
        )}
      </div>
    );
  }

  if (blockNumber === 3) {
    const mastery = computeBlock3Mastery(attempts);
    const levels = ['Fácil', 'Médio', 'Difícil'];
    return (
      <section className="mg-card-subtle rounded-[1.4rem] p-4 space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <div className="text-xs font-bold tracking-wider text-[#f5cfb6]/85 uppercase">
              Nível de dificuldade (tentativa única)
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {levels.map((lv) => (
                <button
                  key={lv}
                  type="button"
                  onClick={() => onSelectLevel(lv)}
                  className={`mg-btn-press whitespace-nowrap shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                    selectedLevel === lv
                      ? 'bg-[#d48655] text-[#1a0d06]'
                      : 'border border-white/12 bg-white/5 text-[#f7f3ee]/80 hover:bg-white/10'
                  }`}
                >
                  {lv} ({mastery.byLevel[lv as 'Fácil' | 'Médio' | 'Difícil'].countAbove9}/3 &gt; 9,0)
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-bold tracking-wider text-[#f5cfb6]/85 uppercase">
              Estilo de interpretação
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {BLOCK3_STYLES.map((st) => {
                const info = mastery.byStyle[st.id];
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onSelectStyle(st.id)}
                    className={`mg-btn-press whitespace-nowrap shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                      selectedStyle === st.id
                        ? 'bg-[#d48655] text-[#1a0d06]'
                        : 'border border-white/12 bg-white/5 text-[#f7f3ee]/80 hover:bg-white/10'
                    }`}
                  >
                    {st.label} {info.above85 ? '✓' : ''}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs text-[#f7f3ee]/70">
          <span>
            Maestria de nível: 3 resultados acima de 9,0 · Maestria expressiva: 3 estilos acima de 8,5
          </span>
          <span className="font-semibold text-[#f5cfb6]">
            {mastery.expressiveMastery ? 'Maestria expressiva confirmada' : 'Em construção'}
          </span>
        </div>
      </section>
    );
  }

  if (blockNumber === 4 || blockNumber === 5) {
    const obsList =
      exercise.selfObservation && exercise.selfObservation.length > 0
        ? exercise.selfObservation
        : [
            'Lábios e bochechas soltos',
            'Mandíbula sem aperto',
            'Ausência de dor ou fadiga',
          ];

    return (
      <section className="mg-card-subtle rounded-[1.4rem] p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold tracking-wider text-[#f5cfb6]/85 uppercase">
              Modo de execução ({blockNumber === 4 ? 'Ginástica L e R' : 'Locução'})
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {BLOCK4_5_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSelectMode(m.id)}
                  className={`mg-btn-press whitespace-nowrap shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                    selectedMode === m.id
                      ? 'bg-[#d48655] text-[#1a0d06]'
                      : 'border border-white/12 bg-white/5 text-[#f7f3ee]/80 hover:bg-white/10'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
          <div className="text-xs text-[#f7f3ee]/65">
            Tentativa única · Histórico registrado com modo e BPM
          </div>
        </div>

        <div className="border-t border-white/10 pt-3">
          <div className="text-xs font-bold tracking-wider text-[#f5cfb6]/85 uppercase">
            Auto-observação guiada (antes do aquecimento)
          </div>
          <p className="mt-1 text-[11px] text-[#f7f3ee]/65">
            As confirmações corporais abaixo são percebidas exclusivamente por você e não podem ser inferidas pelo áudio. {MANDATORY_SAFETY_NOTICES.tongueAnatomy}
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {obsList.map((item) => {
              const checked = selfObsChecked.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => onToggleSelfObs(item)}
                  className={`mg-btn-press inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs ${
                    checked
                      ? 'border-[#d48655]/60 bg-[#d48655]/15 text-[#f5cfb6]'
                      : 'border-white/12 bg-[#071020]/60 text-[#f7f3ee]/75 hover:border-white/25'
                  }`}
                >
                  {checked ? (
                    <CheckSquare className="h-3.5 w-3.5 text-[#d48655]" />
                  ) : (
                    <Square className="h-3.5 w-3.5 text-[#f7f3ee]/45" />
                  )}
                  <span>{item}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  return null;
};
