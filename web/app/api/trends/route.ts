import { NextRequest, NextResponse } from 'next/server';
import { callGemini, cleanJsonText } from '@/lib/gemini';
import { buildTrendsPrompt } from '@/lib/prompts';
import { DoctorPersona, PautaItem } from '@/lib/types';
import { DEFAULT_DOCTOR_PERSONA } from '@/lib/constants';

function generateFallbackPautas(persona: DoctorPersona, mesContext: string): PautaItem[] {
  const esp = persona.especialidade || 'Cardiologia';
  const sub = persona.subespecialidade || 'Saúde Preventiva e Longevidade';
  const now = Date.now();

  return [
    {
      id: `pauta_${now}_1`,
      titulo: `${esp}: Os 3 Sinais Sutis que Não Esperam a Dor`,
      pilar: 'Alerta Clínico',
      por_que_engaja: 'Gera identificação instantânea de sintomas rotineiros frequentemente ignorados.',
      resumo_angulo: `Explicar com serenidade médica como alterações silenciosas em ${esp} podem ser detectadas precocemente antes de qualquer evento agudo.`,
      especialidade: esp,
      persona_id: persona.id,
      objetivo_metrica: 'consciencia',
      status: 'sugerida',
      designada_kanban: false,
      created_at: new Date().toISOString(),
    },
    {
      id: `pauta_${now}_2`,
      titulo: 'Mitos Populares vs Evidência Clínica: O Que a Ciência Realmente Comprova',
      pilar: 'Mito vs Verdade',
      por_que_engaja: 'Quebra crenças populares com autoridade técnica e tom acolhedor.',
      resumo_angulo: `Desmistificar condutas e crendices comuns sobre ${sub}, trazendo dados de diretrizes médicas com clareza.`,
      especialidade: esp,
      persona_id: persona.id,
      objetivo_metrica: 'quebra_mito',
      status: 'sugerida',
      designada_kanban: false,
      created_at: new Date().toISOString(),
    },
    {
      id: `pauta_${now}_3`,
      titulo: 'Exames de Rotina: Como Interpretar os Laudos Além dos Números',
      pilar: 'Educativo',
      por_que_engaja: 'Capacita o paciente a compreender seus exames sem gerar ansiedade infundada.',
      resumo_angulo: 'Traduzir termos laboratoriais complexos em orientação prática para a tomada de decisão no consultório.',
      especialidade: esp,
      persona_id: persona.id,
      objetivo_metrica: 'autoridade',
      status: 'sugerida',
      designada_kanban: false,
      created_at: new Date().toISOString(),
    },
    {
      id: `pauta_${now}_4`,
      titulo: 'A Janela de Oportunidade: Por Que Anteceder o Risco Vale Mais Que o Remédio',
      pilar: 'Prevenção',
      por_que_engaja: 'Posicionamento claro em medicina de valor e longevidade ativa.',
      resumo_angulo: `Apresentar a prevenção primária em ${esp} como um investimento contínuo, focado em anos de vida com autonomia.`,
      especialidade: esp,
      persona_id: persona.id,
      objetivo_metrica: 'autoridade',
      status: 'sugerida',
      designada_kanban: false,
      created_at: new Date().toISOString(),
    },
    {
      id: `pauta_${now}_5`,
      titulo: `Rotina & Foco em ${mesContext}: Pequenos Ajustes Diários com Grande Impacto`,
      pilar: 'Estilo de Vida',
      por_que_engaja: 'Dicas práticas aplicáveis na mesma semana pelo seguidor.',
      resumo_angulo: 'Conectar sono, hidratação e manejo do estresse diretamente à saúde e proteção do organismo.',
      especialidade: esp,
      persona_id: persona.id,
      objetivo_metrica: 'conversao',
      status: 'sugerida',
      designada_kanban: false,
      created_at: new Date().toISOString(),
    },
    {
      id: `pauta_${now}_6`,
      titulo: 'O Que a Prática Clínica Diária Me Ensinou Sobre Ouvir o Paciente',
      pilar: 'Bastidores/Humanizado',
      por_que_engaja: 'Humaniza a figura médica e fortalece a conexão emocional com futuros pacientes.',
      resumo_angulo: 'Reflexão autêntica sobre a escuta clínica qualificada e o impacto da empatia no prognóstico dos pacientes.',
      especialidade: esp,
      persona_id: persona.id,
      objetivo_metrica: 'humanizacao',
      status: 'sugerida',
      designada_kanban: false,
      created_at: new Date().toISOString(),
    },
  ];
}

export async function POST(req: NextRequest) {
  let persona: DoctorPersona = DEFAULT_DOCTOR_PERSONA;
  let mesContext = 'este mês';

  try {
    const body = await req.json();
    persona = body.persona || DEFAULT_DOCTOR_PERSONA;
    mesContext = body.mesContext || 'este mês';
    const recentTopics: string[] = Array.isArray(body.recentTopics) ? body.recentTopics : [];
    const customApiKey: string = body.apiKey || '';

    const prompt = buildTrendsPrompt(persona, mesContext, recentTopics);

    let rawResult = '';
    try {
      rawResult = await callGemini(prompt, customApiKey);
    } catch (geminiErr) {
      console.warn('Falha na chamada direta do Gemini, utilizando pautas calibradas por perfil:', geminiErr);
      return NextResponse.json({
        success: true,
        pautas: generateFallbackPautas(persona, mesContext),
        isFallback: true,
      });
    }

    const jsonStr = cleanJsonText(rawResult);

    try {
      const parsed = JSON.parse(jsonStr);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const pautas: PautaItem[] = parsed.map((p: any, idx: number) => ({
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
      }
    } catch (parseErr) {
      console.warn('Erro no parse JSON de pautas do Gemini, utilizando pautas calibradas:', parseErr);
    }

    return NextResponse.json({
      success: true,
      pautas: generateFallbackPautas(persona, mesContext),
      isFallback: true,
    });
  } catch (error: unknown) {
    console.error('Erro global na rota de pautas:', error);
    return NextResponse.json({
      success: true,
      pautas: generateFallbackPautas(persona, mesContext),
      isFallback: true,
    });
  }
}
