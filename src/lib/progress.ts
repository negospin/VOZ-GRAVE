import type { AttemptRecord, CatalogBlock } from '../types/training';

export const BLOCK1_MAX_RECENT_RESULTS = 13;

export interface Block1LevelProgress {
  level: string;
  attemptsCount: number;
  totalAttemptsCount: number;
  avgOverall: number | null;
  avgIes: number | null;
  avgCet: number | null;
  avgIrl: number | null;
  avgEac: number | null;
  avgFtr: number | null;
  dominated: boolean; // IES & IRL / overall > 8.5
}

export interface Block1RecentSummary {
  maxResults: number;
  count: number;
  sessions: AttemptRecord[];
  avgOverall: number | null;
  criteriaAverages: {
    IES: number | null;
    CET: number | null;
    IRL: number | null;
    EAC: number | null;
    FTR: number | null;
  };
}

export interface Block1ExerciseRecentSummary {
  exerciseId: string;
  maxResults: number;
  count: number;
  sessions: AttemptRecord[]; // newest first (up to maxResults)
  chronologicalSessions: AttemptRecord[]; // oldest to newest (up to maxResults)
  avgOverall: number | null;
  overallScores: number[]; // chronological (oldest -> newest)
  criteriaAverages: {
    IES: number | null;
    CET: number | null;
    IRL: number | null;
    EAC: number | null;
    FTR: number | null;
  };
  criteriaHistory: {
    IES: number[];
    CET: number[];
    IRL: number[];
    EAC: number[];
    FTR: number[];
  };
  additionalCriteriaHistory: Record<string, { avg: number; scores: number[] }>;
}

export interface Block3MasteryProgress {
  byLevel: Record<'Fácil' | 'Médio' | 'Difícil', { countAbove9: number; mastered: boolean }>;
  byStyle: Record<'neutro' | 'jornalistico' | 'teatral', { bestScore: number; above85: boolean }>;
  expressiveMastery: boolean; // all 3 styles > 8.5
}

const round1 = (n: number) => Math.round(n * 10) / 10;

export function computeBlock1ExerciseRecentSummary(
  attempts: AttemptRecord[],
  exerciseId: string,
  maxResults = BLOCK1_MAX_RECENT_RESULTS
): Block1ExerciseRecentSummary {
  const sameExercise = attempts
    .filter((a) => a.blockNumber === 1 && a.exerciseId === exerciseId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, maxResults);

  if (sameExercise.length === 0) {
    return {
      exerciseId,
      maxResults,
      count: 0,
      sessions: [],
      chronologicalSessions: [],
      avgOverall: null,
      overallScores: [],
      criteriaAverages: { IES: null, CET: null, IRL: null, EAC: null, FTR: null },
      criteriaHistory: { IES: [], CET: [], IRL: [], EAC: [], FTR: [] },
      additionalCriteriaHistory: {},
    };
  }

  const chronological = [...sameExercise].reverse();
  const avgOf = (getter: (a: AttemptRecord) => number) =>
    round1(sameExercise.reduce((s, a) => s + getter(a), 0) / sameExercise.length);

  const additionalCriteriaHistory: Record<string, { avg: number; scores: number[] }> = {};
  const allAdditionalNames = new Set<string>();
  for (const s of chronological) {
    for (const c of s.evaluation.additionalCriteria || []) {
      allAdditionalNames.add(c.name);
    }
  }
  for (const name of allAdditionalNames) {
    const scores: number[] = [];
    for (const s of chronological) {
      const hit = s.evaluation.additionalCriteria?.find((c) => c.name === name);
      if (hit) scores.push(round1(hit.score));
    }
    if (scores.length > 0) {
      additionalCriteriaHistory[name] = {
        avg: round1(scores.reduce((acc, v) => acc + v, 0) / scores.length),
        scores,
      };
    }
  }

  return {
    exerciseId,
    maxResults,
    count: sameExercise.length,
    sessions: sameExercise,
    chronologicalSessions: chronological,
    avgOverall: avgOf((a) => a.evaluation.overallScore),
    overallScores: chronological.map((a) => round1(a.evaluation.overallScore)),
    criteriaAverages: {
      IES: avgOf((a) => a.evaluation.mainMetrics.IES.score),
      CET: avgOf((a) => a.evaluation.mainMetrics.CET.score),
      IRL: avgOf((a) => a.evaluation.mainMetrics.IRL.score),
      EAC: avgOf((a) => a.evaluation.mainMetrics.EAC.score),
      FTR: avgOf((a) => a.evaluation.mainMetrics.FTR.score),
    },
    criteriaHistory: {
      IES: chronological.map((a) => round1(a.evaluation.mainMetrics.IES.score)),
      CET: chronological.map((a) => round1(a.evaluation.mainMetrics.CET.score)),
      IRL: chronological.map((a) => round1(a.evaluation.mainMetrics.IRL.score)),
      EAC: chronological.map((a) => round1(a.evaluation.mainMetrics.EAC.score)),
      FTR: chronological.map((a) => round1(a.evaluation.mainMetrics.FTR.score)),
    },
    additionalCriteriaHistory,
  };
}

