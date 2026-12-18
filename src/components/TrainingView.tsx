import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Lock,
  CheckCircle2,
  Search,
  AlertTriangle,
  SlidersHorizontal,
  Award,
  Play,
  RefreshCw,
} from 'lucide-react';
import type {
  AttemptRecord,
  Block11NarrativeExcerpt,
  Block11Phase,
  CatalogBlock,
  ExerciseItem,
  ExercisePart,
} from '../types/training';
import { BLOCKS_META, VOZ_DE_TROVAO_LIBRARY } from '../data/blocksMeta';
import { RecordingConsole } from './RecordingConsole';
import { EvaluationResults } from './EvaluationResults';
import { SpecialBlockPanels } from './SpecialBlockPanels';
import { Block11Panel } from './Block11Panel';
import { PostureTips } from './PostureTips';
import { computeBlock11Progress, getPreviousExerciseSessions } from '../lib/progress';
import { getLocalAudioBlob } from '../lib/storage';

interface TrainingViewProps {
  catalog: CatalogBlock[];
  selectedBlockNum: number;
  selectedExerciseId: string;
  onSelectBlock: (blockNum: number) => void;
  onSelectExercise: (exerciseId: string) => void;
  attempts: AttemptRecord[];
  completedPartAIds: Record<string, boolean>;
  isRecording: boolean;
  onRecordingStateChange: (recording: boolean) => void;
  onCaptureComplete: (params: {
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
  }) => Promise<AttemptRecord | null>;
  isRetryingAi: boolean;
  canUseAi: boolean;
  onRetryAiAnalysis: (attempt: AttemptRecord) => void;
}

