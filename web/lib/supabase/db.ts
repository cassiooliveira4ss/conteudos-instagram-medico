import { supabase, isSupabaseConfigured } from './client';
import { CarouselPost, DoctorPersona, FeedbackItem, KanbanStatus, PautaItem } from '../types';
import { DEFAULT_DOCTOR_PERSONA, DRA_MARCELA_BENCHMARK_PERSONA } from '../constants';
import { idbGet, idbSet } from '../idb';

const LS_PERSONAS_LIST_KEY = 'med_personas_list_v2';
const LS_ACTIVE_PERSONA_ID_KEY = 'med_active_persona_id_v2';
const LS_PAUTAS_KEY = 'med_pautas_v1';
const LS_CARROSSELS_KEY = 'med_carrossels_v1';

// --- GESTÃO MULTI-PERSONAS MÉDICAS ---

export async function getDoctorPersonas(): Promise<DoctorPersona[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase.from('personas').select('*').order('created_at', { ascending: true });
      if (!error && data && data.length > 0) {
        return data.map((d) => ({
          id: d.id,
          nome: d.nome,
          crm_rqe: d.crm_rqe,
          especialidade: d.especialidade,
          subespecialidade: d.subespecialidade,
          handle_instagram: d.handle_instagram,
          tom_de_voz: d.tom_de_voz,
          diretrizes_eticas: d.diretrizes_eticas,
          paleta_padrao_id: d.paleta_padrao?.id || 'clean-clinical-white',
          brandbook: d.brandbook || undefined,
          voice_dna: d.voice_dna || undefined,
          referencias_visuais: d.referencias_visuais || [],
          exemplos_ouro: d.exemplos_ouro || [],
          restricoes_negativas: d.restricoes_negativas || [],
          contexto_operacional: d.contexto_operacional || undefined,
        }));
      }
    } catch (e) {
      console.warn('Erro ao carregar personas do Supabase:', e);
    }
  }

const RULE_CLEAN_TOP = 'Não acumular múltiplos elementos de texto, tags, badges ou rótulos no 1/6 superior dos posts. O topo deve ser limpo e minimalista, sem tags de tipo de conteúdo (como Conteúdo, Capa, Alerta) ou excesso de micro-textos no topo.';

function ensurePersonaRestrictions(p: DoctorPersona): DoctorPersona {
  const current = p.restricoes_negativas || [];
  const updated = { ...p };

  // Se for a Dra. Marcela, garante que o contexto operacional oficial atualizado esteja sempre presente
  if (
    (p.id === 'persona_dra_marcela' || p.nome?.toLowerCase().includes('marcela')) &&
    (!updated.contexto_operacional || !updated.contexto_operacional.includes('LOOPING'))
  ) {
    updated.contexto_operacional = DRA_MARCELA_BENCHMARK_PERSONA.contexto_operacional;
    if (updated.handle_instagram === '@dra.marcela') {
      updated.handle_instagram = '@dra_marceladevido';
    }
    if (updated.nome === 'Dra. Marcela') {
      updated.nome = 'Dra. Marcela Devido';
    }
    if (!updated.referencias_visuais || updated.referencias_visuais.length === 0) {
      updated.referencias_visuais = DRA_MARCELA_BENCHMARK_PERSONA.referencias_visuais;
    }
  }

  if (!current.some((r) => r.includes('1/6 superior'))) {
    updated.restricoes_negativas = [RULE_CLEAN_TOP, ...current];
  }
  return updated;
}

  // 1. Tenta carregar do IndexedDB (suporta grande volume de dados)
  if (typeof window !== 'undefined') {
    const idbData = await idbGet<DoctorPersona[]>(LS_PERSONAS_LIST_KEY);
    if (idbData && Array.isArray(idbData) && idbData.length > 0) {
      // Se tiver apenas o default, adiciona a Dra. Marcela para que o usuário possa transitar entre os perfis
      const hasMarcela = idbData.some((p) => p.id === 'persona_dra_marcela' || p.nome?.toLowerCase().includes('marcela'));
      let list = idbData.map(ensurePersonaRestrictions);
      if (!hasMarcela) {
        list = [...list, ensurePersonaRestrictions(DRA_MARCELA_BENCHMARK_PERSONA)];
        await idbSet(LS_PERSONAS_LIST_KEY, list);
      }
      return list;
    }

    // 2. Fallback para LocalStorage
    const local = localStorage.getItem(LS_PERSONAS_LIST_KEY);
    if (local) {
      try {
        const list = JSON.parse(local);
        if (Array.isArray(list) && list.length > 0) {
          const hasMarcela = list.some((p: DoctorPersona) => p.id === 'persona_dra_marcela' || p.nome?.toLowerCase().includes('marcela'));
          let enriched = list.map(ensurePersonaRestrictions);
          if (!hasMarcela) {
            enriched = [...enriched, ensurePersonaRestrictions(DRA_MARCELA_BENCHMARK_PERSONA)];
          }
          await idbSet(LS_PERSONAS_LIST_KEY, enriched);
          return enriched;
        }
      } catch (e) {
        console.error(e);
      }
    }
  }
  return [
    ensurePersonaRestrictions({ ...DEFAULT_DOCTOR_PERSONA, id: 'persona_default' }),
    ensurePersonaRestrictions(DRA_MARCELA_BENCHMARK_PERSONA),
  ];
}

