import type { Block11ProsodyProfile, CatalogBlock, ExerciseItem } from '../types/training';

function buildComoFazer(
  intention: string,
  prosody: Block11ProsodyProfile,
  calibration: string,
  isPhase2: boolean
): string {
  const base = [
    `1. Intenção expressiva: ${intention}`,
    `2. Perfil prosódico: Ritmo — ${prosody.rhythm} | Intensidade — ${prosody.intensity} | Variação de altura — ${prosody.pitchVariation} | Pausas — ${prosody.pauses} | Fechamento — ${prosody.closing}`,
    `3. Calibragem vocal: ${calibration}`,
  ];
  if (isPhase2) {
    base.push(
      'Sustentação narrativa: respeite os beats (unidades de sentido), as palavras de ênfase, as transições e os alvos articulatórios indicados no trecho, sustentando o apoio respiratório até o ponto final sem aperto laríngeo.'
    );
  }
  return base.join('\n\n');
}

const FASE1_NAME = 'Fase 1 · Fundamentos expressivos' as const;
const FASE2_NAME = 'Fase 2 · Sustentação narrativa' as const;

const PHASE1_EXERCISES: ExerciseItem[] = [
  {
    id: '11001',
    order: 1,
    code: '11.1',
    title: 'Frases Gerais',
    blockNumber: 11,
    group: FASE1_NAME,
    phase: FASE1_NAME,
    frontFocus: 'Grave relativo, descendência, sustentação e clareza articulatória',
    front: 'Fundamentos expressivos',
    level: 'Fase 1 · Fundamentos',
    internalLevel: 'fase-1',
    partBMode: 'texto',
    partADurationSec: 28,
    partBDurationSec: 55,
    defaultDurationSec: 45,
    repetitions: 1,
    contextualCriteria: [
      'Encorpamento grave',
      'Fechamento',
      'Projeção dinâmica',
      'Clareza articulatória',
      'Intenção e ritmo',
    ],
    intention:
      'Livre, sem uma intenção única. O sentido natural de cada frase orienta a interpretação.',
    prosodyProfile: {
      rhythm: 'moderado, natural e consciente',
      intensity: 'firme e estável',
      pitchVariation: 'variação livre com atenção aos finais descendentes',
      pauses: 'respeito estrito às reticências e aos pontos',
      closing: 'queda clara de tom no encerramento',
    },
    calibration:
      'Manter a voz aproximadamente dois a três semitons abaixo da fala habitual, com conforto respiratório, sem forçar crepitação nem apertar a garganta.',
    instructions: buildComoFazer(
      'Livre, sem uma intenção única. O sentido natural de cada frase orienta a interpretação.',
      {
        rhythm: 'moderado, natural e consciente',
        intensity: 'firme e estável',
        pitchVariation: 'variação livre com atenção aos finais descendentes',
        pauses: 'respeito estrito às reticências e aos pontos',
        closing: 'queda clara de tom no encerramento',
      },
      'Manter a voz aproximadamente dois a três semitons abaixo da fala habitual, com conforto respiratório, sem forçar crepitação nem apertar a garganta.',
      false
    ),
    partA: [
      '1. O vento da tarde atravessa a praça em silêncio.',
      '2. Cada palavra precisa de espaço... e de um final firme.',
      '3. A cidade acende as luzes antes mesmo do anoitecer.',
      '4. Quando o ritmo se assenta, a voz ganha corpo sem pressa.',
    ].join('\n'),
    partB: [
      '1. A porta da biblioteca fechou devagar antes da chuva começar.',
      '2. Nem toda resposta precisa de pressa... algumas amadurecem no tempo certo.',
      '3. O trem cruzou o vale inteiro com um som contínuo e sereno.',
      '4. Escolher bem as palavras muda o peso de qualquer conversa.',
      '5. Na varanda antiga, a madeira ainda guarda o calor do dia.',
      '6. Quando a respiração alcança o fim da frase, o sentido permanece inteiro.',
      '7. Olhe para o mapa aberto sobre a mesa... o caminho mais seguro está bem diante de nós.',
      '8. O relógio da estação marcou sete horas sem alterar a calma do saguão.',
      '9. Clareza não exige volume alto; exige presença e respeito às pausas.',
      '10. Ao concluir o pensamento, deixe o tom descer com segurança até o ponto final.',
    ].join('\n'),
  },
  {
    id: '11002',
    order: 2,
    code: '11.2',
    title: 'Firmeza e Autoridade',
    blockNumber: 11,
    group: FASE1_NAME,
    phase: FASE1_NAME,
    frontFocus: 'Presença impositiva, comando claro e convicção inabalável',
    front: 'Fundamentos expressivos',
    level: 'Fase 1 · Fundamentos',
    internalLevel: 'fase-1',
    partBMode: 'texto',
    partADurationSec: 25,
    partBDurationSec: 45,
    defaultDurationSec: 38,
    repetitions: 1,
    contextualCriteria: [
      'Encorpamento grave',
      'Fechamento',
      'Projeção dinâmica',
      'Clareza articulatória',
      'Intenção e ritmo',
    ],
    intention: 'Presença impositiva, comando claro e convicção inabalável.',
    prosodyProfile: {
      rhythm: 'deliberado e moderadamente lento',
      intensity: 'firme e constante',
      pitchVariation: 'pouca variação de altura, com ênfase seca nas palavras-chave',
      pauses: 'curtas e secas',
      closing: 'final descendente marcado',
    },
    calibration:
      'A autoridade deve vir do peso vocal e da sustentação do ar, nunca do grito ou da rigidez cervical.',
    instructions: buildComoFazer(
      'Presença impositiva, comando claro e convicção inabalável.',
      {
        rhythm: 'deliberado e moderadamente lento',
        intensity: 'firme e constante',
        pitchVariation: 'pouca variação de altura, com ênfase seca nas palavras-chave',
        pauses: 'curtas e secas',
        closing: 'final descendente marcado',
      },
      'A autoridade deve vir do peso vocal e da sustentação do ar, nunca do grito ou da rigidez cervical.',
      false
    ),
    partA: [
      '1. A decisão está tomada. Seguimos este plano agora.',
      '2. Não há margem para dúvida: cumpra o combinado.',
      '3. Olhe os fatos. O prazo termina hoje.',
    ].join('\n'),
    partB: [
      '1. A ordem permanece a mesma. Ninguém avança sem autorização.',
      '2. Assumo a responsabilidade integral por cada etapa deste projeto.',
      '3. Basta de adiamentos. Começaremos pelo ponto principal imediatamente.',
      '4. A regra é simples e vale para todos, sem exceções.',
      '5. Ouça com atenção: esta é a única direção aceitável.',
      '6. Quando eu pedir silêncio na sala, a reunião recomeça no instante seguinte.',
    ].join('\n'),
  },
  {
    id: '11003',
    order: 3,
    code: '11.3',
    title: 'Mistério e Suspense',
    blockNumber: 11,
    group: FASE1_NAME,
    phase: FASE1_NAME,
    frontFocus: 'Insinuação, expectativa e atmosfera sombria sem soprosidade',
    front: 'Fundamentos expressivos',
    level: 'Fase 1 · Fundamentos',
    internalLevel: 'fase-1',
    partBMode: 'texto',
    partADurationSec: 28,
    partBDurationSec: 50,
    defaultDurationSec: 40,
    repetitions: 1,
    contextualCriteria: [
      'Encorpamento grave',
      'Fechamento',
      'Projeção dinâmica',
      'Clareza articulatória',
      'Intenção e ritmo',
    ],
    intention: 'Insinuar, criar expectativa e sustentar uma atmosfera sombria sem perder a voz.',
    prosodyProfile: {
      rhythm: 'lento e calculado',
      intensity: 'contida, sem sussurro fraco',
      pitchVariation: 'altura baixa a média',
      pauses: 'longas e pesadas nas reticências',
      closing: 'final levemente descendente ou suspenso',
    },
    calibration:
      'Manter a fonação ligada e a ressonância grave. O mistério deve vir do tempo e do espaço entre as palavras, não do ar soprado.',
    instructions: buildComoFazer(
      'Insinuar, criar expectativa e sustentar uma atmosfera sombria sem perder a voz.',
      {
        rhythm: 'lento e calculado',
        intensity: 'contida, sem sussurro fraco',
        pitchVariation: 'altura baixa a média',
        pauses: 'longas e pesadas nas reticências',
        closing: 'final levemente descendente ou suspenso',
      },
      'Manter a fonação ligada e a ressonância grave. O mistério deve vir do tempo e do espaço entre as palavras, não do ar soprado.',
      false
    ),
    partA: [
      '1. A chave não sumiu por acaso... alguém sabia exatamente onde procurar.',
      '2. Antes de abrir aquela pasta... confira quem entrou antes de você.',
      '3. O corredor parecia vazio... até a última luz apagar.',
    ].join('\n'),
    partB: [
      '1. Todos juraram que a sala estava trancada... mas o relógio voltou a bater por dentro.',
      '2. Há um detalhe nessa história que ninguém teve coragem de repetir em voz alta.',
      '3. Olhe para trás com calma... e finja que não percebeu a sombra na escada.',
      '4. O recado chegou sem assinatura... escrito na mesma caligrafia da carta antiga.',
      '5. Se o telefone tocar depois da meia-noite... não responda antes de ouvir o silêncio do outro lado.',
      '6. Algo mudou naquela casa desde a noite em que a neve cobriu os trilhos.',
    ].join('\n'),
  },
  {
    id: '11004',
    order: 4,
    code: '11.4',
    title: 'Desilusão e Frieza',
    blockNumber: 11,
    group: FASE1_NAME,
    phase: FASE1_NAME,
    frontFocus: 'Desapego, desilusão fria, planura prosódica e consoantes completas',
    front: 'Fundamentos expressivos',
    level: 'Fase 1 · Fundamentos',
    internalLevel: 'fase-1',
    partBMode: 'texto',
    partADurationSec: 26,
    partBDurationSec: 46,
    defaultDurationSec: 38,
    repetitions: 1,
    contextualCriteria: [
      'Encorpamento grave',
      'Fechamento',
      'Projeção dinâmica',
      'Clareza articulatória',
      'Intenção e ritmo',
    ],
    intention: 'Desapego, desilusão fria e cansaço controlado.',
    prosodyProfile: {
      rhythm: 'plano, contido e levemente cansado',
      intensity: 'baixa a média e estável',
      pitchVariation: 'variação mínima, porque a monotonia controlada é intencional',
      pauses: 'naturais, sem dramatização',
      closing: 'finais que caem suavemente',
    },
    calibration:
      'Diferenciar planura controlada de desleixo articulatório. A emoção pode ser fria, mas as consoantes devem permanecer completas.',
    instructions: buildComoFazer(
      'Desapego, desilusão fria e cansaço controlado.',
      {
        rhythm: 'plano, contido e levemente cansado',
        intensity: 'baixa a média e estável',
        pitchVariation: 'variação mínima, porque a monotonia controlada é intencional',
        pauses: 'naturais, sem dramatização',
        closing: 'finais que caem suavemente',
      },
      'Diferenciar planura controlada de desleixo articulatório. A emoção pode ser fria, mas as consoantes devem permanecer completas.',
      false
    ),
    partA: [
      '1. Não precisa explicar de novo. Eu já entendi como isso termina.',
      '2. Guarde as promessas para quem ainda acredita nelas.',
      '3. Tanto faz agora. O resultado já estava escrito desde o início.',
    ].join('\n'),
    partB: [
      '1. Esperei o bastante para descobrir que nada mudaria no dia seguinte.',
      '2. Pode fechar o relatório e deixar na mesa. Não farei objeções.',
      '3. Não estou irritado; apenas deixei de esperar qualquer gesto diferente.',
      '4. Cada desculpa repetida soa igual à anterior, só que mais gasta.',
      '5. Recolha seus papéis com calma. Nossa conversa terminou há muito tempo.',
      '6. A surpresa passou faz meses. Hoje só restou o silêncio prático dos fatos.',
    ].join('\n'),
  },
  {
    id: '11005',
    order: 5,
    code: '11.5',
    title: 'Sombra e Poder',
    blockNumber: 11,
    group: FASE1_NAME,
    phase: FASE1_NAME,
    frontFocus: 'Poder sem esforço de volume, quietude dominante e final profundo',
    front: 'Fundamentos expressivos',
    level: 'Fase 1 · Fundamentos',
    internalLevel: 'fase-1',
    partBMode: 'texto',
    partADurationSec: 26,
    partBDurationSec: 48,
    defaultDurationSec: 40,
    repetitions: 1,
    contextualCriteria: [
      'Encorpamento grave',
      'Fechamento',
      'Projeção dinâmica',
      'Clareza articulatória',
      'Intenção e ritmo',
    ],
    intention: 'Transmitir poder sem esforço de volume.',
    prosodyProfile: {
      rhythm: 'lento, calmo e seguro',
      intensity: 'média controlada',
      pitchVariation: 'altura baixa e encorpada',
      pauses: 'longas, dominantes e confortáveis',
      closing: 'final profundamente descendente',
    },
    calibration:
      'A autoridade deve emanar da quietude e do ar apoiado, nunca de elevação de tom.',
    instructions: buildComoFazer(
      'Transmitir poder sem esforço de volume.',
      {
        rhythm: 'lento, calmo e seguro',
        intensity: 'média controlada',
        pitchVariation: 'altura baixa e encorpada',
        pauses: 'longas, dominantes e confortáveis',
        closing: 'final profundamente descendente',
      },
      'A autoridade deve emanar da quietude e do ar apoiado, nunca de elevação de tom.',
      false
    ),
    partA: [
      '1. Quem controla o próprio tempo... não precisa disputar espaço.',
      '2. Fale baixo se quiser. Eu ouço tudo o que acontece aqui.',
      '3. Nada se move nesta casa sem passar pelas minhas mãos.',
    ].join('\n'),
    partB: [
      '1. Eu não levanto a voz para ser obedecido. O peso do silêncio basta.',
      '2. Deixe que discutam à vontade. No fim, aceitarão os termos que já defini.',
      '3. Você confundiu minha paciência com ausência de controle.',
      '4. Todas as portas abertas hoje foram autorizadas por mim ontem à noite.',
      '5. Não me traga desculpas apressadas. Traga apenas a confirmação do que ordenei.',
      '6. O trono mais sólido é aquele que nunca precisa anunciar sua própria força.',
    ].join('\n'),
  },
  {
    id: '11006',
    order: 6,
    code: '11.6',
    title: 'Calma Tensa, com grave contido',
    blockNumber: 11,
    group: FASE1_NAME,
    phase: FASE1_NAME,
    frontFocus: 'Tensão sob a superfície e estabilidade extrema em baixa intensidade',
    front: 'Fundamentos expressivos',
    level: 'Fase 1 · Fundamentos',
    internalLevel: 'fase-1',
    partBMode: 'texto',
    partADurationSec: 25,
    partBDurationSec: 46,
    defaultDurationSec: 38,
    repetitions: 1,
    contextualCriteria: [
      'Encorpamento grave',
      'Fechamento',
      'Projeção dinâmica',
      'Clareza articulatória',
      'Intenção e ritmo',
    ],
    intention: 'Manter tensão sob a superfície e estabilidade extrema em baixa intensidade.',
    prosodyProfile: {
      rhythm: 'regular, lento e cadenciado',
      intensity: 'baixa e rigorosamente estável',
      pitchVariation: 'variação mínima',
      pauses: 'medidas com precisão',
      closing: 'final descendente e contido',
    },
    calibration:
      'A voz não deve afinar nem tremer. Mantenha articulação aberta e precisa o suficiente para garantir clareza, sem transformar a emissão em sussurro.',
    instructions: buildComoFazer(
      'Manter tensão sob a superfície e estabilidade extrema em baixa intensidade.',
      {
        rhythm: 'regular, lento e cadenciado',
        intensity: 'baixa e rigorosamente estável',
        pitchVariation: 'variação mínima',
        pauses: 'medidas com precisão',
        closing: 'final descendente e contido',
      },
      'A voz não deve afinar nem tremer. Mantenha articulação aberta e precisa o suficiente para garantir clareza, sem transformar a emissão em sussurro.',
      false
    ),
    partA: [
      '1. Mantenha a mão firme. Não dê um passo até o sinal.',
      '2. Olhe para frente. Respire fundo e não demonstre pressa.',
      '3. Ainda temos quarenta segundos antes da mudança de turno.',
    ].join('\n'),
    partB: [
      '1. Feche a porta sem fazer ruído e permaneça exatamente onde está.',
      '2. Se alguém perguntar o horário da saída, responda com uma única palavra.',
      '3. O menor erro agora compromete todo o trabalho construído nesta semana.',
      '4. Não eleve o tom diante da provocação. Apenas observe cada movimento.',
      '5. Conte três segundos antes de responder à próxima pergunta.',
      '6. A aparência tranquila é nossa última proteção enquanto a contagem continua.',
    ].join('\n'),
  },
  {
    id: '11007',
    order: 7,
    code: '11.7',
    title: 'Romântica',
    blockNumber: 11,
    group: FASE1_NAME,
    phase: FASE1_NAME,
    frontFocus: 'Afeto, saudade, promessa e legato contínuo com calor grave',
    front: 'Fundamentos expressivos',
    level: 'Fase 1 · Fundamentos',
    internalLevel: 'fase-1',
    partBMode: 'texto',
    partADurationSec: 26,
    partBDurationSec: 48,
    defaultDurationSec: 40,
    repetitions: 1,
    contextualCriteria: [
      'Encorpamento grave',
      'Fechamento',
      'Projeção dinâmica',
      'Clareza articulatória',
      'Intenção e ritmo',
    ],
    intention: 'Trabalhar afeto, declaração, saudade, promessa, ternura e convite à permanência.',
    prosodyProfile: {
      rhythm: 'lento a moderado e fluido, em legato',
      intensity: 'baixa a média, calorosa e estável',
      pitchVariation: 'baixa a média, sem agudizar',
      pauses: 'medidas e respiradas',
      closing: 'finais suaves e descendentes, sem corte',
    },
    calibration:
      'O calor deve vir da ressonância e do legato contínuo. Evitar sopro desvitalizado, voz cantada e melosidade caricata.',
    instructions: buildComoFazer(
      'Trabalhar afeto, declaração, saudade, promessa, ternura e convite à permanência.',
      {
        rhythm: 'lento a moderado e fluido, em legato',
        intensity: 'baixa a média, calorosa e estável',
        pitchVariation: 'baixa a média, sem agudizar',
        pauses: 'medidas e respiradas',
        closing: 'finais suaves e descendentes, sem corte',
      },
      'O calor deve vir da ressonância e do legato contínuo. Evitar sopro desvitalizado, voz cantada e melosidade caricata.',
      false
    ),
    partA: [
      '1. Fique mais um pouco; a noite ainda está calma por aqui.',
      '2. Quando você chega, o peso do dia inteiro encontra repouso.',
      '3. Prometo guardar cada detalhe desse encontro com cuidado.',
    ].join('\n'),
    partB: [
      '1. Mesmo nos dias mais longos, o seu nome continua sendo meu abrigo.',
      '2. Não há distância capaz de apagar a certeza da nossa conversa naquela tarde.',
      '3. Segure minha mão com calma... não temos obrigação de apressar o relógio.',
      '4. Guardei a última carta na mesa da janela para lembrar da sua voz tranquila.',
      '5. Se a saudade apertar durante a viagem, lembre que eu continuo esperando por você.',
      '6. Boa noite, meu bem. Descanse em paz que amanhã recomeçamos juntos.',
    ].join('\n'),
  },
  {
    id: '11008',
    order: 8,
    code: '11.8',
    title: 'Religiosa',
    blockNumber: 11,
    group: FASE1_NAME,
    phase: FASE1_NAME,
    frontFocus: 'Gratidão, louvor, fé, bênção e contemplação com amplitude serena',
    front: 'Fundamentos expressivos',
    level: 'Fase 1 · Fundamentos',
    internalLevel: 'fase-1',
    partBMode: 'texto',
    partADurationSec: 28,
    partBDurationSec: 50,
    defaultDurationSec: 42,
    repetitions: 1,
    contextualCriteria: [
      'Encorpamento grave',
      'Fechamento',
      'Projeção dinâmica',
      'Clareza articulatória',
      'Intenção e ritmo',
    ],
    intention:
      'Trabalhar gratidão, louvor, fé, bênção e contemplação em textos não confessionais.',
    prosodyProfile: {
      rhythm: 'lento e regular, quase litúrgico',
      intensity: 'média, estável e amplamente projetada, sem gritar',
      pitchVariation: 'altura baixa',
      pauses: 'longas e respeitosas',
      closing: 'final descendente e sereno',
    },
    calibration:
      'Produzir amplitude por meio do apoio respiratório e espaço ressonante amplo, mantendo solenidade sem aspereza ou rigidez.',
    instructions: buildComoFazer(
      'Trabalhar gratidão, louvor, fé, bênção e contemplação em textos não confessionais.',
      {
        rhythm: 'lento e regular, quase litúrgico',
        intensity: 'média, estável e amplamente projetada, sem gritar',
        pitchVariation: 'altura baixa',
        pauses: 'longas e respeitosas',
        closing: 'final descendente e sereno',
      },
      'Produzir amplitude por meio do apoio respiratório e espaço ressonante amplo, mantendo solenidade sem aspereza ou rigidez.',
      false
    ),
    partA: [
      '1. Que a luz desta manhã encontre o coração em silêncio e gratidão.',
      '2. Mesmo no vale escuro, a esperança sustenta cada passo firme.',
      '3. Receba em paz a bênção de um novo começo.',
    ].join('\n'),
    partB: [
      '1. Seja bendita a força serena que nos sustenta quando os ventos mudam de direção.',
      '2. Agradecemos pelo pão simples, pela saúde do corpo e pela lucidez nos dias difíceis.',
      '3. Que a sabedoria acompanhe nossas escolhas e a mansidão guarde nossas palavras.',
      '4. Quando o medo bater à porta, que a fé permaneça mais alta do que a dúvida.',
      '5. Contemplamos o céu aberto em silêncio... reconhecendo a grandeza do que não podemos medir.',
      '6. Vá em paz, protegido na travessia e amparado em cada amanhecer.',
    ].join('\n'),
  },
  {
    id: '11009',
    order: 9,
    code: '11.9',
    title: 'Sarcasmo e Ameaça Sutil',
    blockNumber: 11,
    group: FASE1_NAME,
    phase: FASE1_NAME,
    frontFocus: 'Camada cortês e subtexto hostil com peso frio sem afinar',
    front: 'Fundamentos expressivos',
    level: 'Fase 1 · Fundamentos',
    internalLevel: 'fase-1',
    partBMode: 'texto',
    partADurationSec: 26,
    partBDurationSec: 48,
    defaultDurationSec: 40,
    repetitions: 1,
    contextualCriteria: [
      'Encorpamento grave',
      'Fechamento',
      'Projeção dinâmica',
      'Clareza articulatória',
      'Intenção e ritmo',
    ],
    intention:
      'Criar duas camadas: uma superfície aparentemente cortês e um subtexto hostil depois do ponto de virada.',
    prosodyProfile: {
      rhythm: 'moderado; alongamento das sílabas-chave',
      intensity: 'baixa a média; ironia obtida por alongamento, pausa e timbre, nunca por voz aguda',
      pitchVariation: 'baixa e controlada, descendo ainda mais na virada',
      pauses: 'pausas calculadas na virada',
      closing: 'final descendente e seco',
    },
    calibration:
      'A ironia não deve afinar. Ela deve desacelerar na pausa e aplicar peso frio ao subtexto.',
    instructions: buildComoFazer(
      'Criar duas camadas: uma superfície aparentemente cortês e um subtexto hostil depois do ponto de virada.',
      {
        rhythm: 'moderado; alongamento das sílabas-chave',
        intensity: 'baixa a média; ironia obtida por alongamento, pausa e timbre, nunca por voz aguda',
        pitchVariation: 'baixa e controlada, descendo ainda mais na virada',
        pauses: 'pausas calculadas na virada',
        closing: 'final descendente e seco',
      },
      'A ironia não deve afinar. Ela deve desacelerar na pausa e aplicar peso frio ao subtexto.',
      false
    ),
    partA: [
      '1. Que iniciativa brilhante a sua... pena que esqueceu quem assina a liberação final.',
      '2. Fique perfeitamente à vontade... a saída do prédio fica bem à sua esquerda.',
      '3. Agradeço tanta sinceridade... ela facilitou muito a minha próxima escolha.',
    ].join('\n'),
    partB: [
      '1. Sua confiança é realmente admirável... espero que continue inteira quando os números aparecerem na mesa.',
      '2. Claro, tome todo o tempo que quiser... afinal, ninguém aqui está contando os seus erros ainda.',
      '3. Você deu um conselho generoso demais... seria uma pena se alguém o aplicasse contra você amanhã.',
      '4. Sorria para os convidados, por favor... ainda não é hora de explicar por que seu nome sumiu da lista.',
      '5. Fico feliz que tenha gostado do acordo... embora eu duvide que tenha lido o último parágrafo.',
      '6. Aproveite bastante a sua vantagem de hoje... ela dura exatamente até o fechamento desta porta.',
    ].join('\n'),
  },
];