export const TrainingView: React.FC<TrainingViewProps> = ({
  catalog,
  selectedBlockNum,
  selectedExerciseId,
  onSelectBlock,
  onSelectExercise,
  attempts,
  completedPartAIds,
  isRecording,
  onRecordingStateChange,
  onCaptureComplete,
  isRetryingAi,
  canUseAi,
  onRetryAiAnalysis,
}) => {
  const [groupFilter, setGroupFilter] = useState<string>('todos');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('todos');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activePart, setActivePart] = useState<'A' | 'B'>('A');
  const [selectedLevel, setSelectedLevel] = useState<string>('Fácil');
  const [selectedStyle, setSelectedStyle] = useState<string>('neutro');
  const [selectedMode, setSelectedMode] = useState<string>('Precisão');
  const [bpm, setBpm] = useState<number>(60);
  const [selfObsChecked, setSelfObsChecked] = useState<string[]>([]);
  const [bloco2SubMode, setBloco2SubMode] = useState<'catalogo' | 'trovao' | 'massagem'>('catalogo');
  const [selectedTrovaoId, setSelectedTrovaoId] = useState<string>(VOZ_DE_TROVAO_LIBRARY[0].id);
  const [latestAttempt, setLatestAttempt] = useState<AttemptRecord | null>(null);
  const [recordingGuardMsg, setRecordingGuardMsg] = useState<string | null>(null);
  const [mobileListOpen, setMobileListOpen] = useState(false);
  const [selectedB11Phase, setSelectedB11Phase] = useState<Block11Phase>(
    'Fase 1 · Fundamentos expressivos'
  );
  const [selectedB11ExcerptId, setSelectedB11ExcerptId] = useState<string>('');
  const [playingHistId, setPlayingHistId] = useState<string | null>(null);
  const exerciseStageRef = useRef<HTMLElement | null>(null);
  const prevB11ExRef = useRef<string>('');

  const currentBlock = useMemo(
    () => catalog.find((b) => b.blockNumber === selectedBlockNum) || catalog[0],
    [catalog, selectedBlockNum]
  );

  const blockMeta = useMemo(
    () => BLOCKS_META.find((m) => m.number === selectedBlockNum) || BLOCKS_META[0],
    [selectedBlockNum]
  );

  const isBlock11 = selectedBlockNum === 11;

  const b11Progress = useMemo(
    () => (isBlock11 ? computeBlock11Progress(attempts, currentBlock) : null),
    [isBlock11, attempts, currentBlock]
  );

  // Reset filters cleanly on block switch
  useEffect(() => {
    setGroupFilter('todos');
    setDifficultyFilter('todos');
    setSearchQuery('');
    setBloco2SubMode('catalogo');
    setLatestAttempt(null);
    if (selectedBlockNum === 11) {
      setSelectedB11Phase('Fase 1 · Fundamentos expressivos');
    }
  }, [selectedBlockNum]);

  const groupOptions = useMemo(() => {
    if (isBlock11) return [];
    const vals = Array.from(
      new Set(currentBlock.exercises.map((e) => e.group).filter(Boolean))
    );
    return vals;
  }, [currentBlock, isBlock11]);

  const levelOptions = useMemo(() => {
    // Block 11 explicitly keeps the full exercise list visible without level restrictions
    if (isBlock11) return [];
    const vals = Array.from(
      new Set(currentBlock.exercises.map((e) => e.level).filter(Boolean))
    );
    return vals;
  }, [currentBlock, isBlock11]);

  const filteredExercises = useMemo(() => {
    return currentBlock.exercises.filter((ex) => {
      if (isBlock11) {
        const exPhase =
          ex.phase ||
          (ex.order <= 9
            ? 'Fase 1 · Fundamentos expressivos'
            : 'Fase 2 · Sustentação narrativa');
        if (exPhase !== selectedB11Phase) return false;
      } else {
        if (groupFilter !== 'todos' && ex.group !== groupFilter) return false;
        if (difficultyFilter !== 'todos' && ex.level !== difficultyFilter) return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${ex.code} ${ex.title} ${ex.group} ${ex.frontFocus} ${ex.intention || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [currentBlock, isBlock11, selectedB11Phase, groupFilter, difficultyFilter, searchQuery]);

  const currentExercise = useMemo(() => {
    return (
      currentBlock.exercises.find((e) => e.id === selectedExerciseId) ||
      filteredExercises[0] ||
      currentBlock.exercises[0]
    );
  }, [currentBlock, filteredExercises, selectedExerciseId]);

  const activeB11Excerpt = useMemo<Block11NarrativeExcerpt | null>(() => {
    if (!isBlock11 || !currentExercise?.excerpts || currentExercise.excerpts.length === 0) {
      return null;
    }
    return (
      currentExercise.excerpts.find((exc) => exc.id === selectedB11ExcerptId) ||
      currentExercise.excerpts[0]
    );
  }, [isBlock11, currentExercise, selectedB11ExcerptId]);

  const isSingleAttempt = useMemo(() => {
    if (!currentExercise) return true;
    if (currentExercise.blockNumber === 11) return false;
    return (
      Boolean(currentExercise.format && currentExercise.format.toLowerCase().includes('tentativa única')) ||
      !currentExercise.partB ||
      currentExercise.partB.trim().length === 0
    );
  }, [currentExercise]);

  const isPartACompleted = useMemo(() => {
    if (!currentExercise) return false;
    if (currentExercise.blockNumber === 11) return true; // Block 11 free mode
    if (completedPartAIds[currentExercise.id]) return true;
    return attempts.some((a) => a.exerciseId === currentExercise.id && a.part === 'A');
  }, [completedPartAIds, attempts, currentExercise]);

  // Sync defaults when exercise changes
  useEffect(() => {
    if (!currentExercise) return;
    setActivePart('A');
    setBpm(currentExercise.defaultBpm || 60);
    if (selectedBlockNum === 3) {
      setSelectedLevel('Fácil');
      setSelectedStyle(currentExercise.availableStyles?.[0] || 'neutro');
    } else if (selectedBlockNum === 4 || selectedBlockNum === 5) {
      setSelectedMode('Precisão');
      setSelfObsChecked([]);
    } else if (selectedBlockNum === 11) {
      const exPhase: Block11Phase =
        currentExercise.phase ||
        (currentExercise.order <= 9
          ? 'Fase 1 · Fundamentos expressivos'
          : 'Fase 2 · Sustentação narrativa');
      setSelectedB11Phase(exPhase);
      setSelectedB11ExcerptId(currentExercise.excerpts?.[0]?.id || '');
      if (prevB11ExRef.current && prevB11ExRef.current !== currentExercise.id) {
        window.requestAnimationFrame(() => {
          exerciseStageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
      prevB11ExRef.current = currentExercise.id;
    }
    // Show latest attempt for this exercise if present
    const latest = attempts.find((a) => a.exerciseId === currentExercise.id) || null;
    setLatestAttempt(latest);
  }, [currentExercise?.id]);

  // Keep latestAttempt synchronized when AI analysis completes
  useEffect(() => {
    if (!latestAttempt) return;
    const updated = attempts.find((a) => a.id === latestAttempt.id);
    if (updated && updated !== latestAttempt) {
      setLatestAttempt(updated);
    }
  }, [attempts, latestAttempt]);

  const guardAction = (fn: () => void) => {
    if (isRecording) {
      setRecordingGuardMsg(
        'Conclua ou cancele a gravação em andamento antes de trocar de bloco ou exercício.'
      );
      return;
    }
    setRecordingGuardMsg(null);
    fn();
  };

  const navSourceList = isBlock11 ? currentBlock.exercises : filteredExercises;
  const currentIndexInNav = navSourceList.findIndex((e) => e.id === currentExercise.id);
  const prevExercise =
    currentIndexInNav > 0 ? navSourceList[currentIndexInNav - 1] : null;
  const nextExercise =
    currentIndexInNav >= 0 && currentIndexInNav < navSourceList.length - 1
      ? navSourceList[currentIndexInNav + 1]
      : null;

  // Determine effective exercise & reference content (handles Voz de Trovão + Block 3/4/5 variants)
  const activeVozTrovao = useMemo(() => {
    if (selectedBlockNum === 2 && bloco2SubMode === 'trovao') {
      return VOZ_DE_TROVAO_LIBRARY.find((v) => v.id === selectedTrovaoId) || VOZ_DE_TROVAO_LIBRARY[0];
    }
    return null;
  }, [selectedBlockNum, bloco2SubMode, selectedTrovaoId]);

  const effectiveExercise: ExerciseItem = useMemo(() => {
    if (activeVozTrovao) {
      return {
        id: activeVozTrovao.id,
        order: 1,
        title: `Voz de Trovão · ${activeVozTrovao.title}`,
        blockNumber: 2,
        code: 'VT',
        group: 'Biblioteca livre Voz de Trovão',
        frontFocus: activeVozTrovao.focus,
        level: 'Livre',
        internalLevel: 'livre',
        partBMode: 'sequencia',
        defaultDurationSec: activeVozTrovao.durationSec,
        format: 'tentativa única',
        instructions: activeVozTrovao.guidance,
        partA: activeVozTrovao.promptText,
        contextualCriteria: ['Ressonância', 'Relaxamento', 'Estabilidade', 'Presença grave'],
      };
    }
    return currentExercise;
  }, [activeVozTrovao, currentExercise]);

  const effectivePart: ExercisePart = activeVozTrovao || isSingleAttempt ? 'unica' : activePart;

  // Dynamic reference text based on variants/part
  const displayedReferenceContent = useMemo(() => {
    if (activeVozTrovao) {
      return { heading: 'TEXTO DE REFERÊNCIA', body: activeVozTrovao.promptText };
    }
    // Check variants for Blocks 3, 4, 5
    if (currentExercise.variants && Object.keys(currentExercise.variants).length > 0) {
      if (selectedBlockNum === 3 && currentExercise.variants[selectedLevel]) {
        return {
          heading: 'TEXTO DE REFERÊNCIA',
          body: currentExercise.variants[selectedLevel],
        };
      }
      if (selectedBlockNum === 4 && currentExercise.variants[selectedMode]) {
        return {
          heading:
            currentExercise.partBMode === 'texto' ? 'TEXTO PARA LEITURA' : 'SEQUÊNCIA TÉCNICA',
          body: currentExercise.variants[selectedMode],
        };
      }
      if (selectedBlockNum === 5) {
        const mappedKey =
          selectedMode === 'Precisão'
            ? 'Preparação'
            : selectedMode === 'Fluência'
            ? 'Locução natural'
            : 'Agilidade';
        const variantVal =
          currentExercise.variants[mappedKey] ||
          currentExercise.variants[selectedMode] ||
          Object.values(currentExercise.variants)[0];
        if (variantVal) {
          return {
            heading:
              currentExercise.partBMode === 'texto' ? 'TEXTO PARA LEITURA' : 'SEQUÊNCIA TÉCNICA',
            body: variantVal,
          };
        }
      }
    }

    if (isBlock11) {
      if (activeB11Excerpt) {
        if (effectivePart === 'A') {
          return {
            heading: `SEQUÊNCIA DE PREPARAÇÃO · ABERTURA (${activeB11Excerpt.title})`,
            body: activeB11Excerpt.opening,
          };
        }
        return {
          heading: `TEXTO PARA LEITURA INTEGRAL · APLICAÇÃO VOCAL (${activeB11Excerpt.title})`,
          body: activeB11Excerpt.fullText,
        };
      }
      if (effectivePart === 'A') {
        return {
          heading: 'SEQUÊNCIA DE PREPARAÇÃO VOCAL (PARTE A)',
          body: currentExercise.partA || '',
        };
      }
      return {
        heading: 'APLICAÇÃO VOCAL · CONJUNTO DAS FRASES (PARTE B)',
        body: currentExercise.partB || currentExercise.partA || '',
      };
    }

    if (effectivePart === 'A' || effectivePart === 'unica') {
      const heading =
        selectedBlockNum >= 6
          ? 'TEXTO PARA LEITURA'
          : currentExercise.partBMode === 'sequencia'
          ? 'SEQUÊNCIA TÉCNICA'
          : 'SEQUÊNCIA TÉCNICA';
      return { heading, body: currentExercise.partA || '' };
    }

    // Parte B
    const heading =
      currentExercise.partBMode === 'texto' || selectedBlockNum >= 6
        ? 'TEXTO PARA LEITURA'
        : currentExercise.partBMode === 'sequencia'
        ? 'SEQUÊNCIA RÍTMICA'
        : 'APLICAÇÃO VOCAL';

    return { heading, body: currentExercise.partB || currentExercise.partA || '' };
  }, [
    activeVozTrovao,
    activeB11Excerpt,
    currentExercise,
    effectivePart,
    isBlock11,
    selectedBlockNum,
    selectedLevel,
    selectedMode,
  ]);

  const previousSessions = useMemo(
    () =>
      getPreviousExerciseSessions(
        attempts,
        effectiveExercise.id,
        latestAttempt?.id,
        3
      ),
    [attempts, effectiveExercise.id, latestAttempt?.id]
  );

  const currentExerciseHistory = useMemo(
    () =>
      attempts
        .filter((a) => a.exerciseId === effectiveExercise.id)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [attempts, effectiveExercise.id]
  );

  const playHistoryAudio = async (rec: AttemptRecord) => {
    try {
      setPlayingHistId(rec.id);
      const localBlob = await getLocalAudioBlob(rec.id);
      const url = localBlob ? URL.createObjectURL(localBlob) : `/api/audio/${rec.id}`;
      const audio = new Audio(url);
      audio.onended = () => {
        setPlayingHistId(null);
        if (localBlob) URL.revokeObjectURL(url);
      };
      audio.onerror = () => setPlayingHistId(null);
      await audio.play();
    } catch {
      setPlayingHistId(null);
    }
  };

  const handleCompleteRecording = async (blob: Blob, durationSec: number, mimeType: string) => {
    const levelForAttempt =
      selectedBlockNum === 3
        ? selectedLevel
        : isBlock11
        ? currentExercise.phase || effectiveExercise.level
        : effectiveExercise.level;
    const saved = await onCaptureComplete({
      blob,
      durationSec,
      mimeType,
      exercise: effectiveExercise,
      part: effectivePart,
      expectedText: displayedReferenceContent.body,
      excerpt: activeB11Excerpt,
      mode: selectedBlockNum === 4 || selectedBlockNum === 5 ? selectedMode : undefined,
      levelLabel: levelForAttempt,
      bpm: blockMeta.hasBpm ? bpm : undefined,
      style: selectedBlockNum === 3 ? selectedStyle : undefined,
      selfObservationChecked:
        selectedBlockNum === 4 || selectedBlockNum === 5 ? selfObsChecked : undefined,
    });
    if (saved) setLatestAttempt(saved);
  };

  const practicedSet = useMemo(
    () => new Set(attempts.map((a) => a.exerciseId)),
    [attempts]
  );

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-4 sm:px-6">
      {/* Mid-recording navigation guard warning */}
      {recordingGuardMsg && (
        <div className="mb-3 flex items-center justify-between gap-3 rounded-2xl border border-amber-400/40 bg-amber-500/15 px-4 py-2.5 text-xs text-amber-100">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300" />
            <span>{recordingGuardMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setRecordingGuardMsg(null)}
            className="text-xs font-bold underline"
          >
            Entendi
          </button>
        </div>
      )}

      {/* Block Selector Header */}
      <section className="mg-card rounded-[1.4rem] p-3.5 sm:p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-xs font-bold tracking-widest text-[#f5cfb6] uppercase">
              ESCOLHA SEU BLOCO
            </h2>
            <p className="mt-0.5 text-xs text-[#f7f3ee]/65">
              Rotinas independentes, conta e análise compartilhadas.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMobileListOpen((v) => !v)}
            className="mg-btn-press inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-[#f5cfb6] lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>{mobileListOpen ? 'Ocultar lista' : `Exercícios (${filteredExercises.length})`}</span>
          </button>
        </div>

        {/* 10 Block Selector Buttons */}
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {BLOCKS_META.map((bm) => {
            const active = bm.number === selectedBlockNum;
            return (
              <button
                key={bm.number}
                type="button"
                onClick={() => guardAction(() => onSelectBlock(bm.number))}
                className={`mg-btn-press whitespace-nowrap shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                  active
                    ? 'bg-[#d48655] text-[#1a0d06] shadow-md shadow-[#d48655]/20'
                    : 'border border-white/10 bg-[#071020]/65 text-[#f7f3ee]/80 hover:border-[#d48655]/40 hover:text-[#f7f3ee]'
                }`}
              >
                {bm.navLabel}
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Split Workspace: Left Exercise Navigator + Right Exercise Stage */}
      <div className="mt-5 grid gap-5 lg:grid-cols-[340px_minmax(0,1fr)]">
        {/* Left Navigation Column */}
        <aside
          className={`mg-card flex flex-col rounded-[1.5rem] p-4 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6.5rem)] ${
            mobileListOpen ? 'block' : 'hidden lg:flex'
          }`}
        >
          <div className="border-b border-white/10 pb-3">
            <h3 className="font-editorial text-lg text-[#f7f3ee]">{blockMeta.navLabel}</h3>
            <p className="mt-0.5 text-xs leading-relaxed text-[#f7f3ee]/65">{blockMeta.subtitle}</p>

            {/* Search & Group/Difficulty filters */}
            <div className="mt-3 space-y-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#f7f3ee]/45" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar exercício ou foco..."
                  className="w-full rounded-xl border border-white/12 bg-[#071020]/80 py-2 pl-8 pr-3 text-xs text-[#f7f3ee] placeholder-[#f7f3ee]/40 focus:border-[#d48655] focus:outline-none"
                />
              </div>

              {groupOptions.length > 1 && (
                <select
                  aria-label="Filtrar por grupo ou frente"
                  value={groupFilter}
                  onChange={(e) => setGroupFilter(e.target.value)}
                  className="w-full rounded-xl border border-white/12 bg-[#071020]/80 px-3 py-2 text-xs text-[#f7f3ee] focus:border-[#d48655] focus:outline-none"
                >
                  <option value="todos">Todos os grupos / frentes ({currentBlock.exercises.length})</option>
                  {groupOptions.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              )}

              {levelOptions.length > 1 && (
                <select
                  aria-label="Filtrar por nível"
                  value={difficultyFilter}
                  onChange={(e) => setDifficultyFilter(e.target.value)}
                  className="w-full rounded-xl border border-white/12 bg-[#071020]/80 px-3 py-2 text-xs text-[#f7f3ee] focus:border-[#d48655] focus:outline-none"
                >
                  <option value="todos">Todos os níveis</option>
                  {levelOptions.map((lv) => (
                    <option key={lv} value={lv}>
                      Nível: {lv}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* Scrollable Exercise List */}
          <div className="mt-3 flex-1 space-y-1.5 overflow-y-auto pr-1 max-h-[420px] lg:max-h-none">
            {filteredExercises.map((ex) => {
              const active = ex.id === currentExercise.id && !activeVozTrovao;
              const done = practicedSet.has(ex.id);
              const b11ExStat = isBlock11 ? b11Progress?.byExerciseId[ex.id] : undefined;
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() =>
                    guardAction(() => {
                      setBloco2SubMode('catalogo');
                      onSelectExercise(ex.id);
                      setMobileListOpen(false);
                    })
                  }
                  className={`mg-btn-press flex w-full items-start justify-between gap-2 rounded-xl border p-2.5 text-left ${
                    active
                      ? 'border-[#d48655] bg-[#d48655]/16'
                      : 'border-white/8 bg-[#071020]/50 hover:border-white/20 hover:bg-white/5'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[11px] text-[#f5cfb6]/80">
                      <span className="tabular-nums font-bold">
                        {isBlock11 ? ex.code : String(ex.order).padStart(3, '0')}
                      </span>
                      <span className="text-white/30">·</span>
                      <span className="truncate">
                        {isBlock11
                          ? b11ExStat?.consolidated
                            ? 'Consolidado'
                            : b11ExStat && b11ExStat.recordingsCount > 0
                            ? `${b11ExStat.recordingsCount} grav. · Média ${b11ExStat.avgOverall?.toFixed(1)}`
                            : ex.phase?.startsWith('Fase 1')
                            ? 'Fase 1 · Fundamentos'
                            : 'Fase 2 · Narrativa'
                          : ex.level}
                      </span>
                    </div>
                    <div className="mt-0.5 line-clamp-2 text-xs font-semibold text-[#f7f3ee]">
                      {ex.title}
                    </div>
                  </div>
                  {isBlock11 && b11ExStat?.consolidated ? (
                    <Award className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300" />
                  ) : (
                    done && <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#d48655]" />
                  )}
                </button>
              );
            })}
            {filteredExercises.length === 0 && (
              <p className="py-6 text-center text-xs text-[#f7f3ee]/55">
                Nenhum exercício encontrado com os filtros atuais.
              </p>
            )}
          </div>
        </aside>

        {/* Right Main Exercise Workspace */}
        <main className="min-w-0 space-y-4">
          {/* Special Block Controls (Blocks 1-5 & Block 11) */}
          {isBlock11 ? (
            <Block11Panel
              block11Catalog={currentBlock}
              exercise={currentExercise}
              attempts={attempts}
              selectedPhase={selectedB11Phase}
              onSelectPhase={(phase) =>
                guardAction(() => {
                  setSelectedB11Phase(phase);
                  const firstInPhase = currentBlock.exercises.find(
                    (e) =>
                      (e.phase ||
                        (e.order <= 9
                          ? 'Fase 1 · Fundamentos expressivos'
                          : 'Fase 2 · Sustentação narrativa')) === phase
                  );
                  if (firstInPhase && firstInPhase.id !== currentExercise.id) {
                    onSelectExercise(firstInPhase.id);
                  }
                })
              }
              selectedExcerptId={activeB11Excerpt?.id || selectedB11ExcerptId}
              onSelectExcerptId={(exId) => guardAction(() => setSelectedB11ExcerptId(exId))}
              activeExcerpt={activeB11Excerpt}
            />
          ) : (
            <SpecialBlockPanels
              blockNumber={selectedBlockNum}
              exercise={currentExercise}
              attempts={attempts}
              selectedLevel={selectedLevel}
              onSelectLevel={setSelectedLevel}
              selectedStyle={selectedStyle}
              onSelectStyle={setSelectedStyle}
              selectedMode={selectedMode}
              onSelectMode={setSelectedMode}
              selfObsChecked={selfObsChecked}
              onToggleSelfObs={(item) =>
                setSelfObsChecked((prev) =>
                  prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
                )
              }
              bloco2SubMode={bloco2SubMode}
              onBloco2SubModeChange={(m) => guardAction(() => setBloco2SubMode(m))}
              selectedTrovaoId={selectedTrovaoId}
              onSelectTrovaoId={(id) => guardAction(() => setSelectedTrovaoId(id))}
            />
          )}

          {/* Hide standard exercise recording flow ONLY when user is in Bloco 2 guided massage timer */}
          {!(selectedBlockNum === 2 && bloco2SubMode === 'massagem') && (
            <>
              {/* Exercise Header Card + COMO FAZER + Reference Content */}
              <article
                ref={exerciseStageRef}
                className="mg-card scroll-mt-24 rounded-[1.5rem] p-4 sm:p-6"
              >
                {/* Typographic Metadata Row (Zero-Pill Rule) */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-[#f5cfb6]">
                    <span>
                      {isBlock11
                        ? currentExercise.phase || selectedB11Phase
                        : `Nível: ${selectedBlockNum === 3 ? selectedLevel : effectiveExercise.level}`}
                    </span>
                    <span className="text-white/30">·</span>
                    <span className="tabular-nums">Código: {effectiveExercise.code}</span>
                    {isBlock11 && (
                      <>
                        <span className="text-white/30">·</span>
                        <span className="tabular-nums text-[#f7f3ee]/70">
                          ID: {effectiveExercise.id}
                        </span>
                      </>
                    )}
                    <span className="text-white/30">·</span>
                    <span className="tabular-nums">
                      {effectiveExercise.defaultDurationSec
                        ? `Duração: ${effectiveExercise.defaultDurationSec}s`
                        : 'Ritmo livre'}
                    </span>
                    {effectiveExercise.repetitions && !isBlock11 && (
                      <>
                        <span className="text-white/30">·</span>
                        <span className="tabular-nums">
                          Repetições: {effectiveExercise.repetitions}x
                        </span>
                      </>
                    )}
                    {effectiveExercise.format && (
                      <>
                        <span className="text-white/30">·</span>
                        <span className="text-[#f7f3ee]/70">Tentativa única</span>
                      </>
                    )}
                  </div>

                  {/* Prev / Next Navigation */}
                  {!activeVozTrovao && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={!prevExercise}
                        onClick={() =>
                          prevExercise && guardAction(() => onSelectExercise(prevExercise.id))
                        }
                        className="mg-btn-press inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-xl border border-white/12 bg-white/5 px-3 py-1.5 text-xs font-semibold text-[#f7f3ee] hover:bg-white/10 disabled:opacity-35"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                        <span>Anterior</span>
                      </button>
                      <button
                        type="button"
                        disabled={!nextExercise}
                        onClick={() =>
                          nextExercise && guardAction(() => onSelectExercise(nextExercise.id))
                        }
                        className="mg-btn-press inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-xl border border-white/12 bg-white/5 px-3 py-1.5 text-xs font-semibold text-[#f7f3ee] hover:bg-white/10 disabled:opacity-35"
                      >
                        <span>Próximo</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Title & Front Focus */}
                <div className="mt-4">
                  <div className="text-xs font-medium text-[#f7f3ee]/60">
                    {effectiveExercise.group} · {effectiveExercise.frontFocus}
                  </div>
                  <h2 className="font-editorial mt-1 text-2xl leading-tight text-[#f7f3ee] sm:text-3xl">
                    {isBlock11
                      ? `${effectiveExercise.code} — ${effectiveExercise.title}`
                      : effectiveExercise.title}
                  </h2>
                </div>

                {/* Two-part tabs (Parte A / Parte B) unless single-attempt */}
                {!isSingleAttempt && !activeVozTrovao && (
                  <div className="mt-5 flex flex-wrap gap-2 border-b border-white/10 pb-4">
                    <button
                      type="button"
                      onClick={() => guardAction(() => setActivePart('A'))}
                      className={`mg-btn-press whitespace-nowrap shrink-0 rounded-xl px-4 py-2.5 text-xs font-bold ${
                        activePart === 'A'
                          ? 'bg-[#d48655] text-[#1a0d06]'
                          : 'border border-white/12 bg-white/5 text-[#f7f3ee]/85 hover:bg-white/10'
                      }`}
                    >
                      {isBlock11
                        ? activeB11Excerpt
                          ? 'PARTE A — Abertura curta de preparação'
                          : 'PARTE A — Preparação técnica'
                        : selectedBlockNum === 6 || selectedBlockNum === 10
                        ? 'PARTE A — Execução técnica: com rolha'
                        : 'PARTE A — Execução técnica'}
                    </button>
                    <button
                      type="button"
                      disabled={!isPartACompleted}
                      onClick={() => guardAction(() => setActivePart('B'))}
                      className={`mg-btn-press inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl px-4 py-2.5 text-xs font-bold ${
                        activePart === 'B'
                          ? 'bg-[#d48655] text-[#1a0d06]'
                          : isPartACompleted
                          ? 'border border-white/12 bg-white/5 text-[#f7f3ee]/85 hover:bg-white/10'
                          : 'cursor-not-allowed border border-white/10 bg-white/3 text-[#f7f3ee]/40'
                      }`}
                    >
                      {!isPartACompleted && <Lock className="h-3.5 w-3.5" />}
                      <span>
                        {isBlock11
                          ? activeB11Excerpt
                            ? 'PARTE B — Texto integral para leitura'
                            : 'PARTE B — Aplicação vocal'
                          : selectedBlockNum === 6 || selectedBlockNum === 10
                          ? 'PARTE B — Aplicação vocal sem rolha'
                          : 'PARTE B — Aplicação vocal'}
                      </span>
                    </button>
                    {!isPartACompleted && !isBlock11 && (
                      <span className="self-center text-[11px] text-[#f7f3ee]/55">
                        Conclua uma tentativa na Parte A para desbloquear a Parte B.
                      </span>
                    )}
                    {isBlock11 && (
                      <span className="self-center text-[11px] text-[#f7f3ee]/60">
                        Parte A (preparação) e Parte B (aplicação) liberadas em modo livre.
                      </span>
                    )}
                  </div>
                )}

                {/* COMO FAZER Section */}
                {isBlock11 &&
                effectiveExercise.intention &&
                effectiveExercise.prosodyProfile &&
                effectiveExercise.calibration ? (
                  <div className="mt-4 rounded-2xl border border-white/10 bg-[#060e1c]/75 p-4 space-y-3">
                    <h3 className="text-xs font-bold tracking-widest text-[#f5cfb6] uppercase">
                      COMO FAZER
                    </h3>
                    <div className="grid gap-3 md:grid-cols-3 text-xs leading-relaxed">
                      <div className="rounded-xl border border-white/8 bg-[#071020]/70 p-3">
                        <div className="font-bold text-[#f5cfb6]">1. Intenção expressiva</div>
                        <p className="mt-1 text-[#f7f3ee]/85">{effectiveExercise.intention}</p>
                      </div>
                      <div className="rounded-xl border border-white/8 bg-[#071020]/70 p-3">
                        <div className="font-bold text-[#f5cfb6]">2. Perfil prosódico</div>
                        <ul className="mt-1 space-y-0.5 text-[#f7f3ee]/85">
                          <li>
                            <strong>Ritmo:</strong> {effectiveExercise.prosodyProfile.rhythm}
                          </li>
                          <li>
                            <strong>Intensidade:</strong>{' '}
                            {effectiveExercise.prosodyProfile.intensity}
                          </li>
                          <li>
                            <strong>Altura:</strong>{' '}
                            {effectiveExercise.prosodyProfile.pitchVariation}
                          </li>
                          <li>
                            <strong>Pausas:</strong> {effectiveExercise.prosodyProfile.pauses}
                          </li>
                          <li>
                            <strong>Fechamento:</strong> {effectiveExercise.prosodyProfile.closing}
                          </li>
                        </ul>
                      </div>
                      <div className="rounded-xl border border-white/8 bg-[#071020]/70 p-3">
                        <div className="font-bold text-[#f5cfb6]">3. Calibragem vocal</div>
                        <p className="mt-1 text-[#f7f3ee]/85">{effectiveExercise.calibration}</p>
                      </div>
                    </div>
                    {activeB11Excerpt && (
                      <p className="text-[11px] leading-relaxed text-[#f5cfb6]/85">
                        Na leitura sustentada da Fase 2, respeite os beats (unidades de sentido), as
                        palavras de ênfase, as transições e os alvos articulatórios indicados no
                        trecho selecionado.
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="mt-4 rounded-2xl border border-white/10 bg-[#060e1c]/75 p-3.5 sm:p-4">
                    <h3 className="text-xs font-bold tracking-widest text-[#f5cfb6] uppercase">
                      COMO FAZER
                    </h3>
                    <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-[#f7f3ee]/90 sm:text-sm">
                      {effectiveExercise.instructions}
                    </p>
                  </div>
                )}

                {/* Reference Content Section — directly above recording console */}
                {displayedReferenceContent.body && (
                  <div className="mt-3.5 rounded-2xl border border-[#d48655]/30 bg-gradient-to-br from-[#0e2236]/85 to-[#071020]/95 p-4 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-xs font-bold tracking-widest text-[#f5cfb6] uppercase">
                        {displayedReferenceContent.heading}
                      </h3>
                      {!isBlock11 && effectivePart === 'B' && (
                        <span className="text-[11px] font-semibold text-[#f5cfb6]/80">
                          {selectedBlockNum === 6 || selectedBlockNum === 10
                            ? 'APLICAÇÃO VOCAL SEM ROLHA'
                            : 'APLICAÇÃO VOCAL'}
                        </span>
                      )}
                      {!isBlock11 &&
                        effectivePart === 'A' &&
                        (selectedBlockNum === 6 || selectedBlockNum === 10) && (
                          <span className="text-[11px] font-semibold text-[#f5cfb6]/80">
                            EXECUÇÃO TÉCNICA: COM ROLHA
                          </span>
                        )}
                    </div>
                    <div
                      className={`font-editorial mt-3 w-full max-w-none break-normal whitespace-pre-line text-[#f7f3ee] ${
                        isBlock11
                          ? 'text-lg leading-[1.85] tracking-[0.01em] sm:text-[1.35rem]'
                          : 'text-lg leading-relaxed sm:text-xl'
                      }`}
                    >
                      {displayedReferenceContent.body}
                    </div>
                  </div>
                )}

                {/* Contextual Priority Criteria Strip */}
                {effectiveExercise.contextualCriteria &&
                  effectiveExercise.contextualCriteria.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#f7f3ee]/65">
                      <span className="font-semibold text-[#f5cfb6]">Critérios da trilha:</span>
                      <span>{effectiveExercise.contextualCriteria.join(' · ')}</span>
                    </div>
                  )}
              </article>

              {/* Centerpiece Audio Capture Console — sticky and directly coupled below the reading text */}
              <RecordingConsole
                isRecording={isRecording}
                onRecordingStateChange={onRecordingStateChange}
                onRecordingComplete={handleCompleteRecording}
                suggestedDurationSec={
                  effectivePart === 'A' && effectiveExercise.partADurationSec
                    ? effectiveExercise.partADurationSec
                    : effectivePart === 'B' && effectiveExercise.partBDurationSec
                    ? effectiveExercise.partBDurationSec
                    : effectiveExercise.defaultDurationSec
                }
                hasBpmControl={Boolean(blockMeta.hasBpm || effectiveExercise.defaultBpm)}
                bpm={bpm}
                onBpmChange={setBpm}
              />

              {/* Dicas de Postura recolhidas por padrão abaixo da gravação */}
              <PostureTips />

              {/* Evaluation Result & Previous 3 Sessions Comparison */}
              {latestAttempt && (
                <EvaluationResults
                  attempt={latestAttempt}
                  previousAttempts={previousSessions}
                  allAttempts={attempts}
                  isRetryingAi={isRetryingAi}
                  canUseAi={canUseAi}
                  onRetryAiAnalysis={onRetryAiAnalysis}
                />
              )}

              {/* Block 11: Local history of the current exercise */}
              {isBlock11 && currentExerciseHistory.length > 0 && (
                <section className="mg-card-subtle rounded-[1.4rem] p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-xs font-bold tracking-widest text-[#f5cfb6] uppercase">
                      Histórico local deste exercício · {effectiveExercise.code} (
                      {currentExerciseHistory.length})
                    </h4>
                    <span className="text-[11px] text-[#f7f3ee]/60">
                      ID histórico {effectiveExercise.id} · Gravações preservadas localmente mesmo sem análise online
                    </span>
                  </div>
                  <div className="space-y-2">
                    {currentExerciseHistory.slice(0, 12).map((hist) => (
                      <div
                        key={hist.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#071020]/70 p-3 text-xs"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 text-[#f5cfb6]">
                            <span className="tabular-nums font-bold">
                              {new Date(hist.createdAt).toLocaleString('pt-BR')}
                            </span>
                            <span className="text-white/30">·</span>
                            <span>Parte {hist.part}</span>
                            {hist.excerptTitle && (
                              <>
                                <span className="text-white/30">·</span>
                                <span className="truncate">{hist.excerptTitle}</span>
                              </>
                            )}
                            <span className="text-white/30">·</span>
                            <span className="text-[#f7f3ee]/70">{hist.evaluation.origin}</span>
                            {!hist.synced && (
                              <>
                                <span className="text-white/30">·</span>
                                <span className="text-amber-200">Sincronização pendente</span>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <span className="tabular-nums text-sm font-extrabold text-[#f5cfb6]">
                            {hist.evaluation.overallScore.toFixed(1)}/10
                          </span>
                          <button
                            type="button"
                            onClick={() => playHistoryAudio(hist)}
                            className="mg-btn-press inline-flex items-center gap-1 rounded-xl border border-white/12 bg-white/5 px-2.5 py-1.5 font-semibold text-[#f7f3ee] hover:bg-white/10"
                          >
                            <Play className="h-3 w-3" />
                            <span>{playingHistId === hist.id ? 'Tocando' : 'Ouvir'}</span>
                          </button>
                          {canUseAi && hist.evaluation.origin !== 'Analisado por IA' && (
                            <button
                              type="button"
                              disabled={isRetryingAi}
                              onClick={() => onRetryAiAnalysis(hist)}
                              className="mg-btn-press inline-flex items-center gap-1 rounded-xl border border-[#d48655]/45 bg-[#d48655]/15 px-2.5 py-1.5 font-semibold text-[#f5cfb6] hover:bg-[#d48655]/25 disabled:opacity-50"
                            >
                              <RefreshCw
                                className={`h-3 w-3 ${isRetryingAi ? 'animate-spin' : ''}`}
                              />
                              <span>IA</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};