export async function getActiveDoctorPersona(): Promise<DoctorPersona> {
  const personas = await getDoctorPersonas();
  if (typeof window !== 'undefined') {
    const idbActive = await idbGet<string>(LS_ACTIVE_PERSONA_ID_KEY);
    const activeId = idbActive || localStorage.getItem(LS_ACTIVE_PERSONA_ID_KEY);
    if (activeId) {
      const found = personas.find((p) => p.id === activeId);
      if (found) return found;
    }
  }
  return personas[0] || DEFAULT_DOCTOR_PERSONA;
}

export async function getDoctorPersona(): Promise<DoctorPersona> {
  return getActiveDoctorPersona();
}

export async function setActiveDoctorPersonaId(id: string): Promise<void> {
  if (typeof window !== 'undefined') {
    await idbSet(LS_ACTIVE_PERSONA_ID_KEY, id);
    try {
      localStorage.setItem(LS_ACTIVE_PERSONA_ID_KEY, id);
    } catch {
      // Ignora erro se quota excedida no LocalStorage
    }
  }
}

export async function saveDoctorPersona(persona: DoctorPersona): Promise<DoctorPersona> {
  const updatedPersona = {
    ...persona,
    id: persona.id || `persona_${Date.now()}`,
  };

  if (typeof window !== 'undefined') {
    const currentList = await getDoctorPersonas();
    const index = currentList.findIndex((p) => p.id === updatedPersona.id);
    let newList: DoctorPersona[];
    if (index >= 0) {
      newList = [...currentList];
      newList[index] = updatedPersona;
    } else {
      newList = [...currentList, updatedPersona];
    }

    // 1. Salva com segurança completa no IndexedDB (sem limite de 5MB)
    await idbSet(LS_PERSONAS_LIST_KEY, newList);
    await idbSet(LS_ACTIVE_PERSONA_ID_KEY, updatedPersona.id);

    // 2. Tenta salvar no LocalStorage com proteção contra QuotaExceededError
    try {
      localStorage.setItem(LS_PERSONAS_LIST_KEY, JSON.stringify(newList));
      localStorage.setItem(LS_ACTIVE_PERSONA_ID_KEY, updatedPersona.id);
    } catch (quotaErr) {
      console.warn(
        'Quota do LocalStorage atingida. Salvando versão otimizada no LocalStorage (dados completos preservados no IndexedDB):',
        quotaErr
      );
      try {
        // Remove imagens base64 pesadas apenas no LocalStorage para não estourar a cota
        const compactList = newList.map((p) => ({
          ...p,
          referencias_visuais: (p.referencias_visuais || []).map((r) => ({
            ...r,
            url_ou_base64: r.tipo === 'imagem' && r.url_ou_base64.length > 300 ? '[salvo_no_indexeddb]' : r.url_ou_base64,
            preview_url: r.tipo === 'imagem' && (r.preview_url?.length || 0) > 300 ? '[salvo_no_indexeddb]' : r.preview_url,
          })),
        }));
        localStorage.setItem(LS_PERSONAS_LIST_KEY, JSON.stringify(compactList));
        localStorage.setItem(LS_ACTIVE_PERSONA_ID_KEY, updatedPersona.id);
      } catch (compactErr) {
        try {
          localStorage.removeItem(LS_PERSONAS_LIST_KEY);
        } catch {}
        console.warn('Persistência mantida com sucesso no IndexedDB.');
      }
    }
  }

  if (isSupabaseConfigured && supabase) {
    try {
      const payload = {
        nome: updatedPersona.nome,
        crm_rqe: updatedPersona.crm_rqe,
        especialidade: updatedPersona.especialidade,
        subespecialidade: updatedPersona.subespecialidade || '',
        handle_instagram: updatedPersona.handle_instagram,
        tom_de_voz: updatedPersona.tom_de_voz,
        diretrizes_eticas: updatedPersona.diretrizes_eticas,
        paleta_padrao: { id: updatedPersona.paleta_padrao_id || 'clean-clinical-white' },
        brandbook: updatedPersona.brandbook || null,
        voice_dna: updatedPersona.voice_dna || null,
        referencias_visuais: updatedPersona.referencias_visuais || [],
        exemplos_ouro: updatedPersona.exemplos_ouro || [],
        restricoes_negativas: updatedPersona.restricoes_negativas || [],
        contexto_operacional: updatedPersona.contexto_operacional || null,
        updated_at: new Date().toISOString(),
      };

      if (updatedPersona.id && !updatedPersona.id.startsWith('persona_')) {
        await supabase.from('personas').update(payload).eq('id', updatedPersona.id);
      } else {
        const { data } = await supabase.from('personas').insert([payload]).select().single();
        if (data) updatedPersona.id = data.id;
      }
    } catch (e) {
      console.warn('Erro ao salvar persona no Supabase:', e);
    }
  }

  return updatedPersona;
}

