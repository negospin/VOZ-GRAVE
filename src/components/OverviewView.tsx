import React from 'react';
import { ArrowRight, Mic, ShieldAlert, Sparkles, Cpu } from 'lucide-react';
import type { AttemptRecord, CatalogBlock } from '../types/training';
import { BLOCKS_META, MANDATORY_SAFETY_NOTICES } from '../data/blocksMeta';

interface OverviewViewProps {
  catalog: CatalogBlock[];
  attempts: AttemptRecord[];
  onStartBlock: (blockNum: number) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  catalog,
  attempts,
  onStartBlock,
}) => {
  const totalExercises = catalog.reduce((s, b) => s + b.exercises.length, 0);
  const practicedCount = new Set(attempts.map((a) => a.exerciseId)).size;

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6">
      {/* Hero Card */}
      <section className="mg-card rounded-[1.8rem] p-6 sm:p-10">
        <div className="max-w-3xl">
          <p className="text-xs font-bold tracking-widest text-[#f5cfb6] uppercase">
            MEU GRAVE · Treino Vocal
          </p>
          <h1 className="font-editorial mt-3 text-3xl leading-tight text-[#f7f3ee] sm:text-5xl">
            Construir profundidade com controle, não com força.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#f7f3ee]/80 sm:text-base">
            Um laboratório de treino vocal para desenvolver profundidade, fluxo, clareza,
            articulação, presença e expressão por meio de exercícios progressivos e leitura
            guiada.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onStartBlock(1)}
              className="mg-btn-press inline-flex items-center gap-2 rounded-2xl bg-[#d48655] px-5 py-3 text-sm font-bold text-[#1a0d06] shadow-lg shadow-[#d48655]/20 hover:bg-[#e09362]"
            >
              <Mic className="h-4 w-4" />
              <span>Ir para o Treino</span>
            </button>
            <div className="tabular-nums text-xs text-[#f7f3ee]/70">
              <span>{catalog.length} blocos</span>
              <span className="mx-2 text-white/30">·</span>
              <span>{totalExercises} exercícios canônicos</span>
              <span className="mx-2 text-white/30">·</span>
              <span>{practicedCount} praticados neste dispositivo</span>
            </div>
          </div>
        </div>
      </section>

      {/* Dual Analysis & Optional Account Summary */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="mg-card-subtle rounded-[1.5rem] p-5 sm:p-6">
          <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-[#f5cfb6] uppercase">
            <Cpu className="h-4 w-4 text-[#d48655]" />
            <span>Análise local</span>
          </div>
          <h2 className="font-editorial mt-2 text-xl text-[#f7f3ee]">
            Captura imediata no dispositivo
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[#f7f3ee]/75">
            Funciona sem login e sem internet. Extrai duração, amplitude média, estabilidade,
            proporção de baixa frequência, F0 observado, pausas e ataques acústicos para gerar
            imediatamente a <strong>Estimativa local</strong> nas 5 métricas principais e 18
            critérios adicionais.
          </p>
        </div>

        <div className="mg-card-subtle rounded-[1.5rem] p-5 sm:p-6">
          <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-[#f5cfb6] uppercase">
            <Sparkles className="h-4 w-4 text-[#d48655]" />
            <span>Análise por IA &amp; Histórico online</span>
          </div>
          <h2 className="font-editorial mt-2 text-xl text-[#f7f3ee]">
            Avaliação auditiva e transcrição opcional
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[#f7f3ee]/75">
            {MANDATORY_SAFETY_NOTICES.optionalAccount} Quando sincronizada, a IA transcreve falas
            aplicáveis, compara palavras esperadas e avalia características estritamente audíveis,
            substituindo a estimativa local apenas quando concluir com sucesso.
          </p>
        </div>
      </section>

      {/* 10 Canonical Blocks Directory */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-editorial text-2xl text-[#f7f3ee]">
            Os {catalog.length} blocos do catálogo
          </h2>
          <span className="text-xs text-[#f7f3ee]/65">
            Rotinas independentes, conta e análise compartilhadas.
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {BLOCKS_META.map((bm) => {
            const catBlock = catalog.find((c) => c.blockNumber === bm.number);
            const count = catBlock?.exercises.length ?? bm.totalExercises;
            const practicedInBlock = new Set(
              attempts.filter((a) => a.blockNumber === bm.number).map((a) => a.exerciseId)
            ).size;

            return (
              <button
                key={bm.number}
                type="button"
                onClick={() => onStartBlock(bm.number)}
                className="mg-card-subtle mg-btn-press group flex flex-col justify-between rounded-[1.4rem] p-5 text-left hover:border-[#d48655]/50"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold text-[#f5cfb6]">
                    <span>Bloco {String(bm.number).padStart(2, '0')}</span>
                    <span className="tabular-nums text-[#f7f3ee]/65">
                      {practicedInBlock}/{count} exercícios
                    </span>
                  </div>
                  <h3 className="font-editorial mt-2 text-xl text-[#f7f3ee] group-hover:text-[#f5cfb6]">
                    {bm.shortTitle}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#f7f3ee]/70">
                    {bm.subtitle}
                  </p>
                </div>

                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#d48655]">
                  <span>Abrir bloco</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <footer className="flex items-start gap-2.5 rounded-2xl border border-white/10 bg-[#060e1c]/75 p-4 text-xs text-[#f7f3ee]/65">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#d48655]" />
        <p>
          {MANDATORY_SAFETY_NOTICES.tongueAnatomy} {MANDATORY_SAFETY_NOTICES.noMedicalDiagnosis}
        </p>
      </footer>
    </div>
  );
};
