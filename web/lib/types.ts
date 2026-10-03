export type SlideType = 'Capa' | 'Conteúdo' | 'Mito vs Verdade' | 'Alerta' | 'Dica Prática' | 'CTA Final';

export type DesignStyleType =
  | 'clinical_contrast_cards' // Ref Dra Marcela: Fundo Índigo/Dark + Título ALL CAPS Top 40% + Cards brancos finos + Textura Anatômica
  | 'editorial_stamp'          // Ref 2 e 3: Foto editorial + Serif + Selo/Sticker serrilhado
  | 'ui_card_tradutor'         // Ref 4: Foto de fundo + Card de Tradutor/Comparativo "O que digo vs O que significa"
  | 'pop_tarja'                // Ref 1: Título gigante com tarja/fita amarela e barcode
  | 'magazine_minimal';        // Estilo editorial limpo com citação e layout de revista

export type VisualImageType =
  | 'foto_editorial'       // Fotografia editorial 35mm estilo revista (candid, natural)
  | 'desenho_anatomico'     // Desenho / Ilustração médica nobre estilo Da Vinci / gravura
  | 'figura_cientifica'    // Figura científica 3D diagnóstica / translúcida luminosa
  | 'esboco_minimalista';  // Esboço conceitual em linha contínua minimalista

export type VisualPlacementType =
  | 'center_hero'        // Desenho central em destaque com respiro generoso
  | 'card_floating'      // Desenho contido em card clínico estilizado
  | 'background_subtle'; // Traço sutil integrado no fundo com alto contraste

export interface SlideItem {
  id: string;
  numero: number;
  tipo: SlideType;
  titulo: string;
  subtitulo?: string;
  texto?: string;
  pontos?: string[];
  dica_visual?: string;
  imagem_url?: string;
  imagem_prompt?: string;
  estilo_visual_imagem?: VisualImageType;
  imagem_posicao?: VisualPlacementType;
  ilustracao_vetorial?: string;

  // Parâmetros de Design Editorial (Inspirados nas Referências do Usuário)
  estilo_design?: DesignStyleType;
  tarja_texto?: string;          // Texto da fita/marca-texto em destaque (ex: "MESMO SEM SENTIR NADA")
  palavra_destaque?: string;     // Palavra em tipografia gigante serifada ou impactante (ex: "SILENCIOSA")
  tradutor_lado_a?: string;      // Card Tradutor / Comparativo Lado A: ex: "Via Percutânea" ou "O que o paciente diz"
  tradutor_lado_b?: string;      // Card Tradutor / Comparativo Lado B: ex: "Cirurgia Aberta" ou "O que o médico avalia"
  comparativo_lado_a_itens?: string[]; // Pontos do Lado A
  comparativo_lado_b_itens?: string[]; // Pontos do Lado B
  anatomical_texture?: boolean;  // Se exibe ilustração anatômica vetorial sutil no fundo
}

export interface ColorPalette {
  id: string;
  nome: string;
  bgDark: boolean;
  bgPrimary: string;
  bgCard: string;
  accentPrimary: string;
  accentSecondary: string;
  textPrimary: string;
  textSecondary: string;
  borderColor: string;

  // Tratamento Visual Avançado
  bgSecondary?: string;               // Cor para degradê vertical/radial (ex: #362C5B ou #554C82)
  bgGradientType?: 'vertical' | 'radial' | 'none'; // Tipo de degradê
  photoOverlayMode?: 'duotone' | 'monochromatic' | 'dark_film' | 'none'; // Filtro de imagem de fundo
  photoOverlayColor?: string;          // Cor do filtro monocromático/duotone (ex: #28234B)
}

export type KanbanStatus = 'a_fazer' | 'fazendo' | 'feito';

export interface FeedbackItem {
  id: string;
  post_id: string;
  persona_id: string;
  tipo: 'positivo' | 'negativo';
  motivo?: 'muito_ia' | 'muito_formal' | 'texto_longo' | 'cores_inadequadas' | 'pouco_cientifico' | 'outro';
  comentario?: string;
  criado_em: string;
}

export interface VisualReferenceItem {
  id: string;
  tipo: 'imagem' | 'link';
  url_ou_base64: string;
  preview_url?: string;
  notas?: string;
  criado_em: string;
}