export function computeBlock1RecentSummary(
  attempts: AttemptRecord[],
  maxResults = BLOCK1_MAX_RECENT_RESULTS
): Block1RecentSummary {
  const b1 = attempts
    .filter((a) => a.blockNumber === 1)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, maxResults);

  if (b1.length === 0) {
    return {
      maxResults,
      count: 0,
      sessions: [],
      avgOverall: null,
      criteriaAverages: { IES: null, CET: null, IRL: null, EAC: null, FTR: null },
    };
  }

  const avgOf = (getter: (a: AttemptRecord) => number) =>
    round1(b1.reduce((s, a) => s + getter(a), 0) / b1.length);

  return {
    maxResults,
    count: b1.length,
    sessions: b1,
    avgOverall: avgOf((a) => a.evaluation.overallScore),
    criteriaAverages: {
      IES: avgOf((a) => a.evaluation.mainMetrics.IES.score),
      CET: avgOf((a) => a.evaluation.mainMetrics.CET.score),
      IRL: avgOf((a) => a.evaluation.mainMetrics.IRL.score),
      EAC: avgOf((a) => a.evaluation.mainMetrics.EAC.score),
      FTR: avgOf((a) => a.evaluation.mainMetrics.FTR.score),
    },
  };
}

export function computeBlock1Progress(
  attempts: AttemptRecord[],
  maxRecent = BLOCK1_MAX_RECENT_RESULTS
): Block1LevelProgress[] {
  const b1 = attempts
    .filter((a) => a.blockNumber === 1)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const levels = ['Iniciante', 'Médio', 'Profissional', 'Expert'];

  return levels.map((level) => {
    const allMatching = b1.filter(
      (a) => (a.levelLabel || '').toLowerCase() === level.toLowerCase()
    );
    const matching = allMatching.slice(0, maxRecent);
    if (matching.length === 0) {
      return {
        level,
        attemptsCount: 0,
        totalAttemptsCount: 0,
        avgOverall: null,
        avgIes: null,
        avgCet: null,
        avgIrl: null,
        avgEac: null,
        avgFtr: null,
        dominated: false,
      };
    }
    const avgOverall =
      matching.reduce((s, a) => s + a.evaluation.overallScore, 0) / matching.length;
    const avgIes =
      matching.reduce((s, a) => s + a.evaluation.mainMetrics.IES.score, 0) / matching.length;
    const avgCet =
      matching.reduce((s, a) => s + a.evaluation.mainMetrics.CET.score, 0) / matching.length;
    const avgIrl =
      matching.reduce((s, a) => s + a.evaluation.mainMetrics.IRL.score, 0) / matching.length;
    const avgEac =
      matching.reduce((s, a) => s + a.evaluation.mainMetrics.EAC.score, 0) / matching.length;
    const avgFtr =
      matching.reduce((s, a) => s + a.evaluation.mainMetrics.FTR.score, 0) / matching.length;
    const hasHigh = matching.some(
      (a) =>
        a.evaluation.mainMetrics.IES.score > 8.5 &&
        a.evaluation.mainMetrics.IRL.score > 8.5
    );
    return {
      level,
      attemptsCount: matching.length,
      totalAttemptsCount: allMatching.length,
      avgOverall: round1(avgOverall),
      avgIes: round1(avgIes),
      avgCet: round1(avgCet),
      avgIrl: round1(avgIrl),
      avgEac: round1(avgEac),
      avgFtr: round1(avgFtr),
      dominated: hasHigh || (avgIes > 8.5 && avgIrl > 8.5),
    };
  });
}

