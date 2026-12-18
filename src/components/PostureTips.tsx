import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Compass, CheckCircle2, Circle, Info } from 'lucide-react';
import { MANDATORY_SAFETY_NOTICES } from '../data/blocksMeta';

interface PosturePillar {
  id: string;
  title: string;
  cue: string;
  detail: string;
}

const POSTURE_PILLARS: PosturePillar[] = [
  {
    id: 'cervical',
    title: 'Eixo cervical neutro',
    cue: 'Queixo paralelo ao chão',
    detail:
      'Alongue suavemente o topo da cabeça sem projetar o pescoço à frente nem forçar o queixo para baixo, mantendo a garganta livre.',
  },
  {
    id: 'ombros',
    title: 'Ombros soltos e esterno estável',
    cue: 'Sem elevar na inspiração',
    detail:
      'Deixe os ombros pesados e distantes das orelhas. Um tórax aberto sem rigidez favorece ressonância mais encorpada e natural.',
  },
  {
    id: 'base',
    title: 'Base corporal equilibrada',
    cue: 'Pés firmes ou ísquios apoiados',
    detail:
      'Distribua o peso por igual nos dois pés (com joelhos destravados) ou apoie bem os ísquios na cadeira para evitar esforço compensatório.',
  },
  {
    id: 'respiracao',
    title: 'Respiração baixa e fluxo calmo',
    cue: 'Expansão costal suave',
    detail:
      'Inspire silenciosamente expandindo costelas inferiores e abdômen; solte o som como um fluxo contínuo, com controle e sem empurrar.',
  },
];

export const PostureTips: React.FC = () => {
  const [expanded, setExpanded] = useState(false);
  const [checkedIds, setCheckedIds] = useState<string[]>([]);

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const alignedCount = checkedIds.length;

  return (
    <section
      aria-label="Dicas de Postura"
      className="mg-card-subtle rounded-[1.4rem] p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#d48655]/35 bg-[#d48655]/12 text-[#f5cfb6]">
            <Compass className="h-4 w-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-xs font-bold tracking-widest text-[#f5cfb6] uppercase">
                Dicas de Postura
              </h3>
              <span className="text-white/25">·</span>
              <span className="tabular-nums text-[11px] text-[#f7f3ee]/65">
                Alinhamento {alignedCount}/{POSTURE_PILLARS.length}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[#f7f3ee]/70">
              Orientações rápidas para alinhar o corpo e a respiração em busca de um som mais grave e ressonante.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="mg-btn-press inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border border-white/12 bg-white/5 px-3 py-1.5 text-xs font-semibold text-[#f5cfb6] hover:bg-white/10"
        >
          <span>{expanded ? 'Recolher' : 'Ver orientações'}</span>
          {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </div>

      {expanded && (
        <div className="mt-4 space-y-3">
          <div className="grid gap-2.5 sm:grid-cols-2">
            {POSTURE_PILLARS.map((pillar) => {
              const checked = checkedIds.includes(pillar.id);
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => toggleCheck(pillar.id)}
                  className={`mg-btn-press flex items-start gap-2.5 rounded-2xl border p-3.5 text-left ${
                    checked
                      ? 'border-[#d48655]/55 bg-[#d48655]/12'
                      : 'border-white/10 bg-[#071020]/65 hover:border-white/20'
                  }`}
                >
                  {checked ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#d48655]" />
                  ) : (
                    <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#f7f3ee]/35" />
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span className="text-xs font-bold text-[#f7f3ee]">{pillar.title}</span>
                      <span className="text-[11px] font-medium text-[#f5cfb6]/80">
                        {pillar.cue}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#f7f3ee]/70">
                      {pillar.detail}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex items-start gap-2 text-[11px] leading-relaxed text-[#f7f3ee]/55">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#d48655]/80" />
            <span>
              Percepção corporal pessoal: o áudio captado não verifica postura física. {MANDATORY_SAFETY_NOTICES.tongueAnatomy}
            </span>
          </div>
        </div>
      )}
    </section>
  );
};