export async function deleteDoctorPersona(id: string): Promise<void> {
  if (typeof window !== 'undefined') {
    const currentList = await getDoctorPersonas();
    const filtered = currentList.filter((p) => p.id !== id);
    const finalList = filtered.length > 0 ? filtered : [{ ...DEFAULT_DOCTOR_PERSONA, id: 'persona_default' }];

    await idbSet(LS_PERSONAS_LIST_KEY, finalList);
    await idbSet(LS_ACTIVE_PERSONA_ID_KEY, finalList[0].id || 'persona_default');

    try {
      localStorage.setItem(LS_PERSONAS_LIST_KEY, JSON.stringify(finalList));
      localStorage.setItem(LS_ACTIVE_PERSONA_ID_KEY, finalList[0].id || 'persona_default');
    } catch {
      // Ignora erro de cota
    }
  }

  if (isSupabaseConfigured && supabase && !id.startsWith('persona_')) {
    try {
      await supabase.from('personas').delete().eq('id', id);
    } catch (e) {
      console.warn('Erro ao deletar persona no Supabase:', e);
    }
  }
}


// --- PAUTAS & CALENDÁRIO ---
export async function getPautas(personaId?: string): Promise<PautaItem[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      let query = supabase.from('pautas').select('*').order('created_at', { ascending: false });
      if (personaId && personaId !== 'todos') {
        query = query.eq('persona_id', personaId);
      }
      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        return data.map((d) => ({
          id: d.id,
          titulo: d.titulo,
          pilar: d.pilar,
          por_que_engaja: d.por_que_engaja,
          resumo_angulo: d.resumo_angulo,
          especialidade: d.especialidade,
          status: d.status || 'sugerida',
          data_agendada: d.data_agendada || undefined,
          horario_sugerido: d.horario_sugerido || '18:00',
          objetivo_metrica: d.objetivo_metrica || 'consciencia',
          persona_id: d.persona_id,
          designada_kanban: !!d.designada_kanban,
          created_at: d.created_at,
        }));
      }
    } catch (e) {
      console.warn('Erro ao carregar pautas do Supabase, usando local:', e);
    }
  }

  if (typeof window !== 'undefined') {
    const idbData = await idbGet<PautaItem[]>(LS_PAUTAS_KEY);
    if (idbData && Array.isArray(idbData) && idbData.length > 0) {
      if (personaId && personaId !== 'todos') {
        return idbData.filter((p) => p.persona_id === personaId);
      }
      return idbData;
    }

    const local = localStorage.getItem(LS_PAUTAS_KEY);
    if (local) {
      try {
        const parsed: PautaItem[] = JSON.parse(local);
        await idbSet(LS_PAUTAS_KEY, parsed);
        if (personaId && personaId !== 'todos') {
          return parsed.filter((p) => p.persona_id === personaId);
        }
        return parsed;
      } catch (e) {
        console.error(e);
      }
    }
  }
  return [];
}

