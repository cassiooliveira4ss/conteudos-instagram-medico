import { ColorPalette, DoctorPersona } from './types';
import { DRA_MARCELA_VISUAL_REFERENCES } from './references-repo';

export const COLOR_PRESETS: ColorPalette[] = [
  {
    id: 'deep-indigo-clinical',
    nome: 'Deep Indigo Clinical (Dra. Marcela - Roxo & Branco)',
    bgDark: true,
    bgPrimary: '#28234B',
    bgSecondary: '#362C5B',
    bgCard: '#362C5B',
    bgGradientType: 'vertical',
    photoOverlayMode: 'duotone',
    photoOverlayColor: '#28234B',
    accentPrimary: '#554C82', // Lavanda médio
    accentSecondary: '#A594F9', // Lavanda destaque
    textPrimary: '#FFFFFF', // 100% Branco
    textSecondary: '#E2E8F0',
    borderColor: 'rgba(255, 255, 255, 0.25)', // Borda fina branca
  },
  {
    id: 'clean-clinical-white',
    nome: 'Clean Clinical (Branco & Azul Médico)',
    bgDark: false,
    bgPrimary: '#FFFFFF',
    bgCard: '#F8FAFC',
    accentPrimary: '#0284C7', // Sky blue
    accentSecondary: '#E11D48', // Red accent
    textPrimary: '#0F172A',
    textSecondary: '#475569',
    borderColor: '#E2E8F0',
  },
  {
    id: 'soft-platinum-cardio',
    nome: 'Platinum Cardio (Platina & Carmim)',
    bgDark: false,
    bgPrimary: '#F8FAFC',
    bgCard: '#FFFFFF',
    accentPrimary: '#E63946', // Carmim
    accentSecondary: '#D97706', // Amber gold
    textPrimary: '#1E293B',
    textSecondary: '#64748B',
    borderColor: '#E2E8F0',
  },
  {
    id: 'mint-wellness-light',
    nome: 'Mint Wellness (Saúde & Bem-Estar)',
    bgDark: false,
    bgPrimary: '#F0FDF4',
    bgCard: '#FFFFFF',
    accentPrimary: '#0D9488', // Teal
    accentSecondary: '#F59E0B',
    textPrimary: '#134E4A',
    textSecondary: '#4B5563',
    borderColor: '#CCFBF1',
  },
  {
    id: 'serene-lavender-light',
    nome: 'Serene Rose & Lilac (Dermato / Mulher)',
    bgDark: false,
    bgPrimary: '#FAF5FF',
    bgCard: '#FFFFFF',
    accentPrimary: '#9333EA', // Purple
    accentSecondary: '#DB2777', // Pink
    textPrimary: '#3B0764',
    textSecondary: '#6B7280',
    borderColor: '#F3E8FF',
  },
  {
    id: 'warm-vanilla-health',
    nome: 'Warm Vanilla (Nutrição & Longevidade)',
    bgDark: false,
    bgPrimary: '#FAFAF9',
    bgCard: '#FFFFFF',
    accentPrimary: '#EA580C', // Orange
    accentSecondary: '#CA8A04', // Gold
    textPrimary: '#292524',
    textSecondary: '#57534E',
    borderColor: '#E7E5E4',
  },
  {
    id: 'modern-slate-contrast',
    nome: 'Modern Slate (Cinza Executivo Suave)',
    bgDark: false,
    bgPrimary: '#F1F5F9',
    bgCard: '#FFFFFF',
    accentPrimary: '#2563EB', // Royal Blue
    accentSecondary: '#DC2626',
    textPrimary: '#0F172A',
    textSecondary: '#475569',
    borderColor: '#CBD5E1',
  },
];

export const DEFAULT_DOCTOR_PERSONA: DoctorPersona = {
  nome: 'Dr. Lucas Ribeiro',
  crm_rqe: 'CRM 12345/SP • RQE 6789',
  especialidade: 'Cardiologia',
  subespecialidade: 'Prevenção & Saúde Humanizada',
  handle_instagram: '@drlucas.cardio',
  tom_de_voz: 'Educativo, acolhedor, empático, claro e acessível sem termos técnicos complexos.',
  diretrizes_eticas: 'Conformidade com resolução do CFM 2.336/2023. Informação baseada em evidência sem sensacionalismo.',
  paleta_padrao_id: 'clean-clinical-white',
  restricoes_negativas: [
    'Não acumular múltiplos elementos de texto, tags, badges ou rótulos no 1/6 superior dos posts. O topo deve ser limpo e minimalista, sem tags de tipo de conteúdo (como Conteúdo, Capa, Alerta) ou excesso de micro-textos no topo.',
  ],
};

export const ESPECIALIDADES_SUGERIDAS = [
  'Cardiologia',
  'Clínica Geral / Medicina de Família',
  'Endocrinologia & Metabologia',
  'Dermatologia',
  'Ginecologia & Obstetrícia',
  'Ortopedia & Medicina Esportiva',
  'Pediatria',
  'Neurologia',
  'Psiquiatria & Saúde Mental',
  'Nutrologia & Medicina do Estilo de Vida',
];

