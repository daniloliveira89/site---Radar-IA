export type OpenWeightModel = {
  id: string;
  model: string;
  company: string;
  companyLabel: string;
  score: number | null;
  scoreNote?: { en: string; pt: string; es: string };
  focus: { en: string; pt: string; es: string };
  diskSize: { en: string; pt: string; es: string };
  viability: { en: string; pt: string; es: string };
  platforms: { en: string; pt: string; es: string }[];
  url: string;
};

export const OPEN_WEIGHT_MODELS: OpenWeightModel[] = [
  {
    id: 'kimi-k3-1-pro',
    model: 'Kimi K3.1 Pro',
    company: 'Kimi',
    companyLabel: 'Moonshot AI',
    score: 43,
    focus: {
      en: 'Frontier reasoning, 3D/CAD and long-context coding (1M context)',
      pt: 'Raciocínio de fronteira, 3D/CAD e código longo (1M contexto)',
      es: 'Razonamiento de frontera, 3D/CAD y código largo (1M contexto)'
    },
    diskSize: {
      en: '1.4 TB+ (2.8T total / 104B active in MXFP4)',
      pt: '1,4 TB+ (2,8T total / 104B ativos em MXFP4)',
      es: '1,4 TB+ (2,8T total / 104B activos en MXFP4)'
    },
    viability: {
      en: 'Cluster / dedicated server',
      pt: 'Cluster / servidor dedicado',
      es: 'Clúster / servidor dedicado'
    },
    platforms: [
      { en: 'Cluster', pt: 'Cluster', es: 'Clúster' },
      { en: 'Server', pt: 'Servidor', es: 'Servidor' }
    ],
    url: 'https://www.kimi.com/'
  },
  {
    id: 'deepseek-v4-1-flash-1214',
    model: 'DeepSeek-V4.1-Flash-1214',
    company: 'DeepSeek',
    companyLabel: 'DeepSeek',
    score: 38,
    focus: {
      en: 'Value, speed, computer use and agents (1M context)',
      pt: 'Custo-benefício, velocidade, computer use e agentes (1M contexto)',
      es: 'Coste-beneficio, velocidad, computer use y agentes (1M contexto)'
    },
    diskSize: {
      en: '150 GB to 400 GB+ (4-bit est.; size unconfirmed)',
      pt: '150 GB a 400 GB+ (estimativa em 4-bit; porte não confirmado)',
      es: '150 GB a 400 GB+ (estimación en 4-bit; tamaño sin confirmar)'
    },
    viability: {
      en: 'API / cloud or dedicated server',
      pt: 'API / nuvem ou servidor dedicado',
      es: 'API / nube o servidor dedicado'
    },
    platforms: [
      { en: 'API / Cloud', pt: 'API / Nuvem', es: 'API / Nube' },
      { en: 'Server', pt: 'Servidor', es: 'Servidor' }
    ],
    url: 'https://chat.deepseek.com/'
  },
  {
    id: 'mistral-5-flash',
    model: 'Mistral 5 Flash',
    company: 'Mistral',
    companyLabel: 'Mistral AI',
    score: 37,
    focus: {
      en: 'Agentic coding, tool calling and enterprise use (open-source reference)',
      pt: 'Código agêntico, tool calling e uso corporativo (referência open-source)',
      es: 'Código agéntico, tool calling y uso corporativo (referencia open-source)'
    },
    diskSize: {
      en: '150 GB to 400 GB+ (4-bit est.; size unconfirmed)',
      pt: '150 GB a 400 GB+ (estimativa em 4-bit; porte não confirmado)',
      es: '150 GB a 400 GB+ (estimación en 4-bit; tamaño sin confirmar)'
    },
    viability: {
      en: 'API / cloud or dedicated server',
      pt: 'API / nuvem ou servidor dedicado',
      es: 'API / nube o servidor dedicado'
    },
    platforms: [
      { en: 'API / Cloud', pt: 'API / Nuvem', es: 'API / Nube' },
      { en: 'Server', pt: 'Servidor', es: 'Servidor' }
    ],
    url: 'https://mistral.ai/'
  },
  {
    id: 'deepseek-v4-moe',
    model: 'DeepSeek (V4 full / MoE)',
    company: 'DeepSeek',
    companyLabel: 'DeepSeek',
    score: null,
    scoreNote: {
      en: 'N/A in current slice',
      pt: 'N/D no recorte atual',
      es: 'N/D en el corte actual'
    },
    focus: {
      en: 'Heavy reasoning and programming',
      pt: 'Raciocínio pesado e programação',
      es: 'Razonamiento pesado y programación'
    },
    diskSize: {
      en: '350 GB+ (4-bit estimate for full MoE)',
      pt: '350 GB+ (estimativa em 4-bit para MoE completos)',
      es: '350 GB+ (estimación en 4-bit para MoE completos)'
    },
    viability: {
      en: 'Cluster / dedicated server',
      pt: 'Cluster / servidor dedicado',
      es: 'Clúster / servidor dedicado'
    },
    platforms: [
      { en: 'Cluster', pt: 'Cluster', es: 'Clúster' },
      { en: 'Server', pt: 'Servidor', es: 'Servidor' }
    ],
    url: 'https://chat.deepseek.com/'
  }
];