export async function savePautas(pautas: PautaItem[]): Promise<void> {
  if (typeof window !== 'undefined') {
    const existing = await getPautas();
    // Mescla pautas novas com as existentes (evita sobrescrever pautas de outros médicos)
    const pautaMap = new Map<string, PautaItem>();
    existing.forEach((p) => pautaMap.set(String(p.id), p));
    pautas.forEach((p) => pautaMap.set(String(p.id), p));
    const merged = Array.from(pautaMap.values());

    await idbSet(LS_PAUTAS_KEY, merged);
    try {
      localStorage.setItem(LS_PAUTAS_KEY, JSON.stringify(merged));
    } catch {
      // Ignora erro de cota no LocalStorage
    }
  }

  if (isSupabaseConfigured && supabase) {
    try {
      const rows = pautas.map((p) => ({
        titulo: p.titulo,
        pilar: p.pilar,
        por_que_engaja: p.por_que_engaja,
        resumo_angulo: p.resumo_angulo,
        especialidade: p.especialidade || 'Cardiologia',
        status: p.status || 'sugerida',
        data_agendada: p.data_agendada || null,
        horario_sugerido: p.horario_sugerido || '18:00',
        objetivo_metrica: p.objetivo_metrica || 'consciencia',
        persona_id: p.persona_id || null,
        designada_kanban: !!p.designada_kanban,
      }));
      await supabase.from('pautas').insert(rows);
    } catch (e) {
      console.warn('Erro ao salvar pautas no Supabase:', e);
    }
  }
}

export async function updatePauta(updatedPauta: PautaItem): Promise<void> {
  if (typeof window !== 'undefined') {
    const all = await getPautas();
    const updated = all.map((p) => (String(p.id) === String(updatedPauta.id) ? updatedPauta : p));
    await idbSet(LS_PAUTAS_KEY, updated);
    try {
      localStorage.setItem(LS_PAUTAS_KEY, JSON.stringify(updated));
    } catch {}
  }

  if (isSupabaseConfigured && supabase && typeof updatedPauta.id === 'string' && updatedPauta.id.length > 20) {
    try {
      await supabase
        .from('pautas')
        .update({
          data_agendada: updatedPauta.data_agendada || null,
          horario_sugerido: updatedPauta.horario_sugerido || '18:00',
          status: updatedPauta.status || 'sugerida',
          designada_kanban: !!updatedPauta.designada_kanban,
        })
        .eq('id', updatedPauta.id);
    } catch (e) {
      console.warn('Erro ao atualizar pauta no Supabase:', e);
    }
  }
}

export async function togglePautaKanban(pautaId: string | number, designada?: boolean): Promise<boolean> {
  let newState = false;
  if (typeof window !== 'undefined') {
    const all = await getPautas();
    const updated = all.map((p) => {
      if (String(p.id) === String(pautaId)) {
        newState = typeof designada === 'boolean' ? designada : !p.designada_kanban;
        return {
          ...p,
          designada_kanban: newState,
          status: (newState ? 'em_producao' : p.data_agendada ? 'agendada' : 'sugerida') as any,
        } as PautaItem;
      }
      return p;
    });
    await idbSet(LS_PAUTAS_KEY, updated);
    try {
      localStorage.setItem(LS_PAUTAS_KEY, JSON.stringify(updated));
    } catch {}
  }
  return newState;
}

