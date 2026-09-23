import { NextRequest, NextResponse } from 'next/server';
import { callGeminiMultimodal, cleanJsonText, ImagePartInput } from '@/lib/gemini';
import { BrandbookData, VoiceDnaData } from '@/lib/types';

export const maxDuration = 60; // 60 segundos para processamento multimodal

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { images = [], links = [], doctorInfo = {}, notes = '' } = body;

    const imageParts: ImagePartInput[] = [];
    for (const img of images) {
      if (img.base64 && img.mimeType) {
        // Remover prefixo data:image/...;base64, se existir
        const rawBase64 = img.base64.includes(',') ? img.base64.split(',')[1] : img.base64;
        imageParts.push({
          inlineData: {
            mimeType: img.mimeType,
            data: rawBase64,
          },
        });
      }
    }

    const linksText = links.length > 0 ? `\nLinks de referência informados: ${links.join(', ')}` : '';
    const notesText = notes ? `\nObservações do usuário sobre a estética desejada: "${notes}"` : '';

    const prompt = `
Você é um Diretor de Arte Sênior e Estrategista Chefe de Branding Médico de luxo para o Instagram.
Sua missão é realizar uma ANÁLISE FORENSE PROFUNDA das referências visuais e textuais anexadas para o profissional:
- Médico(a): ${doctorInfo.nome || 'Profissional da Saúde'}
- Especialidade: ${doctorInfo.especialidade || 'Medicina'}
- Subespecialidade/Foco: ${doctorInfo.subespecialidade || 'Geral'}
- Handle: ${doctorInfo.handle_instagram || '@medico'}
${linksText}
${notesText}

METODOLOGIA FORENSE EM 4 PILARES OBRIGATÓRIOS:

1. PALETA DE CORES E TRATAMENTO VISUAL:
   - Avalie se a identidade é DARK MODE (Fundo Escuro, ex: Roxo Azulado/Índigo Profundo #28234B/#362C5B) ou LIGHT MODE (Fundo Claro).
   - Identifique a presença de DEGRADÊS (vertical ou radial em tons da cor dominante para dar profundidade).
   - Identifique SOBREPOSIÇÃO FOTOGRÁFICA (Color Overlay / Duotone / Monocromático): As fotos de fundo aparecem com filtro monocromático escuro para reduzir o contraste e permitir leitura com texto 100% branco?
   - Defina a cor exata do texto (se fundo escuro, texto 100% branco #FFFFFF para contraste cirúrgico).

2. TIPOGRAFIA E HIERARQUIA:
   - Família tipográfica: Identifique se é "geometric_sans" (tipo Montserrat, Poppins, Proxima Nova), "modern_sans", "editorial_serif" ou "bold_impact".
   - Títulos e Ganchos: Avalie se são em CAIXA ALTA (ALL CAPS) com entrelinha compacta e grande proporção visual (ocupando os 40% superiores da lâmina).
   - Subtítulos e Corpo: Caixas de 1 a 3 linhas espaçadas, frases curtas de fácil absorção no feed.

3. ELEMENTOS GRÁFICOS E DIAGRAMAÇÃO:
   - Ilustrações Anatômicas em Linha: Avalie se há uso de ilustrações vetoriais médicas em traço fino vazado (ex: coração, costelas, vasos, órgãos) servindo como textura de fundo sutil sem poluir o texto.
   - Cards e Molduras: Caixas retangulares com cantos arredondados e bordas finas brancas para comparativos ("Via Percutânea" vs "Cirurgia Aberta") ou destaques.
   - Bullets: Marcadores pontuais em círculo vazado (◦) ou bullets clássicos brancos.
   - Branding & Topo Limpo: Ausência de logotipo ou arroba repetitivo em todas as páginas. Proibido poluir o 1/6 superior com tags de tipo de conteúdo ou excesso de textos decorativos no topo (estética clean, minimalista e respirável).
   - Estilo de Layout Favorito: Escolha entre "clinical_contrast_cards" (Dra. Marcela / Fundo Índigo / Cards brancos / Textura anatômica), "editorial_stamp", "ui_card_tradutor", "pop_tarja" ou "magazine_minimal".

4. TOM DE VOZ E ABORDAGEM TEXTUAL (VOICE-DNA):
   - Tradução da complexidade: Termos acolhedores que substituem jargões intimidadores (ex: "um furinho na virilha", "não é motivo de pavor").
   - Empatia com a história do paciente: Reconhecimento do histórico cirúrgico prévio ("trauma da infância", "medo de novas cirurgias").
   - Clareza comparativa: Equilíbrio ético ao comparar procedimentos sem demonizar cirurgias tradicionais.
   - Primeira pessoa reflexiva: Escrita íntima ("minha forma de ver a vida", "para mim, treino é...").
   - Ponte com a ciência: Conexões entre hábitos pessoais e conceitos biológicos (neuroplasticidade, cortisol, ocitocina).
   - CTAs utilitárias: Desmistificação e compartilhamento ("Salve para consultar e compartilhe com quem precisa perder o medo...").

RETORNE EXCLUSIVAMENTE UM JSON VÁLIDO com a seguinte estrutura:
{
  "brandbook": {
    "paleta": {
      "id": "custom-extracted",
      "nome": "Nome Descritivo da Paleta (Ex: Deep Indigo Clinical ou Warm Sand Minimal)",
      "bgDark": true,
      "bgPrimary": "#28234B",
      "bgSecondary": "#362C5B",
      "bgCard": "#362C5B",
      "bgGradientType": "vertical",
      "photoOverlayMode": "duotone",
      "photoOverlayColor": "#28234B",
      "accentPrimary": "#554C82",
      "accentSecondary": "#A594F9",
      "textPrimary": "#FFFFFF",
      "textSecondary": "#E2E8F0",
      "borderColor": "rgba(255, 255, 255, 0.25)"
    },
    "estilo_tipografico": "geometric_sans",
    "caixa_titulo": "all_caps",
    "proporcao_titulo": "hero_top_40",
    "estilo_layout_favorito": "clinical_contrast_cards",
    "densidade_texto": "conciso",
    "elementos_visuais": ["ilustracao_anatomica_linha", "cards_borda_fina_branca", "degrade_vertical", "overlay_duotone", "bullets_circulo_vazado"],
    "elementos_avancados": {
      "ilustracao_anatomica": "coracao_vasos",
      "moldura_cards": "borda_fina_branca",
      "estilo_bullets": "circulo_vazado",
      "exibir_logo_fixo": false
    }
  },
  "voice_dna": {
    "grau_formalidade": 2,
    "vocabulario_chave": ["um furinho na virilha", "não é motivo de pavor", "qualidade de vida", "via percutânea"],
    "palavras_proibidas": ["Descubra o segredo", "Você sabia?", "O milagre", "Arraste para o lado para se surpreender", "No post de hoje"],
    "gatilhos_humanizacao": ["falar da infância e traumas cirúrgicos prévios", "primeira pessoa reflexiva e íntima", "conectar treino e livros a neurobiologia"],
    "traducao_complexidade": ["Substituir jargões por metáforas acolhedoras como 'um furinho na virilha'"],
    "empatia_historico": ["Reconhecer traumas infantis de cirurgia e validar o medo antes de explicar a solução"],
    "clareza_comparativa": "Comparação justa entre técnicas sem sensacionalismo ou demonização",
    "escrita_primeira_pessoa": true,
    "ponte_ciencia_habitos": ["Para mim, treino é manejo de cortisol e estímulo de neuroplasticidade"],
    "padrao_cta": "Salve para consultar quando bater a dúvida e compartilhe com quem precisa perder o medo de cuidar do coração.",
    "bio_estrategica": "Comunicação médica de alta autoridade científica com acolhimento humanizado em primeira pessoa."
  }
}
`;

    let rawText: string;
    if (imageParts.length > 0) {
      rawText = await callGeminiMultimodal(prompt, imageParts);
    } else {
      // Se não enviou imagens, usa o modelo de texto com base nas notas e especialidade
      const { callGemini } = await import('@/lib/gemini');
      rawText = await callGemini(prompt);
    }

    const cleaned = cleanJsonText(rawText);
    const parsed = JSON.parse(cleaned);

    return NextResponse.json({
      success: true,
      brandbook: parsed.brandbook as BrandbookData,
      voice_dna: parsed.voice_dna as VoiceDnaData,
    });
  } catch (err: any) {
    console.error('Erro na análise de referências com Gemini:', err);
    return NextResponse.json(
      {
        success: false,
        error: err.message || 'Erro ao processar referências com IA.',
      },
      { status: 500 }
    );
  }
}
