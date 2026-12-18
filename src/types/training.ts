export type NavView = 'visao-geral' | 'treino' | 'evolucao' | 'perfil';

export type AnalysisOrigin =
  | 'Estimativa local'
  | 'Analisado por IA'
  | 'Aguardando análise IA';

export type MainMetricKey = 'IES' | 'CET' | 'IRL' | 'EAC' | 'FTR';

export type ExercisePart = 'A' | 'B' | 'unica';

export type ReliabilityLevel = 'Alta' | 'Média' | 'Limitada';

export type Block11Phase = 'Fase 1 · Fundamentos expressivos' | 'Fase 2 · Sustentação narrativa';

export interface Block11ProsodyProfile {
  rhythm: string;
  intensity: string;
  pitchVariation: string;
  pauses: string;
  closing: string;
}

export interface Block11NarrativeExcerpt {
  id: string;
  index: number;
  title: string;
  opening: string;
  fullText: string;
  beats: string[];
  emphasisWords: string[];
  interpretationNotes: string;
  articulatoryTargets: string[];
  isOptional?: boolean;
}

export interface Block11CriterionScore {
  key: 'encorpamento' | 'fechamento' | 'projecao' | 'clareza' | 'intencao_ritmo';
  label: string;
  description: string;
  score: number;
  comment: string;
}

export interface RespiratoryControlIndicator {
  label: string;
  score: number;
  comment: string;
}

export interface ExerciseItem {
  id: string;
  order: number;
  title: string;
  blockNumber: number;
  code: string;
  group: string;
  frontFocus: string;
  technicalGroup?: string;
  front?: string;
  level: string;
  internalLevel: string;
  partBMode?: string;
  defaultDurationSec?: number;
  partADurationSec?: number;
  partBDurationSec?: number;
  defaultBpm?: number;
  repetitions?: number;
  format?: string;
  contextualCriteria?: string[];
  variants?: Record<string, string>;
  availableStyles?: string[];
  selfObservation?: string[];
  instructions: string;
  partA?: string;
  partB?: string;
  // Block 11 optional extensions
  phase?: Block11Phase;
  intention?: string;
  prosodyProfile?: Block11ProsodyProfile;
  calibration?: string;
  excerpts?: Block11NarrativeExcerpt[];
}

export interface CatalogBlock {
  blockNumber: number;
  rawTitle: string;
  declaredCount: number;
  exercises: ExerciseItem[];
}

export interface MainMetricScore {
  key: MainMetricKey;
  label: string;
  description: string;
  score: number;
  comment: string;
  audibleEvidence?: string;
  recommendedAction?: string;
}

export interface AdditionalCriterionScore {
  name: string;
  description: string;
  score: number;
  comment: string;
  audibleEvidence?: string;
  recommendedAction?: string;
  isContextualPriority?: boolean;
}

export interface AcousticSignalStats {
  durationSec: number;
  avgAmplitude: number;
  amplitudeStability: number;
  lowFreqRatio: number;
  f0MeanHz: number | null;
  f0MinHz: number | null;
  f0MaxHz: number | null;
  f0Stability: number;
  voicedRatio: number;
  pauseCount: number;
  pauseRatio: number;
  attackCount: number;
  attackRatePerSec: number;
  breathNoiseCandidates: number;
  firstHalfStability: number;
  secondHalfStability: number;
}

export interface WordDiff {
  expected: string;
  actual: string;
  status: 'ok' | 'substituida' | 'omitida' | 'extra';
}

export interface AttemptEvaluation {
  overallScore: number;
  reliability: ReliabilityLevel;
  reliabilityNote: string;
  origin: AnalysisOrigin;
  mainMetrics: Record<MainMetricKey, MainMetricScore>;
  additionalCriteria: AdditionalCriterionScore[];
  legacyUniqueCriteria: AdditionalCriterionScore[];
  block11Criteria?: Block11CriterionScore[];
  respiratoryControl?: RespiratoryControlIndicator;
  feedback: string;
  overallRecommendedAction?: string;
  strengths?: string[];
  priorityImprovements?: string[];
  criteriaRelations?: string;
  nextAttemptGuidance?: string;
  appliedWeights?: Record<MainMetricKey, number>;
  transcription?: string;
  wordDiffs?: WordDiff[];
  signalStats?: AcousticSignalStats;
  evaluatedAt: string;
  errorMessage?: string;
}

export interface AttemptRecord {
  id: string;
  exerciseId: string;
  exerciseCode?: string;
  phase?: string;
  blockNumber: number;
  exerciseTitle: string;
  part: ExercisePart;
  expectedText?: string;
  excerptId?: string;
  excerptTitle?: string;
  mode?: string;
  levelLabel?: string;
  bpm?: number;
  style?: string;
  selfObservationChecked?: string[];
  createdAt: string;
  durationSec: number;
  mimeType: string;
  hasLocalAudio: boolean;
  synced: boolean;
  practitionerId?: string | null;
  evaluation: AttemptEvaluation;
}

export interface PractitionerProfile {
  id: string;
  name: string;
  email: string;
  analysisEngine: 'gemini' | 'local';
  createdAt: string;
}

export interface SpecialVozTrovaoItem {
  id: string;
  title: string;
  focus: string;
  durationSec: number;
  promptText: string;
  guidance: string;
}