export async function schedulePauta(pautaId: string | number, dataAgendada: string | null, horario?: string): Promise<void> {
  if (typeof window !== 'undefined') {
    const all = await getPautas();
    const updated = all.map((p) => {
      if (String(p.id) === String(pautaId)) {
        return {
          ...p,
          data_agendada: dataAgendada || undefined,
          horario_sugerido: horario || p.horario_sugerido || '18:00',
          status: dataAgendada ? 'agendada' : p.designada_kanban ? 'em_producao' : 'sugerida',
        } as PautaItem;
      }
      return p;
    });
    await idbSet(LS_PAUTAS_KEY, updated);
    try {
      localStorage.setItem(LS_PAUTAS_KEY, JSON.stringify(updated));
    } catch {}
  }

  if (isSupabaseConfigured && supabase && typeof pautaId === 'string' && pautaId.length > 20) {
    try {
      await supabase
        .from('pautas')
        .update({
          data_agendada: dataAgendada,
          horario_sugerido: horario || '18:00',
          status: dataAgendada ? 'agendada' : 'sugerida',
        })
        .eq('id', pautaId);
    } catch (e) {
      console.warn('Erro ao agendar pauta no Supabase:', e);
    }
  }
}

// --- CARROSSÉIS GERADOS & KANBAN ---
export async function getCarrossels(personaId?: string): Promise<CarouselPost[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      let query = supabase.from('carrossels').select('*').order('created_at', { ascending: false });
      if (personaId) {
        query = query.eq('persona_id', personaId);
      }
      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        return data.map((c) => ({
          id: c.id,
          tema: c.tema,
          angulo: c.angulo,
          especialidade: c.especialidade,
          total_slides: c.total_slides,
          slides: c.slides,
          legenda: c.legenda,
          hashtags: c.hashtags,
          paleta: c.paleta,
          persona_id: c.persona_id,
          status_kanban: c.status_kanban || 'fazendo',
          feedback: c.feedback,
          exportado_em: c.exportado_em,
          created_at: c.created_at,
          updated_at: c.updated_at,
        }));
      }
    } catch (e) {
      console.warn('Erro ao carregar carrosséis do Supabase:', e);
    }
  }

  if (typeof window !== 'undefined') {
    const idbData = await idbGet<CarouselPost[]>(LS_CARROSSELS_KEY);
    if (idbData && Array.isArray(idbData) && idbData.length > 0) {
      if (personaId) {
        return idbData.filter((c) => !c.persona_id || c.persona_id === personaId);
      }
      return idbData;
    }

    const local = localStorage.getItem(LS_CARROSSELS_KEY);
    if (local) {
      try {
        const parsed: CarouselPost[] = JSON.parse(local);
        await idbSet(LS_CARROSSELS_KEY, parsed);
        if (personaId) {
          return parsed.filter((c) => !c.persona_id || c.persona_id === personaId);
        }
        return parsed;
      } catch (e) {
        console.error(e);
      }
    }
  }
  return [];
}

export async function saveCarrossel(post: CarouselPost): Promise<CarouselPost> {
  const postToSave: CarouselPost = {
    ...post,
    status_kanban: post.status_kanban || 'fazendo',
  };

  if (typeof window !== 'undefined') {
    const existing = await getCarrossels();
    const index = existing.findIndex((c) => c.id === postToSave.id);
    let updatedList: CarouselPost[];
    if (index >= 0) {
      updatedList = [...existing];
      updatedList[index] = postToSave;
    } else {
      updatedList = [postToSave, ...existing];
    }
    await idbSet(LS_CARROSSELS_KEY, updatedList);
    try {
      localStorage.setItem(LS_CARROSSELS_KEY, JSON.stringify(updatedList));
    } catch {
      // Ignora erro de cota no LocalStorage
    }
  }

  if (isSupabaseConfigured && supabase) {
    try {
      const payload = {
        tema: postToSave.tema,
        angulo: postToSave.angulo || '',
        especialidade: postToSave.especialidade,
        total_slides: postToSave.total_slides,
        slides: postToSave.slides,
        legenda: postToSave.legenda,
        hashtags: postToSave.hashtags,
        paleta: postToSave.paleta,
        persona_id: postToSave.persona_id || null,
        status_kanban: postToSave.status_kanban || 'fazendo',
        feedback: postToSave.feedback || null,
        exportado_em: postToSave.exportado_em || null,
        updated_at: new Date().toISOString(),
      };

      if (postToSave.id && postToSave.id.length > 20) {
        await supabase.from('carrossels').upsert({ id: postToSave.id, ...payload });
      } else {
        const { data } = await supabase.from('carrossels').insert([payload]).select().single();
        if (data) postToSave.id = data.id;
      }
    } catch (e) {
      console.warn('Erro ao salvar carrossel no Supabase:', e);
    }
  }

  return postToSave;
}

