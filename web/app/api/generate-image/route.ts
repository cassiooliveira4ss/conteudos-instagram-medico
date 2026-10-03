import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { callGemini } from '@/lib/gemini';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const promptManual: string = body.prompt || '';
    const tema: string = body.tema || 'Cardiologia e Saúde Preventiva';
    const titulo: string = body.titulo || '';
    const subtitulo: string = body.subtitulo || '';
    const texto: string = body.texto || '';
    const tipoSlide: string = body.tipoSlide || 'Capa';
    const estiloVisual: string = body.estiloVisual || 'foto_editorial'; // foto_editorial | desenho_anatomico | figura_cientifica | esboco_minimalista
    const customApiKey: string = body.apiKey || '';

    const apiKey = customApiKey || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;

    if (!apiKey || apiKey === 'sua_chave_gemini_aqui') {
      return NextResponse.json(
        { success: false, error: 'Chave de API do Gemini não configurada.' },
        { status: 400 }
      );
    }

    // 1. DIRETRIZES DE ESTILO VISUAL SELECIONADO PELO MÉDICO
    const styleDescriptions: Record<string, string> = {
      foto_editorial:
        'Authentic 35mm film photography, cinematic natural lighting, organic textures, high-end editorial aesthetics (Kinfolk/Cereal), negative space, candid and authentic, no CGI, no text, no letters, no watermark.',
      desenho_anatomico:
        'Fine-line medical anatomical illustration, elegant Leonardo da Vinci sketchbook drawing, minimalist copperplate engraving with precise anatomical lines, scientific and noble, isolated on clean solid dark minimalist background, no text, no letters.',
      figura_cientifica:
        '3D scientific clinical medical visualization, diagnostic imaging scan, translucent luminescent anatomy, clean high-tech medical laboratory background, cinematic clarity, no text, no letters.',
      esboco_minimalista:
        'Minimalist continuous line art sketch, modern anatomical and cardiology concept, single fluid stroke illustration, high contrast on rich dark background, sophisticated negative space, no text, no letters.',
    };

    const chosenStyleDescription = styleDescriptions[estiloVisual] || styleDescriptions.foto_editorial;

    // 2. CONVERSÃO E ENRIQUECIMENTO INTELIGENTE DO PROMPT COM GEMINI
    let contextualScenePrompt = '';

    if (promptManual && promptManual.trim().length > 0) {
      // 2A. O usuário digitou um pedido específico (ex: "quero um pote de creatina sendo aberto")
      // Usamos o Gemini para converter e enriquecer fielmente para uma descrição em inglês de alta fidelidade
      try {
        const translatePrompt = `You are a World-Class Art Director and Prompt Engineer for AI image generation (Nano Banana 2, FLUX, Midjourney).
The user requested this scene in Portuguese: "${promptManual.trim()}"
Selected Visual Style: "${estiloVisual}" (${chosenStyleDescription})
Carousel Post Context: "${tema} - ${titulo}"

Your task: Convert and enrich the user's specific request into ONE precise, vivid scene description in English (under 40 words).
CRITICAL RULES:
1. FAITHFULNESS & SUBJECT: Depict exactly what the user asked (e.g. surgeons operating, creatine powder tub, cardiologist, etc.).
2. LIGHTING & CLARITY: If "luz baixa" or low light is mentioned, describe dramatic cinematic chiaroscuro with warm, focused directional spotlighting (e.g. focused surgical overhead lamp illuminating the sterile field and hands), ensuring the subjects are sharp, clear and dignified, never a muddy dark room.
3. NO TEXT: Absolutely NO text, NO labels, NO words, NO letters anywhere in the image.
4. NO generic business suits, NO corporate office desks, NO laptop computers unless requested.
5. Output ONLY the English description in a single line without quotes or prefix.`;

        const aiPromptResult = await callGemini(translatePrompt, apiKey);
        if (aiPromptResult && aiPromptResult.trim().length > 5) {
          contextualScenePrompt = aiPromptResult.trim().replace(/^["']|["']$/g, '');
        } else {
          contextualScenePrompt = promptManual.trim();
        }
      } catch (err) {
        console.warn('Falha ao enriquecer prompt manual com Gemini:', err);
        contextualScenePrompt = promptManual.trim();
      }
    } else {
      // 2B. Se o usuário não digitou prompt, a IA analisa o tema do post para conceber a melhor cena
      try {
        const metaPrompt = `You are a World-Class Medical Art Director for cardiology, longevity, and clinical health publications.
Analyze the following Instagram carousel slide:
- Main Post Theme: "${tema}"
- Slide Title: "${titulo || tema}"
- Subtitle: "${subtitulo}"
- Slide Body Text: "${texto}"
- Slide Type: "${tipoSlide}"
- Target Visual Style: "${estiloVisual}" (${chosenStyleDescription})

Your goal: Conceive ONE specific, beautiful, visually compelling anatomical drawing or clinical scene in English that directly illustrates the CORE MEDICAL SUBJECT of this post.
Priority: ANATOMY and CLINICAL BIOLOGY (heart anatomy, coronary arteries, cardiac muscle fibers, cellular ATP/energy, blood vessels).
Examples:
- If about "Creatine & Heart / Creatina faz mal para o coração": A fine-line anatomical illustration of the human heart showing muscular cardiac chambers and energy micro-pathways, Da Vinci sketchbook style on a dark background.
- If about "Energy drinks & heart": A minimalist medical sketch of the heart conduction system with an elevated rhythm pulse line.
- If about "Catheterism vs Surgery": A delicate anatomical comparison drawing of coronary arteries and a miniature stent.
- If about "High Blood Pressure": A fine-line medical diagram of arterial vessel walls and healthy blood flow.

CRITICAL NEGATIVE CONSTRAINTS:
- Absolutely NO business suits, NO office workers, NO laptops, NO tablets, NO business graphs, NO generic corporate stock imagery.
- Absolutely NO text, NO labels, NO words, NO letters in the scene.
- Under 40 words.
- Return ONLY the English description in a single line without quotes or prefix.`;

        const aiPromptResult = await callGemini(metaPrompt, apiKey);
        if (aiPromptResult && aiPromptResult.trim().length > 10) {
          contextualScenePrompt = aiPromptResult.trim().replace(/^["']|["']$/g, '');
        }
      } catch (err) {
        console.warn('Falha ao sintetizar prompt visual com Gemini:', err);
        contextualScenePrompt = `${titulo || tema}, anatomical fine-line medical drawing, da vinci sketchbook`;
      }
    }

    // Se a requisição for apenas para sugerir a ideia visual sem gerar o arquivo binário:
    if (body.action === 'suggest_prompt') {
      return NextResponse.json({
        success: true,
        prompt: contextualScenePrompt,
        estiloVisual,
      });
    }

    const finalFullPrompt = `${contextualScenePrompt}, ${chosenStyleDescription}, professional composition, 4:5 vertical portrait aspect ratio, clean aesthetic background, no text, no letters, no watermark, no business suit, no office, 8k resolution`;

    // 3. TENTATIVA 1: GOOGLE NANO BANANA (GEMINI 3.1 FLASH IMAGE & IMAGEN 3 OFICIAL DO GOOGLE DEEPMIND)
    try {
      const ai = new GoogleGenAI({ apiKey });

      // 3A. Nano Banana 2 (Gemini 3.1 Flash Image) via generateContent
      try {
        const contentRes = await ai.models.generateContent({
          model: 'gemini-3.1-flash-image',
          contents: finalFullPrompt,
        });
        const parts = contentRes?.candidates?.[0]?.content?.parts || [];
        for (const p of parts) {
          if ((p as any).inlineData?.data) {
            return NextResponse.json({
              success: true,
              imageUrl: `data:${(p as any).inlineData.mimeType || 'image/jpeg'};base64,${(p as any).inlineData.data}`,
              promptUsado: contextualScenePrompt,
              estiloVisual,
              provider: `google_nano_banana_2 (gemini-3.1-flash-image)`,
            });
          }
        }
      } catch (gErr: any) {
        console.warn('Tentativa com Gemini 3.1 Flash Image (Nano Banana 2) falhou:', gErr?.message?.substring(0, 150));
      }

      // 3B. Imagen 3 via generateImages (se habilitado no projeto Vertex/AI Studio)
      try {
        const imgResponse = await ai.models.generateImages({
          model: 'imagen-3.0-generate-002',
          prompt: finalFullPrompt,
          config: {
            numberOfImages: 1,
            aspectRatio: '3:4',
            personGeneration: 'ALLOW_ADULT' as any,
          },
        });

        const imageBytes = imgResponse?.generatedImages?.[0]?.image?.imageBytes;
        if (imageBytes && imageBytes.length > 500) {
          return NextResponse.json({
            success: true,
            imageUrl: `data:image/jpeg;base64,${imageBytes}`,
            promptUsado: contextualScenePrompt,
            estiloVisual,
            provider: `google_nano_banana (imagen-3.0-generate-002)`,
          });
        }
      } catch (nanoErr: any) {
        console.warn('Tentativa com Imagen 3 falhou:', nanoErr?.message?.substring(0, 150));
      }
    } catch (googleClientErr) {
      console.warn('Erro ao inicializar cliente Google GenAI para geração de imagem:', googleClientErr);
    }

    // 4. TENTATIVA 2: MOTORES DE DIFUSÃO EM ALTA FIDELIDADE
    const fallbackModels = ['sana', 'flux', 'turbo'];

    for (const pollModel of fallbackModels) {
      try {
        const seed = Math.floor(Math.random() * 999999);
        const encodedPrompt = encodeURIComponent(finalFullPrompt);
        const pollinationsUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?model=${pollModel}&width=1080&height=1350&nologo=true&seed=${seed}`;

        const resPollinations = await fetch(pollinationsUrl, {
          headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
          signal: AbortSignal.timeout(20000),
        });

        if (resPollinations.ok) {
          const arrayBuf = await resPollinations.arrayBuffer();
          if (arrayBuf.byteLength > 2000) {
            const base64 = Buffer.from(arrayBuf).toString('base64');
            return NextResponse.json({
              success: true,
              imageUrl: `data:image/jpeg;base64,${base64}`,
              promptUsado: contextualScenePrompt,
              estiloVisual,
              provider: `${pollModel}_high_res`,
            });
          }
        }
      } catch (pollErr) {
        console.warn(`Tentativa com fallback (${pollModel}) falhou:`, pollErr);
      }
    }

    // 4. Se o usuário digitou um prompt manual específico e os motores falharam, retorna erro em vez de forçar vetor falso
    if (promptManual && promptManual.trim().length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'Os servidores de geração de imagem estão momentaneamente sobrecarregados. Por favor, tente novamente.',
          promptUsado: contextualScenePrompt,
        },
        { status: 503 }
      );
    }

    // 5. TENTATIVA 3: FALLBACK EM VETOR ANATÔMICO NOBRE (Apenas se a IA externa estiver totalmente inacessível)
    const temaLower = (tema + ' ' + titulo + ' ' + contextualScenePrompt).toLowerCase();
    let vectorId = 'coracao_anatomico';

    if (temaLower.includes('creatina') || temaLower.includes('suplement') || temaLower.includes('músculo') || temaLower.includes('musculo') || temaLower.includes('força')) {
      vectorId = 'suplemento_musculo';
    } else if (temaLower.includes('artéria') || temaLower.includes('arteria') || temaLower.includes('vaso') || temaLower.includes('coronár') || temaLower.includes('entup') || temaLower.includes('cateterismo')) {
      vectorId = 'vasos_coronarias';
    } else if (temaLower.includes('ritmo') || temaLower.includes('arritmia') || temaLower.includes('ecg') || temaLower.includes('batimento') || temaLower.includes('palpita')) {
      vectorId = 'ecg_ritmo';
    } else if (temaLower.includes('energia') || temaLower.includes('célula') || temaLower.includes('mitocôndria') || temaLower.includes('atp') || temaLower.includes('metabol')) {
      vectorId = 'celula_mitocondria';
    } else if (temaLower.includes('exame') || temaLower.includes('consulta') || temaLower.includes('avaliação') || temaLower.includes('estetoscópio')) {
      vectorId = 'estetoscopio_clinico';
    }

    return NextResponse.json({
      success: true,
      vectorId,
      isFallback: true,
      promptUsado: contextualScenePrompt,
      estiloVisual: 'desenho_anatomico',
      provider: 'anatomical_vector',
    });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : 'Erro ao gerar ilustração médica';
    console.error('Erro na rota de imagem:', error);
    return NextResponse.json({ success: false, error: errMessage }, { status: 500 });
  }
}
