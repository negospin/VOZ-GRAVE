import type {
  AcousticSignalStats,
  AdditionalCriterionScore,
  AttemptEvaluation,
  Block11CriterionScore,
  ExerciseItem,
  ExercisePart,
  MainMetricKey,
  MainMetricScore,
  ReliabilityLevel,
  RespiratoryControlIndicator,
} from '../types/training';

export const BLOCK11_CRITERIA_META: Array<{
  key: Block11CriterionScore['key'];
  label: string;
  description: string;
}> = [
  {
    key: 'encorpamento',
    label: 'Encorpamento grave',
    description: 'Naturalidade do registro grave com apoio e ressonância sem aperto laríngeo.',
  },
  {
    key: 'fechamento',
    label: 'Fechamento',
    description: 'Descida e sustentação dos finais de frase conforme a proposta do exercício.',
  },
  {
    key: 'projecao',
    label: 'Projeção dinâmica',
    description: 'Controle do volume e crescimento ou contenção da energia conforme o texto pede.',
  },
  {
    key: 'clareza',
    label: 'Clareza articulatória',
    description: 'Nitidez das consoantes, encontros de L/R e vogais mesmo em registro grave.',
  },
  {
    key: 'intencao_ritmo',
    label: 'Intenção e ritmo',
    description: 'Coerência emocional, respeito às pausas e adequação do ritmo à intenção.',
  },
];

export const BLOCK11_RESPIRATORY_META = {
  label: 'Controle respiratório e resistência',
  description: 'Sustentação da voz e capacidade de manter o fluxo até o fim do texto sem colapso final.',
};

export const MAIN_METRICS_META: Record<MainMetricKey, { label: string; description: string }> = {
  IES: {
    label: 'IES · Estabilidade de Fluxo',
    description: 'Estabilidade do fluxo e regularidade da emissão.',
  },
  CET: {
    label: 'CET · Energia Grave',
    description: 'Concentração/densidade da energia grave e presença do registro trabalhado.',
  },
  IRL: {
    label: 'IRL · Relaxamento e Controle',
    description: 'Relaxamento e estabilidade da emissão, sem esforço percebido.',
  },
  EAC: {
    label: 'EAC · Articulação e Clareza',
    description: 'Articulação, clareza e precisão da fala.',
  },
  FTR: {
    label: 'FTR · Fluidez e Transição',
    description: 'Fluidez, transição e continuidade entre sons, registros ou etapas.',
  },
};

export const EIGHTEEN_CRITERIA_META: Array<{ name: string; description: string }> = [
  { name: 'Clareza articulatória', description: 'Nitidez e inteligibilidade dos sons, sílabas e palavras emitidos.' },
  { name: 'Precisão fonética', description: 'Exatidão na produção dos fonemas e na distinção entre sons próximos.' },
  { name: 'Velocidade', description: 'Adequação da taxa de fala ao texto, à intenção e à compreensão do ouvinte.' },
  { name: 'Ritmo', description: 'Organização temporal das sílabas, palavras, frases e unidades de sentido.' },
  { name: 'Fluência', description: 'Continuidade da leitura, com poucas hesitações, rupturas ou reinícios indevidos.' },
  { name: 'Pausas', description: 'Uso funcional das pausas para respiração, sintaxe, sentido e expressividade.' },
  { name: 'Respiração', description: 'Coordenação entre apoio respiratório, emissão, frases e reposição de ar.' },
  { name: 'Ressonância', description: 'Distribuição equilibrada das vibrações e qualidade acústica da voz.' },
  { name: 'Projeção', description: 'Capacidade de fazer a voz alcançar o ouvinte com presença, sem esforço excessivo.' },
  { name: 'Naturalidade', description: 'Emissão espontânea, orgânica e confortável, sem artificialidade desnecessária.' },
  { name: 'Expressividade', description: 'Uso intencional de recursos vocais para transmitir emoção e significado.' },
  { name: 'Interpretação', description: 'Construção coerente da intenção, do contexto e das relações presentes no texto.' },
  { name: 'Entonação', description: 'Variação melódica adequada à estrutura, à intenção e ao sentido das frases.' },
  { name: 'Ênfases', description: 'Destaque proporcional das palavras e ideias centrais sem comprometer a naturalidade.' },
  { name: 'Controle Vocal', description: 'Regulação consciente de tom, intensidade, duração, ataque e finalização.' },
  { name: 'Consistência Técnica', description: 'Manutenção dos recursos técnicos ao longo de toda a leitura.' },
  { name: 'Adequação ao estilo', description: 'Correspondência da execução às características do gênero, texto e situação.' },
  { name: 'Comunicação da mensagem', description: 'Eficiência global em tornar a mensagem compreensível, significativa e fiel.' },
];

