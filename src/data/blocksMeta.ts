import type { SpecialVozTrovaoItem } from '../types/training';

export interface BlockMetadata {
  number: number;
  navLabel: string;
  shortTitle: string;
  subtitle: string;
  totalExercises: number;
  isSingleAttemptBlock?: boolean;
  hasBpm?: boolean;
  hasStyles?: boolean;
  hasModes?: boolean;
  hasSelfObservation?: boolean;
  specialFeature?: 'weekly-levels' | 'thunder-and-massage' | 'mastery-dictation' | 'l-r-gymnastics' | 'locution-gymnastics' | 'expressive-grave';
}

export const BLOCKS_META: BlockMetadata[] = [
  {
    number: 1,
    navLabel: 'Bloco 1 · Rotina semanal',
    shortTitle: 'Rotina semanal',
    subtitle: 'Fluxo aéreo, ressonância nasal, grave torácico, máscara anterior e integração em 6 dias.',
    totalExercises: 72,
    specialFeature: 'weekly-levels',
  },
  {
    number: 2,
    navLabel: 'Bloco 2 · Liberação dos graves',
    shortTitle: 'Liberação dos graves',
    subtitle: '10 frentes progressivas, biblioteca livre Voz de Trovão e prática guiada de massagem laríngea.',
    totalExercises: 120,
    specialFeature: 'thunder-and-massage',
  },
  {
    number: 3,
    navLabel: 'Bloco 3 · Dicção e performance',
    shortTitle: 'Dicção e performance',
    subtitle: 'Níveis Fácil, Médio e Difícil, metrônomo 40–160 BPM, estilos expressivos e maestria.',
    totalExercises: 24,
    isSingleAttemptBlock: true,
    hasBpm: true,
    hasStyles: true,
    specialFeature: 'mastery-dictation',
  },
  {
    number: 4,
    navLabel: 'Bloco 4 · Ginástica articulatória L e R',
    shortTitle: 'Ginástica articulatória L e R',
    subtitle: 'Modos Precisão, Fluência e Agilidade com auto-observação corporal prévia.',
    totalExercises: 26,
    isSingleAttemptBlock: true,
    hasBpm: true,
    hasModes: true,
    hasSelfObservation: true,
    specialFeature: 'l-r-gymnastics',
  },
  {
    number: 5,
    navLabel: 'Bloco 5 · Ginástica articulatória para locução',
    shortTitle: 'Ginástica articulatória para locução',
    subtitle: 'Séries preparatórias, mobilidade facial, L e R em locução e leitura contínua.',
    totalExercises: 33,
    isSingleAttemptBlock: true,
    hasBpm: true,
    hasModes: true,
    hasSelfObservation: true,
    specialFeature: 'locution-gymnastics',
  },
  {
    number: 6,
    navLabel: 'Bloco 6 · Trava-línguas',
    shortTitle: 'Trava-línguas',
    subtitle: 'Agilidade articulatória com plosivos, vibrantes e coordenação fonoarticulatória.',
    totalExercises: 12,
    hasBpm: true,
  },
  {
    number: 7,
    navLabel: 'Bloco 7 · Treino de impostação',
    shortTitle: 'Treino de impostação',
    subtitle: 'Articulação de palavras, pronúncia, pontuação, ritmo e leitura em voz firme.',
    totalExercises: 9,
    hasBpm: true,
  },
  {
    number: 8,
    navLabel: 'Bloco 8 · Textos curtos',
    shortTitle: 'Textos curtos',
    subtitle: '72 textos curtos temáticos para aliterações, dicção precisa e presença vocal.',
    totalExercises: 72,
    hasBpm: true,
  },
  {
    number: 9,
    navLabel: 'Bloco 9 · Textos práticos',
    shortTitle: 'Textos práticos',
    subtitle: 'Leitura integral de textos extensos e cantos com controle de pausas e cadência.',
    totalExercises: 7,
    hasBpm: true,
  },
  {
    number: 10,
    navLabel: 'Bloco 10 · Trava-línguas personalizados',
    shortTitle: 'Trava-línguas personalizados',
    subtitle: 'Escaneamento de 60 BPM ao desafio de resistência com L, R forte e R vibrante.',
    totalExercises: 11,
    hasBpm: true,
  },
  {
    number: 11,
    navLabel: 'Bloco 11 · Voz grave expressiva por intenção',
    shortTitle: 'Voz grave expressiva por intenção',
    subtitle: 'Duas fases livres: 9 fundamentos expressivos e 8 treinos de sustentação narrativa com beats e intenção vocal.',
    totalExercises: 17,
    specialFeature: 'expressive-grave',
  },
];

