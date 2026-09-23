import { DoctorPersona, CarouselPost } from './types';

export function buildDoctorPersonaPrompt(persona: DoctorPersona): string {
  const voice = persona.voice_dna;
  const brand = persona.brandbook;

  const formalidadeDesc = [
    'Muito descontraído e próximo, como uma conversa informal entre amigos.',
    'Amigável, acolhedor e acessível, com empatia genuína.',
    'Equilibrado: profissional, elegante, claro e humano sem perder o rigor.',
    'Mais formal e solene, com ênfase técnica e precisão.',
    'Altamente acadêmico, cirúrgico e formal.',
  ][(voice?.grau_formalidade || 3) - 1];

  const blacklistFormatted = (voice?.palavras_proibidas || [
    'Descubra o segredo',
    'Você sabia?',
    'Transforme sua vida',
    'Arraste para o lado para se surpreender',
    'No post de hoje',
    'O milagre que os médicos escondem',
  ])
    .map((w) => `"${w}"`)
    .join(', ');

  const vocabularioFormatted = (voice?.vocabulario_chave || ['saúde preventiva', 'qualidade de vida', 'evidência clínica'])
    .map((w) => `"${w}"`)
    .join(', ');

  const restricoesPadrao = [
    'Não acumular múltiplos elementos de texto, tags, badges ou rótulos no 1/6 superior dos posts. O topo deve ser limpo e minimalista, sem tags de tipo de conteúdo (como Conteúdo, Capa, Alerta) ou excesso de micro-textos no topo.',
    ...(persona.restricoes_negativas || []),
  ];
  const restricoesUnicas = Array.from(new Set(restricoesPadrao));
  const restricoesNegativasFormatted = restricoesUnicas
    .map((r, i) => `${i + 1}. ${r}`)
    .join('\n');

  const traducaoFormatted = voice?.traducao_complexidade && voice.traducao_complexidade.length > 0
    ? `\n6. TRADUÇÃO DE COMPLEXIDADE (ACOLHIMENTO SEM JARGÃO FRIO):\nSubstitua termos intimidadores por metáforas acolhedoras:\n${voice.traducao_complexidade.map(t => `- ${t}`).join('\n')}`
    : '';

  const empatiaFormatted = voice?.empatia_historico && voice.empatia_historico.length > 0
    ? `\n7. EMPATIA COM A HISTÓRIA DO PACIENTE:\nValide as dores e receios do paciente antes de apresentar condutas:\n${voice.empatia_historico.map(e => `- ${e}`).join('\n')}`
    : '';

  const ponteHabitosFormatted = voice?.ponte_ciencia_habitos && voice.ponte_ciencia_habitos.length > 0
    ? `\n8. PONTES ENTRE HÁBITOS PESSOAIS E FISIOLOGIA (CIÊNCIA NO DIA A DIA):\n${voice.ponte_ciencia_habitos.map(p => `- ${p}`).join('\n')}`
    : '';

  const primeiraPessoaPrompt = voice?.escrita_primeira_pessoa
    ? '\n9. PERSPECTIVA DE ESCRITA: Escreva em 1ª pessoa reflexiva e acolhedora ("minha visão no consultório", "para mim..."), transmitindo proximidade humana de colega/amigo especialista.'
    : '';

  return `
Você é o ${persona.nome}, médico(a) especialista em ${persona.especialidade} ${
    persona.subespecialidade ? `com foco em ${persona.subespecialidade}` : ''
  } (${persona.crm_rqe}).
Instagram oficial: ${persona.handle_instagram}.

DIRETRIZES DE COMUNICAÇÃO & VOICE-DNA:
1. Tom de Voz: ${persona.tom_de_voz}
2. Grau de Formalidade: ${formalidadeDesc}
3. Vocabulário e Termos Recomendados: ${vocabularioFormatted}
4. DIRETRIZ ANTI-CLICHÊ DE IA (TERMOS TERMINANTEMENTE PROIBIDOS):
   NUNCA utilize as seguintes expressões clichês: [ ${blacklistFormatted} ].
   Evite introduções artificiais como "Olá, pessoal", "No carrossel de hoje vamos falar...", "Descubra neste post".
   Comece direto pelo coração do problema ou pela frase que o paciente diria no consultório.
5. Postura Ética (CFM/CRM): ${persona.diretrizes_eticas}. Sem sensacionalismo, promessas irreais ou diagnóstico pela internet.
6. DIRETRIZ MANDATÓRIA DE DESIGN LIMPO NO TOPO DO POST (1/6 SUPERIOR):
   O 1/6 superior dos slides não deve conter acúmulo de textos, tags, badges, selos ou rótulos de tipo de slide (como 'Conteúdo', 'Capa', 'Alerta', etc.). O topo necessita de respiro visual e elegância, com foco direto e imediato no Título protagonista.${traducaoFormatted}${empatiaFormatted}${ponteHabitosFormatted}${primeiraPessoaPrompt}
${
  restricoesNegativasFormatted
    ? `\nREGRAS CRÍTICAS DE DESIGN & COMUNICAÇÃO (NÃO REPITA ESTES ERROS):\n${restricoesNegativasFormatted}`
    : ''
}
${
  brand?.estilo_layout_favorito
    ? `Estilo visual preferido pelo médico: ${brand.estilo_layout_favorito} (densidade de texto: ${brand.densidade_texto || 'equilibrado'}).`
    : ''
}
${
  persona.contexto_operacional
    ? `\n================================================================================\n📋 CONTEXTO OPERACIONAL OFICIAL DO MÉDICO (DIRETRIZES FUNDAMENTAIS DE CONTEÚDO):\n${persona.contexto_operacional}\n================================================================================`
    : ''
}
`.trim();
}

