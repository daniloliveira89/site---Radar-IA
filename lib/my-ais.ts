import type {Article, Feed} from './feed';
import type {Benchmarks} from './benchmarks';

export type MyAccount = {
  id: string;
  name: string;
  company: string;
  tier: string;
  tierEn: string;
  tierBadge: 'pro' | 'free' | 'go' | 'edu';
  url: string;
  summaryPt: string;
  summaryEn: string;
  models: {
    name: string;
    descriptionPt: string;
    descriptionEn: string;
    isLatest?: boolean;
    badge?: string;
  }[];
  antigravity: {
    supported: boolean;
    models: string[];
    notesPt: string;
    notesEn: string;
  };
  codex: {
    supported: boolean;
    models: string[];
    notesPt: string;
    notesEn: string;
  };
};

export const MY_ACCOUNTS: MyAccount[] = [
  {
    id: 'gemini',
    name: 'Gemini Web · AI Pro Education',
    company: 'Google',
    tier: 'AI Pro Education',
    tierEn: 'AI Pro Education',
    tierBadge: 'edu',
    url: 'https://gemini.google.com/',
    summaryPt: 'Plano AI Pro Education (Google Workspace for Education) com direito a todas as aplicações e modelos Gemini 4 (Neon, Carbon, Hydrogen, Argon e Orchestrator), cotas ampliadas, Gems personalizadas e integração total com Antigravity e Workspace.',
    summaryEn: 'AI Pro Education plan (Google Workspace for Education) granting full access to all Gemini 4 applications and models (Neon, Carbon, Hydrogen, Argon, and Orchestrator), expanded quotas, custom Gems, and full Antigravity & Workspace integration.',
    models: [
      {
        name: 'Gemini 4 Neon',
        descriptionPt: 'Topo de linha Google (62 AA Intelligence Index): inteligência de fronteira para programação complexa, análise profunda e fluxos científicos com 4 níveis de thinking (até xhigh), 1M de contexto e 1M de decode.',
        descriptionEn: 'Google flagship (62 AA Intelligence Index): frontier intelligence for complex coding, deep analysis, and science workflows with 4 thinking levels (up to xhigh), 1M context, and 1M decode.',
        isLatest: true,
        badge: 'Mais Recente · 62 Index'
      },
      {
        name: 'Gemini 4 Carbon',
        descriptionPt: 'Modelo frontier (60 AA Intelligence Index) construído para programação agêntica prolongada, raciocínio científico, trabalho multimodal e defesa em cibersegurança.',
        descriptionEn: 'Frontier model (60 AA Intelligence Index) built for sustained agentic coding, scientific reasoning, multimodal knowledge work, and cybersecurity defense.',
        isLatest: true,
        badge: 'Frontier · Coding & Cyber'
      },
      {
        name: 'Gemini 4 Hydrogen',
        descriptionPt: 'Velocidade extrema (54 AA Index · 1330 Elo Web Design): até 2.5x mais rápido para fluxos agênticos confiáveis, 4 níveis de thinking (low a xhigh) e 1M de contexto.',
        descriptionEn: 'Extreme speed (54 AA Index · 1330 Web Design Elo): up to 2.5x faster for reliable agentic workflows, 4 thinking levels (low to xhigh), and 1M context.',
        isLatest: true,
        badge: 'Alta Velocidade · GA'
      },
      {
        name: 'Orchestrator (Gemini 4 Neon High)',
        descriptionPt: 'Aplicação de orquestração multiagente movida por Gemini 4 Neon High no plano AI Pro Education para coordenar tarefas complexas, pesquisa profunda e workflows autônomos.',
        descriptionEn: 'Multi-agent orchestration application powered by Gemini 4 Neon High in AI Pro Education to coordinate complex tasks, deep research, and autonomous workflows.',
        isLatest: true,
        badge: 'Neon High · Multiagente'
      },
      {
        name: 'Gemini Helium',
        descriptionPt: 'Lançado em 18/12/2026 (55 AA Index em xhigh): inteligência de ponta com velocidade e eficiência para cargas de alto volume, subagentes paralelos e tarefas do dia a dia, janela de contexto unificada de 1M tokens e cinco níveis de thinking (minimal a xhigh). Sucedendo o Gemini 4 Hydrogen, com disponibilidade geral nas camadas gratuita e paga do AI Studio e da Gemini API.',
        descriptionEn: 'Launched 12/18/2026 (55 AA Index at xhigh): best-in-class intelligence with speed and efficiency for high-volume workloads, parallel subagents, and everyday tasks, a unified 1M-token context window, and five thinking levels (minimal to xhigh). Succeeding Gemini 4 Hydrogen, generally available on the free and paid tiers of AI Studio and the Gemini API.',
        isLatest: true,
        badge: 'Novo · 55 Index · GA'
      },
      {
        name: 'Gemini 4 Argon',
        descriptionPt: 'Modelo heavy-duty (51 AA Index · 1315 Elo Web Design) para raciocínio analítico profundo, matemática, ciências e fluxos agênticos complexos.',
        descriptionEn: 'Heavy-duty model (51 AA Index · 1315 Web Design Elo) for deep analytical reasoning, mathematics, science, and complex agentic workflows.',
        isLatest: true,
        badge: 'Raciocínio Avançado'
      },
      {
        name: 'Gemini 3.8 Flash',
        descriptionPt: 'Multimodal ágil e estável integrado com Workspace, Drive e Docs.',
        descriptionEn: 'Agile and stable multimodal integrated with Workspace, Drive, and Docs.'
      },
      {
        name: 'Gemini 2.5 Pro / 3.1 Pro',
        descriptionPt: 'Janela de contexto ultra-longa de 2M tokens para síntese de documentos e arquivos de grande escala.',
        descriptionEn: 'Ultra-long 2M token context window for large-scale documents and file analysis.'
      },
      {
        name: 'Imagen 3 / Google Flow',
        descriptionPt: 'Geração fotorrealista de imagens integrada ao ecossistema Google.',
        descriptionEn: 'Photorealistic image generation integrated with Google ecosystem.'
      },
      {
        name: 'Gemini Omni 1.2 (Omni Multimodal)',
        descriptionPt: 'Capacidades multimodais avançadas para geração de vídeo, análise dinâmica e raciocínio audiovisual integrado ao ecossistema Gemini e Flow.',
        descriptionEn: 'Advanced multimodal capabilities for video generation, dynamic analysis, and audiovisual reasoning integrated into Gemini and Flow ecosystem.'
      }
    ],
    antigravity: {
      supported: true,
      models: ['Gemini 4 Neon', 'Gemini 4 Carbon', 'Gemini 4 Hydrogen', 'Orchestrator (Gemini 4 Neon High)', 'Claude Opus 5.5', 'Claude Sonnet 5.5'],
      notesPt: 'O plano AI Pro Education libera acesso completo ao Antigravity CLI e IDE com todos os 6 modelos da sua conta: Gemini 4 Neon, Carbon, Hydrogen, Orchestrator (Neon High), Claude Opus 5.5 e Claude Sonnet 5.5.',
      notesEn: 'The AI Pro Education plan grants full access to Antigravity CLI and IDE with all 6 models on your account: Gemini 4 Neon, Carbon, Hydrogen, Orchestrator (Neon High), Claude Opus 5.5, and Claude Sonnet 5.5.'
    },
    codex: {
      supported: false,
      models: [],
      notesPt: 'Ambiente exclusivo do ecossistema Google Workspace e Antigravity.',
      notesEn: 'Exclusive environment for Google Workspace and Antigravity ecosystem.'
    }
  },
  {
    id: 'google-ai-studio',
    name: 'Google AI Studio',
    company: 'Google',
    tier: 'AI Studio Pro & Pay-as-you-go',
    tierEn: 'AI Studio Pro & Pay-as-you-go',
    tierBadge: 'pro',
    url: 'https://aistudio.google.com/',
    summaryPt: 'Ambiente oficial para desenvolvedores com faturamento ativo e acesso direto à Gemini API paga/Pay-as-you-go, incluindo toda a família Gemini 4 (Neon, Carbon, Hydrogen, Argon e Orchestrator), controle de thinking budget e prototipagem rápida.',
    summaryEn: 'Official developer environment with active billing and direct Gemini API Pay-as-you-go access, including the full Gemini 4 family (Neon, Carbon, Hydrogen, Argon, and Orchestrator), thinking budget controls, and fast prototyping.',
    models: [
      {
        name: 'Gemini 4 Neon (gemini-4-neon)',
        descriptionPt: 'Versão mais recente (62 AA Index): inteligência de fronteira com conclusão rápida de tarefas complexas em engenharia de software, análise e ciência, thinking até xhigh e 1M de contexto/decode.',
        descriptionEn: 'Latest release (62 AA Index): frontier intelligence with fast end-to-end completion across software engineering, analysis, and science, thinking up to xhigh and 1M context/decode.',
        isLatest: true,
        badge: 'Mais Recente · 62 Index'
      },
      {
        name: 'Gemini 4 Carbon (gemini-4-carbon)',
        descriptionPt: 'Modelo frontier (60 AA Index) para programação agêntica sustentada, trabalho multimodal, raciocínio científico e defesa cibernética.',
        descriptionEn: 'Frontier model (60 AA Index) for sustained agentic coding, multimodal work, scientific reasoning, and cybersecurity defense.',
        isLatest: true,
        badge: 'Frontier · Coding & Cyber'
      },
      {
        name: 'Gemini 4 Hydrogen (gemini-4-hydrogen)',
        descriptionPt: 'Modelo workhorse até 2.5x mais rápido que o 3.8 Flash, alta capacidade e throughput na API, thinking xhigh e 1M de contexto unificado.',
        descriptionEn: 'Workhorse model up to 2.5x faster than 3.8 Flash, high capacity and throughput in the API, xhigh thinking and unified 1M context.',
        isLatest: true,
        badge: 'Alta Velocidade · GA'
      },
      {
        name: 'Gemini Helium (gemini-helium)',
        descriptionPt: 'Novo modelo (55 AA Index em xhigh), disponibilidade geral nas camadas gratuita e paga do AI Studio e da Gemini API (Interactions API e generateContent): inteligência de ponta com velocidade e eficiência para alto volume, subagentes paralelos, uso de computador, código e tarefas complexas do dia a dia; contexto unificado de 1M, cinco níveis de thinking e processamento de vídeo padrão automático.',
        descriptionEn: 'New model (55 AA Index at xhigh), generally available on the free and paid tiers of AI Studio and the Gemini API (Interactions API and generateContent): best-in-class intelligence with speed and efficiency for high volume, parallel subagents, computer use, coding, and complex everyday tasks; unified 1M context, five thinking levels, and default automatic video processing.',
        isLatest: true,
        badge: 'Novo · GA · 55 Index'
      },
      {
        name: 'Orchestrator (Tool Retrieval & Multi-Agent)',
        descriptionPt: 'Orquestração de múltiplos agentes e Tool Retrieval nativo na Gemini API para coordenar pipelines complexos com Neon, Carbon e Hydrogen.',
        descriptionEn: 'Multi-agent orchestration and native Tool Retrieval in the Gemini API to coordinate complex pipelines with Neon, Carbon, and Hydrogen.',
        isLatest: true,
        badge: 'Orquestração'
      },
      {
        name: 'Gemini 4 Argon (gemini-4-argon)',
        descriptionPt: 'Heavy-duty reasoning para código complexo, orquestração de subagentes e matemática avançada com decode longo de 1M tokens.',
        descriptionEn: 'Heavy-duty reasoning for complex code, subagent orchestration and advanced math with 1M token long decode.',
        isLatest: true,
        badge: 'Frontier Reasoning'
      },
      {
        name: 'Gemini Decision 1 (gemini-decision-1)',
        descriptionPt: 'Modelo especializado em decisões rápidas, calibradas e avaliação por rubricas em texto, áudio e vídeo.',
        descriptionEn: 'Specialized model for fast, calibrated decisions and rubric evaluations across text, audio, and video.',
        isLatest: true,
        badge: 'Novo · Decisões'
      },
      {
        name: 'Gemini Omni Flash 1.2 (gemini-omni-flash-1.2)',
        descriptionPt: 'Motor multimodal nativo de alta velocidade para geração, ingestão e análise de fluxos de vídeo e áudio em tempo real com baixa latência na Gemini API.',
        descriptionEn: 'Native high-speed multimodal engine for real-time video/audio stream generation, ingestion, and analysis with low latency in the Gemini API.',
        isLatest: true,
        badge: 'Multimodal API · Vídeo'
      },
      {
        name: 'Gemini 3.8 Flash',
        descriptionPt: 'Chamadas de ferramentas (tool use), structured JSON e geração ágil de baixa latência.',
        descriptionEn: 'Tool calling, structured JSON outputs, and low-latency fast generation.'
      }
    ],
    antigravity: {
      supported: true,
      models: ['Gemini 4 Neon', 'Gemini 4 Carbon', 'Gemini 4 Hydrogen', 'Gemini 4 Argon', 'Orchestrator', 'Gemini 3.8 Flash'],
      notesPt: 'Compatível com o Antigravity CLI e IDE via plano AI Pro Education e chaves da Gemini API para toda a família Gemini 4.',
      notesEn: 'Compatible with Antigravity CLI and IDE via AI Pro Education plan and Gemini API keys across the entire Gemini 4 family.'
    },
    codex: {
      supported: false,
      models: [],
      notesPt: 'Ambiente de desenvolvimento nativo do Google com Gemini API e Antigravity.',
      notesEn: 'Native Google developer environment with Gemini API and Antigravity.'
    }
  },
  {
    id: 'antigravity',
    name: 'Antigravity',
    company: 'Google',
    tier: 'AI Pro Education · CLI & IDE',
    tierEn: 'AI Pro Education · CLI & IDE',
    tierBadge: 'edu',
    url: 'https://deepmind.google/technologies/gemini/',
    summaryPt: 'Ambiente agêntico oficial (CLI e IDE) habilitado pelo plano AI Pro Education com os 6 modelos ativos na sua conta: Gemini 4 Neon, Carbon, Hydrogen, Orchestrator (Gemini 4 Neon High), Claude Opus 5.5 e Claude Sonnet 5.5.',
    summaryEn: 'Official agentic development environment (CLI and IDE) powered by the AI Pro Education plan with all 6 active models on your account: Gemini 4 Neon, Carbon, Hydrogen, Orchestrator (Gemini 4 Neon High), Claude Opus 5.5, and Claude Sonnet 5.5.',
    models: [
      {
        name: 'Gemini 4 Neon',
        descriptionPt: 'Modelo principal de fronteira (62 AA Index) no Antigravity para engenharia de software complexa, análise profunda e workflows científicos com thinking configurável (Medium a xhigh).',
        descriptionEn: 'Flagship frontier model (62 AA Index) in Antigravity for complex software engineering, deep analysis, and scientific workflows with configurable thinking (Medium to xhigh).',
        isLatest: true,
        badge: 'Ativo · 62 Index'
      },
      {
        name: 'Gemini 4 Carbon',
        descriptionPt: 'Especialista (60 AA Index · 1310 Elo Web Design) em tarefas agênticas prolongadas, arquitetura segura de sistemas e auditoria de cibersegurança no Antigravity.',
        descriptionEn: 'Specialist (60 AA Index · 1310 Web Design Elo) for sustained agentic tasks, secure system architecture, and cybersecurity auditing in Antigravity.',
        isLatest: true,
        badge: 'Ativo · Coding & Cyber'
      },
      {
        name: 'Gemini 4 Hydrogen',
        descriptionPt: 'Workhorse ultrarrápido (54 AA Index · 1330 Elo Web Design) no Antigravity para execução ágil de ferramentas, edições rápidas e prototipagem com 1M de contexto.',
        descriptionEn: 'Ultra-fast workhorse (54 AA Index · 1330 Web Design Elo) in Antigravity for agile tool execution, rapid edits, and prototyping with 1M context.',
        isLatest: true,
        badge: 'Ativo · Alta Velocidade'
      },
      {
        name: 'Orchestrator (Gemini 4 Neon High)',
        descriptionPt: 'Modo de orquestração multiagente no Antigravity movido por Gemini 4 Neon High, decompondo projetos grandes e coordenando subagentes paralelos.',
        descriptionEn: 'Multi-agent orchestration mode in Antigravity powered by Gemini 4 Neon High, decomposing large projects and coordinating parallel subagents.',
        isLatest: true,
        badge: 'Ativo · Neon High'
      },
      {
        name: 'Claude Opus 5.5',
        descriptionPt: 'Modelo de fronteira da Anthropic disponível no Antigravity (59 AA Index · 1324 Elo Web Design) para arquitetura complexa, revisão crítica, segurança e redação refinada.',
        descriptionEn: 'Anthropic frontier model available in Antigravity (59 AA Index · 1324 Web Design Elo) for complex architecture, critical review, security, and nuanced writing.',
        isLatest: true,
        badge: 'Novo · 59 Index'
      },
      {
        name: 'Claude Sonnet 5.5',
        descriptionPt: 'Modelo ágil da Anthropic disponível no Antigravity (55 AA Index · 1305 Elo Web Design) para engenharia de software limpa, refatoração e seguimento preciso de instruções.',
        descriptionEn: 'Agile Anthropic model available in Antigravity (55 AA Index · 1305 Web Design Elo) for clean software engineering, refactoring, and strict instruction following.',
        isLatest: true,
        badge: 'Novo · 55 Index'
      }
    ],
    antigravity: {
      supported: true,
      models: ['Gemini 4 Neon', 'Gemini 4 Carbon', 'Gemini 4 Hydrogen', 'Orchestrator (Gemini 4 Neon High)', 'Claude Opus 5.5', 'Claude Sonnet 5.5'],
      notesPt: 'Ambiente oficial do Antigravity CLI e IDE liberado no plano AI Pro Education com todos os 6 modelos da sua conta (Gemini 4 Neon, Carbon, Hydrogen, Orchestrator Neon High, Claude Opus 5.5 e Claude Sonnet 5.5).',
      notesEn: 'Official Antigravity CLI and IDE environment unlocked via AI Pro Education with all 6 models on your account (Gemini 4 Neon, Carbon, Hydrogen, Orchestrator Neon High, Claude Opus 5.5, and Claude Sonnet 5.5).'
    },
    codex: {
      supported: false,
      models: [],
      notesPt: 'Ambiente exclusivo do ecossistema Google Workspace e Antigravity.',
      notesEn: 'Exclusive environment for Google Workspace and Antigravity ecosystem.'
    }
  },
  {
    id: 'flow',
    name: 'Google Flow',
    company: 'Google',
    tier: 'Flow Creative Studio & Veo',
    tierEn: 'Flow Creative Studio & Veo',
    tierBadge: 'pro',
    url: 'https://labs.google/flow',
    summaryPt: 'Plataforma oficial de criação cinematográfica e estúdio de IA do Google (Labs / DeepMind), alimentada pelos modelos Veo, Gemini Omni e Imagen, com geração de vídeo 4K, áudio nativo, controle de consistência de personagens (Elements) e timeline de edição.',
    summaryEn: 'Official Google AI filmmaking platform and creative studio (Labs / DeepMind) powered by Veo, Gemini Omni, and Imagen models, featuring 4K video generation, native audio, character consistency controls (Elements), and editing timeline.',
    models: [
      {
        name: 'Veo 3.1 (veo-3.1)',
        descriptionPt: 'Modelo de ponta de geração de vídeo do Google com renderização até 4K, física realista, efeitos sonoros e áudio nativo sincronizado.',
        descriptionEn: 'Google flagship video generation model with up to 4K resolution, realistic physics simulation, and native synchronized audio/SFX.',
        isLatest: true,
        badge: 'Flagship Vídeo · 4K'
      },
      {
        name: 'Veo 2 (veo-2)',
        descriptionPt: 'Geração ágil de vídeo de alta resolução com controle cinematográfico de câmera (pan, tilt, dolly, zoom) e interpolação de quadros.',
        descriptionEn: 'Fast high-resolution video generation with cinematic camera controls (pan, tilt, dolly, zoom) and frame interpolation.',
        isLatest: true,
        badge: 'Direção de Câmera'
      },
      {
        name: 'Gemini Omni Flash 1.2 (Omni 1.2)',
        descriptionPt: 'Modelo multimodal de alta velocidade para geração e compreensão dinâmica de vídeo, áudio sincronizado e orquestração temporal de cenas no Flow.',
        descriptionEn: 'High-speed multimodal model for video generation, dynamic video understanding, synchronized audio, and temporal scene orchestration in Flow.',
        isLatest: true,
        badge: 'Multimodal Vídeo & Áudio'
      },
      {
        name: 'Nano Banana Pro (Gemini 3 Pro Image)',
        descriptionPt: 'Geração de imagens de ultra-alta resolução (2K) e fidelidade visual com cota de 20 imagens/dia no Flow para criação de concept art e âncoras de cena.',
        descriptionEn: 'Ultra-high resolution 2K image generation and visual fidelity with 20 daily images in Flow for concept art and scene anchors.',
        isLatest: true,
        badge: '2K Scene Anchor'
      },
      {
        name: 'Imagen 3 (Flow Canvas)',
        descriptionPt: 'Renderização fotorrealista de elementos visuais, texturas detalhadas e enquadramento estilístico para cenas cinematográficas.',
        descriptionEn: 'Photorealistic rendering of visual elements, detailed textures, and stylistic framing for cinematic scenes.'
      },
      {
        name: 'Flow Scenebuilder & Elements',
        descriptionPt: 'Ferramenta de consistência de personagens, objetos e cenários entre tomadas com linha do tempo para montagem de narrativas contínuas.',
        descriptionEn: 'Cross-scene character, object, and environment consistency tool with storyboard timeline for continuous narratives.',
        isLatest: true,
        badge: 'Consistência Multi-Shot'
      }
    ],
    antigravity: {
      supported: false,
      models: [],
      notesPt: 'Ambiente de estúdio criativo independente do Google Labs/DeepMind.',
      notesEn: 'Standalone Google Labs/DeepMind creative studio environment.'
    },
    codex: {
      supported: false,
      models: [],
      notesPt: 'Exclusivo do ecossistema Google Labs e DeepMind.',
      notesEn: 'Exclusive to Google Labs and DeepMind ecosystem.'
    }
  },

  {
    id: 'chatgpt',
    name: 'ChatGPT',
    company: 'OpenAI',
    tier: 'GPT Go & GPT Free',
    tierEn: 'GPT Go & GPT Free',
    tierBadge: 'go',
    url: 'https://chatgpt.com/',
    summaryPt: 'Duas modalidades ativas: assinatura intermediária Go com cotas expandidas e plano Free contínuo.',
    summaryEn: 'Two active modes: intermediate Go tier with expanded quotas and continuous Free plan.',
    models: [
      {
        name: 'GPT-6 Luna',
        descriptionPt: 'Nova geração ágil e multimodal de alta capacidade de resposta.',
        descriptionEn: 'New agile and highly responsive multimodal generation.',
        isLatest: true,
        badge: 'Mais Recente'
      },
      {
        name: 'GPT-5 Thinking Mini',
        descriptionPt: 'Raciocínio lógico, analítico e de programação com reflexão guiada.',
        descriptionEn: 'Logical, analytical and coding reasoning with guided reflection.',
        isLatest: true,
        badge: 'Thinking'
      },
      {
        name: 'GPT-4o',
        descriptionPt: 'Modelo principal multimodal de ponta para visão, documentos e conversação fluida.',
        descriptionEn: 'Flagship multimodal model for vision, document analysis and fluid conversation.'
      },
      {
        name: 'GPT-4o mini',
        descriptionPt: 'Versão rápida e leve padrão sem limites severos de cota.',
        descriptionEn: 'Fast and lightweight standard model without tight quota limits.'
      },
      {
        name: 'o3-mini / o1-mini',
        descriptionPt: 'Especialista em exatas, refatoração de código e problemas de lógica algorítmica.',
        descriptionEn: 'Specialized in STEM, code refactoring and algorithmic logic.'
      },
      {
        name: 'GPT Image 2.6 Sunburst',
        descriptionPt: 'Modelo #1 do mundo em geração de imagem (1261 Elo), fotorrealismo cinematográfico e renderização tipográfica precisa.',
        descriptionEn: '#1 global image generation model (1261 Elo), cinematic photorealism, and precise typography rendering.',
        isLatest: true,
        badge: '#1 Global'
      },
      {
        name: 'GPT Image 2.6 Flare',
        descriptionPt: 'Geração ultrarrápida de imagens com alta resolução e ampla dinâmica de cores.',
        descriptionEn: 'Ultra-fast image generation with high resolution and wide color dynamics.',
        isLatest: true,
        badge: 'Alta Velocidade'
      },
      {
        name: 'SearchGPT',
        descriptionPt: 'Busca na web em tempo real conectada ao índice com links verificados.',
        descriptionEn: 'Real-time web search connected to index with verified citations.'
      }
    ],
    antigravity: {
      supported: false,
      models: [],
      notesPt: 'Conta dedicada ao ambiente Codex.',
      notesEn: 'Account dedicated to the Codex environment.'
    },
    codex: {
      supported: true,
      models: ['OpenAI Codex', 'GPT-4o', 'o3-mini', 'GPT-5 Thinking Mini', 'GPT Image 2.6 Sunburst', 'GPT Image 2.6 Flare'],
      notesPt: 'Ambiente nativo para automação, CLI autônoma e geração de software no Codex.',
      notesEn: 'Native environment for automation, autonomous CLI and software gen in Codex.'
    }
  },
  {
    id: 'codex',
    name: 'Codex',
    company: 'OpenAI',
    tier: 'Codex CLI & Terminal',
    tierEn: 'Codex CLI & Terminal',
    tierBadge: 'go',
    url: 'https://chatgpt.com/',
    summaryPt: 'Ambiente de automação e engenharia de software da OpenAI para terminal e linha de comando, executando scripts, refatoração de repositórios e geração autônoma de código.',
    summaryEn: 'OpenAI software engineering and automation environment for terminal and CLI, running scripts, repository refactoring, and autonomous code generation.',
    models: [
      {
        name: 'OpenAI Codex',
        descriptionPt: 'Motor nativo especializado em comandos de terminal, automação de scripts e depuração em tempo real.',
        descriptionEn: 'Native engine specialized in terminal commands, script automation, and real-time debugging.',
        isLatest: true,
        badge: 'Nativo'
      },
      {
        name: 'GPT-5 Thinking Mini',
        descriptionPt: 'Raciocínio analítico guiado por reflexão para resolução passo a passo de algoritmos complexos.',
        descriptionEn: 'Logical and math reasoning guided by structured reflection to solve difficult algorithmic tasks.',
        isLatest: true,
        badge: 'Thinking'
      },
      {
        name: 'GPT-4o',
        descriptionPt: 'Modelo multimodal avançado para inspeção de capturas de tela, diagramas técnicos e documentações de software.',
        descriptionEn: 'Advanced multimodal model for inspecting screenshots, technical diagrams, and software docs.'
      },
      {
        name: 'o3-mini / o1-mini',
        descriptionPt: 'Especialista em refatoração de código, STEM, suítes de teste unitário e otimização de performance.',
        descriptionEn: 'Specialized in code refactoring, STEM, unit test suites, and performance optimization.'
      },
      {
        name: 'GPT-6 Luna',
        descriptionPt: 'Nova geração ágil e de alta velocidade de resposta para autocompletar e edição interativa de arquivos.',
        descriptionEn: 'New agile, highly responsive generation for code autocomplete and interactive file edits.',
        isLatest: true,
        badge: 'Mais Recente'
      },
      {
        name: 'GPT Image 2.6 Sunburst',
        descriptionPt: 'Geração e inspeção de imagens de ultra-alta fidelidade (#1 Global, 1261 Elo) integrada ao ecossistema Codex.',
        descriptionEn: 'Ultra-high-fidelity image generation and inspection (#1 Global, 1261 Elo) integrated into the Codex ecosystem.',
        isLatest: true,
        badge: '#1 Global'
      },
      {
        name: 'GPT Image 2.6 Flare',
        descriptionPt: 'Geração rápida de assets visuais e prototipagem ágil integrada ao terminal Codex.',
        descriptionEn: 'Fast visual asset generation and agile prototyping integrated into the Codex terminal.',
        isLatest: true,
        badge: 'Alta Velocidade'
      }
    ],
    antigravity: {
      supported: false,
      models: [],
      notesPt: 'Conta dedicada ao ambiente OpenAI e Codex.',
      notesEn: 'Account dedicated to OpenAI and Codex environment.'
    },
    codex: {
      supported: true,
      models: ['OpenAI Codex', 'GPT-5 Thinking Mini', 'GPT-4o', 'o3-mini', 'GPT Image 2.6 Sunburst', 'GPT Image 2.6 Flare'],
      notesPt: 'Ambiente nativo para automação, CLI autônoma e geração de software no Codex.',
      notesEn: 'Native environment for automation, autonomous CLI and software gen in Codex.'
    }
  },
  {
    id: 'claude',
    name: 'Claude',
    company: 'Claude',
    tier: 'Claude Free + Antigravity',
    tierEn: 'Claude Free + Antigravity',
    tierBadge: 'free',
    url: 'https://claude.ai/',
    summaryPt: 'Plano gratuito na web (claude.ai) somado ao acesso completo a Claude Opus 5.5 e Claude Sonnet 5.5 diretamente no Antigravity CLI e IDE.',
    summaryEn: 'Free web plan (claude.ai) paired with full access to Claude Opus 5.5 and Claude Sonnet 5.5 directly inside Antigravity CLI and IDE.',
    models: [
      {
        name: 'Claude Opus 5.5 (via Antigravity)',
        descriptionPt: 'Modelo frontier da Anthropic (59 AA Index · 1324 Elo Web Design) liberado no Antigravity para arquitetura complexa, escrita literária, ciência e auditoria de segurança.',
        descriptionEn: 'Anthropic frontier model (59 AA Index · 1324 Web Design Elo) unlocked in Antigravity for complex architecture, refined writing, science, and security auditing.',
        isLatest: true,
        badge: 'Novo · 59 Index'
      },
      {
        name: 'Claude Sonnet 5.5',
        descriptionPt: 'Topo de linha ágil em engenharia de software (55 AA Index), raciocínio complexo e redação natural — disponível na web e no Antigravity.',
        descriptionEn: 'Top agile model in software engineering (55 AA Index), complex reasoning, and natural writing — available on web and in Antigravity.',
        isLatest: true,
        badge: 'Web & Antigravity'
      },
      {
        name: 'Claude Haiku 5.5',
        descriptionPt: 'Modelo ultrarrápido para tarefas ágeis, síntese rápida e bate-papo dinâmico.',
        descriptionEn: 'Ultra-fast model for agile tasks, quick synthesis and fast chat.',
        isLatest: true
      },
      {
        name: 'Claude 3.5 Sonnet',
        descriptionPt: 'Referência consolidada em arquitetura de código, clareza e análise contextual.',
        descriptionEn: 'Consolidated reference in code architecture, clarity and contextual analysis.'
      },
      {
        name: 'Claude Artifacts',
        descriptionPt: 'Painel visual lateral interativo para renderização de HTML, código e protótipos.',
        descriptionEn: 'Interactive side panel for rendering HTML, live code and prototypes.'
      }
    ],
    antigravity: {
      supported: true,
      models: ['Claude Opus 5.5', 'Claude Sonnet 5.5'],
      notesPt: 'Claude Opus 5.5 e Claude Sonnet 5.5 disponíveis nativamente no seletor de modelos do Antigravity CLI e IDE.',
      notesEn: 'Claude Opus 5.5 and Claude Sonnet 5.5 available natively in the Antigravity CLI and IDE model selector.'
    },
    codex: {
      supported: false,
      models: [],
      notesPt: 'Ambiente web e API independente da Claude (sem integração Codex).',
      notesEn: 'Standalone Claude web and API environment (not integrated with Codex).'
    }
  },
  {
    id: 'grok',
    name: 'Grok',
    company: 'xAI',
    tier: 'Grok Free',
    tierEn: 'Grok Free',
    tierBadge: 'free',
    url: 'https://grok.com/',
    summaryPt: 'Acesso sem custo na plataforma Grok.com e na rede social X com busca em tempo real.',
    summaryEn: 'No-cost access on Grok.com and X social platform with real-time web search.',
    models: [
      {
        name: 'Grok 3',
        descriptionPt: 'Geração mais recente de raciocínio de ponta com índice ao vivo do X e da web.',
        descriptionEn: 'Latest frontier reasoning generation with live X and web index.',
        isLatest: true,
        badge: 'Mais Recente'
      },
      {
        name: 'Grok 3 Mini / Grok 2',
        descriptionPt: 'Modelos rápidos e eficientes com visão multimodal para inspeção de imagens.',
        descriptionEn: 'Fast, efficient models with multimodal vision for image inspection.'
      },
      {
        name: 'Think Mode & DeepSearch',
        descriptionPt: 'Modo de reflexão detalhada para resolver desafios lógicos e investigações profundas.',
        descriptionEn: 'Detailed reflection mode for logical challenges and deep investigative queries.'
      }
    ],
    antigravity: {
      supported: false,
      models: [],
      notesPt: 'Ambiente web e API independente da xAI.',
      notesEn: 'Standalone xAI web and API environment.'
    },
    codex: {
      supported: false,
      models: [],
      notesPt: 'Ambiente web e API independente da xAI.',
      notesEn: 'Standalone xAI web and API environment.'
    }
  },
  {
    id: 'kimi',
    name: 'Kimi (Moonshot)',
    company: 'Kimi',
    tier: 'Kimi Free',
    tierEn: 'Kimi Free',
    tierBadge: 'free',
    url: 'https://www.kimi.com/',
    summaryPt: 'Chat gratuito da Moonshot AI com a maior janela de contexto do mercado e navegação web.',
    summaryEn: 'Free chat by Moonshot AI with the largest context window on the market and web browsing.',
    models: [
      {
        name: 'Kimi K3',
        descriptionPt: 'Modelo de raciocínio analítico com leitura e compreensão em larga escala.',
        descriptionEn: 'Analytical reasoning model with large-scale reading and comprehension.',
        isLatest: true,
        badge: 'Mais Recente'
      },
      {
        name: 'Kimi K3.1 Pro',
        descriptionPt: 'Janela massiva de 2M tokens para processar livros inteiros, repositórios e PDFs volumosos.',
        descriptionEn: 'Massive 2M token context window to process full books, repos and large PDFs.',
        isLatest: true,
        badge: '2M Contexto'
      },
      {
        name: 'Kimi 1.5',
        descriptionPt: 'Versão estável consolidada para síntese rápida e conferência de fontes.',
        descriptionEn: 'Stable consolidated model for fast synthesis and source checking.'
      },
      {
        name: 'Kimi Autonomous Search',
        descriptionPt: 'Agente de pesquisa que navega em múltiplos sites para coletar dados atualizados.',
        descriptionEn: 'Research agent that browses multiple websites to collect fresh data.'
      }
    ],
    antigravity: {
      supported: false,
      models: [],
      notesPt: 'Ambiente web e API independente da Kimi / Moonshot.',
      notesEn: 'Standalone Kimi / Moonshot web and API environment.'
    },
    codex: {
      supported: false,
      models: [],
      notesPt: 'Ambiente web e API independente da Kimi / Moonshot.',
      notesEn: 'Standalone Kimi / Moonshot web and API environment.'
    }
  },
  {
    id: 'glm',
    name: 'GLM (Z.ai)',
    company: 'Z AI',
    tier: 'GLM Free',
    tierEn: 'GLM Free',
    tierBadge: 'free',
    url: 'https://chat.z.ai/',
    summaryPt: 'Acesso sem custo na plataforma Z.ai / Zhipu AI para chat ilimitado e rotas de API com cota grátis.',
    summaryEn: 'Free access on Z.ai / Zhipu AI platform for unlimited chat and free API routes.',
    models: [
      {
        name: 'GLM-5.3',
        descriptionPt: 'Versão de ponta destacada em escrita criativa e raciocínio estruturado no ranking Arena.',
        descriptionEn: 'Top version highlighted in creative writing and structured reasoning on Arena.',
        isLatest: true,
        badge: 'Top Escrita'
      },
      {
        name: 'GLM-4-Plus',
        descriptionPt: 'Modelo robusto para tarefas analíticas, resumos longos e conversação multilíngue.',
        descriptionEn: 'Robust model for analytical tasks, long summaries and multilingual chat.'
      },
      {
        name: 'GLM-4-Flash',
        descriptionPt: 'Versão gratuita com velocidade extrema para respostas instantâneas.',
        descriptionEn: 'Zero-cost fast version with extreme speed for instant answers.'
      },
      {
        name: 'GLM Code Interpreter',
        descriptionPt: 'Execução de scripts Python e análise de dados tabulares no navegador.',
        descriptionEn: 'Python script execution and tabular data analysis in the browser.'
      }
    ],
    antigravity: {
      supported: false,
      models: [],
      notesPt: 'Ambiente web e API independente da Z.ai / GLM.',
      notesEn: 'Standalone Z.ai / GLM web and API environment.'
    },
    codex: {
      supported: false,
      models: [],
      notesPt: 'Ambiente web e API independente da Z.ai / GLM.',
      notesEn: 'Standalone Z.ai / GLM web and API environment.'
    }
  },
  {
    id: 'deepseek',
    name: 'DeepSeek (Deep Search)',
    company: 'DeepSeek',
    tier: 'Deep Search Free',
    tierEn: 'Deep Search Free',
    tierBadge: 'free',
    url: 'https://chat.deepseek.com/',
    summaryPt: 'Chat totalmente gratuito com modo de raciocínio profundo R1 e DeepSearch sem necessidade de plano pago.',
    summaryEn: 'Fully free chat with deep reasoning R1 and DeepSearch without requiring a paid plan.',
    models: [
      {
        name: 'DeepSeek-V4.1-Flash',
        descriptionPt: 'Versão mais rápida e recente com raciocínio e síntese integrada.',
        descriptionEn: 'Fastest and latest release with integrated reasoning and synthesis.',
        isLatest: true,
        badge: 'Mais Recente'
      },
      {
        name: 'DeepSeek-R1',
        descriptionPt: 'Modelo de raciocínio de código aberto de ponta mundial em matemática, lógica e código.',
        descriptionEn: 'Frontier open-weights reasoning model in mathematics, logic and coding.',
        isLatest: true,
        badge: 'Raciocínio R1'
      },
      {
        name: 'DeepSeek-V3',
        descriptionPt: 'Arquitetura MoE de 671B parâmetros com altíssima precisão e conhecimento enciclopédico.',
        descriptionEn: '671B-parameter MoE architecture with exceptional precision and knowledge.'
      },
      {
        name: 'DeepSeek DeepSearch',
        descriptionPt: 'Varredura profunda na web com agregação analítica de dezenas de fontes em simultâneo.',
        descriptionEn: 'Deep web scan with simultaneous analytical aggregation of dozens of sources.'
      }
    ],
    antigravity: {
      supported: false,
      models: [],
      notesPt: 'Ambiente web e API independente da DeepSeek.',
      notesEn: 'Standalone DeepSeek web and API environment.'
    },
    codex: {
      supported: false,
      models: [],
      notesPt: 'Ambiente web e API independente da DeepSeek.',
      notesEn: 'Standalone DeepSeek web and API environment.'
    }
  },
  {
    id: 'muse',
    name: 'Muse / Meta AI',
    company: 'Meta',
    tier: 'Muse Free (Meta AI)',
    tierEn: 'Muse Free (Meta AI)',
    tierBadge: 'free',
    url: 'https://www.meta.ai/',
    summaryPt: 'Ecossistema gratuito da Meta disponível no meta.ai, WhatsApp, Instagram e pesos abertos Llama.',
    summaryEn: 'Meta free ecosystem available on meta.ai, WhatsApp, Instagram and open-weight Llama models.',
    models: [
      {
        name: 'Muse Wonder (max)',
        descriptionPt: 'Top 1 mundial em Web Design e criação visual de interfaces no ranking DesignArena.',
        descriptionEn: 'Rank #1 worldwide in Web Design and visual UI creation on DesignArena.',
        isLatest: true,
        badge: '#1 Web Design'
      },
      {
        name: 'Muse Spark 1.3 (xhigh)',
        descriptionPt: 'Modelo de raciocínio avançado da família Muse com alta pontuação Elo.',
        descriptionEn: 'Advanced reasoning model from the Muse family with top Elo scores.',
        isLatest: true
      },
      {
        name: 'Muse Spark Open',
        descriptionPt: 'Variante aberta para experimentação e integração em pipelines de design.',
        descriptionEn: 'Open-weights variant for prototyping and design pipelines.'
      },
      {
        name: 'Llama 3.3 70B',
        descriptionPt: 'Modelo aberto de linguagem mais potente da Meta para tarefas analíticas e texto.',
        descriptionEn: 'Meta’s most powerful open language model for analytical tasks and text.'
      }
    ],
    antigravity: {
      supported: false,
      models: [],
      notesPt: 'Ambiente web e ferramentas independentes da Meta AI / Muse.',
      notesEn: 'Standalone Meta AI / Muse web and tooling environment.'
    },
    codex: {
      supported: false,
      models: [],
      notesPt: 'Ambiente web e ferramentas independentes da Meta AI / Muse.',
      notesEn: 'Standalone Meta AI / Muse web and tooling environment.'
    }
  }
];