export interface AdvancedVisualElements {
  ilustracao_anatomica?: boolean | 'coracao_vasos' | 'torax_costelas' | 'generica';
  moldura_cards?: 'borda_fina_branca' | 'card_solido' | 'sem_borda';
  estilo_bullets?: 'circulo_vazado' | 'bullet_solido' | 'check_clean' | 'nenhum';
  exibir_logo_fixo?: boolean; // Se false, mantém estética ultra clean sem marca d'água repetitiva
}

export interface BrandbookData {
  paleta: ColorPalette;
  estilo_tipografico: 'geometric_sans' | 'modern_sans' | 'editorial_serif' | 'bold_impact';
  estilo_layout_favorito: DesignStyleType;
  densidade_texto: 'conciso' | 'equilibrado' | 'denso';
  elementos_visuais: string[]; // ex: ['ilustracao_anatomica_linha', 'cards_borda_fina_branca', 'degrade_vertical', 'overlay_duotone']

  // Hierarquia Tipográfica & Diagramação Avançada
  caixa_titulo?: 'all_caps' | 'title_case' | 'sentence_case'; // Ex: ALL CAPS para Dra Marcela
  proporcao_titulo?: 'hero_top_40' | 'compact_balanced';      // Títulos ocupando 40% superior da lâmina
  elementos_avancados?: AdvancedVisualElements;
}

export interface VoiceDnaData {
  grau_formalidade: number; // 1 (descontraído/amigável) a 5 (acadêmico/solene)
  vocabulario_chave: string[]; // Termos que o médico adora usar
  palavras_proibidas: string[]; // Blacklist anti-IA (ex: "Descubra o segredo", "Você sabia?", etc.)
  gatilhos_humanizacao: string[]; // ex: "falar do consultório", "analogias simples", "tom acolhedor"
  bio_estrategica?: string;

  // Dimensões Clínico-Humanizadas Profundas
  traducao_complexidade?: string[]; // Substituição de jargão por termos acolhedores (ex: "um furinho na virilha", "não é motivo de pavor")
  empatia_historico?: string[];     // Reconhecimento do histórico prévio (ex: "trauma de infância", "medo de cirurgia")
  clareza_comparativa?: string;     // Equilíbrio ético sem demonizar procedimentos tradicionais
  escrita_primeira_pessoa?: boolean;// Escrita reflexiva e íntima ("minha forma de ver a vida")
  ponte_ciencia_habitos?: string[]; // Conexões biológicas com hábitos (ex: cortisol, ocitocina, neuroplasticidade)
  padrao_cta?: string;              // CTA focada em desmistificação e utilidade prática
}

export interface CarouselPost {
  id: string;
  tema: string;
  angulo?: string;
  especialidade: string;
  total_slides: number;
  slides: SlideItem[];
  legenda: string;
  hashtags: string[];
  paleta: ColorPalette;
  created_at: string;
  updated_at?: string;
  persona_id?: string;
  status_kanban?: KanbanStatus;
  feedback?: FeedbackItem;
  exportado_em?: string;
}

export interface PautaItem {
  id: number | string;
  titulo: string;
  pilar: 'Educativo' | 'Mito vs Verdade' | 'Prevenção' | 'Estilo de Vida' | 'Bastidores/Humanizado' | 'Alerta Clínico';
  por_que_engaja: string;
  resumo_angulo: string;
  especialidade?: string;
  created_at?: string;
  data_agendada?: string; // YYYY-MM-DD para calendário
  status?: 'sugerida' | 'agendada' | 'em_producao' | 'concluida';
  persona_id?: string;
  horario_sugerido?: string;
  objetivo_metrica?: 'consciencia' | 'quebra_mito' | 'autoridade' | 'humanizacao' | 'conversao';
  designada_kanban?: boolean; // Se foi adicionada à esteira do Kanban
}

export interface DoctorPersona {
  id?: string;
  nome: string;
  crm_rqe: string;
  especialidade: string;
  subespecialidade?: string;
  handle_instagram: string;
  tom_de_voz: string;
  diretrizes_eticas: string;
  paleta_padrao_id?: string;
  brandbook?: BrandbookData;
  voice_dna?: VoiceDnaData;
  referencias_visuais?: VisualReferenceItem[];
  exemplos_ouro?: CarouselPost[]; // Few-shot examples
  restricoes_negativas?: string[]; // Anti-exemplos gerados pelos feedbacks
  contexto_operacional?: string; // Contexto aprofundado com regras operacionais, público-alvo, pilares e copywriting
}