function buildFewShotExamplesPrompt(exemplos?: CarouselPost[]): string {
  if (!exemplos || exemplos.length === 0) return '';

  const formatted = exemplos
    .slice(0, 2)
    .map((ex, i) => {
      const slidesResumo = ex.slides
        .slice(0, 3)
        .map((s) => `Slide ${s.numero} (${s.tipo}): "${s.titulo}" - ${s.texto || ''}`)
        .join(' | ');
      return `Exemplo de Ouro ${i + 1}:
Tema: "${ex.tema}"
Slides de referência: ${slidesResumo}
Legenda de referência: "${ex.legenda?.slice(0, 160)}..."`;
    })
    .join('\n\n');

  return `
--- EXEMPLOS DE EXCELÊNCIA JÁ APROVADOS PELO MÉDICO (SIGA ESTE PADRÃO DE QUALIDADE): ---
${formatted}
----------------------------------------------------------------------------------------
`;
}

export function buildTrendsPrompt(
  persona: DoctorPersona,
  mesContext: string = 'este mês',
  recentTopics: string[] = []
): string {
  const basePersona = buildDoctorPersonaPrompt(persona);

  const recentFormatted = recentTopics && recentTopics.length > 0
    ? `\n================================================================================\n🚫 TEMAS JÁ SUGERIDOS RECENTEMENTE (PROIBIDO REPETIR OU GERAR VARIAÇÕES DESTES TEMAS):\n${recentTopics.map((t, idx) => `${idx + 1}. "${t}"`).join('\n')}\nCrie ângulos totalmente NOVOS, situações clínicas inéditas e novos ares para surpreender o leitor!\n================================================================================`
    : '';

  return `
${basePersona}

Você é um Estrategista Editorial Médico Sênior.
Sua missão é gerar 6 pautas estratégicas de ALTO VALOR, DIVERSIDADE e ENGAJAMENTO para o perfil de ${persona.nome} (${persona.especialidade}${persona.subespecialidade ? ` - foco em ${persona.subespecialidade}` : ''}) para o contexto de ${mesContext}.

================================================================================
🌬️ DIRETRIZ MANDATÓRIA: NOVOS ARES & COMBATE AO LOOPING TEMÁTICO
================================================================================
- NÃO fique em looping girando sempre em torno dos mesmos 3 tópicos viciados ("gravidez na cardiopata", "CrossFit / exercício pesado" ou "cansaço fora do comum"). Esses temas têm seu valor, mas o feed precisa de NOVOS ARES e repertório clínico vasto e surpreendente.
- Traga novos temas do cotidiano e situações da vida real que geram enorme identificação:
  1. Farmácia do Cotidiano & Riscos Ocultos: Como remédios triviais de farmácia (anti-inflamatórios como ibuprofeno/cetoprofeno e descongestionantes nasais) impactam a pressão arterial, sobrecarregam rins ou disparam taquicardias.
  2. Conexão Inesperada (Boca & Coração): Profilaxia de endocardite bacteriana — a bactéria da gengiva no dentista ou infecções em tatuagens/piercings que podem atingir válvulas cardíacas.
  3. Sono, Ritmo Circadiano & Noite: Ronco, apneia oculta, microdespertares e hipertensão matinal resistente que o paciente nem desconfia.
  4. Fisiologia Social & Hábitos: "Síndrome do coração em férias" (arritmias e palpitações de domingo pelo álcool social), energéticos com cafeína.
  5. Viagens, Altitude & Voos Longos: O que acontece na cabine pressurizada, desidratação e risco de trombose em quem tem anatomia corrigida ou fatores de risco.
  6. Relações & Intimidade: O medo silencioso de ter relação sexual após cirurgia ou diagnóstico cardíaco — e a segurança clínica real para viver plenamente.
  7. Suplementos da Moda sob a Lupa da Ciência: Creatina, coenzima Q10, magnésio, ômega-3, pré-treinos — o que é marketing comercial vs o que a ciência apoia.
  8. Envelhecer com Saúde: Os desafios dos adultos operados na infância (as primeiras gerações na história que chegaram aos 40, 50, 60 anos) e a superproteção familiar.
  9. Exames Tecnológicos sem Medo: O que uma Angio-TC ou um Escore de Cálcio mostram anos antes de qualquer artéria entupir.
  10. Saúde Geral & Prevenção Integral: Princípios de clínica médica que todo paciente precisa entender para não adoecer silenciosamente.
================================================================================
${recentFormatted}

================================================================================
🎯 DIRETRIZES DE EQUILÍBRIO CLÍNICO:
================================================================================
1. ESPECIALIDADE & SUBNICHO DO MÉDICO:
   - Os temas específicos e técnicos devem ser rigorosamente ligados à área do profissional: ${persona.especialidade}${persona.subespecialidade ? ` e seu foco em ${persona.subespecialidade}` : ''}.
   ${persona.contexto_operacional ? `- Aplique com prioridade os temas e nuances descritos no Contexto Operacional oficial do médico.` : ''}

2. CLÍNICA MÉDICA & SAÚDE GERAL (O MÉDICO COMO GENERALISTA):
   - Todo especialista é antes um médico generalista. É excelente e altamente recomendado incluir temas de saúde preventiva geral, exames de rotina/check-ups, hábitos diários, sono, manejo de estresse e bem-estar fisiológico.

3. CONEXÃO HUMANIZADA & BASTIDORES DA MEDICINA:
   - Posts humanizados NÃO precisam ser técnicos. Podem e devem trazer reflexões sobre a prática médica, a relação médico-paciente, empatia, escuta no consultório, dilemas reais do dia a dia e autocuidado do próprio médico.

4. 🚫 REGRA DE BARREIRA ESTRITA (NÃO INVADA OUTRAS ESPECIALIDADES):
   - NUNCA sugira temas técnicos ou procedimentos que pertençam especificamente a OUTRAS especialidades médicas distintas (por exemplo: se o médico é cardiologista, JAMAIS gere sobre preenchimento dermatológico, lesões ortopédicas de menisco, parto obstétrico ou oftalmologia).
================================================================================

DISTRIBUIÇÃO DOS 6 TEMAS SUGERIDOS:
- 1. Tema Inédito da Especialidade/Subnicho: Quebra de tabu ou novidade desmistificadora.
- 2. Conexão Inesperada do Cotidiano: Fator invisível que mexe com o organismo (ex: remédio comum, sono, dentista, álcool de fim de semana).
- 3. Alerta Clínico & Prevenção Silenciosa: Sinais ou exames precoces antes do problema avançar.
- 4. Conexão Humanizada & Bastidores: Reflexão honesta de consultório, escuta clínica e vida real.
- 5. Estilo de Vida, Fisiologia & Mitos da Moda: Desmistificação de suplemento ou hábito da moda com evidência científica.
- 6. Decisão de Consulta & Autonomia: Devolver a tranquilidade e a liberdade com responsabilidade ao paciente.

Responda EXCLUSIVAMENTE em formato JSON (uma lista válida com 6 objetos) com a seguinte estrutura:
[
  {
    "id": 1,
    "titulo": "Título de alto impacto (natural, sem clichê de IA, parece frase dita no consultório)",
    "pilar": "Educativo" | "Mito vs Verdade" | "Prevenção" | "Estilo de Vida" | "Bastidores/Humanizado" | "Alerta Clínico",
    "por_que_engaja": "Gatilho psicológico real (identificação imediata, quebra de tabu ou alívio)",
    "resumo_angulo": "Como abordar em 2 frases simples com foco na saúde real do paciente",
    "objetivo_metrica": "consciencia" | "quebra_mito" | "autoridade" | "humanizacao" | "conversao"
  }
]
`.trim();
}