export type UnsyncedFrontierModel = {model:string;company:string;score:number;costUSD?:number;checkedAt?:string;source:string};

export const frontierModelKey = (model:string) => model.replace(/\s*\([^()]*\)\s*$/,'').trim().toLowerCase().replace(/[^a-z0-9]/g,'');

// Frontier models from the latest AA text collection that belong to a provider the
// user has an account for, but are not yet curated in MY_ACCOUNTS. Shown in the UI
// as an auto-sync notice so a new launch can never pass silently unnoticed.
export function findUnsyncedFrontierModels(benchmarks?:Benchmarks|null,minScore=50,limit=6):UnsyncedFrontierModel[]{
  const board=benchmarks?.boards?.find(b=>b.id==='text'&&b.evaluation!=='arena'&&b.evaluation!=='eq-bench');
  if(!board?.rows?.length)return [];
  const providerKeys=new Set<string>();
  for(const acc of MY_ACCOUNTS){
    const key=acc.company.toLowerCase().trim();
    providerKeys.add(key);
    if(key==='claude')providerKeys.add('anthropic');
  }
  const known=new Set<string>();
  for(const acc of MY_ACCOUNTS){
    for(const name of [...acc.models.map(m=>m.name),...acc.antigravity.models,...acc.codex.models])known.add(frontierModelKey(name));
  }
  const isKnown=(rowModel:string)=>{
    const key=frontierModelKey(rowModel);
    if(!key)return true;
    for(const k of known){if(k===key||k.startsWith(key)||key.startsWith(k))return true;}
    return false;
  };
  const byKey=new Map<string,UnsyncedFrontierModel>();
  for(const row of board.rows){
    if(!providerKeys.has(row.company.toLowerCase().trim()))continue;
    if(row.score<minScore||isKnown(row.model))continue;
    const base=row.model.replace(/\s*\([^()]*\)\s*$/,'').trim();
    const key=frontierModelKey(base);
    const prev=byKey.get(key);
    if(prev&&prev.score>=row.score)continue;
    byKey.set(key,{model:base,company:row.company,score:row.score,...(row.costUSD!==undefined?{costUSD:row.costUSD}:{}),...(board.checkedAt?{checkedAt:board.checkedAt}:{}),source:board.source});
  }
  return [...byKey.values()].sort((a,b)=>b.score-a.score).slice(0,limit);
}

