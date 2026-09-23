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
        'Authentic 35mm film editorial photography, cinematic natural lighting, real textures, high-end lifestyle magazine aesthetic (Kinfolk/Cereal), negative space for text overlays, candid and human, no CGI, no text.',
      desenho_anatomico:
        'Fine-line medical anatomical illustration and sketchbook drawing, elegant Leonardo da Vinci precision, minimalist copperplate engraving or delicate watercolor wash, deep indigo and lavender background accents, scientific and noble, no text.',
      figura_cientifica:
        '3D scientific clinical visualization, diagnostic imaging scan (CT/Angio/MRI aesthetic), translucent luminescent anatomy, glowing coronary arteries, clean high-tech medical laboratory background, cinematic clarity, no text.',
      esboco_minimalista:
        'Minimalist continuous line art sketch, modern abstract medical concept, single fluid stroke illustration, high contrast on rich dark background, sophisticated negative space, no text.',
    };

    const chosenStyleDescription = styleDescriptions[estiloVisual] || styleDescriptions.foto_editorial;

    // 2. IA ANALISA O CONTEÚDO REAL DO POST PARA CRIAR UM PROMPT VISUAL HIPER-CONECTADO
    let contextualScenePrompt = promptManual.trim();

    // Se o usuário não digitou um prompt manual ou pediu para a IA gerar:
    if (!contextualScenePrompt || contextualScenePrompt.length < 15) {
      try {
        const metaPrompt = `You are a World-Class Art Director for high-end medical and lifestyle publications.
Analyze the following Instagram carousel slide:
- Main Post Theme: "${tema}"
- Slide Title: "${titulo || tema}"
- Subtitle: "${subtitulo}"
- Slide Body Text: "${texto}"
- Slide Type: "${tipoSlide}"
- Target Visual Style: "${estiloVisual}" (${chosenStyleDescription})

Your goal: Conceive ONE specific, beautiful, visually compelling scene in English that directly illustrates the CORE SUBJECT MATTER of this post.
Examples:
- If about "Energy drinks & heart": A sleek cold aluminum energy drink can with condensation droplets sitting on a dark gym wooden bench beside athletic running shoes and a smartwatch displaying heart rate.
- If about "Catheterism vs Surgery": A fine-line medical illustration comparing a minimal arterial stent catheter with a delicate coronary anatomy drawing.
- If about "High Blood Pressure": A morning coffee cup beside an elegant digital blood pressure monitor on a sunlit oak table.
- If about "Calcium Score / Angio-CT": A luminous 3D diagnostic reconstruction of coronary arteries with subtle calcium density visualization.

RULES:
1. Under 45 words.
2. Concrete real objects or anatomical elements matching the topic.
3. Absolutely NO text, NO labels, NO words, NO letters in the scene.
4. Return ONLY the English description in a single line without quotes or prefix.`;

        const aiPromptResult = await callGemini(metaPrompt, apiKey);
        if (aiPromptResult && aiPromptResult.trim().length > 10) {
          contextualScenePrompt = aiPromptResult.trim().replace(/^["']|["']$/g, '');
        }
      } catch (err) {
        console.warn('Falha ao sintetizar prompt visual com Gemini:', err);
        contextualScenePrompt = `${titulo || tema}, ${chosenStyleDescription}`;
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

    const finalFullPrompt = `${contextualScenePrompt}, ${chosenStyleDescription}, 4:5 vertical portrait aspect ratio, professional composition, no text, no letters, no watermark, 8k resolution`;

    // 3. TENTATIVA 1: NANO BANANA / GEMINI IMAGE MODELS (se disponível no tier da chave)
    const ai = new GoogleGenAI({ apiKey });
    const geminiImageModels = ['nano-banana-pro-preview', 'gemini-2.5-flash-image', 'gemini-3-pro-image'];

    for (const model of geminiImageModels) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: [{ parts: [{ text: finalFullPrompt }] }],
        });

        if (response && response.candidates && response.candidates[0]?.content?.parts) {
          for (const part of response.candidates[0].content.parts) {
            // Verifica se retornou inlineData com imagem
            const inline = (part as { inlineData?: { mimeType: string; data: string } }).inlineData;
            if (inline && inline.data) {
              return NextResponse.json({
                success: true,
                imageUrl: `data:${inline.mimeType || 'image/jpeg'};base64,${inline.data}`,
                promptUsado: contextualScenePrompt,
                estiloVisual,
                provider: 'gemini_image',
              });
            }
          }
        }
      } catch {
        // Se der 429 ou erro de quota no Gemini Image, continua para o motor FLUX
      }
    }

    // 4. TENTATIVA 2: MOTOR POLLINATIONS (FLUX.1 / SDXL EM ALTA DEFINIÇÃO 1080x1350)
    try {
      const seed = Math.floor(Math.random() * 999999);
      const encodedPrompt = encodeURIComponent(finalFullPrompt);
      const pollinationsUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=1080&height=1350&nologo=true&seed=${seed}`;

      const resPollinations = await fetch(pollinationsUrl, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
        // Timeout de 15 segundos
        signal: AbortSignal.timeout(15000),
      });

      if (resPollinations.ok) {
        const arrayBuf = await resPollinations.arrayBuffer();
        if (arrayBuf.byteLength > 1000) {
          const base64 = Buffer.from(arrayBuf).toString('base64');
          return NextResponse.json({
            success: true,
            imageUrl: `data:image/jpeg;base64,${base64}`,
            promptUsado: contextualScenePrompt,
            estiloVisual,
            provider: 'pollinations_flux',
          });
        }
      }
    } catch (pollErr) {
      console.warn('Tentativa com Pollinations falhou:', pollErr);
    }

    // 5. TENTATIVA 3: FALLBACK CONTEXTUAL DINÂMICO (Baseado estritamente nas palavras-chave do tema)
    // Extrai palavras-chave do tema para nunca trazer fotos cirúrgicas desconexas
    const temaLower = (tema + ' ' + titulo).toLowerCase();
    let dynamicPhotoUrl = 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=1080&q=80';

    if (temaLower.includes('energético') || temaLower.includes('cafeína') || temaLower.includes('treino') || temaLower.includes('crossfit') || temaLower.includes('exercício')) {
      dynamicPhotoUrl = 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=1080&q=80'; // Treino / garrafa / batimento
    } else if (temaLower.includes('café') || temaLower.includes('cafe')) {
      dynamicPhotoUrl = 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1080&q=80'; // Xícara de café elegante
    } else if (temaLower.includes('pressão') || temaLower.includes('hipertensão') || temaLower.includes('escore') || temaLower.includes('tomografia') || temaLower.includes('coração') || temaLower.includes('cateterismo')) {
      dynamicPhotoUrl = 'https://images.unsplash.com/photo-1628348068343-c6a848d2b6dd?auto=format&fit=crop&w=1080&q=80'; // Anatomia cardiológica / estetoscópio / diagnóstico
    } else if (temaLower.includes('sono') || temaLower.includes('dormir') || temaLower.includes('apneia') || temaLower.includes('noite')) {
      dynamicPhotoUrl = 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=1080&q=80'; // Quarto sereno / sono / descanso
    } else if (temaLower.includes('remédio') || temaLower.includes('farmácia') || temaLower.includes('medicamento')) {
      dynamicPhotoUrl = 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=1080&q=80'; // Medicamentos / comprimidos de farmácia
    } else {
      dynamicPhotoUrl = 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1080&q=80'; // Consultório médico acolhedor contemporâneo
    }

    return NextResponse.json({
      success: true,
      imageUrl: dynamicPhotoUrl,
      isFallback: true,
      promptUsado: contextualScenePrompt,
      estiloVisual,
      provider: 'unsplash_contextual',
    });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : 'Erro ao gerar fotografia editorial com IA';
    console.error('Erro na rota de imagem:', error);
    return NextResponse.json({ success: false, error: errMessage }, { status: 500 });
  }
}