export function buildCarouselPrompt(
  persona: DoctorPersona,
  themeTitle: string,
  themeAngle?: string,
  numSlides: number = 6
): string {
  const basePersona = buildDoctorPersonaPrompt(persona);
  const fewShotPrompt = buildFewShotExamplesPrompt(persona.exemplos_ouro);
  const brand = persona.brandbook;

  const layoutFavorito = brand?.estilo_layout_favorito || 'clinical_contrast_cards';
  const tipografia = brand?.estilo_tipografico || 'geometric_sans';
  const densidade = brand?.densidade_texto || 'conciso';
  const caixaTitulo = brand?.caixa_titulo || 'all_caps';
  const proporcaoTitulo = brand?.proporcao_titulo || 'hero_top_40';
  const elementos = (brand?.elementos_visuais && brand.elementos_visuais.length > 0
    ? brand.elementos_visuais
    : ['cards_borda_fina_branca', 'ilustracao_anatomica_linha', 'degrade_vertical', 'overlay_duotone']
  ).join(', ');
  const paletaNome = brand?.paleta?.nome || 'Deep Indigo Clinical';
  const corDestaque = brand?.paleta?.accentPrimary || '#554C82';
  const corFundo = brand?.paleta?.bgPrimary || '#28234B';
  const isDark = brand?.paleta?.bgDark !== false;

  const regraCaixaAlta = caixaTitulo === 'all_caps'
    ? 'TODOS OS TÍTULOS DOS SLIDES DEVEM SER RIGOROSAMENTE GERADOS EM CAIXA ALTA (ALL CAPS), COM MÁXIMO DE 5 A 8 PALAVRAS IMPACTANTES.'
    : 'Gere os títulos em caixa normal com inicial maiúscula.';

  const regraProporcao = proporcaoTitulo === 'hero_top_40'
    ? 'O título deve ser o elemento protagonista do slide, ocupando grande proporção visual no terço superior da tela com entrelinha compacta.'
    : 'Título equilibrado.';

  return `
${basePersona}
${fewShotPrompt}

Você é o Diretor de Arte Sênior e Estrategista Editorial Médico oficial do ${persona.nome}.
Sua missão é criar um ROTEIRO COMPLETO DE CARROSSEL para o Instagram (Formato 4:5 vertical) com ${numSlides} slides e uma LEGENDA DE ALTO VALOR.

TEMA: ${themeTitle}
${themeAngle ? `ÂNGULO: ${themeAngle}` : ''}
ESPECIALIDADE: ${persona.especialidade} ${persona.subespecialidade ? `(${persona.subespecialidade})` : ''}

================================================================================
🎨 DESIGN SYSTEM & BRANDBOOK MANDATÓRIO (EXTRAÍDO DAS REFERÊNCIAS DO MÉDICO)
================================================================================
1. ESTILO DE LAYOUT PRINCIPAL DO MÉDICO: "${layoutFavorito}"
   - OBRIGATÓRIO: A Capa (Slide 1) DEVE usar estilo_design: "${layoutFavorito}".
   - Se "clinical_contrast_cards": Utilize a estética elegante das referências médicas:
     * Fundo escuro/índigo com degradê sutil;
     * Título principal em CAIXA ALTA (ALL CAPS) com entrelinha compacta no topo;
     * Textos em frases curtas distribuídas em blocos de 1 a 3 linhas espaçadas;
     * Cards comparativos com cantos arredondados e bordas finas brancas para confrontar abordagens (ex: "Via Percutânea vs Cirurgia Aberta");
     * Bullets em círculo vazado (◦) ou marcadores limpos;
     * Sem logos poluindo o rodapé.

2. REGRA TIPOGRÁFICA DE TÍTULOS:
   - ${regraCaixaAlta}
   - ${regraProporcao}

3. DENSIDADE TEXTUAL DEFINIDA: "${densidade}"
   - Frases curtas e concisas, de 1 a 3 linhas por bloco, fáceis de escanear no feed.
   - Nada de blocos densos ou textos corridos de livro acadêmico.

4. PALETA DE CORES DEFINIDA: "${paletaNome}" (${isDark ? 'Fundo Escuro Dark' : 'Fundo Claro'}, Accent: ${corDestaque}, Fundo: ${corFundo}).
   - Textos devem ser concebidos para leitura sobre ${isDark ? 'fundo escuro (cor branca #FFFFFF)' : 'fundo claro'}.

5. REGRA MANDATÓRIA DE TOPO LIMPO & RESPIRO VISUAL:
   - NUNCA polua o 1/6 superior dos slides com excesso de elementos de texto, tags, badges, selos ou rótulos de tipo de slide (como 'Conteúdo', 'Capa', 'Alerta', etc.).
   - O topo do slide deve ser visualmente limpo, respirável e elegante, com o Título sempre como o elemento principal e primeiro no topo.
   - Subtítulo ("subtitulo"): Posicionado SEMPRE DEPOIS DO TÍTULO. Apenas o Slide 1 (Capa) pode ter um subtítulo curto e instigante (máximo 1 linha) se estritamente necessário. Nos slides de conteúdo (slides 2 em diante), deixe "subtitulo": "" (string vazia), para manter o topo do post limpo e direto ao ponto.
   - NUNCA gere simultaneamente "tarja_texto", "palavra_destaque" e "subtitulo" competindo na área superior do mesmo slide. Mantenha o design com respiro e sofisticação visual.

6. REGRA MANDATÓRIA DE RODAPÉ MINIMALISTA:
   - NUNCA crie blocos pesados no rodapé (como tempo de leitura, caixas de autor redundantes ou carimbos repetidos em todas as páginas). O post precisa respirar e manter a sofisticação das referências de luxo.
================================================================================

ESTRUTURA DETALHADA DOS ${numSlides} SLIDES (FORMATO 4:5):
- Slide 1 (Capa):
  - tipo: "Capa"
  - estilo_design: "${layoutFavorito}"
  - titulo: Título gancho instigante em CAIXA ALTA (ex: "CATETERISMO OU CIRURGIA ABERTA?"). NUNCA use "Você sabia?".
  - subtitulo: Frase magnética que gera curiosidade médica real em no máximo 1 linha (ou "" se o título já for autoexplicativo).
  - palavra_destaque: Opcional, termo principal de impacto (ou deixe "").
  - dica_visual: Descrição da cena editorial ou ilustração anatômica vetorial sutil no fundo.

- Slides 2 a ${numSlides - 1} (Conteúdo/Comparativos/Desenvolvimento):
  - subtitulo: "" (RIGOROSAMENTE VAZIO nos slides 2 em diante para manter o 1/6 superior limpo e sem poluição).
  - Para slides comparativos (ex: técnica A vs técnica B): use estilo_design: "clinical_contrast_cards" ou "ui_card_tradutor", preenchendo:
    * tradutor_lado_a: Nome da Técnica A (ex: "VIA PERCUTÂNEA")
    * comparativo_lado_a_itens: [ "Um furinho na virilha", "Sem abrir o tórax", "Recuperação em poucos dias" ]
    * tradutor_lado_b: Nome da Técnica B (ex: "CIRURGIA ABERTA")
    * comparativo_lado_b_itens: [ "Incisão esternal", "Indicada para anatomias complexas", "Padrão ouro em casos específicos" ]
  - Para slides educativos e alertas: texto fluido dividido em tópicos curtos com bullets.

- Slide ${numSlides} (CTA Final):
  - tipo: "CTA Final"
  - estilo_design: "${layoutFavorito}"
  - titulo: Chamada ética e acolhedora em CAIXA ALTA (ex: "O PRIMEIRO PASSO É PERDER O MEDO").
  - subtitulo: ""
  - texto: "Salve este post para consultar depois e compartilhe com quem precisa entender melhor essa escolha."
  - dica_visual: Assinatura médica discreta e ícones de salvar/compartilhar.

LEGENDA DO POST:
- Redija no Voice-DNA do médico (${persona.tom_de_voz}).
- Conecte a explicação clínica com acolhimento humano e, quando couber, reflexões em primeira pessoa sobre rotina e ciência médica.
- Sem jargões artificiais de IA. Quebras de parágrafo limpas.
- Assinatura: ${persona.nome} • ${persona.crm_rqe}.

Responda EXCLUSIVAMENTE em formato JSON com a seguinte estrutura:
{
  "tema": "${themeTitle}",
  "total_slides": ${numSlides},
  "slides": [
    {
      "numero": 1,
      "tipo": "Capa",
      "titulo": "TÍTULO DA CAPA EM CAIXA ALTA",
      "subtitulo": "Subtítulo instigante em 1 linha",
      "estilo_design": "${layoutFavorito}",
      "palavra_destaque": "",
      "tarja_texto": "",
      "dica_visual": "Ilustração anatômica vetorial de coração em linha branca sutil no fundo roxo"
    },
    {
      "numero": 2,
      "tipo": "Conteúdo",
      "titulo": "TÍTULO DO CONTEÚDO",
      "subtitulo": "",
      "texto": "Explicação acolhedora e direta...",
      "pontos": ["Ponto 1", "Ponto 2"],
      "estilo_design": "${layoutFavorito}",
      "dica_visual": "Textura sutil de fundo"
    }
  ],
  "legenda": "Texto completo da legenda com quebras de linha...",
  "hashtags": ["#especialidade", "#medicinahumanizada", "#prevencao", "#qualidadedevida"]
}
`.trim();
}