export function hasUserPaidModel(company: string, model: string): string | null {
  const c = company.toLowerCase();
  const m = model.toLowerCase();

  if (c === 'google') {
    if (/\bgemini\s*helium\b/.test(m)) return 'AI Pro Education · Google AI Studio';
    if (/\bgemini\s*4\s*(neon|carbon|hydrogen|argon)\b/.test(m)) return 'AI Pro Education · Antigravity';
    if (/\bgemini\s*(3\.8\s*flash|2\.5\s*pro|3\.1\s*pro)\b/.test(m)) return 'AI Pro Education';
    if (/\b(gemini\s*omni(?:\s*flash)?\s*1\.2|veo\s*(?:3\.1|2)|nano\s*banana\s*(?:pro|3)|imagen\s*3)\b/.test(m)) return 'AI Pro Education · Google Flow';
  }

  if (c === 'anthropic' || c === 'claude') {
    if (/\bclaude\s*(opus|sonnet)\s*5\.5\b/.test(m)) return 'Antigravity';
  }

  if (c === 'openai') {
    if (/\b(gpt\s*image\s*2\.6\s*(sunburst|flare)|sora(?:\s*turbo)?|gpt-6\s*luna|gpt-5\s*thinking\s*mini|gpt-4o|o[13]-mini)\b/.test(m)) return 'ChatGPT Go · Codex';
  }

  return null;
}