export async function updateCarrosselKanbanStatus(id: string, status: KanbanStatus): Promise<void> {
  if (typeof window !== 'undefined') {
    const list = await getCarrossels();
    const updated = list.map((c) => (c.id === id ? { ...c, status_kanban: status } : c));
    await idbSet(LS_CARROSSELS_KEY, updated);
    try {
      localStorage.setItem(LS_CARROSSELS_KEY, JSON.stringify(updated));
    } catch {}
  }

  if (isSupabaseConfigured && supabase && id.length > 20) {
    try {
      await supabase.from('carrossels').update({ status_kanban: status, updated_at: new Date().toISOString() }).eq('id', id);
    } catch (e) {
      console.warn('Erro ao atualizar status kanban no Supabase:', e);
    }
  }
}

export async function markCarrosselExported(id: string): Promise<void> {
  const now = new Date().toISOString();
  if (typeof window !== 'undefined') {
    const list = await getCarrossels();
    const updated = list.map((c) =>
      c.id === id ? { ...c, status_kanban: 'feito' as KanbanStatus, exportado_em: now } : c
    );
    await idbSet(LS_CARROSSELS_KEY, updated);
    try {
      localStorage.setItem(LS_CARROSSELS_KEY, JSON.stringify(updated));
    } catch {}
  }

  if (isSupabaseConfigured && supabase && id.length > 20) {
    try {
      await supabase
        .from('carrossels')
        .update({ status_kanban: 'feito', exportado_em: now, updated_at: now })
        .eq('id', id);
    } catch (e) {
      console.warn('Erro ao marcar exportado no Supabase:', e);
    }
  }
}

// --- FEEDBACK LOOP (FEW-SHOT & RESTRIÇÕES NEGATIVAS) ---
export async function submitCarrosselFeedback(
  postId: string,
  personaId: string,
  feedback: FeedbackItem
): Promise<void> {
  // 1. Atualizar o post com o feedback
  if (typeof window !== 'undefined') {
    const posts = await getCarrossels();
    const targetPost = posts.find((p) => p.id === postId);
    if (targetPost) {
      targetPost.feedback = feedback;
      await saveCarrossel(targetPost);
    }

    // 2. Atualizar a persona com Few-Shot (positivo) ou Restrição (negativo)
    const personas = await getDoctorPersonas();
    const persona = personas.find((p) => p.id === personaId) || personas[0];
    if (persona) {
      if (feedback.tipo === 'positivo') {
        const currentOuro = persona.exemplos_ouro || [];
        // Guardar até 5 exemplos de excelência
        const exists = currentOuro.some((o) => o.id === targetPost?.id);
        if (!exists && targetPost) {
          persona.exemplos_ouro = [targetPost, ...currentOuro].slice(0, 5);
        }
      } else {
        const currentNegativas = persona.restricoes_negativas || [];
        const ruleMap: Record<string, string> = {
          muito_ia: 'Evitar frases clichês de inteligência artificial, linguagem corporativa ou sensacionalista.',
          muito_formal: 'Evitar formalidade excessiva; adotar tom acolhedor e simples como em uma conversa de consultório.',
          texto_longo: 'Reduzir drasticamente a quantidade de palavras por slide; ser mais direto e pontual.',
          cores_inadequadas: 'Priorizar contraste limpo e paletas claras mais agradáveis.',
          pouco_cientifico: 'Adicionar mais embasamento técnico médico claro sem perder a acessibilidade.',
        };
        const newRule = feedback.motivo ? ruleMap[feedback.motivo] || feedback.comentario : feedback.comentario;
        if (newRule && !currentNegativas.includes(newRule)) {
          persona.restricoes_negativas = [...currentNegativas, newRule];
        }
      }
      await saveDoctorPersona(persona);
    }
  }
}

export async function deleteCarrossel(id: string): Promise<void> {
  if (typeof window !== 'undefined') {
    const existing = await getCarrossels();
    const filtered = existing.filter((c) => c.id !== id);
    localStorage.setItem(LS_CARROSSELS_KEY, JSON.stringify(filtered));
  }

  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from('carrossels').delete().eq('id', id);
    } catch (e) {
      console.warn('Erro ao deletar carrossel no Supabase:', e);
    }
  }
}