export function computeBlock3Mastery(attempts: AttemptRecord[]): Block3MasteryProgress {
  const b3 = attempts.filter((a) => a.blockNumber === 3);

  const countLevelAbove9 = (lvl: string) =>
    b3.filter(
      (a) =>
        (a.levelLabel || 'Fácil').toLowerCase() === lvl.toLowerCase() &&
        a.evaluation.overallScore > 9.0
    ).length;

  const facilCount = countLevelAbove9('Fácil');
  const medioCount = countLevelAbove9('Médio');
  const dificilCount = countLevelAbove9('Difícil');

  const bestForStyle = (styleKey: string) => {
    const list = b3.filter((a) => (a.style || '').toLowerCase() === styleKey);
    if (list.length === 0) return 0;
    return Math.max(...list.map((a) => a.evaluation.overallScore));
  };

  const nBest = bestForStyle('neutro');
  const jBest = bestForStyle('jornalistico');
  const tBest = bestForStyle('teatral');

  return {
    byLevel: {
      Fácil: { countAbove9: facilCount, mastered: facilCount >= 3 },
      Médio: { countAbove9: medioCount, mastered: medioCount >= 3 },
      Difícil: { countAbove9: dificilCount, mastered: dificilCount >= 3 },
    },
    byStyle: {
      neutro: { bestScore: nBest, above85: nBest > 8.5 },
      jornalistico: { bestScore: jBest, above85: jBest > 8.5 },
      teatral: { bestScore: tBest, above85: tBest > 8.5 },
    },
    expressiveMastery: nBest > 8.5 && jBest > 8.5 && tBest > 8.5,
  };
}

export function getPreviousExerciseSessions(
  attempts: AttemptRecord[],
  exerciseId: string,
  excludeAttemptId?: string,
  limit = 3
): AttemptRecord[] {
  return attempts
    .filter((a) => a.exerciseId === exerciseId && a.id !== excludeAttemptId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);
}

export function computeBlockCompletionStats(
  blocks: CatalogBlock[],
  attempts: AttemptRecord[]
) {
  return blocks.map((b) => {
    const blockAttempts = attempts.filter((a) => a.blockNumber === b.blockNumber);
    const uniqueExercises = new Set(blockAttempts.map((a) => a.exerciseId));
    const avgScore =
      blockAttempts.length > 0
        ? blockAttempts.reduce((s, a) => s + a.evaluation.overallScore, 0) / blockAttempts.length
        : null;
    return {
      blockNumber: b.blockNumber,
      totalExercises: b.exercises.length,
      practicedExercises: uniqueExercises.size,
      totalAttempts: blockAttempts.length,
      avgScore: avgScore !== null ? Math.round(avgScore * 10) / 10 : null,
    };
  });
}

export interface Block11ExerciseProgress {
  exerciseId: string;
  code: string;
  title: string;
  phase: 'Fase 1 · Fundamentos expressivos' | 'Fase 2 · Sustentação narrativa';
  recordingsCount: number;
  avgOverall: number | null;
  avgRespiratory: number | null;
  consolidated: boolean; // >= 3 valid recordings AND avgOverall >= 8.0
  pendingAiCount: number;
}

export interface Block11PhaseSummary {
  phase: 'Fase 1 · Fundamentos expressivos' | 'Fase 2 · Sustentação narrativa';
  shortLabel: string;
  consolidatedCount: number;
  totalExercises: number;
  recordingsCount: number;
  percentConsolidated: number;
  exercises: Block11ExerciseProgress[];
}