export const VOZ_DE_TROVAO_LIBRARY: SpecialVozTrovaoItem[] = [
  {
    id: 'trovao-1',
    title: 'Ressonância Trovão em Humming Profundo',
    focus: 'Densidade grave sem empurrar a garganta',
    durationSec: 12,
    promptText: 'Hummmm... Ooooommm... Aaaammm... (descida suave até o repouso)',
    guidance: 'Mantenha os lábios apenas encostados, maxilar solto e deixe a vibração preencher o rosto e o esterno em fluxo contínuo.',
  },
  {
    id: 'trovao-2',
    title: 'Chamado de Trovão com Vogais Posteriores',
    focus: 'Abertura faríngea e ancoragem de graves',
    durationSec: 10,
    promptText: 'MOOO... MUUU... MÓÓÓ... — O trovão rola ao longe no vale.',
    guidance: 'Evite pressionar o pescoço. Priorize volume confortável, vogais amplas e finalizações descendentes estáveis.',
  },
  {
    id: 'trovao-3',
    title: 'Sussurro Sonoro até Voz Plena',
    focus: 'Transição limpa sem ataque brusco',
    durationSec: 12,
    promptText: 'Hhhh-aaaa-ooo... O som nasce no ar calmo e ganha corpo sem esforço.',
    guidance: 'Comece com sopro leve e deixe a sonoridade encorpar gradualmente na segunda metade da frase.',
  },
  {
    id: 'trovao-4',
    title: 'Frase Grave de Autoridade Tranquila',
    focus: 'Projeção presencial e estabilidade de F0',
    durationSec: 15,
    promptText: 'A montanha não se apressa diante do vento. A firmeza nasce do silêncio e da constância.',
    guidance: 'Leia em andamento pausado, sustentando as vogais finais sem queda brusca de ar.',
  },
];

export const LARYNGEAL_MASSAGE_STEPS = [
  {
    step: 1,
    title: 'Soltura da base da mandíbula e pescoço',
    durationSec: 30,
    instruction: 'Com as pontas dos dedos suaves, realize movimentos circulares lentos abaixo das orelhas e ao longo do maxilar, respirando pelo nariz.',
  },
  {
    step: 2,
    title: 'Deslizamento lateral suave da região supra-hióidea',
    durationSec: 35,
    instruction: 'Sem pressionar a traqueia, apoie levemente os dedos logo abaixo do queixo e perceba o relaxamento da musculatura externa durante a expiração.',
  },
  {
    step: 3,
    title: 'Mobilização gentil e bocejo silencioso',
    durationSec: 35,
    instruction: 'Com os ombros soltos, execute 3 bocejos silenciosos e suaves, observando conforto completo e ausência de qualquer aperto.',
  },
  {
    step: 4,
    title: 'Verificação sonora em "Mmm" mínimo',
    durationSec: 20,
    instruction: 'Emita um "mmmm" baixinho e relaxado por 5 segundos apenas para sentir leveza após a soltura.',
  },
];

export const BLOCK3_STYLES = [
  { id: 'neutro', label: 'Neutro' },
  { id: 'jornalistico', label: 'Jornalístico' },
  { id: 'teatral', label: 'Teatral' },
] as const;

export const BLOCK4_5_MODES = [
  { id: 'Precisão', label: 'Precisão' },
  { id: 'Fluência', label: 'Fluência' },
  { id: 'Agilidade', label: 'Agilidade' },
] as const;

export const MANDATORY_SAFETY_NOTICES = {
  tongueAnatomy: 'O áudio não confirma a posição anatômica da língua.',
  localSignal: 'Estimativa local do sinal captado pelo microfone.',
  noMedicalDiagnosis: 'Não use a análise como diagnóstico de respiração, apoio ou saúde vocal.',
  optionalAccount: 'A conta é opcional; ela habilita histórico online separado por pessoa, sem bloquear os exercícios públicos.',
  transparency: 'A análise online usa os créditos/configuração do servidor do aplicativo quando disponível; na indisponibilidade ou opção local, permanece a estimativa local no dispositivo.',
  massageSafety: 'Aviso de segurança: o áudio não confirma anatomia, posição da laringe ou saúde vocal. Pratique apenas sem dor ou desconforto e interrompa imediatamente diante de qualquer tensão.',
};