const PHASE2_EXERCISES: ExerciseItem[] = [
  {
    id: '11010',
    order: 10,
    code: '11.10',
    title: 'Firmeza e Autoridade',
    blockNumber: 11,
    group: FASE2_NAME,
    phase: FASE2_NAME,
    frontFocus: 'Argumentação sustentada, pausas deliberadas e fechamento categórico',
    front: 'Sustentação narrativa',
    level: 'Fase 2 · Narrativa',
    internalLevel: 'fase-2',
    partBMode: 'texto',
    partADurationSec: 20,
    partBDurationSec: 75,
    defaultDurationSec: 65,
    repetitions: 1,
    contextualCriteria: [
      'Encorpamento grave',
      'Fechamento',
      'Projeção dinâmica',
      'Clareza articulatória',
      'Intenção e ritmo',
    ],
    intention:
      'Ampliar a autoridade para argumentação sustentada em trechos longos com firmeza inabalável e fechamento descendente categórico.',
    prosodyProfile: {
      rhythm: 'deliberado e moderadamente lento',
      intensity: 'firme e constante, com leve crescimento nos fechamentos',
      pitchVariation: 'altura baixa, com ênfase seca nas palavras-chave',
      pauses: 'curtas e nítidas',
      closing: 'encerramento descendente e marcado',
    },
    calibration:
      'Sustente o peso vocal no apoio respiratório até a última sílaba sem elevar o tom agudo nem recorrer ao grito.',
    instructions: buildComoFazer(
      'Ampliar a autoridade para argumentação sustentada em trechos longos com firmeza inabalável e fechamento descendente categórico.',
      {
        rhythm: 'deliberado e moderadamente lento',
        intensity: 'firme e constante, com leve crescimento nos fechamentos',
        pitchVariation: 'altura baixa, com ênfase seca nas palavras-chave',
        pauses: 'curtas e nítidas',
        closing: 'encerramento descendente e marcado',
      },
      'Sustente o peso vocal no apoio respiratório até a última sílaba sem elevar o tom agudo nem recorrer ao grito.',
      true
    ),
    excerpts: [
      {
        id: '11010-t1',
        index: 1,
        title: 'Trecho 1 · Reorganização da Diretoria',
        opening:
          'A partir de segunda-feira, o protocolo de entregas passa a seguir três regras inegociáveis.',
        fullText: `A partir de segunda-feira, o protocolo de entregas passa a seguir três regras inegociáveis.

Durante meses toleramos atrasos parciais, justificativas genéricas e relatórios incompletos. Esse ciclo se encerra hoje.

Cada líder de equipe responde diretamente pelos prazos da sua área. Se houver obstáculo técnico, comunique antes do vencimento, nunca depois dele.

Nosso compromisso não é com desculpas elegantes. Nosso compromisso é com o resultado entregue no prazo combinado.`,
        beats: [
          'Beat 1: Declaração objetiva da mudança de regra.',
          'Beat 2: Encerramento seco do ciclo anterior de tolerância.',
          'Beat 3: Cobrança direta de responsabilidade operacional.',
          'Beat 4: Fechamento categórico sobre resultado e prazo.',
        ],
        emphasisWords: ['inegociáveis', 'hoje', 'diretamente', 'antes', 'resultado'],
        interpretationNotes:
          'Mantenha pausas nítidas entre os parágrafos e dê leve crescimento de firmeza na frase final sem perder o registro grave.',
        articulatoryTargets: ['PR (protocolo, prazos)', 'TR (três, entregue)', 'R final marcado'],
      },
      {
        id: '11010-t2',
        index: 2,
        title: 'Trecho 2 · Termos de Segurança Operacional',
        opening:
          'Nenhuma máquina será religada antes da inspeção completa assinada pelo responsável de turno.',
        fullText: `Nenhuma máquina será religada antes da inspeção completa assinada pelo responsável de turno.

Eu sei que a produção pressiona por velocidade. Ainda assim, velocidade sem controle custa caro e coloca pessoas em risco desnecessário.

Confiram cada trava, validem os registros de pressão e só então liberem a linha principal.

Quem ignorar esta instrução responde de imediato perante a coordenação geral.`,
        beats: [
          'Beat 1: Proibição imediata sem margem para interpretação.',
          'Beat 2: Reconhecimento da pressão externa com recusa firme.',
          'Beat 3: Sequência objetiva de comando operacional.',
          'Beat 4: Consequência direta com queda final marcada.',
        ],
        emphasisWords: ['nenhuma', 'risco', 'confiram', 'liberem', 'imediato'],
        interpretationNotes:
          'Use ênfase seca nos verbos de comando e evite acelerar na enumeração do terceiro parágrafo.',
        articulatoryTargets: ['TR (trava, instrução)', 'PR (pressão, produção)', 'L em linha/liberem'],
      },
      {
        id: '11010-t3',
        index: 3,
        title: 'Trecho 3 · Defesa em Tribunal Administrativo',
        opening:
          'Os documentos anexados aos autos demonstram com clareza a sequência exata dos fatos.',
        fullText: `Os documentos anexados aos autos demonstram com clareza a sequência exata dos fatos.

Não pedimos favor, privilégio ou interpretação condescendente. Pedimos apenas a leitura rigorosa das provas protocoladas dentro do prazo legal.

Cada assinatura foi conferida, cada registro bancário foi auditado e nenhuma contradição resistiu ao exame técnico.

Diante do exposto, requeremos o encerramento definitivo deste processo e a restituição integral dos direitos suspensos.`,
        beats: [
          'Beat 1: Abertura factual e segura.',
          'Beat 2: Contraste firme entre favor e rigor legal.',
          'Beat 3: Construção paralela enumerando provas objetivas.',
          'Beat 4: Requerimento formal com descida grave definitiva.',
        ],
        emphasisWords: ['clareza', 'rigorosa', 'nenhuma', 'definitivo', 'integral'],
        interpretationNotes:
          'Preserve a estabilidade da altura no paralelismo do terceiro parágrafo e feche com firmeza jurídica.',
        articulatoryTargets: ['PR (privilégio, provas, processo)', 'CL (clareza)', 'GR (integral)'],
      },
      {
        id: '11010-t4',
        index: 4,
        title: 'Trecho 4 · Posicionamento em Negociação',
        opening:
          'Agradecemos a contraproposta apresentada, mas ela não atende às condições mínimas deste grupo.',
        fullText: `Agradecemos a contraproposta apresentada, mas ela não atende às condições mínimas deste grupo.

Estamos dispostos a ampliar garantias de entrega e manter suporte integral por vinte e quatro meses. Porém, não reduziremos a qualidade estrutural do fornecimento para fechar preço artificial.

Analisem nossa revisão final até quinta-feira ao meio-dia.

Se os termos forem aceitos, assinamos imediatamente; caso contrário, encerramos a mesa com total respeito.`,
        beats: [
          'Beat 1: Recusa educada e inabalável.',
          'Beat 2: Delimitação clara do que se aceita e do que é inegociável.',
          'Beat 3: Prazo objetivo e seco.',
          'Beat 4: Alternativa binária concluída sem oscilação emocional.',
        ],
        emphasisWords: ['mínimas', 'integral', 'não', 'quinta-feira', 'imediatamente'],
        interpretationNotes:
          'O tom não deve soar agressivo; a força está na clareza das condições e na pausa antes do prazo.',
        articulatoryTargets: ['PR (apresentada, preço)', 'TR (contraproposta, estrutural)', 'R final'],
      },
      {
        id: '11010-t5',
        index: 5,
        title: 'Trecho 5 · Convocação de Emergência',
        opening:
          'Preciso de foco absoluto nos próximos dez minutos para reorganizar toda a rota de apoio.',
        fullText: `Preciso de foco absoluto nos próximos dez minutos para reorganizar toda a rota de apoio.

As comunicações externas ficam centralizadas na sala principal. Ninguém divulga estimativas parciais antes da confirmação oficial de campo.

Dividam os setores em duplas, validem os rádios de reserva e confirmem o recebimento desta ordem pelo canal seguro.

A disciplina agora protege vidas e garante que cada equipe volte inteira para a base.`,
        beats: [
          'Beat 1: Comando imediato de atenção total.',
          'Beat 2: Contenção de ruído e centralização de controle.',
          'Beat 3: Delegação rápida e precisa.',
          'Beat 4: Fechamento grave ancorado no propósito da ordem.',
        ],
        emphasisWords: ['absoluto', 'centralizadas', 'ninguém', 'confirmem', 'disciplina'],
        interpretationNotes:
          'Mantenha andamento deliberado mesmo diante do tema urgente; liderança firme transmite calma e comando.',
        articulatoryTargets: ['PR (próximos, principal, protege)', 'DR/BR', 'R brando em base/garante'],
      },
      {
        id: '11010-t6',
        index: 6,
        title: 'Trecho Opcional · Encontros de L (BL, FL, CL) Impositivos',
        opening:
          'O bloqueio completo do plano paralelo começa agora, sob clara fiscalização do conselho.',
        fullText: `O bloqueio completo do plano paralelo começa agora, sob clara fiscalização do conselho.

Não toleraremos flexibilizações clandestinas, manobras de fluxo paralelo ou cláusulas obscuras fora do protocolo público.

Cada bloco operacional deve declarar sua planilha clara até o fechamento do expediente, sem falhas nem omissões flagrantes.

O cumprimento pleno desta deliberação garante equilíbrio, transparência e controle absoluto sobre todo o fluxo institucional.`,
        beats: [
          'Beat 1: Anúncio firme do bloqueio e da fiscalização.',
          'Beat 2: Proibição articulada de desvios clandestinos e cláusulas obscuras.',
          'Beat 3: Exigência direta por bloco e planilha.',
          'Beat 4: Síntese final com fechamento descendente marcado.',
        ],
        emphasisWords: ['bloqueio', 'clandestinas', 'clara', 'flagrantes', 'pleno'],
        interpretationNotes:
          'Trecho opcional focado em encontros de L (BL, FL, CL) em contexto impositivo: articule o L pós-consonantal com nitidez sem quebrar a continuidade grave.',
        articulatoryTargets: ['BL (bloqueio, bloco, público)', 'FL (flexibilizações, fluxo, flagrantes)', 'CL (clara, clandestinas, cláusulas)'],
        isOptional: true,
      },
    ],
  },
  {
    id: '11011',
    order: 11,
    code: '11.11',
    title: 'Sarcasmo e Ameaça Sutil',
    blockNumber: 11,
    group: FASE2_NAME,
    phase: FASE2_NAME,
    frontFocus: 'Camada cortês, viradas calculadas e subtexto hostil em grave frio',
    front: 'Sustentação narrativa',
    level: 'Fase 2 · Narrativa',
    internalLevel: 'fase-2',
    partBMode: 'texto',
    partADurationSec: 20,
    partBDurationSec: 75,
    defaultDurationSec: 65,
    repetitions: 1,
    contextualCriteria: [
      'Encorpamento grave',
      'Fechamento',
      'Projeção dinâmica',
      'Clareza articulatória',
      'Intenção e ritmo',
    ],
    intention:
      'Preservar a camada cortês na superfície e revelar o subtexto hostil sem gritar, sem subir a altura e sem caricatura.',
    prosodyProfile: {
      rhythm: 'calculado, desacelerando antes das palavras irônicas',
      intensity: 'baixa a média e controlada',
      pitchVariation: 'grave sustentado; alongamento em sílabas-chave sem afinar',
      pauses: 'cirúrgicas exatamente antes da virada irônica',
      closing: 'final descendente, seco e congelante',
    },
    calibration:
      'Nunca faça a ironia subir para o agudo nem exagerar em riso teatral; o peso frio na pausa cria a ameaça.',
    instructions: buildComoFazer(
      'Preservar a camada cortês na superfície e revelar o subtexto hostil sem gritar, sem subir a altura e sem caricatura.',
      {
        rhythm: 'calculado, desacelerando antes das palavras irônicas',
        intensity: 'baixa a média e controlada',
        pitchVariation: 'grave sustentado; alongamento em sílabas-chave sem afinar',
        pauses: 'cirúrgicas exatamente antes da virada irônica',
        closing: 'final descendente, seco e congelante',
      },
      'Nunca faça a ironia subir para o agudo nem exagerar em riso teatral; o peso frio na pausa cria a ameaça.',
      true
    ),
    excerpts: [
      {
        id: '11011-t1',
        index: 1,
        title: 'Trecho 1 · O Elogio da Iniciativa',
        opening:
          'Preciso reconhecer publicamente a sua extraordinária coragem de decidir tudo sozinho.',
        fullText: `Preciso reconhecer publicamente a sua extraordinária coragem de decidir tudo sozinho.

Realmente exige muito talento ignorar três avisos formais e ainda assinar o contrato em nome do conselho.

Fique tranquilo... ninguém vai interromper a sua apresentação hoje à tarde.

Só recomendo que traga boas explicações para quando eu abrir a pasta original diante dos sócios.`,
        beats: [
          'Beat 1: Superfície elogiosa e cortês.',
          'Beat 2: Alongamento irônico sobre "talento" e quebra de regras.',
          'Beat 3: Falsa tranquilidade antes das reticências.',
          'Beat 4: Ameaça fria e precisa no fechamento.',
        ],
        emphasisWords: ['extraordinária', 'talento', 'sozinho', 'tranquilo', 'original'],
        interpretationNotes:
          'Alongue discretamente "extraordinária" e "talento" mantendo o tom baixo; use pausa fria nas reticências.',
        articulatoryTargets: ['TR (extraordinária, três, contrato)', 'PR (preciso, apresentação)', 'R final'],
      },
      {
        id: '11011-t2',
        index: 2,
        title: 'Trecho 2 · Visita Inesperada',
        opening:
          'Que surpresa agradável vê-lo circulando tão cedo pelo nosso andar restrito.',
        fullText: `Que surpresa agradável vê-lo circulando tão cedo pelo nosso andar restrito.

Imaginei que estivesse ocupado preparando a mudança de setor que ainda não lhe comunicaram.

Mas já que fez questão de passar aqui pessoalmente... aproveite para devolver o crachá de acesso provisório na recepção.

Afinal, a hospitalidade da casa dura exatamente enquanto a confiança não é desperdiçada.`,
        beats: [
          'Beat 1: Saudação aparentemente acolhedora.',
          'Beat 2: Revelação casual da perda de cargo.',
          'Beat 3: Virada seca para cobrança direta.',
          'Beat 4: Sentença final fria e definitiva.',
        ],
        emphasisWords: ['agradável', 'restrito', 'mudança', 'provisório', 'desperdiçada'],
        interpretationNotes:
          'Não sorria na voz nem eleve a entonação nas palavras finais; deixe a frase cair seca no último ponto.',
        articulatoryTargets: ['CR/PR (crachá, provisório)', 'ST/TR (restrito)', 'Sibilantes nítidas'],
      },
      {
        id: '11011-t3',
        index: 3,
        title: 'Trecho 3 · Conselho ao Concorrente',
        opening:
          'Eu jamais ousaria questionar um plano tão sofisticado quanto o que você apresentou ontem.',
        fullText: `Eu jamais ousaria questionar um plano tão sofisticado quanto o que você apresentou ontem.

Inclusive admirei a leveza com que prometeu prazos impossíveis na frente de clientes tão exigentes.

Continue exatamente nesse ritmo... vai ser educativo observar até sexta-feira.

Se precisar de ajuda depois que a conta não fechar, meu telefone continua o mesmo, embora a tarifa seja bem diferente.`,
        beats: [
          'Beat 1: Falsa modéstia cortês.',
          'Beat 2: Ironia alongada sobre "leveza" e "impossíveis".',
          'Beat 3: Estímulo frio para o erro alheio.',
          'Beat 4: Aviso velado com descida seca na tarifa.',
        ],
        emphasisWords: ['sofisticado', 'leveza', 'impossíveis', 'educativo', 'diferente'],
        interpretationNotes:
          'Segure a pausa após "ritmo..." por cerca de um segundo e aplique peso seco em "educativo".',
        articulatoryTargets: ['PR (apresentou, prometeu, prazos)', 'R brando e vibrante', 'L final'],
      },
      {
        id: '11011-t4',
        index: 4,
        title: 'Trecho 4 · Agradecimento pela Lealdade',
        opening:
          'Muito obrigado por ter compartilhado nossa conversa particular com tanta rapidez.',
        fullText: `Muito obrigado por ter compartilhado nossa conversa particular com tanta rapidez.

Poucas pessoas conseguem distorcer uma frase simples em menos de vinte minutos e ainda parecer inocentes.

Não se preocupe com o meu silêncio de hoje... eu prefiro escolher o momento certo para responder.

Quando a porta daquela sala fechar amanhã, veremos se a sua memória continua tão criativa.`,
        beats: [
          'Beat 1: Agradecimento irônico e polido.',
          'Beat 2: Exposição seca da manipulação.',
          'Beat 3: Contenção calculada do conflito.',
          'Beat 4: Ameaça velada para o dia seguinte.',
        ],
        emphasisWords: ['rapidez', 'inocentes', 'silêncio', 'amanhã', 'criativa'],
        interpretationNotes:
          'Mantenha o volume contido do início ao fim; quanto mais calma a voz, mais nítida a tensão do subtexto.',
        articulatoryTargets: ['CR (criativa)', 'TR (outra/entre)', 'R em particular/rapidez'],
      },
      {
        id: '11011-t5',
        index: 5,
        title: 'Trecho 5 · Convite para o Acordo',
        opening:
          'Claro que você pode recusar nossa última oferta se acreditar que existe saída melhor.',
        fullText: `Claro que você pode recusar nossa última oferta se acreditar que existe saída melhor.

Sempre defendi a liberdade de quem prefere aprender pelo caminho mais longo e mais caro.

Leve a noite para pensar com calma... sem pressa nenhuma.

Apenas lembre que, amanhã às nove, a proposta deixa a mesa e entra o departamento jurídico.`,
        beats: [
          'Beat 1: Concessão aparentemente generosa.',
          'Beat 2: Ironia seca sobre o preço da teimosia.',
          'Beat 3: Pausa calculada oferecendo falso conforto.',
          'Beat 4: Ultimato frio e jurídico no encerramento.',
        ],
        emphasisWords: ['liberdade', 'longo', 'caro', 'nove', 'jurídico'],
        interpretationNotes:
          'Desacelere levemente em "sem pressa nenhuma" e entregue o último período sem qualquer alteração emocional.',
        articulatoryTargets: ['CL (claro)', 'PR (proposta, prefere)', 'R final'],
      },
    ],
  },
  {
    id: '11012',
    order: 12,
    code: '11.12',
    title: 'Sombra e Poder',
    blockNumber: 11,
    group: FASE2_NAME,
    phase: FASE2_NAME,
    frontFocus: 'Poder absoluto sem esforço, ressonância torácica e silêncio dominante',
    front: 'Sustentação narrativa',
    level: 'Fase 2 · Narrativa',
    internalLevel: 'fase-2',
    partBMode: 'texto',
    partADurationSec: 20,
    partBDurationSec: 75,
    defaultDurationSec: 65,
    repetitions: 1,
    contextualCriteria: [
      'Encorpamento grave',
      'Fechamento',
      'Projeção dinâmica',
      'Clareza articulatória',
      'Intenção e ritmo',
    ],
    intention:
      'Trabalhar poder absoluto sem esforço de volume, sustentado por ressonância torácica, silêncio, calma e domínio.',
    prosodyProfile: {
      rhythm: 'lento e soberano',
      intensity: 'média e controlada, sem estridência',
      pitchVariation: 'altura baixa, densa e estável',
      pauses: 'dominantes e confortáveis',
      closing: 'fechamento profundo e descendente',
    },
    calibration:
      'Deixe a ressonância preencher o som com ar apoiado; se precisar subir o volume ou apertar, recupere o silêncio da pausa.',
    instructions: buildComoFazer(
      'Trabalhar poder absoluto sem esforço de volume, sustentado por ressonância torácica, silêncio, calma e domínio.',
      {
        rhythm: 'lento e soberano',
        intensity: 'média e controlada, sem estridência',
        pitchVariation: 'altura baixa, densa e estável',
        pauses: 'dominantes e confortáveis',
        closing: 'fechamento profundo e descendente',
      },
      'Deixe a ressonância preencher o som com ar apoiado; se precisar subir o volume ou apertar, recupere o silêncio da pausa.',
      true
    ),
    excerpts: [
      {
        id: '11012-t1',
        index: 1,
        title: 'Trecho 1 · O Dono da Mesa',
        opening:
          'Podem continuar falando à vontade até que todos tenham esgotado seus argumentos.',
        fullText: `Podem continuar falando à vontade até que todos tenham esgotado seus argumentos.

Eu observei cada aliança formada nesta sala durante os últimos dois anos. Sabia quem cederia primeiro e quem tentaria negociar nos bastidores.

Nenhum voto aqui muda o que já está registrado fora deste prédio.

Agora escolham em silêncio: caminham comigo sob minhas condições ou fecham suas portas antes do amanhecer.`,
        beats: [
          'Beat 1: Concessão serena de superioridade.',
          'Beat 2: Revelação calma de vigilância total.',
          'Beat 3: Sentença grave de controle absoluto.',
          'Beat 4: Escolha final pesada com fechamento descendente.',
        ],
        emphasisWords: ['esgotado', 'cada', 'nenhum', 'silêncio', 'amanhecer'],
        interpretationNotes:
          'Conceda pausas largas entre os beats para reforçar o domínio do silêncio.',
        articulatoryTargets: ['PR (primeiro, prédio)', 'BR/GR', 'R final em falar/amanhecer'],
      },
      {
        id: '11012-t2',
        index: 2,
        title: 'Trecho 2 · O Guardião dos Arquivos',
        opening:
          'Você veio até aqui acreditando que descobriu um segredo capaz de me derrubar.',
        fullText: `Você veio até aqui acreditando que descobriu um segredo capaz de me derrubar.

Sente-se um pouco. A folha que você segura foi deixada ali de propósito para testar sua lealdade.

Quem realmente conhece esta cidade sabe onde cada pedra foi assentada e quem pagou por ela.

Leve o papel de volta, queime-o esta noite e nunca mais confunda acesso com autoridade.`,
        beats: [
          'Beat 1: Constatação calma da ingenuidade alheia.',
          'Beat 2: Virada tranquila desmontando a vantagem do outro.',
          'Beat 3: Peso histórico de poder silencioso.',
          'Beat 4: Ordem descendente final sem elevar o volume.',
        ],
        emphasisWords: ['segredo', 'propósito', 'realmente', 'nunca', 'autoridade'],
        interpretationNotes:
          'Mantenha o corpo da voz estável em "Sente-se um pouco" e aprofunde o fechamento em "autoridade".',
        articulatoryTargets: ['PR (propósito)', 'DR (pedra)', 'L em lealdade/papel'],
      },
      {
        id: '11012-t3',
        index: 3,
        title: 'Trecho 3 · Império Silencioso',
        opening:
          'Os homens barulhentos passam rápido, porque gastam força provando o que ainda não possuem.',
        fullText: `Os homens barulhentos passam rápido, porque gastam força provando o que ainda não possuem.

O verdadeiro poder quase não deixa rastros. Ele apenas organiza o terreno muito antes de alguém perceber a mudança.

Quando o mercado hesita, é a minha assinatura que garante crédito, abre portos e sustenta governos inteiros.

Aprenda a ouvir o silêncio da sala antes de desafiar quem construiu as paredes dela.`,
        beats: [
          'Beat 1: Contraste filosófico entre barulho e força real.',
          'Beat 2: Definição discreta da atuação invisível.',
          'Beat 3: Alcance silencioso e concreto do domínio.',
          'Beat 4: Advertência grave e soberana.',
        ],
        emphasisWords: ['barulhentos', 'rastros', 'minha', 'silêncio', 'paredes'],
        interpretationNotes:
          'Evite qualquer tom épico forçado; o poder soa mais convincente quando dito em calma absoluta.',
        articulatoryTargets: ['BR/PR/CR (provar, crédito, construiu)', 'L final em real/silêncio'],
      },
      {
        id: '11012-t4',
        index: 4,
        title: 'Trecho 4 · Perdão Condicional',
        opening:
          'Você errou contra a minha casa e esperava encontrar fúria atrás desta porta.',
        fullText: `Você errou contra a minha casa e esperava encontrar fúria atrás desta porta.

Fúria é para quem perdeu o controle da própria situação. Eu ainda decido se o seu nome permanece ou desaparece dos nossos livros.

Hoje poupo o seu cargo por respeito à história do seu pai.

Mas lembre-se bem: um segundo erro não terá conversa, não terá aviso e não encontrará misericórdia.`,
        beats: [
          'Beat 1: Quebra de expectativa pela serenidade.',
          'Beat 2: Demonstração fria de poder de decisão.',
          'Beat 3: Concessão calculada de clemência.',
          'Beat 4: Fechamento grave, implacável e descendente.',
        ],
        emphasisWords: ['fúria', 'decido', 'poupo', 'segundo', 'misericórdia'],
        interpretationNotes:
          'Use pausas longas antes de "Hoje poupo" e antes do último período.',
        articulatoryTargets: ['TR (atrás)', 'PR (própria)', 'R brando e vibrante'],
      },
      {
        id: '11012-t5',
        index: 5,
        title: 'Trecho 5 · O Peso da Última Palavra',
        opening:
          'Não importa quantas vozes gritem lá fora enquanto eu permanecer tranquilo aqui dentro.',
        fullText: `Não importa quantas vozes gritem lá fora enquanto eu permanecer tranquilo aqui dentro.

Já atravessei crises maiores quando nenhum dos que hoje me criticam tinha coragem de assinar o próprio nome.

Esta estrutura sobrevive porque obedece a uma única direção clara, firme e constante.

Encerrem os comentários desnecessários e executem o que foi determinado desde o início.`,
        beats: [
          'Beat 1: Imunidade tranquila ao tumulto externo.',
          'Beat 2: Memória de autoridade comprovada.',
          'Beat 3: Afirmação da unidade de comando.',
          'Beat 4: Encerramento seco, baixo e absoluto.',
        ],
        emphasisWords: ['tranquilo', 'nenhum', 'única', 'clara', 'início'],
        interpretationNotes:
          'Deixe a voz assentar nas vogais fechadas e garanta que o ar sustente a frase final até o último fonema.',
        articulatoryTargets: ['TR (atravessei, estrutura)', 'CL (clara)', 'CR (crises, criticam)'],
      },
    ],
  },
  {
    id: '11013',
    order: 13,
    code: '11.13',
    title: 'Desilusão e Frieza',
    blockNumber: 11,
    group: FASE2_NAME,
    phase: FASE2_NAME,
    frontFocus: 'Resignação sem melodrama, planura intencional e clareza em L e R',
    front: 'Sustentação narrativa',
    level: 'Fase 2 · Narrativa',
    internalLevel: 'fase-2',
    partBMode: 'texto',
    partADurationSec: 20,
    partBDurationSec: 72,
    defaultDurationSec: 60,
    repetitions: 1,
    contextualCriteria: [
      'Encorpamento grave',
      'Fechamento',
      'Projeção dinâmica',
      'Clareza articulatória',
      'Intenção e ritmo',
    ],
    intention:
      'Trabalhar desapego lúcido, cansaço contido e resignação sem melodrama, mantendo articulação completa apesar da planura emocional.',
    prosodyProfile: {
      rhythm: 'plano e contido',
      intensity: 'baixa a média e constante',
      pitchVariation: 'pouca variação de altura',
      pauses: 'naturais e cansadas, sem teatralidade',
      closing: 'finais que descendem sem ênfase dramática',
    },
    calibration:
      'Evite desleixo articulatório: garanta nitidez em encontros de L, R final, R fraco e todas as consoantes finais.',
    instructions: buildComoFazer(
      'Trabalhar desapego lúcido, cansaço contido e resignação sem melodrama, mantendo articulação completa apesar da planura emocional.',
      {
        rhythm: 'plano e contido',
        intensity: 'baixa a média e constante',
        pitchVariation: 'pouca variação de altura',
        pauses: 'naturais e cansadas, sem teatralidade',
        closing: 'finais que descendem sem ênfase dramática',
      },
      'Evite desleixo articulatório: garanta nitidez em encontros de L, R final, R fraco e todas as consoantes finais.',
      true
    ),
    excerpts: [
      {
        id: '11013-t1',
        index: 1,
        title: 'Trecho 1 · Depois da Última Reforma',
        opening:
          'Olhei para a planta do prédio inteiro e não senti mais vontade de corrigir nada.',
        fullText: `Olhei para a planta do prédio inteiro e não senti mais vontade de corrigir nada.

Durante quatro anos tentei esclarecer cada erro de cálculo, ajustar prazos impossíveis e salvar o trabalho claro da nossa equipe.

Ninguém quis ouvir enquanto havia tempo para reparar os pilares antes da entrega final.

Agora assino o relatório frio, fecho a pasta e deixo que o tempo cobre o valor real da escolha.`,
        beats: [
          'Beat 1: Constatação fria do esgotamento.',
          'Beat 2: Relato objetivo de anos de esforço ignorado.',
          'Beat 3: Lucidez sem ressentimento ruidoso.',
          'Beat 4: Fechamento resignado e seco.',
        ],
        emphasisWords: ['nada', 'esclarecer', 'tempo', 'frio', 'real'],
        interpretationNotes:
          'Mantenha a voz plana e sem lamento melodramático, mas articule com cuidado os encontros de L e R final.',
        articulatoryTargets: ['PL/CL (planta, esclarecer, claro)', 'R fraco (para, reparar)', 'R final (corrigir, salvar, valor)'],
      },
      {
        id: '11013-t2',
        index: 2,
        title: 'Trecho 2 · Chaves sobre o Balcão',
        opening:
          'Deixei as chaves da loja alinhadas ao lado do livro de caixa, exatamente como você pediu.',
        fullText: `Deixei as chaves da loja alinhadas ao lado do livro de caixa, exatamente como você pediu.

Não há rancor na minha voz nem esperança de mudar um acordo que já nasceu quebrado.

Limpei as prateleiras, paguei o aluguel atrasado e conferi cada folha do inventário antes de apagar a luz central.

Quando voltar a abrir a porta amanhã, já não haverá vestígio da nossa antiga parceria.`,
        beats: [
          'Beat 1: Entrega calma e impessoal.',
          'Beat 2: Ausência explícita de rancor e ilusão.',
          'Beat 3: Prestação prática e fria de contas.',
          'Beat 4: Encerramento definitivo com descida suave.',
        ],
        emphasisWords: ['alinhadas', 'quebrado', 'conferi', 'central', 'vestígio'],
        interpretationNotes:
          'Preserve consoantes completas mesmo na queda suave dos finais de frase.',
        articulatoryTargets: ['PR/TR (prateleiras, atrasado, central)', 'L final (aluguel, central)', 'R fraco (para, parceria)'],
      },
      {
        id: '11013-t3',
        index: 3,
        title: 'Trecho 3 · Reencontro Sem Ilusões',
        opening:
          'Você me chamou para conversar como se cinco anos de silêncio coubessem num café rápido.',
        fullText: `Você me chamou para conversar como se cinco anos de silêncio coubessem num café rápido.

Eu vim por pura educação, para olhar nos seus olhos e comprovar que a ferida já cicatrizou por completo.

Não existe mágoa para alimentar discussões longas nem desejo de reabrir lembranças fora de lugar.

Pague a sua parte da conta com tranquilidade. Eu sigo para o meu lado sem olhar para trás.`,
        beats: [
          'Beat 1: Lucidez imediata diante do gesto tardio.',
          'Beat 2: Explicação calma e fria da presença.',
          'Beat 3: Fechamento definitivo do passado sem drama.',
          'Beat 4: Partida serena e desprendida.',
        ],
        emphasisWords: ['educação', 'completo', 'lembranças', 'tranquilidade', 'trás'],
        interpretationNotes:
          'Evite acelerar no final; mantenha o cansaço controlado e todas as consoantes claras.',
        articulatoryTargets: ['PL/BL/CL (completo, lembranças)', 'R fraco (para, reabrir)', 'R final (olhar, alimentar)'],
      },
      {
        id: '11013-t4',
        index: 4,
        title: 'Trecho 4 · Fim de Temporada',
        opening:
          'A plateia aplaudiu por obrigação quando as cortinas pesadas desceram pela última vez.',
        fullText: `A plateia aplaudiu por obrigação quando as cortinas pesadas desceram pela última vez.

Todos no camarim sabiam que o brilho antigo tinha virado rotina mecânica e papel decorado sem alma.

Tirei o figurino em silêncio, guardei os sapatos gastos na mala preta e desliguei o espelho lateral.

Não foi uma tragédia grandiosa; foi apenas o fim natural de algo que demorou demais para acabar.`,
        beats: [
          'Beat 1: Imagem fria do encerramento sem glória.',
          'Beat 2: Desgaste percebido por todos sem alarde.',
          'Beat 3: Gestos simples e cotidianos de despedida.',
          'Beat 4: Conclusão lúcida com final descendente plano.',
        ],
        emphasisWords: ['obrigação', 'rotina', 'silêncio', 'tragédia', 'natural'],
        interpretationNotes:
          'Cuide de "plateia", "aplaudiu", "natural" e "acabar" mantendo a planura expressiva.',
        articulatoryTargets: ['PL (plateia, aplaudiu)', 'L final (papel, lateral, natural)', 'R final (acabar)'],
      },
      {
        id: '11013-t5',
        index: 5,
        title: 'Trecho 5 · Carta Não Enviada',
        opening:
          'Escrevi estas linhas para confirmar que recebi sua explicação tardia e já a arquivei.',
        fullText: `Escrevi estas linhas para confirmar que recebi sua explicação tardia e já a arquivei.

Durante muito tempo esperei um sinal claro de respeito, uma palavra leal ou um simples pedido de desculpa real.

Hoje percebo que esperar calor de quem escolheu o cálculo frio só prolongava um desgaste inútil.

Fique com as suas razões completas. Eu prefiro o alívio silencioso de não esperar mais nada.`,
        beats: [
          'Beat 1: Abertura seca em tom de arquivo.',
          'Beat 2: Constatação do que nunca veio.',
          'Beat 3: Aceitação fria da realidade alheia.',
          'Beat 4: Encerramento lúcido e plano.',
        ],
        emphasisWords: ['arqui­vei', 'claro', 'frio', 'inútil', 'nada'],
        interpretationNotes:
          'Observe o contraste limpo entre L final e R fraco ao longo das quatro frases.',
        articulatoryTargets: ['CL/PL (claro, explicação, completas)', 'L final (leal, real, inútil)', 'R final/fraco (confirmar, esperar, calor)'],
      },
    ],
  },
  {
    id: '11014',
    order: 14,
    code: '11.14',
    title: 'Calma Tensa, com grave contido',
    blockNumber: 11,
    group: FASE2_NAME,
    phase: FASE2_NAME,
    frontFocus: 'Perigo iminente disfarçado de serenidade, comandos curtos e pausas cirúrgicas',
    front: 'Sustentação narrativa',
    level: 'Fase 2 · Narrativa',
    internalLevel: 'fase-2',
    partBMode: 'texto',
    partADurationSec: 20,
    partBDurationSec: 72,
    defaultDurationSec: 62,
    repetitions: 1,
    contextualCriteria: [
      'Encorpamento grave',
      'Fechamento',
      'Projeção dinâmica',
      'Clareza articulatória',
      'Intenção e ritmo',
    ],
    intention:
      'Transmitir perigo iminente disfarçado de serenidade, mantendo a voz estável, baixa, clara e sem elevar o volume.',
    prosodyProfile: {
      rhythm: 'regular, lento e medido',
      intensity: 'baixa e rigorosamente estável',
      pitchVariation: 'estabilidade extrema sem afinar nem tremer',
      pauses: 'cirúrgicas e dramáticas entre comandos',
      closing: 'final descendente e contido',
    },
    calibration:
      'Não transforme baixa intensidade em sussurro nem deixe o volume disparar nas palavras de alerta.',
    instructions: buildComoFazer(
      'Transmitir perigo iminente disfarçado de serenidade, mantendo a voz estável, baixa, clara e sem elevar o volume.',
      {
        rhythm: 'regular, lento e medido',
        intensity: 'baixa e rigorosamente estável',
        pitchVariation: 'estabilidade extrema sem afinar nem tremer',
        pauses: 'cirúrgicas e dramáticas entre comandos',
        closing: 'final descendente e contido',
      },
      'Não transforme baixa intensidade em sussurro nem deixe o volume disparar nas palavras de alerta.',
      true
    ),
    excerpts: [
      {
        id: '11014-t1',
        index: 1,
        title: 'Trecho 1 · Descompressão na Cabine',
        opening:
          'Olhe apenas para o painel central e não tire os olhos da barra verde à sua frente.',
        fullText: `Olhe apenas para o painel central e não tire os olhos da barra verde à sua frente.

Temos um vazamento lento na válvula dois. Se você se agitar agora, o restante da equipe percebe e entra em pânico.

Feche o registro esquerdo devagar... conte três segundos... e confirme a leitura no visor.

Muito bem. Continuamos estáveis enquanto mantivermos a calma exatamente neste nível.`,
        beats: [
          'Beat 1: Comando curto de ancoragem visual.',
          'Beat 2: Informação crítica entregue sem alarde.',
          'Beat 3: Execução cirúrgica cadenciada por pausas.',
          'Beat 4: Estabilização contida no encerramento.',
        ],
        emphasisWords: ['central', 'lento', 'devagar', 'confirme', 'estáveis'],
        interpretationNotes:
          'Respeite as pausas cirúrgicas no terceiro parágrafo mantendo o mesmo volume baixo e firme.',
        articulatoryTargets: ['TR/FR/DR (central, frente, registro)', 'CL/PL', 'R final em manter/confirmar'],
      },
      {
        id: '11014-t2',
        index: 2,
        title: 'Trecho 2 · Passos no Corredor',
        opening:
          'Abaixe o brilho do monitor agora e desligue o som das notificações sem fazer movimento brusco.',
        fullText: `Abaixe o brilho do monitor agora e desligue o som das notificações sem fazer movimento brusco.

Há alguém parado diante da porta de vidro esperando qualquer sinal de movimento lá dentro.

Respire pelo nariz, recolha os dois envelopes da gaveta e caminhe pela lateral direita até a escada.

Se a maçaneta girar antes de alcançarmos a saída, não fale nada e aguarde o meu gesto.`,
        beats: [
          'Beat 1: Ação imediata e silenciosa.',
          'Beat 2: Consciência do risco imediato à porta.',
          'Beat 3: Roteiro preciso de deslocamento.',
          'Beat 4: Contingência contida sem alterar intensidade.',
        ],
        emphasisWords: ['brilho', 'parado', 'respire', 'lateral', 'nada'],
        interpretationNotes:
          'Evite qualquer ofego audível; mantenha a articulação aberta e clara mesmo em intensidade baixa.',
        articulatoryTargets: ['BR (brilho, brusco)', 'DR/PR/TR', 'L em lateral/sinal'],
      },
      {
        id: '11014-t3',
        index: 3,
        title: 'Trecho 3 · Negociação sob Vigilância',
        opening:
          'Sorria com naturalidade para a câmera acima do balcão e continue dobrando o documento.',
        fullText: `Sorria com naturalidade para a câmera acima do balcão e continue dobrando o documento.

O homem de casaco cinza à nossa esquerda está nos observando há quatro minutos sem piscar.

Pegue a chave do carro com a mão esquerda, levante-se sem pressa e deixe a xícara exatamente onde está.

Ande em ritmo normal até a esquina; só lá dentro decidiremos o próximo trajeto.`,
        beats: [
          'Beat 1: Disfarce de normalidade sob pressão.',
          'Beat 2: Leitura fria da ameaça próxima.',
          'Beat 3: Sequência milimétrica de comandos curtos.',
          'Beat 4: Saída calculada com descida contida.',
        ],
        emphasisWords: ['naturalidade', 'observando', 'esquerda', 'pressa', 'normal'],
        interpretationNotes:
          'Mantenha o andamento regular e controlado como um metrônomo discreto.',
        articulatoryTargets: ['PR/TR (pressa, trajeto, quatro)', 'CR/DR', 'Sibilantes controladas'],
      },
      {
        id: '11014-t4',
        index: 4,
        title: 'Trecho 4 · Aviso Antes da Tempestade',
        opening:
          'Ninguém sai do abrigo antes de a sirene tocar duas vezes seguidas em tom contínuo.',
        fullText: `Ninguém sai do abrigo antes de a sirene tocar duas vezes seguidas em tom contínuo.

O nível da água subiu mais rápido do que a previsão da madrugada indicava, e a ponte sul já foi interditada.

Mantenham as lanternas baixas, confiram os coletes das crianças e aguardem a chamada por setor.

Enquanto todos obedecerem à fila sem empurrar, sairemos daqui sem nenhum ferido.`,
        beats: [
          'Beat 1: Regra rigorosa de contenção.',
          'Beat 2: Gravidade da situação sem pânico vocal.',
          'Beat 3: Orientações práticas curtas.',
          'Beat 4: Segurança transmitida pela calma contida.',
        ],
        emphasisWords: ['ninguém', 'interditada', 'baixas', 'aguardem', 'obedecerem'],
        interpretationNotes:
          'Não deixe a voz acelerar nem subir de altura no momento da ponte interditada.',
        articulatoryTargets: ['BR/PR/TR (abrigo, previsão, rápido)', 'L em nível/sul/fila'],
      },
      {
        id: '11014-t5',
        index: 5,
        title: 'Trecho 5 · Sala de Controle',
        opening:
          'Desconectem a linha externa três agora e registrem apenas o horário exato do corte.',
        fullText: `Desconectem a linha externa três agora e registrem apenas o horário exato do corte.

Se o sinal voltar em menos de dez segundos, significa que alguém ainda tem acesso direto ao servidor principal.

Não reiniciem o sistema ainda. Observem a tela preta comigo... e aguardem o próximo comando.

Silêncio absoluto na sala até confirmarmos que a rede está limpa.`,
        beats: [
          'Beat 1: Comando seco e imediato.',
          'Beat 2: Hipótese de invasão ativa.',
          'Beat 3: Suspensão tensa diante da tela.',
          'Beat 4: Contenção final absoluta.',
        ],
        emphasisWords: ['agora', 'acesso', 'ainda', 'aguardem', 'limpa'],
        interpretationNotes:
          'Marque a pausa dramática nas reticências mantendo o grave ligado e sem soprosidade.',
        articulatoryTargets: ['PR/TR (três, principal, próximo)', 'L final em principal/sinal/absoluto'],
      },
    ],
  },
  {
    id: '11015',
    order: 15,
    code: '11.15',
    title: 'Mistério e Suspense',
    blockNumber: 11,
    group: FASE2_NAME,
    phase: FASE2_NAME,
    frontFocus: 'Ganchos, revelações, pausas longas (0,8 a 1,8s) e alvos L, DR, PR, PL, CL',
    front: 'Sustentação narrativa',
    level: 'Fase 2 · Narrativa',
    internalLevel: 'fase-2',
    partBMode: 'texto',
    partADurationSec: 22,
    partBDurationSec: 78,
    defaultDurationSec: 68,
    repetitions: 1,
    contextualCriteria: [
      'Encorpamento grave',
      'Fechamento',
      'Projeção dinâmica',
      'Clareza articulatória',
      'Intenção e ritmo',
    ],
    intention:
      'Sustentar tensão narrativa e mistério em trechos longos sem sussurro soproso, explorando ganchos, revelações e pausas dramáticas.',
    prosodyProfile: {
      rhythm: 'lento e calculado',
      intensity: 'contida, mantendo corpo ressonante sem ar soprado',
      pitchVariation: 'altura baixa a média com suspensões intencionais',
      pauses: 'pausas longas de aproximadamente 0,8 a 1,8 segundo nas reticências',
      closing: 'final suspenso ou levemente descendente',
    },
    calibration:
      'Nas pausas longas (0,8 a 1,8s), não perca o apoio nem deixe o som voltar fraco ou ofegante; o silêncio sustenta o enigma.',
    instructions: buildComoFazer(
      'Sustentar tensão narrativa e mistério em trechos longos sem sussurro soproso, explorando ganchos, revelações e pausas dramáticas.',
      {
        rhythm: 'lento e calculado',
        intensity: 'contida, mantendo corpo ressonante sem ar soprado',
        pitchVariation: 'altura baixa a média com suspensões intencionais',
        pauses: 'pausas longas de aproximadamente 0,8 a 1,8 segundo nas reticências',
        closing: 'final suspenso ou levemente descendente',
      },
      'Nas pausas longas (0,8 a 1,8s), não perca o apoio nem deixe o som voltar fraco ou ofegante; o silêncio sustenta o enigma.',
      true
    ),
    excerpts: [
      {
        id: '11015-t1',
        index: 1,
        title: 'Trecho 1 · A Planta da Biblioteca Antiga',
        opening:
          'Quando comparamos a planta original com as paredes atuais... faltava um quarto inteiro atrás da escada.',
        fullText: `Quando comparamos a planta original com as paredes atuais... faltava um quarto inteiro atrás da escada.

O prédio foi fechado por ordem do diretor logo depois do incêndio de noventa e quatro. Desde então, ninguém declarou ter a chave da ala leste.

Mas ontem à noite, sob a luz pálida da lanterna... vimos marcas claras de passos recentes sobre a poeira limpa do soalho.

E o mais estranho não era o tamanho das pegadas... era o fato de elas entrarem na parede e não voltarem mais.`,
        beats: [
          'Beat 1 (Gancho): Descoberta arquitetônica impossível.',
          'Beat 2: Contexto fechado há décadas.',
          'Beat 3: Indício perturbador no presente.',
          'Beat 4 (Revelação): Fechamento suspenso com pausa de 1 a 1,5s antes do último detalhe.',
        ],
        emphasisWords: ['faltava', 'ninguém', 'recentes', 'estranho', 'voltarem'],
        interpretationNotes:
          'Valorize as três pausas com reticências (entre 0,8 e 1,8s), preservando a ressonância grave sem sussurrar.',
        articulatoryTargets: ['PL (planta, limpa)', 'PR (prédio)', 'DR (pedras/quadro)', 'CL (claras)'],
      },
      {
        id: '11015-t2',
        index: 2,
        title: 'Trecho 2 · O Relógio do Farol',
        opening:
          'Todos no vilarejo juravam que o farol estava vazio desde que o antigo faroleiro desapareceu.',
        fullText: `Todos no vilarejo juravam que o farol estava vazio desde que o antigo faroleiro desapareceu.

As portas de ferro enferrujado permaneciam presas por correntes pesadas, e a placa na entrada proibia qualquer aproximação noturna.

Porém, toda quinta-feira às três da madrugada... o feixe de luz clara gira por dez segundos completos em direção ao mar aberto.

E quando o barco de busca enfim alcançou a torre... encontrou o café ainda quente sobre o vidro da janela.`,
        beats: [
          'Beat 1: Crença coletiva de abandono.',
          'Beat 2: Barreiras físicas que provam isolamento.',
          'Beat 3: Evento recorrente inexplicável.',
          'Beat 4 (Gancho final): Revelação silenciosa com pausa dramática.',
        ],
        emphasisWords: ['desapareceu', 'proibia', 'madrugada', 'completos', 'quente'],
        interpretationNotes:
          'Mantenha o mistério no tempo e no espaço das reticências; articule com precisão PL, CL, PR e DR.',
        articulatoryTargets: ['PL (placa, completos)', 'PR (proibia, presas)', 'DR (madrugada, vidro)', 'CL (clara)'],
      },
      {
        id: '11015-t3',
        index: 3,
        title: 'Trecho 3 · A Gravação sem Remetente',
        opening:
          'O envelope chegou sem selo na recepção... contendo apenas um pequeno cartão preto e um arquivo de áudio.',
        fullText: `O envelope chegou sem selo na recepção... contendo apenas um pequeno cartão preto e um arquivo de áudio.

Nos primeiros doze segundos, ouve-se somente o som de chuva leve batendo contra uma vidraça conhecida.

Depois... uma voz calma pronuncia o meu nome completo com a entonação exata de quem está no apartamento ao lado.

Quando corri até a varanda para olhar a rua deserta... o poste em frente piscou duas vezes e o meu próprio celular começou a gravar.`,
        beats: [
          'Beat 1: Objeto misterioso entregue sem origem.',
          'Beat 2: Descrição sensorial inicial.',
          'Beat 3: Virada íntima de proximidade inquietante.',
          'Beat 4 (Gancho): Desfecho em suspense suspenso.',
        ],
        emphasisWords: ['preto', 'conhecida', 'completo', 'deserta', 'gravar'],
        interpretationNotes:
          'Após "Depois...", sustente 1 segundo inteiro de silêncio antes de continuar com firmeza contida.',
        articulatoryTargets: ['PR (preto, primeiros, próprio)', 'DR (vidraça)', 'PL/CL (completo)', 'L'],
      },
      {
        id: '11015-t4',
        index: 4,
        title: 'Trecho 4 · O Sétimo Nome na Lista',
        opening:
          'O cadastro da expedição registrava exatamente seis passageiros embarcados naquele trem.',
        fullText: `O cadastro da expedição registrava exatamente seis passageiros embarcados naquele trem.

Cada bilhete foi conferido por dois inspetores antes de o vagão cruzar a fronteira fechada pela neblina.

Contudo, na fotografia revelada dentro do laboratório... há uma sétima figura parada atrás da vidraça clara do último carro.

Ninguém lembra de tê-la visto falar... mas todos os seis passageiros assinaram o nome dela no verso da foto.`,
        beats: [
          'Beat 1: Dado exato que estabelece certeza.',
          'Beat 2: Dupla verificação impossível de burlar.',
          'Beat 3: Contradição visual revelada pela foto.',
          'Beat 4 (Revelação): Enigma coletivo fechado com leve descida grave.',
        ],
        emphasisWords: ['seis', 'conferido', 'sétima', 'ninguém', 'todos'],
        interpretationNotes:
          'Articule bem "laboratório", "vidraça", "clara" e "fronteira" sem perder a atmosfera densa.',
        articulatoryTargets: ['DR (vidraça)', 'CL (clara)', 'PR/TR (fronteira, atrás)', 'L em neblina/último'],
      },
      {
        id: '11015-t5',
        index: 5,
        title: 'Trecho 5 · A Porta de Pedra',
        opening:
          'O guia parou no meio do túnel e apagou a própria lanterna sem dar explicação alguma.',
        fullText: `O guia parou no meio do túnel e apagou a própria lanterna sem dar explicação alguma.

No escuro completo, percebemos que o vento não vinha da entrada por onde tínhamos descido... ele soprava de baixo para cima.

Alguém havia aberto a comporta profunda que permanecia lacrada desde o século passado.

Quando a claridade fraca voltou ao corredor... o guia tinha sumido, e apenas um bilhete dobrado repousava no degrau de pedra.`,
        beats: [
          'Beat 1: Gestual inesperado que instala o perigo.',
          'Beat 2: Percepção sensorial que revela passagem oculta.',
          'Beat 3: Descoberta de intervenção humana recente.',
          'Beat 4 (Gancho): Desaparecimento final em tom baixo e firme.',
        ],
        emphasisWords: ['apagou', 'completo', 'baixo', 'lacrada', 'pedra'],
        interpretationNotes:
          'Não apresse a leitura; o intervalo longo após "descido..." e "corredor..." cria toda a tensão.',
        articulatoryTargets: ['PR (própria, profunda)', 'PL/CL (completo, explicação, claridade)', 'DR (pedra, degrau, lacrada)'],
      },
    ],
  },
  {
    id: '11016',
    order: 16,
    code: '11.16',
    title: 'Romântica',
    blockNumber: 11,
    group: FASE2_NAME,
    phase: FASE2_NAME,
    frontFocus: 'Reencontro, promessa, saudade à distância, cumplicidade e boa-noite em legato',
    front: 'Sustentação narrativa',
    level: 'Fase 2 · Narrativa',
    internalLevel: 'fase-2',
    partBMode: 'texto',
    partADurationSec: 20,
    partBDurationSec: 75,
    defaultDurationSec: 62,
    repetitions: 1,
    contextualCriteria: [
      'Encorpamento grave',
      'Fechamento',
      'Projeção dinâmica',
      'Clareza articulatória',
      'Intenção e ritmo',
    ],
    intention:
      'Trabalhar reencontro, promessa, saudade à distância, cumplicidade e boa-noite em textos sustentados com calor e verdade.',
    prosodyProfile: {
      rhythm: 'lento a moderado, sempre em legato contínuo',
      intensity: 'baixa a média, calorosa e estável',
      pitchVariation: 'cadência suave, sem subir de forma cantada',
      pauses: 'calorosas e respiradas',
      closing: 'final suave e descendente',
    },
    calibration:
      'O calor deve vir do grave pleno, da continuidade entre palavras e da intenção sincera, nunca do sopro ou da melosidade caricata.',
    instructions: buildComoFazer(
      'Trabalhar reencontro, promessa, saudade à distância, cumplicidade e boa-noite em textos sustentados com calor e verdade.',
      {
        rhythm: 'lento a moderado, sempre em legato contínuo',
        intensity: 'baixa a média, calorosa e estável',
        pitchVariation: 'cadência suave, sem subir de forma cantada',
        pauses: 'calorosas e respiradas',
        closing: 'final suave e descendente',
      },
      'O calor deve vir do grave pleno, da continuidade entre palavras e da intenção sincera, nunca do sopro ou da melosidade caricata.',
      true
    ),
    excerpts: [
      {
        id: '11016-t1',
        index: 1,
        title: 'Trecho 1 · O Reencontro na Estação',
        opening:
          'Quando você apareceu no fim da plataforma, o barulho inteiro da estação perdeu a pressa.',
        fullText: `Quando você apareceu no fim da plataforma, o barulho inteiro da estação perdeu a pressa.

Esperei por esse instante em tantas viagens vazias que quase duvidei da calma de finalmente segurar as suas mãos.

Não precisa dizer muita coisa agora... só encoste o rosto um segundo e respire comigo.

O tempo que ficou para trás não importa mais; daqui em diante seguimos no mesmo passo.`,
        beats: [
          'Beat 1 (Reencontro): Chegada que acalma o ambiente.',
          'Beat 2: Confissão sincera da espera.',
          'Beat 3: Presença terna em legato.',
          'Beat 4: Encerramento afetivo e firme.',
        ],
        emphasisWords: ['plataforma', 'esperei', 'mãos', 'comigo', 'passo'],
        interpretationNotes:
          'Mantenha o legato contínuo ligando as palavras sem canto artificial e sem perder densidade grave.',
        articulatoryTargets: ['PL (plataforma)', 'PR (pressa, para)', 'R brando e nasais fluidas'],
      },
      {
        id: '11016-t2',
        index: 2,
        title: 'Trecho 2 · Promessa para os Dias Comuns',
        opening:
          'Eu não prometo uma vida sem tempestades, mas prometo nunca soltar a sua mão quando o céu fechar.',
        fullText: `Eu não prometo uma vida sem tempestades, mas prometo nunca soltar a sua mão quando o céu fechar.

Quero estar presente nas manhãs apressadas, no silêncio depois do cansaço e nos planos simples que ninguém mais entende.

Mesmo quando o dia exigir paciência dobrada, o nosso acordo continua inteiro e verdadeiro.

Você sempre terá um lugar seguro para voltar enquanto a minha voz alcançar a sua.`,
        beats: [
          'Beat 1 (Promessa): Compromisso realista e profundo.',
          'Beat 2: Intimidade cotidiana cheia de ternura.',
          'Beat 3: Constância nos dias difíceis.',
          'Beat 4: Declaração suave com queda terna no final.',
        ],
        emphasisWords: ['prometo', 'presente', 'verdadeiro', 'seguro', 'sua'],
        interpretationNotes:
          'Respire sem cortes duros e evite exagerar na variação melódica para não soar artificial.',
        articulatoryTargets: ['PR (prometo, presente, apressadas)', 'TR/BR (dobrada)', 'L em soltar/lugar'],
      },
      {
        id: '11016-t3',
        index: 3,
        title: 'Trecho 3 · Saudade à Distância',
        opening:
          'Aqui já passou da meia-noite, e a cidade inteira parece quieta demais sem a sua risada na sala.',
        fullText: `Aqui já passou da meia-noite, e a cidade inteira parece quieta demais sem a sua risada na sala.

Passei pela cafeteria onde dividimos o guarda-chuva naquele outono e me peguei sorrindo sozinho no meio da rua.

A distância testa a paciência, é verdade... mas também confirma tudo o que vale a pena guardar.

Conte os dias com tranquilidade que logo essa casa volta a ter a nossa bagunça boa.`,
        beats: [
          'Beat 1 (Saudade): Presença noturna da ausência querida.',
          'Beat 2: Lembrança afetiva e vívida.',
          'Beat 3: Afirmação madura da distância.',
          'Beat 4: Consolo caloroso no fechamento.',
        ],
        emphasisWords: ['quieta', 'sorrindo', 'distância', 'guarda', 'nossa'],
        interpretationNotes:
          'Deixe a voz soar acolhedora e plena sem afinar quando mencionar a lembrança.',
        articulatoryTargets: ['TR/DR (madrugada/guarda)', 'L em sala/tranquilidade', 'R brando'],
      },
      {
        id: '11016-t4',
        index: 4,
        title: 'Trecho 4 · Cumplicidade em Voz Baixa',
        opening:
          'Basta um olhar seu do outro lado da mesa para eu saber exatamente o que está pensando.',
        fullText: `Basta um olhar seu do outro lado da mesa para eu saber exatamente o que está pensando.

Entre tanta conversa apressada ao redor, existe um código silencioso que só nós dois conhecemos tão bem.

Agradeço por rir dos mesmos absurdos, por me acalmar sem discursos e por caminhar ao meu lado com tanta verdade.

Que ninguém tenha pressa de ir embora... nossa melhor conversa ainda nem começou.`,
        beats: [
          'Beat 1 (Cumplicidade): Leitura íntima sem palavras.',
          'Beat 2: Refúgio particular em meio ao grupo.',
          'Beat 3: Gratidão terna pelo convívio.',
          'Beat 4: Convite caloroso e sorridente sem perder o grave.',
        ],
        emphasisWords: ['olhar', 'código', 'acalmar', 'verdade', 'começou'],
        interpretationNotes:
          'Sorriso interno na intenção sem elevar o pitch; mantenha o legato quente e estável.',
        articulatoryTargets: ['PR (apressada, pressa)', 'L final em olhar/acalmar', 'R vibrante em rir/embora'],
      },
      {
        id: '11016-t5',
        index: 5,
        title: 'Trecho 5 · Boa-Noite Sustentado',
        opening:
          'Desligue as luzes do corredor devagar e deixe os pensamentos de amanhã para depois do café.',
        fullText: `Desligue as luzes do corredor devagar e deixe os pensamentos de amanhã para depois do café.

Hoje você carregou peso demais e ainda assim encontrou doçura para cuidar de tudo ao redor.

Agora pode soltar os ombros, fechar os olhos com calma e deixar a noite trabalhar pelo seu descanso.

Durma em paz, meu amor. Eu fico por perto cuidando do silêncio até o dia clarear.`,
        beats: [
          'Beat 1 (Boa-noite): Convite suave para desacelerar.',
          'Beat 2: Reconhecimento carinhoso do dia intenso.',
          'Beat 3: Acolhimento sereno do repouso.',
          'Beat 4: Fechamento grave, doce e descendente.',
        ],
        emphasisWords: ['devagar', 'doçura', 'descanso', 'paz', 'clarear'],
        interpretationNotes:
          'Reduza levemente o andamento no último parágrafo preservando voz cheia, sem sopro desvitalizado.',
        articulatoryTargets: ['CL (clarear)', 'L em soltar/olhos/silêncio', 'R brando em corredor/carinhoso'],
      },
    ],
  },
  {
    id: '11017',
    order: 17,
    code: '11.17',
    title: 'Religiosa',
    blockNumber: 11,
    group: FASE2_NAME,
    phase: FASE2_NAME,
    frontFocus: 'Gratidão, proteção, fé na provação, bênção e contemplação com amplitude apoiada',
    front: 'Sustentação narrativa',
    level: 'Fase 2 · Narrativa',
    internalLevel: 'fase-2',
    partBMode: 'texto',
    partADurationSec: 22,
    partBDurationSec: 78,
    defaultDurationSec: 66,
    repetitions: 1,
    contextualCriteria: [
      'Encorpamento grave',
      'Fechamento',
      'Projeção dinâmica',
      'Clareza articulatória',
      'Intenção e ritmo',
    ],
    intention:
      'Trabalhar gratidão, proteção, fé na provação, bênção e contemplação em textos não confessionais, com solenidade serena.',
    prosodyProfile: {
      rhythm: 'lento, regular e quase litúrgico',
      intensity: 'média e controlada, com projeção ampla sem grito',
      pitchVariation: 'altura baixa, permitindo leve cadência salmodiada',
      pauses: 'longas e respeitosas',
      closing: 'descendente, calmo e resolvido',
    },
    calibration:
      'Produza amplitude através do apoio respiratório, espaço vocal e ressonância natural, nunca pela força mecânica.',
    instructions: buildComoFazer(
      'Trabalhar gratidão, proteção, fé na provação, bênção e contemplação em textos não confessionais, com solenidade serena.',
      {
        rhythm: 'lento, regular e quase litúrgico',
        intensity: 'média e controlada, com projeção ampla sem grito',
        pitchVariation: 'altura baixa, permitindo leve cadência salmodiada',
        pauses: 'longas e respeitosas',
        closing: 'descendente, calmo e resolvido',
      },
      'Produza amplitude através do apoio respiratório, espaço vocal e ressonância natural, nunca pela força mecânica.',
      true
    ),
    excerpts: [
      {
        id: '11017-t1',
        index: 1,
        title: 'Trecho 1 · Oração de Gratidão pelo Novo Dia',
        opening:
          'Antes que o barulho do mundo tome conta das nossas horas, paramos em gratidão pela vida que recomeça.',
        fullText: `Antes que o barulho do mundo tome conta das nossas horas, paramos em gratidão pela vida que recomeça.

Obrigado pelo ar que renova o fôlego, pela clareza da mente e pela mesa partilhada com simplicidade.

Mesmo nas pequenas tarefas invisíveis, há dignidade quando caminhamos com retidão e coração tranquilo.

Que a nossa gratidão se traduza em bondade concreta diante de cada pessoa encontrada hoje.`,
        beats: [
          'Beat 1 (Gratidão): Abertura reverente do dia.',
          'Beat 2: Louvor simples pelos dons essenciais.',
          'Beat 3: Sentido espiritual no cotidiano.',
          'Beat 4: Fechamento amplo, calmo e resolvido.',
        ],
        emphasisWords: ['gratidão', 'fôlego', 'simplicidade', 'dignidade', 'bondade'],
        interpretationNotes:
          'Respeite o pulso quase litúrgico com pausas respiradas e projeção cheia sem empurrar.',
        articulatoryTargets: ['GR (gratidão)', 'PL/CL (clareza, simplicidade)', 'TR (tranquilo, traduza)'],
      },
      {
        id: '11017-t2',
        index: 2,
        title: 'Trecho 2 · Súplica de Proteção na Travessia',
        opening:
          'Quando o caminho se estreita diante da noite incerta, elevamos o pensamento em busca de abrigo e proteção.',
        fullText: `Quando o caminho se estreita diante da noite incerta, elevamos o pensamento em busca de abrigo e proteção.

Guarda a casa dos que trabalham honestamente, acompanha quem parte em viagem e ampara os que velam pelo descanso dos seus.

Que nenhum mal encontre morada onde prevalecem a vigilância serena, a justiça e a compaixão.

Estende sobre nós um manto de calma firme para que a travessia seja segura até o amanhecer.`,
        beats: [
          'Beat 1 (Proteção): Reconhecimento da vulnerabilidade humana.',
          'Beat 2: Petição ampla pelos que trabalham e viajam.',
          'Beat 3: Afirmação de paz e amparo.',
          'Beat 4: Descida solene e serena no fechamento.',
        ],
        emphasisWords: ['proteção', 'ampara', 'nenhum', 'compaixão', 'amanhecer'],
        interpretationNotes:
          'Permita leve cadência salmodiada mantendo apoio firme do começo ao fim de cada verso.',
        articulatoryTargets: ['PR/BR (proteção, abrigo)', 'TR (estreita, travessia)', 'L final em mal'],
      },
      {
        id: '11017-t3',
        index: 3,
        title: 'Trecho 3 · Fé na Provação',
        opening:
          'Nem sempre entendemos o motivo da tempestade no instante em que o vento dobra as árvores antigas.',
        fullText: `Nem sempre entendemos o motivo da tempestade no instante em que o vento dobra as árvores antigas.

Há travessias que exigem paciência silenciosa, raiz profunda e confiança firme além do que os olhos alcançam.

Mesmo quando as respostas tardam e o cansaço pesa nos ombros, a esperança verdadeira não abandona o coração fiel.

Sustentados pela fé paciente, atravessamos a provação sem perder a mansidão nem a firmeza interior.`,
        beats: [
          'Beat 1 (Fé na provação): Aceitação respeitosa do mistério da dor.',
          'Beat 2: Metáfora de firmeza e raiz profunda.',
          'Beat 3: Persistência serena na espera.',
          'Beat 4: Resolução solene e firme.',
        ],
        emphasisWords: ['tempestade', 'profunda', 'verdadeira', 'provação', 'firmeza'],
        interpretationNotes:
          'Equilibre solenidade grave com conforto; nunca endureça a emissão nas palavras de força.',
        articulatoryTargets: ['PR (sempre, profunda, provação)', 'TR (atravessamos)', 'L final em fiel'],
      },
      {
        id: '11017-t4',
        index: 4,
        title: 'Trecho 4 · Palavras de Bênção',
        opening:
          'Receba esta palavra de bênção sobre o seu trabalho, sobre a sua família e sobre cada projeto honesto.',
        fullText: `Receba esta palavra de bênção sobre o seu trabalho, sobre a sua família e sobre cada projeto honesto.

Que a sabedoria ilumine suas decisões nos momentos de dúvida e que a paz acompanhe o seu retorno ao lar.

Que não falte sustento digno à sua mesa, saúde aos seus dias e lucidez para reconhecer o que realmente importa.

Siga adiante abençoado, fortalecido na esperança e guardado em serenidade constante.`,
        beats: [
          'Beat 1 (Bênção): Declaração acolhedora e ampla.',
          'Beat 2: Desejo de sabedoria e paz doméstica.',
          'Beat 3: Bênção concreta sobre provisão e saúde.',
          'Beat 4: Envio solene e descendente.',
        ],
        emphasisWords: ['bênção', 'sabedoria', 'sustento', 'importa', 'serenidade'],
        interpretationNotes:
          'Projete com espaço e calor humano mantendo o ritmo lento e pausas longas.',
        articulatoryTargets: ['BR/PR/CL (sobre, projeto)', 'L em família/lar/lucidez', 'R brando'],
      },
      {
        id: '11017-t5',
        index: 5,
        title: 'Trecho 5 · Contemplação no Silêncio',
        opening:
          'Há uma sabedoria antiga que só se revela quando aquietamos a pressa e contemplamos a criação em silêncio.',
        fullText: `Há uma sabedoria antiga que só se revela quando aquietamos a pressa e contemplamos a criação em silêncio.

O curso constante dos rios, a ordem precisa das estações e o retorno fiel da luz ensinam humildade ao espírito humano.

Nada que é verdadeiramente grande precisa apressar o passo ou competir pelo ruído de um momento.

Repousemos o coração nessa ordem tranquila, confiantes na mão invisível que sustenta todas as coisas.`,
        beats: [
          'Beat 1 (Contemplação): Convite à quietude interior.',
          'Beat 2: Observação reverente da natureza e da ordem.',
          'Beat 3: Lição silenciosa de humildade e permanência.',
          'Beat 4: Descanso espiritual com fechamento grave e calmo.',
        ],
        emphasisWords: ['silêncio', 'ordem', 'humildade', 'grande', 'coisas'],
        interpretationNotes:
          'Conclua com o fechamento mais calmo e resolvido do bloco, sustentando a última frase sem queda abrupta de ar.',
        articulatoryTargets: ['CR/PR/GR (criação, pressa, grande)', 'TR (tranquila)', 'L em silêncio/humildade'],
      },
    ],
  },
];

export const BLOCK_11_CATALOG: CatalogBlock = {
  blockNumber: 11,
  rawTitle: 'VOZ GRAVE EXPRESSIVA POR INTENÇÃO',
  declaredCount: 17,
  exercises: [...PHASE1_EXERCISES, ...PHASE2_EXERCISES],
};
