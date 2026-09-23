import { NextRequest, NextResponse } from 'next/server';
import { callGemini, cleanJsonText } from '@/lib/gemini';
import { buildTrendsPrompt } from '@/lib/prompts';
import { DoctorPersona, PautaItem } from '@/lib/types';
import { DEFAULT_DOCTOR_PERSONA } from '@/lib/constants';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const persona: DoctorPersona = body.persona || DEFAULT_DOCTOR_PERSONA;
    const mesContext: string = body.mesContext || 'este mês';
    const recentTopics: string[] = Array.isArray(body.recentTopics) ? body.recentTopics : [];
    const customApiKey: string = body.apiKey || '';

    const prompt = buildTrendsPrompt(persona, mesContext, recentTopics);
    const rawResult = await callGemini(prompt, customApiKey);
    const jsonStr = cleanJsonText(rawResult);

    try {
      const parsed = JSON.parse(jsonStr);
      const pautas: PautaItem[] = (Array.isArray(parsed) ? parsed : []).map((p: any, idx: number) => ({
        id: p.id || `pauta_${Date.now()}_${idx + 1}`,
        titulo: p.titulo || `Pauta ${idx + 1}`,
        pilar: p.pilar || 'Educativo',
        por_que_engaja: p.por_que_engaja || '',
        resumo_angulo: p.resumo_angulo || '',
        especialidade: persona.especialidade,
        persona_id: persona.id,
        objetivo_metrica: p.objetivo_metrica || 'consciencia',
        status: 'sugerida',
        designada_kanban: false,
        created_at: new Date().toISOString(),
      }));
      return NextResponse.json({ success: true, pautas });
    } catch (parseErr) {
      console.error('Erro no parse JSON de pautas:', parseErr, jsonStr);
      // Fallback gracioso alinhado com o médico
      return NextResponse.json({
        success: true,
        pautas: [
          {
            id: `pauta_${Date.now()}_1`,
            titulo: `${persona.subespecialidade || persona.especialidade}: Sinais Sutis que Não Esperam a Dor`,
            pilar: 'Alerta Clínico',
            por_que_engaja: 'Identificação imediata de sintomas negligenciados no cotidiano.',
            resumo_angulo: `Explicação clara sobre prevenção e sinais precoces em ${persona.especialidade}.`,
            especialidade: persona.especialidade,
            persona_id: persona.id,
            status: 'sugerida',
            designada_kanban: false,
            created_at: new Date().toISOString(),
          },
          {
            id: `pauta_${Date.now()}_2`,
            titulo: 'Mitos Populares vs Evidência Médica: O que Realmente Funciona',
            pilar: 'Mito vs Verdade',
            por_que_engaja: 'Quebra de crenças populares com autoridade técnica serena.',
            resumo_angulo: 'Esclarecer orientações comuns sem respaldo científico com tom acolhedor.',
            especialidade: persona.especialidade,
            persona_id: persona.id,
            status: 'sugerida',
            designada_kanban: false,
            created_at: new Date().toISOString(),
          },
        ],
      });
    }
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : 'Erro desconhecido ao gerar pautas';
    return NextResponse.json({ success: false, error: errMessage }, { status: 500 });
  }
}
