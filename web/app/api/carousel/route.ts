import { NextRequest, NextResponse } from 'next/server';
import { callGemini, cleanJsonText } from '@/lib/gemini';
import { buildCarouselPrompt } from '@/lib/prompts';
import { CarouselPost, DoctorPersona, SlideItem } from '@/lib/types';
import { COLOR_PRESETS, DEFAULT_DOCTOR_PERSONA } from '@/lib/constants';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const persona: DoctorPersona = body.persona || DEFAULT_DOCTOR_PERSONA;
    const themeTitle: string = body.tema || 'Prevenção Cardiovascular';
    const themeAngle: string = body.angulo || '';
    const numSlides: number = Number(body.total_slides) || 6;
    const customApiKey: string = body.apiKey || '';

    // Paleta: Prioriza rigorosamente a paleta do Brandbook extraído ou enviada na requisição
    const incomingPalette = body.paleta || persona.brandbook?.paleta;
    const paletaId: string = body.paletaId || persona.paleta_padrao_id || incomingPalette?.id;

    let selectedPalette = incomingPalette && incomingPalette.bgPrimary && incomingPalette.accentPrimary
      ? incomingPalette
      : (COLOR_PRESETS.find((p) => p.id === paletaId) || COLOR_PRESETS[0]);

    const layoutFavorito = persona.brandbook?.estilo_layout_favorito || 'editorial_stamp';

    const prompt = buildCarouselPrompt(persona, themeTitle, themeAngle, numSlides);
    let rawResult = '';
    try {
      rawResult = await callGemini(prompt, customApiKey);
    } catch (geminiErr) {
      console.warn('Falha na chamada do Gemini para carrossel, utilizando carrossel estruturado:', geminiErr);
    }
    const jsonStr = rawResult ? cleanJsonText(rawResult) : '';

    try {
      if (!jsonStr) throw new Error('Resultado vazio da IA');
      const parsed = JSON.parse(jsonStr);
      const slides: SlideItem[] = (parsed.slides || []).map((s: Partial<SlideItem>, idx: number) => ({
        id: `slide_${idx + 1}_${Date.now()}`,
        numero: s.numero || idx + 1,
        tipo: s.tipo || (idx === 0 ? 'Capa' : idx === numSlides - 1 ? 'CTA Final' : 'Conteúdo'),
        titulo: s.titulo || `Slide ${idx + 1}`,
        subtitulo: s.subtitulo || '',
        texto: s.texto || '',
        pontos: Array.isArray(s.pontos) ? s.pontos : [],
        dica_visual: s.dica_visual || '',
        estilo_design: s.estilo_design || layoutFavorito,
        tarja_texto: s.tarja_texto || '',
        palavra_destaque: s.palavra_destaque || '',
        tradutor_lado_a: s.tradutor_lado_a || '',
        tradutor_lado_b: s.tradutor_lado_b || '',
        comparativo_lado_a_itens: Array.isArray(s.comparativo_lado_a_itens) ? s.comparativo_lado_a_itens : undefined,
        comparativo_lado_b_itens: Array.isArray(s.comparativo_lado_b_itens) ? s.comparativo_lado_b_itens : undefined,
        anatomical_texture: s.anatomical_texture !== undefined ? s.anatomical_texture : true,
      }));

      const carouselPost: CarouselPost = {
        id: `carrossel_${Date.now()}`,
        persona_id: persona.id,
        tema: parsed.tema || themeTitle,
        angulo: themeAngle,
        especialidade: persona.especialidade,
        total_slides: slides.length,
        slides,
        legenda: parsed.legenda || '',
        hashtags: Array.isArray(parsed.hashtags) ? parsed.hashtags : ['#saude', '#medicina', '#prevencao'],
        paleta: selectedPalette,
        status_kanban: 'fazendo',
        created_at: new Date().toISOString(),
      };


      return NextResponse.json({ success: true, carrossel: carouselPost });
    } catch (parseErr) {
      console.error('Erro no parse JSON de carrossel:', parseErr, jsonStr);
      // Fallback gracioso estruturado
      const fallbackPost: CarouselPost = {
        id: `carrossel_${Date.now()}`,
        tema: themeTitle,
        angulo: themeAngle,
        especialidade: persona.especialidade,
        total_slides: 6,
        slides: [
          {
            id: 's1',
            numero: 1,
            tipo: 'Capa',
            titulo: themeTitle,
            subtitulo: 'O que você precisa saber para proteger sua saúde hoje.',
            dica_visual: 'Destaque visual minimalista e impactante',
          },
          {
            id: 's2',
            numero: 2,
            tipo: 'Conteúdo',
            titulo: 'O Perigo Invisível',
            texto: 'Muitas condições de saúde agem silenciosamente por anos antes de darem qualquer sinal evidente.',
            pontos: ['Sem dor nas fases iniciais', 'Evolução gradual e contínua'],
            dica_visual: 'Card em destaque escuro',
          },
          {
            id: 's3',
            numero: 3,
            tipo: 'Conteúdo',
            titulo: 'O Que a Ciência Revela',
            texto: 'Pequenas escolhas diárias determinam até 80% do seu risco de complicações a longo prazo.',
            pontos: ['Sono de qualidade', 'Manejo do estresse diário'],
            dica_visual: 'Gráfico de impacto diário',
          },
          {
            id: 's4',
            numero: 4,
            tipo: 'Dica Prática',
            titulo: 'Como Agir a Partir de Hoje',
            texto: 'Você não precisa mudar tudo de uma vez. Comece pelo básico com constância.',
            pontos: ['Movimento diário regular', 'Check-up preventivo anual'],
            dica_visual: 'Ícones de hábitos saudáveis',
          },
          {
            id: 's5',
            numero: 5,
            tipo: 'Mito vs Verdade',
            titulo: 'Mito vs Verdade',
            texto: 'Mito: "Só preciso ir ao médico se sentir sintomas fortes."\nVerdade: A verdadeira prevenção ocorre quando você está bem!',
            dica_visual: 'Divisão comparativa',
          },
          {
            id: 's6',
            numero: 6,
            tipo: 'CTA Final',
            titulo: 'Cuidar de você é um compromisso diário',
            texto: 'Salve este conteúdo para lembrar dessas dicas e compartilhe com alguém especial.',
            dica_visual: 'Ícone de salvar e avião de compartilhar',
          },
        ],
        legenda: `Você já parou para refletir sobre ${themeTitle}?\n\nNa medicina preventiva, o maior aliado da longevidade é a informação clara e a constância nos hábitos.\n\nSalve este post para consultar sempre que precisar e compartilhe com sua família!\n\n${persona.nome}\n${persona.crm_rqe}`,
        hashtags: ['#cardiologia', '#saudecardiaca', '#medicinapreventiva', '#estilodevida', '#longevidade'],
        paleta: selectedPalette,
        created_at: new Date().toISOString(),
      };
      return NextResponse.json({ success: true, carrossel: fallbackPost });
    }
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : 'Erro ao gerar carrossel';
    return NextResponse.json({ success: false, error: errMessage }, { status: 500 });
  }
}