export interface Block11ProgressSummary {
  phase1: Block11PhaseSummary;
  phase2: Block11PhaseSummary;
  byExerciseId: Record<string, Block11ExerciseProgress>;
  totalConsolidated: number;
  totalExercises: number;
  totalRecordings: number;
}

export function computeBlock11Progress(
  attempts: AttemptRecord[],
  block11?: CatalogBlock
): Block11ProgressSummary {
  const b11Attempts = attempts.filter((a) => a.blockNumber === 11);
  const exercises = block11?.exercises || [];

  const byExerciseId: Record<string, Block11ExerciseProgress> = {};
  const phase1List: Block11ExerciseProgress[] = [];
  const phase2List: Block11ExerciseProgress[] = [];

  for (const ex of exercises) {
    const matching = b11Attempts.filter((a) => a.exerciseId === ex.id);
    const recordingsCount = matching.length;
    const avgOverall =
      recordingsCount > 0
        ? round1(matching.reduce((s, a) => s + a.evaluation.overallScore, 0) / recordingsCount)
        : null;

    const respScores = matching
      .map((a) => {
        if (a.evaluation.respiratoryControl) return a.evaluation.respiratoryControl.score;
        const respCrit = a.evaluation.additionalCriteria?.find((c) => c.name === 'Respiração');
        return respCrit ? respCrit.score : null;
      })
      .filter((v): v is number => v !== null);

    const avgRespiratory =
      respScores.length > 0
        ? round1(respScores.reduce((s, v) => s + v, 0) / respScores.length)
        : null;

    const consolidated =
      recordingsCount >= 3 && avgOverall !== null && avgOverall >= 8.0;

    const pendingAiCount = matching.filter(
      (a) => a.evaluation.origin === 'Aguardando análise IA' || (!a.synced && a.evaluation.origin !== 'Analisado por IA')
    ).length;

    const phase: Block11ExerciseProgress['phase'] =
      ex.phase ||
      (ex.order <= 9
        ? 'Fase 1 · Fundamentos expressivos'
        : 'Fase 2 · Sustentação narrativa');

    const item: Block11ExerciseProgress = {
      exerciseId: ex.id,
      code: ex.code,
      title: ex.title,
      phase,
      recordingsCount,
      avgOverall,
      avgRespiratory,
      consolidated,
      pendingAiCount,
    };

    byExerciseId[ex.id] = item;
    if (phase.startsWith('Fase 1')) phase1List.push(item);
    else phase2List.push(item);
  }

  const p1Total = phase1List.length || 9;
  const p2Total = phase2List.length || 8;
  const p1Cons = phase1List.filter((e) => e.consolidated).length;
  const p2Cons = phase2List.filter((e) => e.consolidated).length;
  const p1Recs = phase1List.reduce((s, e) => s + e.recordingsCount, 0);
  const p2Recs = phase2List.reduce((s, e) => s + e.recordingsCount, 0);

  return {
    phase1: {
      phase: 'Fase 1 · Fundamentos expressivos',
      shortLabel: 'Fase 1 · Fundamentos expressivos',
      consolidatedCount: p1Cons,
      totalExercises: p1Total,
      recordingsCount: p1Recs,
      percentConsolidated: Math.round((p1Cons / p1Total) * 100),
      exercises: phase1List,
    },
    phase2: {
      phase: 'Fase 2 · Sustentação narrativa',
      shortLabel: 'Fase 2 · Sustentação narrativa',
      consolidatedCount: p2Cons,
      totalExercises: p2Total,
      recordingsCount: p2Recs,
      percentConsolidated: Math.round((p2Cons / p2Total) * 100),
      exercises: phase2List,
    },
    byExerciseId,
    totalConsolidated: p1Cons + p2Cons,
    totalExercises: p1Total + p2Total,
    totalRecordings: p1Recs + p2Recs,
  };
}