export function findLatestProviderRelease(company: string, feed?: Feed | null, benchmarks?: Benchmarks | null, accountId?: string): { modelName?: string; date?: string; url?: string; title?: string } | null {
  if (feed?.articles) {
    if (accountId === 'flow') {
      const flowArticle = feed.articles.find(a => (a.company === 'Google' || a.url.includes('google')) && (a.url.includes('flow') || a.url.includes('veo') || a.originalTitle.toLowerCase().includes('veo') || a.originalTitle.toLowerCase().includes('flow')));
      if (flowArticle) {
        return {
          modelName: flowArticle.title,
          date: flowArticle.date || undefined,
          url: flowArticle.url,
          title: flowArticle.title
        };
      }
    }
    if (accountId === 'google-ai-studio') {
      const studioArticle = feed.articles.find(a => a.company === company && (a.url.includes('ai.google.dev') || a.url.includes('aistudio') || /neon|carbon|hydrogen|argon|helium|orchestrator/i.test(a.originalTitle)));
      if (studioArticle) {
        return {
          modelName: studioArticle.title,
          date: studioArticle.date || undefined,
          url: studioArticle.url,
          title: studioArticle.title
        };
      }
    }
    const article = feed.articles.find(a => (a.company === company || (company === 'Claude' && a.company === 'Anthropic')) && a.date);
    if (article) {
      return {
        modelName: article.title,
        date: article.date || undefined,
        url: article.url,
        title: article.title
      };
    }
  }
  if (benchmarks?.webDesign?.rows) {
    const webRow = benchmarks.webDesign.rows.find(r => r.company === company || (company === 'Claude' && r.company === 'Anthropic'));
    if (webRow) {
      return {
        modelName: webRow.model,
        date: benchmarks.webDesign.publishedAt || undefined,
        url: benchmarks.webDesign.source,
        title: `${webRow.model} (${benchmarks.webDesign.metric} ${webRow.score})`
      };
    }
  }
  return null;
}
