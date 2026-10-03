'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Kanban as KanbanIcon,
  Filter,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  Plus,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  getDoctorPersonas,
  getActiveDoctorPersona,
  getCarrossels,
  getPautas,
  updateCarrosselKanbanStatus,
  togglePautaKanban,
} from '@/lib/supabase/db';
import { CarouselPost, DoctorPersona, KanbanStatus, PautaItem, SlideItem } from '@/lib/types';
import confetti from 'canvas-confetti';

export default function KanbanPage() {
  const [personas, setPersonas] = useState<DoctorPersona[]>([]);
  const [selectedPersonaId, setSelectedPersonaId] = useState<string>('todos');
  const [carrossels, setCarrossels] = useState<CarouselPost[]>([]);
  const [pautas, setPautas] = useState<PautaItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Carregar dados
  const loadData = async () => {
    try {
      setLoading(true);
      const personaList = await getDoctorPersonas();
      const active = await getActiveDoctorPersona();
      setPersonas(personaList);
      setSelectedPersonaId(active.id || 'todos');

      const posts = await getCarrossels();
      setCarrossels(posts);

      const pautasList = await getPautas();
      setPautas(pautasList);
    } catch (err) {
      console.error('Erro ao carregar kanban:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filtragem por médico
  const carrosselsFiltrados = selectedPersonaId === 'todos'
    ? carrossels
    : carrossels.filter((c) => !c.persona_id || c.persona_id === selectedPersonaId);

  const pautasFiltradas = selectedPersonaId === 'todos'
    ? pautas
    : pautas.filter((p) => !p.persona_id || p.persona_id === selectedPersonaId);

function createInitialSlides(tema: string, angulo?: string): SlideItem[] {
  const now = Date.now();
  return [
    {
      id: `s1_${now}`,
      numero: 1,
      tipo: 'Capa',
      titulo: tema || 'Título do Carrossel',
      subtitulo: angulo || 'O que a ciência e a prática clínica revelam.',
      dica_visual: 'Destaque visual minimalista e impactante',
      estilo_design: 'clinical_contrast_cards',
    },
    {
      id: `s2_${now}`,
      numero: 2,
      tipo: 'Conteúdo',
      titulo: 'O Contexto Clínico',
      texto: angulo || 'Muitas dúvidas surgem no consultório sobre este assunto. Vamos analisar com base em evidências.',
      pontos: ['Evidência científica comprovada', 'Diferença entre mito e prática'],
      dica_visual: 'Card de destaque suave',
      estilo_design: 'clinical_contrast_cards',
    },
    {
      id: `s3_${now}`,
      numero: 3,
      tipo: 'Mito vs Verdade',
      titulo: 'Mito vs Verdade',
      texto: 'Mito: "Basta seguir orientações gerais da internet."\nVerdade: Cada caso exige avaliação médica individualizada e criteriosa.',
      pontos: ['Avaliação individualizada', 'Segurança clínica'],
      dica_visual: 'Comparativo visual limpo',
      estilo_design: 'ui_card_tradutor',
    },
    {
      id: `s4_${now}`,
      numero: 4,
      tipo: 'Conteúdo',
      titulo: 'Impacto no Organismo',
      texto: 'Grandes diretrizes internacionais reforçam a importância de critérios claros antes de qualquer conduta.',
      pontos: ['Indicação precisa', 'Acompanhamento preventivo contínuo'],
      dica_visual: 'Card de dados clínicos',
      estilo_design: 'clinical_contrast_cards',
    },
    {
      id: `s5_${now}`,
      numero: 5,
      tipo: 'Dica Prática',
      titulo: 'Como Agir com Segurança',
      texto: '1. Mantenha seus exames em dia.\n2. Não tome decisões sem orientação especializada.\n3. Converse com seu médico de confiança.',
      pontos: ['Check-up preventivo em dia', 'Ajuste personalizado'],
      dica_visual: 'Checklist ilustrado',
      estilo_design: 'clinical_contrast_cards',
    },
    {
      id: `s6_${now}`,
      numero: 6,
      tipo: 'CTA Final',
      titulo: 'Você já conhecia essa orientação?',
      texto: 'Salve este post para consultar sempre que precisar e compartilhe com alguém especial!',
      subtitulo: 'Compartilhe com quem precisa entender essa escolha com antecedência.',
      dica_visual: 'Ícone de salvar e compartilhar',
      estilo_design: 'editorial_stamp',
    },
  ];
}

  // Colunas do Kanban:
  // 1. A Fazer: Pautas que foram explicitamente enviadas para o Kanban pelo usuário (designada_kanban === true)
  // que ainda não têm carrossel gerado, mais carrosséis em rascunho com status 'a_fazer'
  const postsAFazer = [
    ...carrosselsFiltrados.filter((c) => c.status_kanban === 'a_fazer'),
    ...pautasFiltradas
      .filter((p) => p.designada_kanban && !carrosselsFiltrados.some((c) => c.tema.toLowerCase() === p.titulo.toLowerCase()))
      .map((p) => ({
        id: `pauta_card_${p.id}`,
        tema: p.titulo,
        angulo: p.resumo_angulo,
        especialidade: p.especialidade || 'Medicina',
        total_slides: 6,
        slides: createInitialSlides(p.titulo, p.resumo_angulo),
        legenda: '',
        hashtags: [],
        paleta: {
          id: 'clean-clinical-white',
          nome: 'Clean Clinical White',
          bgDark: false,
          bgPrimary: '#FFFFFF',
          bgCard: '#F8FAFC',
          accentPrimary: '#0284C7',
          accentSecondary: '#D97706',
          textPrimary: '#0F172A',
          textSecondary: '#475569',
          borderColor: '#E2E8F0',
        },
        status_kanban: 'a_fazer' as KanbanStatus,
        persona_id: p.persona_id,
        created_at: p.created_at || new Date().toISOString(),
      })),
  ];

  // 2. Fazendo: Carrosséis com status 'fazendo'
  const postsFazendo = carrosselsFiltrados.filter(
    (c) => !c.status_kanban || c.status_kanban === 'fazendo'
  );

  // 3. Feito: Carrosséis já exportados ou marcados como 'feito'
  const postsFeito = carrosselsFiltrados.filter((c) => c.status_kanban === 'feito');

  // Mover card entre colunas
  const handleMoveStatus = async (post: CarouselPost, nextStatus: KanbanStatus) => {
    // Se for uma pauta transformada em card, cria o carrossel primeiro
    if (post.id.startsWith('pauta_card_')) {
      const { saveCarrossel } = await import('@/lib/supabase/db');
      const validSlides = post.slides && post.slides.length > 0
        ? post.slides
        : createInitialSlides(post.tema, post.angulo);

      const newPost: CarouselPost = {
        ...post,
        id: `carrossel_${Date.now()}`,
        slides: validSlides,
        total_slides: validSlides.length,
        status_kanban: nextStatus,
      };
      await saveCarrossel(newPost);
      setCarrossels((prev) => [newPost, ...prev]);
    } else {
      // Se o carrossel existente no banco não tiver slides, preenche automaticamente
      if (!post.slides || post.slides.length === 0) {
        const { saveCarrossel } = await import('@/lib/supabase/db');
        const validSlides = createInitialSlides(post.tema, post.angulo);
        const updated: CarouselPost = {
          ...post,
          slides: validSlides,
          total_slides: validSlides.length,
          status_kanban: nextStatus,
        };
        await saveCarrossel(updated);
        setCarrossels((prev) =>
          prev.map((c) => (c.id === post.id ? updated : c))
        );
      } else {
        await updateCarrosselKanbanStatus(post.id, nextStatus);
        setCarrossels((prev) =>
          prev.map((c) => (c.id === post.id ? { ...c, status_kanban: nextStatus } : c))
        );
      }
    }

    if (nextStatus === 'feito') {
      confetti({ particleCount: 50, spread: 70, origin: { y: 0.7 } });
    }
  };

  const handleRemovePautaCard = async (pautaCardId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const originalPautaId = pautaCardId.replace('pauta_card_', '');
    await togglePautaKanban(originalPautaId, false);
    setPautas((prev) =>
      prev.map((p) => (String(p.id) === String(originalPautaId) ? { ...p, designada_kanban: false } : p))
    );
  };

  const getDoctorName = (personaId?: string) => {
    if (!personaId) return 'Médico Ativo';
    const found = personas.find((p) => p.id === personaId);
    return found ? found.nome : 'Médico Ativo';
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* HEADER DO KANBAN */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-sky-50 text-[#0284C7] border border-sky-200">
              Gestão de Fluxo & Pipeline
            </span>
            <span className="text-xs text-slate-500 font-medium">• Kanban Multi-Médicos</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Quadro Kanban de Produção
          </h1>
          <p className="text-sm text-slate-600">
            Acompanhe a esteira de conteúdo médico. A cada carrossel exportado, ele é promovido automaticamente para <b>Feito</b>.
          </p>
        </div>

        {/* Filtro por Médico */}
        <div className="flex items-center gap-2 p-1.5 bg-white rounded-2xl border border-slate-200 shadow-2xs">
          <Filter className="w-4 h-4 text-slate-400 ml-2" />
          <span className="text-xs font-bold text-slate-500">Médico:</span>
          <select
            value={selectedPersonaId}
            onChange={(e) => setSelectedPersonaId(e.target.value)}
            className="text-xs font-bold text-slate-800 bg-transparent py-1.5 pr-4 pl-1 focus:outline-none cursor-pointer"
          >
            <option value="todos">Todos os Médicos ({personas.length})</option>
            {personas.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome} ({p.especialidade})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* QUADRO KANBAN (3 COLUNAS) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {/* COLUNA 1: A FAZER */}
        <div className="glass-panel p-4 sm:p-5 rounded-3xl border border-slate-200 bg-slate-50/60 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <h2 className="text-sm font-bold text-slate-900">A Fazer</h2>
            </div>
            <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
              {postsAFazer.length}
            </span>
          </div>

          <div className="space-y-3 min-h-[400px]">
            {postsAFazer.length === 0 ? (
              <div className="text-center py-12 px-4 space-y-3 text-slate-400 text-xs">
                <p>Nenhum post pendente na fila "A Fazer".</p>
                <Link
                  href="/pautas"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#0284C7] hover:underline"
                >
                  <span>Ir para Pautas do Mês</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            ) : (
              postsAFazer.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-sky-300 shadow-xs space-y-3 transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-50 text-[#0284C7] border border-sky-200">
                      {item.especialidade}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] text-slate-400 font-medium">
                        {getDoctorName(item.persona_id)}
                      </span>
                      {item.id.startsWith('pauta_card_') && (
                        <button
                          type="button"
                          onClick={(e) => handleRemovePautaCard(item.id, e)}
                          className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-600 transition-opacity p-0.5 rounded cursor-pointer"
                          title="Remover do Kanban"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <h3 className="text-xs font-bold text-slate-900 leading-snug">{item.tema}</h3>

                  {item.angulo && (
                    <p className="text-[11px] text-slate-500 line-clamp-2">{item.angulo}</p>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <Link
                      href={`/carrossel?tema=${encodeURIComponent(item.tema)}&angulo=${encodeURIComponent(item.angulo || '')}`}
                      className="text-[11px] font-bold text-[#0284C7] hover:underline flex items-center gap-1"
                    >
                      <span>Roteirizar</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleMoveStatus(item, 'fazendo')}
                      className="text-[10px] font-bold px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all flex items-center gap-1"
                      title="Mover para Fazendo"
                    >
                      <span>Produzir</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* COLUNA 2: FAZENDO */}
        <div className="glass-panel p-4 sm:p-5 rounded-3xl border border-slate-200 bg-sky-50/30 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-sky-200">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#0284C7] animate-pulse" />
              <h2 className="text-sm font-bold text-slate-900">Fazendo (Em Edição)</h2>
            </div>
            <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800">
              {postsFazendo.length}
            </span>
          </div>

          <div className="space-y-3 min-h-[400px]">
            {postsFazendo.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs">
                Nenhum carrossel em produção no momento.
              </div>
            ) : (
              postsFazendo.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-white border border-sky-200 hover:border-sky-400 shadow-xs space-y-3 transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {item.slides?.length || 6} slides
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">
                      {getDoctorName(item.persona_id)}
                    </span>
                  </div>

                  <h3 className="text-xs font-bold text-slate-900 leading-snug">{item.tema}</h3>

                  <p className="text-[11px] text-slate-500 line-clamp-2">
                    {item.slides?.[0]?.titulo || item.legenda}
                  </p>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleMoveStatus(item, 'a_fazer')}
                        className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600"
                        title="Voltar para A Fazer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                      </button>

                      <Link
                        href={`/carrossel?id=${item.id}&tema=${encodeURIComponent(item.tema)}&angulo=${encodeURIComponent(item.angulo || '')}`}
                        className="text-[11px] font-bold text-[#0284C7] hover:underline flex items-center gap-1"
                      >
                        <span>Abrir Studio</span>
                        <Eye className="w-3 h-3" />
                      </Link>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleMoveStatus(item, 'feito')}
                      className="text-[10px] font-bold px-2.5 py-1 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition-all flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Concluir</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* COLUNA 3: FEITO */}
        <div className="glass-panel p-4 sm:p-5 rounded-3xl border border-slate-200 bg-emerald-50/20 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-emerald-200">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
              <h2 className="text-sm font-bold text-slate-900">Feito (Exportado)</h2>
            </div>
            <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              {postsFeito.length}
            </span>
          </div>

          <div className="space-y-3 min-h-[400px]">
            {postsFeito.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs">
                Carrosséis exportados aparecerão aqui automaticamente.
              </div>
            ) : (
              postsFeito.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-white border border-emerald-200 shadow-xs space-y-3 transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      Pronto para Feed 4:5
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">
                      {getDoctorName(item.persona_id)}
                    </span>
                  </div>

                  <h3 className="text-xs font-bold text-slate-900 leading-snug">{item.tema}</h3>

                  <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1">
                    <span>{item.slides?.length || 6} slides</span>
                    {item.exportado_em && (
                      <span className="text-emerald-700 font-semibold">
                        Exportado {new Date(item.exportado_em).toLocaleDateString('pt-BR')}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => handleMoveStatus(item, 'fazendo')}
                      className="text-[10px] text-slate-400 hover:text-slate-600 font-medium"
                    >
                      Reabrir Edição
                    </button>

                    <Link
                      href={`/carrossel?id=${item.id}&tema=${encodeURIComponent(item.tema)}`}
                      className="text-[11px] font-bold text-[#0284C7] hover:underline flex items-center gap-1"
                    >
                      <span>Ver Slides</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