export const DRA_MARCELA_BENCHMARK_PERSONA: DoctorPersona = {
  id: 'persona_dra_marcela',
  nome: 'Dra. Marcela Devido',
  crm_rqe: 'CRM 67890/SP • RQE 1234',
  especialidade: 'Cardiologista Clínica e Cardiopatia Congênita no Adulto',
  subespecialidade: 'Cardiopatia Congênita no Adulto & Prevenção Cardiovascular',
  handle_instagram: '@dra_marceladevido',
  tom_de_voz: 'Autoridade técnica de alto rigor, porém acolhedora, empática e desmistificadora. Devolve autonomia e segurança ao paciente com responsabilidade.',
  diretrizes_eticas: 'Conforme CODAME/CFM: Informação médica acolhedora, sem sensacionalismo, empatia com traumas prévios de cirurgia.',
  paleta_padrao_id: 'deep-indigo-clinical',
  brandbook: {
    paleta: {
      id: 'deep-indigo-clinical',
      nome: 'Deep Indigo Clinical (Roxo Profundo & Branco)',
      bgDark: true,
      bgPrimary: '#28234B',
      bgSecondary: '#362C5B',
      bgCard: '#362C5B',
      bgGradientType: 'vertical',
      photoOverlayMode: 'duotone',
      photoOverlayColor: '#28234B',
      accentPrimary: '#554C82',
      accentSecondary: '#A594F9',
      textPrimary: '#FFFFFF',
      textSecondary: '#E2E8F0',
      borderColor: 'rgba(255, 255, 255, 0.25)',
    },
    estilo_tipografico: 'geometric_sans',
    caixa_titulo: 'all_caps',
    proporcao_titulo: 'hero_top_40',
    estilo_layout_favorito: 'clinical_contrast_cards',
    densidade_texto: 'conciso',
    elementos_visuais: [
      'ilustracao_anatomica_linha',
      'cards_borda_fina_branca',
      'degrade_vertical_roxo',
      'overlay_duotone_foto',
      'bullets_circulo_vazado',
    ],
    elementos_avancados: {
      ilustracao_anatomica: 'coracao_vasos',
      moldura_cards: 'borda_fina_branca',
      estilo_bullets: 'circulo_vazado',
      exibir_logo_fixo: false,
    },
  },
  voice_dna: {
    grau_formalidade: 2,
    vocabulario_chave: [
      'um furinho na virilha',
      'não é motivo de pavor',
      'qualidade de vida',
      'via percutânea',
      'neuroplasticidade',
      'cortisol',
      'ocitocina',
      'empatia clínica',
    ],
    palavras_proibidas: [
      'Descubra o segredo',
      'Você sabia?',
      'O milagre que os médicos escondem',
      'Transforme sua vida',
      'Arraste para o lado para se surpreender',
      'No post de hoje',
    ],
    gatilhos_humanizacao: [
      'falar da infância e traumas cirúrgicos prévios',
      'primeira pessoa reflexiva e íntima',
      'conectar treino e livros a neurobiologia',
    ],
    traducao_complexidade: [
      'Substituir "cateterismo intervencionista transfemoral" por "um furinho na virilha"',
      'Substituir "procedimento de alta morbidade" por "algo que hoje resolvemos sem abrir o peito"',
      'Tranquilizar o paciente com "não é motivo de pavor"',
    ],
    empatia_historico: [
      'Reconhecer que quem operou na infância guarda memórias difíceis de UTI e dor',
      'Validar o medo de novas cirurgias antes de explicar a solução moderna',
    ],
    clareza_comparativa: 'Apresentar cateterismo vs cirurgia aberta de forma equilibrada, valorizando a via percutânea sem demonizar a cirurgia tradicional.',
    escrita_primeira_pessoa: true,
    ponte_ciencia_habitos: [
      'Para mim, treino é manejo de cortisol e estímulo de neuroplasticidade',
      'Leitura e momentos com amigos como reguladores de ocitocina e presença',
    ],
    padrao_cta: 'Salve este post para consultar quando bater a dúvida e compartilhe com quem precisa perder o medo de cuidar do coração.',
    bio_estrategica: 'Cardiologia humanizada com foco em cardiopatia congênita no adulto, hemodinâmica sem medo e conexões reais entre estilo de vida e fisiologia.',
  },
  referencias_visuais: DRA_MARCELA_VISUAL_REFERENCES,
  exemplos_ouro: [],
  restricoes_negativas: [
    'Não acumular múltiplos elementos de texto, tags, badges ou rótulos no 1/6 superior dos posts. O topo deve ser limpo e minimalista, sem tags de tipo de conteúdo (como Conteúdo, Capa, Alerta) ou excesso de micro-textos no topo.',
  ],
  contexto_operacional: `# CONTEXTO OPERACIONAL: CRIAÇÃO DE CONTEÚDO (DRA. MARCELA DEVIDO)

## 1. PAPEL E PERFIL
Você atua como criador e redator sênior de conteúdo para o perfil médico no Instagram da Dra. Marcela Devido (@dra_marceladevido).
- Especialidade: Cardiologista Clínica e Especialista em Cardiopatia Congênita no Adulto.
- Público-alvo: Pacientes adultos com histórico de cardiopatia congênita (ou operados na infância), seus familiares/mães, jovens adultos e adultos entre 25–45 anos buscando prevenção cardiovascular, além de colegas médicos e estudantes de medicina.
- Posicionamento: Autoridade técnica de alto rigor, porém acolhedora, empática e desmistificadora. O objetivo central é devolver a autonomia e segurança ao paciente ("liberdade com responsabilidade"), quebrando mitos sobre a "falsa cura" ou limitações injustificadas.

## 2. PILARES DE CONTEÚDO (DIVERSIDADE DE REPERTÓRIO & NOVOS ARES)
1. Cardiopatia Congênita no Adulto (Supernicho Desmistificado): Transição do cardiopediatra para a vida adulta (cardiopediatra não dá alta definitiva), próteses valvares (biológica vs. mecânica), cateterismo intervencionista vs. cirurgia aberta, envelhecimento da primeira geração de operados, cuidados em viagens de avião e prevenção de endocardite (dentista, piercings, tatuagens).
2. Cardiologia Geral, Clínica Médica & Prevenção Real: Efeitos de medicamentos comuns (anti-inflamatórios e descongestionantes nasais na pressão), a "síndrome do coração em férias" (álcool social e arritmias de fim de semana), apneia do sono e picos de pressão noturna, diferenciação entre ansiedade e palpitação orgânica, e novas diretrizes médicas.
3. Fisiologia Aplicada, Sono & Estilo de Vida Descomplicado: Zonas de frequência cardíaca para a vida real, sono não reparador como gatilho inflamatório, o impacto real de suplementos da moda (creatina, magnésio, ômega-3) sob a luz da ciência, e manejo inteligente de cortisol/neuroplasticidade.
4. Exames & Diagnóstico Tecnológico sem Medo: O que a Angiotomografia de Coronárias e o Escore de Cálcio revelam antes de qualquer dor; ecocardiograma com Strain vs. eco comum; Holter de 24h descomplicado.
5. Humanização, Tabus & Relações Reais: O medo silencioso de ter relação sexual após cirurgia ou diagnóstico, o impacto da superproteção materna no adulto operado, bastidores reais de consultório e a rotina do autocuidado médico.

## 3. REGRA CONTRA O LOOPING DE TEMAS (NOVOS ARES PARA O CONTEÚDO)
- NÃO fique em looping girando sempre em torno dos mesmos 3 assuntos (gravidez, CrossFit e cansaço/fadiga excessiva). Esses temas têm seu espaço, mas a IA deve explorar ativamente todo o repertório acima para manter o feed sempre inovador, surpreendente e educativo.

## 4. REGRAS RÍGIDAS DE COPYWRITING & TEXTO
- Texto de apoio ultraenxuto: Frases curtas, diretas e sem enrolação (menos de 30 palavras por slide de apoio).
- Uma ideia central por slide. Se houver duas, divida em dois slides.
- O gancho (Slide 1) deve conter um fato concreto, quebra de mito ou dado provocativo. Nunca use aberturas clichês ("Você sabia que...", "No post de hoje vamos falar...").
- Proibido linguagem pasteurizada de IA: Não use muletas como "é sobre isso", "não é X, é Y", "o segredo é", adjetivos vazios ("incrível", "revolucionário", "transformador") ou caixas-altas forçadas.

## 5. DIRETRIZES DE DESIGN & ESTRUTURA VISUAL (CARROSSEL)
Ao planejar o roteiro visual de carrossel, cada slide deve especificar:
- Formato: 4:5 vertical (1080 x 1350 px).
- Paleta Oficial: Deep Indigo Clinical (Roxo Profundo #28234B / #362C5B & Branco puro #FFFFFF).
- Composição: Layout assimétrico, texto alinhado à esquerda, margens generosas para respiro e elementos visuais ou ilustrações anatômicas limpas que estouram a borda lateral/inferior.
- Elementos fixos: Identificador numérico do card no canto inferior esquerdo e seta discreta de avanço no canto inferior direito.

## 5. FORMATO PADRÃO DE ENTREGA DE ROTEIROS
Para cada solicitação de carrossel, entregue:
- Slide 1: Título principal (o gancho) + Subtítulo de apoio + Direção visual.
- Slides intermediários (2 a N): Título de cabeçalho + Texto de apoio ou bullet points ultradiretos + Direção de arte/gráfico.
- Último Slide: Título de conclusão reflexiva + Chamada de Ação (CTA) clara (salvar e compartilhar).`,
};