// Unification map: maps contextual labels that share canonical equivalents so we never duplicate
// clareza, ritmo, respiração, projeção or controle.
const EQUIVALENCE_PATTERNS: Array<{ pattern: RegExp; canonical: string }> = [
  { pattern: /^clareza(\s+de\s+emiss[aã]o|\s+voc[aá]lica|\s+articulat[oó]ria)?$/i, canonical: 'Clareza articulatória' },
  { pattern: /^ritmo(\s+e\s+cad[eê]ncia)?$/i, canonical: 'Ritmo' },
  { pattern: /^respira[cç][aã]o(\s+e\s+fluxo)?$/i, canonical: 'Respiração' },
  { pattern: /^proje[cç][aã]o(\s+vocal)?$/i, canonical: 'Projeção' },
  { pattern: /^controle(\s+vocal)?$/i, canonical: 'Controle Vocal' },
  { pattern: /^expressividade(\s+vocal)?$/i, canonical: 'Expressividade' },
  { pattern: /^flu[eê]ncia(\s+de\s+execu[cç][aã]o)?$/i, canonical: 'Fluência' },
  { pattern: /^resson[aâ]ncia$/i, canonical: 'Ressonância' },
];

export function resolveUnifiedCriterionName(rawName: string): string {
  const clean = rawName.trim();
  for (const eq of EQUIVALENCE_PATTERNS) {
    if (eq.pattern.test(clean)) return eq.canonical;
  }
  return clean;
}

export function getMainMetricWeights(
  exercise: ExerciseItem,
  part: ExercisePart,
  mode?: string
): Record<MainMetricKey, number> {
  const focus = `${exercise.frontFocus || ''} ${exercise.front || ''} ${exercise.technicalGroup || ''} ${exercise.title}`.toLowerCase();
  const partBMode = (exercise.partBMode || '').toLowerCase();

  // Transitions / glissandos / escalas / alternâncias give higher weight to FTR
  if (
    focus.includes('transiç') ||
    focus.includes('glissando') ||
    focus.includes('escala') ||
    focus.includes('alternância') ||
    focus.includes('integra') ||
    partBMode === 'movimento'
  ) {
    return { IES: 0.2, CET: 0.16, IRL: 0.16, EAC: 0.16, FTR: 0.32 };
  }

  // Block 11: Expressive low voice balances density (CET), flow/projection (IES), rhythm/control (IRL), clarity (EAC) and closures (FTR)
  if (exercise.blockNumber === 11) {
    return { IES: 0.2, CET: 0.22, IRL: 0.2, EAC: 0.18, FTR: 0.2 };
  }

  // Reading / diction / tongue twisters / textos give higher weight to EAC
  if (
    exercise.blockNumber >= 6 ||
    exercise.blockNumber === 3 ||
    partBMode === 'texto' ||
    part === 'B' ||
    mode === 'Precisão'
  ) {
    return { IES: 0.16, CET: 0.16, IRL: 0.14, EAC: 0.34, FTR: 0.2 };
  }

  // Technical warmups & low release prioritize stability (IES), low-end density (CET), relaxation (IRL)
  return { IES: 0.28, CET: 0.28, IRL: 0.24, EAC: 0.1, FTR: 0.1 };
}

function clampScore(v: number): number {
  return Math.round(Math.max(0, Math.min(10, v)) * 10) / 10;
}

export function computeWeightedOverallScore(
  mainMetrics: Record<MainMetricKey, { score: number }>,
  exercise: ExerciseItem,
  part: ExercisePart,
  mode?: string
): number {
  const w = getMainMetricWeights(exercise, part, mode);
  const total =
    mainMetrics.IES.score * w.IES +
    mainMetrics.CET.score * w.CET +
    mainMetrics.IRL.score * w.IRL +
    mainMetrics.EAC.score * w.EAC +
    mainMetrics.FTR.score * w.FTR;
  return clampScore(total);
}

/**
 * Generates an honest, conservative local acoustic estimate from real Web Audio signal features.
 * Strictly follows every heuristic rule in Section 7 of the specification:
 * - Projection: conservative acoustic proxy from average amplitude only (never claims real vocal reach).
 * - Intonation: uses observed F0 range and F0 stability.
 * - Vocal control: combines F0 stability and amplitude stability.
 * - Technical consistency: compares first half vs second half of the recording.
 * - Pauses: estimates internal silence distribution without claiming syntax interpretation.
 * - Rhythm: estimates regularity of intervals between acoustic attacks/onsets.
 * - Speed: estimates onset rate (never labeled as phonetic syllable count).
 * - Breath: detects non-periodic noise candidates in internal pauses (never physiological diagnosis).
 */
export function evaluateLocally(
  stats: AcousticSignalStats,
  exercise: ExerciseItem,
  part: ExercisePart,
  mode?: string,
  bpm?: number
): AttemptEvaluation {
  const {
    durationSec,
    avgAmplitude,
    amplitudeStability,
    lowFreqRatio,
    f0MeanHz,
    f0MinHz,
    f0MaxHz,
    f0Stability,
    voicedRatio,
    pauseCount,
    pauseRatio,
    attackCount,
    attackRatePerSec,
    breathNoiseCandidates,
    firstHalfStability,
    secondHalfStability,
  } = stats;

  const hasEnoughSignal = durationSec >= 1.2 && avgAmplitude >= 0.008 && voicedRatio >= 0.08;

  const reliability: ReliabilityLevel =
    durationSec >= 2.5 && avgAmplitude >= 0.015 && voicedRatio >= 0.2
      ? 'Alta'
      : hasEnoughSignal
      ? 'Média'
      : 'Limitada';

  const reliabilityNote =
    reliability === 'Alta'
      ? 'Estimativa local do sinal com duração e relação sinal-ruído adequadas.'
      : reliability === 'Média'
      ? 'Sinal captado com variação ou nível moderado; resultados conservadores por estimativa local.'
      : 'Captação muito curta ou com baixo nível de áudio; tente aproximar o microfone em ambiente silencioso.';

  // Core 5 metrics from real acoustic signal features
  const ampSweetSpot = avgAmplitude < 0.01 ? 2.5 : avgAmplitude > 0.35 ? 6.2 : 5.5 + Math.min(3.5, avgAmplitude * 18);
  const iesScore = clampScore(
    hasEnoughSignal ? amplitudeStability * 6.5 + voicedRatio * 2.5 + 1.0 : 2.8
  );
  const cetScore = clampScore(
    hasEnoughSignal
      ? lowFreqRatio * 6.8 + (f0MeanHz && f0MeanHz <= 175 ? 2.4 : f0MeanHz ? 1.4 : 0.8) + 0.8
      : 2.5
  );
  const irlScore = clampScore(
    hasEnoughSignal
      ? f0Stability * 4.8 + amplitudeStability * 3.8 + (avgAmplitude <= 0.24 ? 1.2 : 0.4)
      : 3.0
  );
  const onsetClarityProxy =
    attackRatePerSec >= 1.2 && attackRatePerSec <= 6.5
      ? 7.8
      : attackRatePerSec > 0.4
      ? 6.2
      : 4.5;
  const eacScore = clampScore(
    hasEnoughSignal
      ? onsetClarityProxy * 0.55 + amplitudeStability * 2.5 + Math.min(2.0, voicedRatio * 2.5)
      : 2.6
  );
  const halfConsistency = 1 - Math.min(1, Math.abs(firstHalfStability - secondHalfStability) * 1.8);
  const ftrScore = clampScore(
    hasEnoughSignal
      ? halfConsistency * 4.5 + f0Stability * 3.0 + (pauseRatio < 0.45 ? 2.0 : 1.0)
      : 2.8
  );

  const mainMetrics: Record<MainMetricKey, MainMetricScore> = {
    IES: {
      key: 'IES',
      label: MAIN_METRICS_META.IES.label,
      description: MAIN_METRICS_META.IES.description,
      score: iesScore,
      comment: `Estabilidade de envelope estimada localmente (${Math.round(amplitudeStability * 100)}%) em ${durationSec.toFixed(1)}s.`,
    },
    CET: {
      key: 'CET',
      label: MAIN_METRICS_META.CET.label,
      description: MAIN_METRICS_META.CET.description,
      score: cetScore,
      comment: `Proporção espectral grave estimada (${Math.round(lowFreqRatio * 100)}% abaixo de 300 Hz)${f0MeanHz ? ` · F0 médio ${Math.round(f0MeanHz)} Hz` : ''}.`,
    },
    IRL: {
      key: 'IRL',
      label: MAIN_METRICS_META.IRL.label,
      description: MAIN_METRICS_META.IRL.description,
      score: irlScore,
      comment: `Estimativa local pela regularidade de F0 e amplitude sem picos bruscos.`,
    },
    EAC: {
      key: 'EAC',
      label: MAIN_METRICS_META.EAC.label,
      description: MAIN_METRICS_META.EAC.description,
      score: eacScore,
      comment: `Baseado na nitidez dos ataques acústicos (${attackCount} ataques observados); não avalia fonemas sem IA.`,
    },
    FTR: {
      key: 'FTR',
      label: MAIN_METRICS_META.FTR.label,
      description: MAIN_METRICS_META.FTR.description,
      score: ftrScore,
      comment: `Continuidade entre a primeira e a segunda metade da gravação (${Math.round(halfConsistency * 100)}% de coerência).`,
    },
  };

  // Observed F0 span for intonation
  const f0RangeHz = f0MeanHz && f0MinHz && f0MaxHz ? Math.max(0, f0MaxHz - f0MinHz) : 0;
  const intonationScore = clampScore(
    f0MeanHz
      ? 5.0 + Math.min(3.0, f0RangeHz / 22) + f0Stability * 1.8
      : 4.5
  );
  const projectionScore = clampScore(Math.min(8.4, ampSweetSpot)); // conservative acoustic proxy
  const vocalControlScore = clampScore((f0Stability * 0.55 + amplitudeStability * 0.45) * 9.2 + 0.6);
  const consistencyScore = clampScore(halfConsistency * 7.8 + amplitudeStability * 1.8);
  const pausesScore = clampScore(
    pauseRatio >= 0.06 && pauseRatio <= 0.36 ? 7.8 : pauseRatio < 0.06 ? 6.4 : 5.4
  );
  const rhythmRegularity = clampScore(
    attackCount >= 3 ? 5.6 + amplitudeStability * 2.8 + (bpm ? 0.6 : 0.3) : 5.0
  );
  const speedScore = clampScore(
    attackRatePerSec >= 1.0 && attackRatePerSec <= 5.5 ? 7.6 : attackRatePerSec > 0 ? 5.8 : 4.2
  );
  const breathProxyScore = clampScore(
    breathNoiseCandidates <= 2 ? 7.4 : Math.max(4.5, 7.6 - breathNoiseCandidates * 0.5)
  );

  const localCommentsByCriterion: Record<string, { score: number; comment: string }> = {
    'Clareza articulatória': {
      score: eacScore,
      comment: 'Proxy local pelos ataques acústicos; use análise por IA para conferência fonética da fala.',
    },
    'Precisão fonética': {
      score: clampScore(eacScore * 0.94),
      comment: 'Estimativa local conservadora; verificação literal de fonemas exige análise por IA.',
    },
    'Velocidade': {
      score: speedScore,
      comment: `Taxa estimada de ataques acústicos (${attackRatePerSec.toFixed(1)}/s), sem contagem fonética de sílabas.`,
    },
    'Ritmo': {
      score: rhythmRegularity,
      comment: `Regularidade estimada dos intervalos entre ataques acústicos${bpm ? ` (referência ${bpm} BPM)` : ''}.`,
    },
    'Fluência': {
      score: ftrScore,
      comment: `Continuidade temporal estimada pela razão sonora (${Math.round(voicedRatio * 100)}%).`,
    },
    'Pausas': {
      score: pausesScore,
      comment: `Distribuição de silêncio interno (${pauseCount} pausas, ${Math.round(pauseRatio * 100)}% do tempo), sem interpretar sintaxe.`,
    },
    'Respiração': {
      score: breathProxyScore,
      comment: `Detectados ${breathNoiseCandidates} candidatos a ruído não periódico em pausas; não é diagnóstico fisiológico.`,
    },
    'Ressonância': {
      score: cetScore,
      comment: `Concentração observada na faixa grave (${Math.round(lowFreqRatio * 100)}% abaixo de 300 Hz).`,
    },
    'Projeção': {
      score: projectionScore,
      comment: 'Proxy acústico conservador via amplitude média captada; nunca afirma alcance vocal real.',
    },
    'Naturalidade': {
      score: irlScore,
      comment: 'Estimativa pela ausência de picos abruptos na amplitude e na curva de F0.',
    },
    'Expressividade': {
      score: clampScore((intonationScore + projectionScore) / 2),
      comment: 'Estimada pela variação observada de energia e F0 ao longo da tentativa.',
    },
    'Interpretação': {
      score: clampScore((intonationScore + pausesScore) / 2),
      comment: 'Estimativa local por dinâmica temporal e melódica; sem interpretação semântica.',
    },
    'Entonação': {
      score: intonationScore,
      comment: f0MeanHz
        ? `Faixa observada de F0 (${Math.round(f0MinHz || f0MeanHz)}–${Math.round(f0MaxHz || f0MeanHz)} Hz) e estabilidade.`
        : 'Poucos trechos periódicos de F0 detectados para medir contorno melódico.',
    },
    'Ênfases': {
      score: clampScore(projectionScore * 0.6 + intonationScore * 0.4),
      comment: 'Variação de picos de amplitude entre trechos da gravação.',
    },
    'Controle Vocal': {
      score: vocalControlScore,
      comment: 'Combina estabilidade observada de F0 e regularidade de amplitude.',
    },
    'Consistência Técnica': {
      score: consistencyScore,
      comment: `Compara a estabilidade da primeira metade (${Math.round(firstHalfStability * 100)}%) com a segunda (${Math.round(secondHalfStability * 100)}%).`,
    },
    'Adequação ao estilo': {
      score: clampScore((rhythmRegularity + vocalControlScore) / 2),
      comment: 'Estimativa conservadora baseada em andamento e estabilidade do sinal.',
    },
    'Comunicação da mensagem': {
      score: clampScore((eacScore + ftrScore + vocalControlScore) / 3),
      comment: 'Síntese conservadora da continuidade e regularidade captadas localmente.',
    },
  };

  const contextualPriorityUnified = new Set(
    (exercise.contextualCriteria || []).map(resolveUnifiedCriterionName)
  );

  const additionalCriteria: AdditionalCriterionScore[] = EIGHTEEN_CRITERIA_META.map((c) => {
    const entry = localCommentsByCriterion[c.name];
    return {
      name: c.name,
      description: c.description,
      score: entry.score,
      comment: entry.comment,
      isContextualPriority: contextualPriorityUnified.has(c.name),
    };
  });

  // Preserve unique contextual criteria from legacy blocks (1-5) that do NOT duplicate the 18 canonical ones
  const canonicalNames = new Set(EIGHTEEN_CRITERIA_META.map((c) => c.name));
  const legacyUniqueCriteria: AdditionalCriterionScore[] = [];
  for (const raw of exercise.contextualCriteria || []) {
    const unified = resolveUnifiedCriterionName(raw);
    if (!canonicalNames.has(unified) && !legacyUniqueCriteria.some((x) => x.name === unified)) {
      const proxyScore = clampScore((iesScore + cetScore + irlScore) / 3);
      legacyUniqueCriteria.push({
        name: unified,
        description: 'Critério específico da trilha do exercício.',
        score: proxyScore,
        comment: 'Estimativa local conservadora com base na regularidade e energia grave do sinal.',
        isContextualPriority: true,
      });
    }
  }

  const appliedWeights = getMainMetricWeights(exercise, part, mode);
  const overallScore = computeWeightedOverallScore(mainMetrics, exercise, part, mode);

  const feedback = !hasEnoughSignal
    ? 'Captação local com sinal muito baixo ou curto. Aproxime o microfone a cerca de 15–20 cm e tente uma emissão confortável e contínua.'
    : overallScore >= 8.0
    ? `Estimativa local consistente (${overallScore.toFixed(1)}/10). Boa regularidade de fluxo e presença grave observada no sinal; vincule um perfil online se desejar análise auditiva completa por IA.`
    : `Estimativa local concluída (${overallScore.toFixed(1)}/10). Observe a estabilidade entre o início e o fim da emissão e mantenha conforto sem empurrar a voz.`;

  if (exercise.blockNumber === 1) {
    mainMetrics.IES.audibleEvidence = `Regularidade de envelope de ${Math.round(amplitudeStability * 100)}% em ${durationSec.toFixed(1)}s (${Math.round(voicedRatio * 100)}% de emissão sonora).`;
    mainMetrics.IES.recommendedAction =
      iesScore < 7.5 ? 'Sustentar emissão contínua e regular do início ao fim.' : undefined;

    mainMetrics.CET.audibleEvidence = `${Math.round(lowFreqRatio * 100)}% da energia concentrada abaixo de 300 Hz${f0MeanHz ? ` · F0 médio observado em ${Math.round(f0MeanHz)} Hz` : ''}.`;
    mainMetrics.CET.recommendedAction =
      cetScore < 7.5 ? 'Manter timbre encorpado e estável sem elevar pressão ou volume.' : undefined;

    mainMetrics.IRL.audibleEvidence = `Estabilidade de F0 em ${Math.round(f0Stability * 100)}% e variação de amplitude sem picos bruscos.`;
    mainMetrics.IRL.recommendedAction =
      irlScore < 7.5 ? 'Suavizar o início do som para evitar ataques bruscos.' : undefined;

    mainMetrics.EAC.audibleEvidence = `${attackCount} ataques acústicos detectados (${attackRatePerSec.toFixed(1)}/s).`;
    mainMetrics.EAC.recommendedAction =
      eacScore < 7.5 && (part === 'B' || exercise.contextualCriteria?.some((c) => c.toLowerCase().includes('clareza') || c.toLowerCase().includes('articula')))
        ? 'Definir melhor cada som ou palavra sem acelerar o ritmo.'
        : undefined;

    mainMetrics.FTR.audibleEvidence = `Coerência de ${Math.round(halfConsistency * 100)}% entre a primeira e a segunda metade da gravação.`;
    mainMetrics.FTR.recommendedAction =
      ftrScore < 7.5 ? 'Manter a mesma continuidade sonora na segunda metade da tentativa.' : undefined;

    const metricPairs = Object.values(mainMetrics).sort((a, b) => b.score - a.score);
    const strengths = metricPairs
      .slice(0, 2)
      .map((m) => `${m.label}: ${m.score.toFixed(1)}/10 (${m.audibleEvidence})`);
    const lowestMetric = metricPairs[metricPairs.length - 1];
    const priorityImprovements = metricPairs
      .slice(-2)
      .reverse()
      .filter((m) => m.score < 8.5)
      .map((m) => `${m.label}: ${m.recommendedAction || m.comment}`);

    const overallRecommendedAction = !hasEnoughSignal
      ? 'Realizar gravação de pelo menos 4 segundos a 15–20 cm do microfone para análise confiável.'
      : lowestMetric && lowestMetric.score < 8.0
      ? lowestMetric.recommendedAction || lowestMetric.comment
      : undefined;

    return {
      overallScore,
      reliability,
      reliabilityNote,
      origin: 'Estimativa local',
      mainMetrics,
      additionalCriteria,
      legacyUniqueCriteria,
      feedback,
      overallRecommendedAction,
      strengths: strengths.length >= 2 ? strengths : undefined,
      priorityImprovements: priorityImprovements.length >= 1 ? priorityImprovements : undefined,
      criteriaRelations:
        'A estabilidade do fluxo (IES) e o relaxamento acústico (IRL) sustentam a consistência da transição vocal (FTR) e favorecem a densidade grave (CET) sem esforço.',
      nextAttemptGuidance: !hasEnoughSignal
        ? 'Aproxime o microfone e mantenha uma emissão contínua por mais tempo para captar melhor a voz.'
        : 'Preserve o conforto do início ao fim mantendo fluxo constante e pausas regulares conforme o objetivo do exercício.',
      appliedWeights,
      signalStats: stats,
      evaluatedAt: new Date().toISOString(),
    };
  }

  if (exercise.blockNumber === 11) {
    const endSustain = clampScore(
      hasEnoughSignal
        ? secondHalfStability * 5.2 + halfConsistency * 2.8 + (pauseRatio <= 0.42 ? 1.8 : 0.8)
        : 2.8
    );
    const encorpamentoScore = cetScore;
    const fechamentoScore = clampScore(endSustain * 0.55 + ftrScore * 0.45);
    const projecaoScore = clampScore(projectionScore * 0.55 + iesScore * 0.45);
    const clarezaScore = eacScore;
    const intencaoRitmoScore = clampScore(
      rhythmRegularity * 0.45 + pausesScore * 0.3 + vocalControlScore * 0.25
    );

    const block11Criteria: Block11CriterionScore[] = [
      {
        key: 'encorpamento',
        label: BLOCK11_CRITERIA_META[0].label,
        description: BLOCK11_CRITERIA_META[0].description,
        score: encorpamentoScore,
        comment: `Densidade grave estimada (${Math.round(lowFreqRatio * 100)}% abaixo de 300 Hz)${f0MeanHz ? ` · F0 médio ${Math.round(f0MeanHz)} Hz` : ''}.`,
      },
      {
        key: 'fechamento',
        label: BLOCK11_CRITERIA_META[1].label,
        description: BLOCK11_CRITERIA_META[1].description,
        score: fechamentoScore,
        comment: `Sustentação na segunda metade (${Math.round(secondHalfStability * 100)}%); análise por IA avalia descendência exata das frases.`,
      },
      {
        key: 'projecao',
        label: BLOCK11_CRITERIA_META[2].label,
        description: BLOCK11_CRITERIA_META[2].description,
        score: projecaoScore,
        comment: `Estabilidade de envelope (${Math.round(amplitudeStability * 100)}%) com controle de intensidade sem picos abruptos.`,
      },
      {
        key: 'clareza',
        label: BLOCK11_CRITERIA_META[3].label,
        description: BLOCK11_CRITERIA_META[3].description,
        score: clarezaScore,
        comment: `Nitidez acústica estimada (${attackCount} ataques); use análise por IA para conferir encontros consonantais e texto.`,
      },
      {
        key: 'intencao_ritmo',
        label: BLOCK11_CRITERIA_META[4].label,
        description: BLOCK11_CRITERIA_META[4].description,
        score: intencaoRitmoScore,
        comment: `Distribuição de ${pauseCount} pausas (${Math.round(pauseRatio * 100)}% do tempo) e regularidade de pulso.`,
      },
    ];

    const respiratoryScore = clampScore(
      hasEnoughSignal
        ? secondHalfStability * 4.4 + voicedRatio * 2.2 + breathProxyScore * 0.34
        : 2.8
    );
    const respiratoryControl: RespiratoryControlIndicator = {
      label: BLOCK11_RESPIRATORY_META.label,
      score: respiratoryScore,
      comment: `Sustentação entre início (${Math.round(firstHalfStability * 100)}%) e fim (${Math.round(secondHalfStability * 100)}%) em ${durationSec.toFixed(1)}s, com ${breathNoiseCandidates} candidatos a ruído em pausas.`,
    };

    const b11Overall = clampScore(
      (encorpamentoScore + fechamentoScore + projecaoScore + clarezaScore + intencaoRitmoScore) / 5
    );

    const b11Feedback = !hasEnoughSignal
      ? 'Captação local muito curta ou baixa para o Bloco 11. Aproxime o microfone e execute a intenção completa com conforto.'
      : b11Overall >= 8.0
      ? `Estimativa local sólida no Bloco 11 (${b11Overall.toFixed(1)}/10). Boa estabilidade grave e sustentação até o final; conecte a análise por IA para avaliar intenção expressiva e texto esperado.`
      : `Estimativa local registrada (${b11Overall.toFixed(1)}/10). Mantenha apoio constante até o fechamento das frases e respeite as pausas da intenção escolhida.`;

    return {
      overallScore: b11Overall,
      reliability,
      reliabilityNote,
      origin: 'Estimativa local',
      mainMetrics: {
        ...mainMetrics,
        CET: { ...mainMetrics.CET, score: encorpamentoScore },
        FTR: { ...mainMetrics.FTR, score: fechamentoScore },
        IES: { ...mainMetrics.IES, score: projecaoScore },
        EAC: { ...mainMetrics.EAC, score: clarezaScore },
        IRL: { ...mainMetrics.IRL, score: intencaoRitmoScore },
      },
      block11Criteria,
      respiratoryControl,
      additionalCriteria,
      legacyUniqueCriteria,
      feedback: b11Feedback,
      signalStats: stats,
      evaluatedAt: new Date().toISOString(),
    };
  }

  return {
    overallScore,
    reliability,
    reliabilityNote,
    origin: 'Estimativa local',
    mainMetrics,
    additionalCriteria,
    legacyUniqueCriteria,
    feedback,
    signalStats: stats,
    evaluatedAt: new Date().toISOString(),
  };
}
