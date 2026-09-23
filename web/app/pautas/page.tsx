'use client';

import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  RefreshCw,
  Filter,
  Calendar as CalendarIcon,
  Zap,
  AlertCircle,
  User,
  CheckCircle2,
  Columns3,
  X,
  Clock,
  ExternalLink,
} from 'lucide-react';
import Link from 'next/link';
import {
  getDoctorPersonas,
  getActiveDoctorPersona,
  setActiveDoctorPersonaId,
  getPautas,
  savePautas,
  schedulePauta,
  togglePautaKanban,
} from '@/lib/supabase/db';
import { DoctorPersona, PautaItem } from '@/lib/types';
import { DEFAULT_DOCTOR_PERSONA } from '@/lib/constants';
import PautaCard from '@/components/pautas/PautaCard';
import confetti from 'canvas-confetti';

const PILARES_FILTRO = [
  'Todos',
  'Educativo',
  'Mito vs Verdade',
  'Prevenção',
  'Estilo de Vida',
  'Alerta Clínico',
  'Bastidores/Humanizado',
];

export default function PautasPage() {
  const [personas, setPersonas] = useState<DoctorPersona[]>([]);
  const [selectedPersona, setSelectedPersona] = useState<DoctorPersona>(DEFAULT_DOCTOR_PERSONA);
  const [pautas, setPautas] = useState<PautaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [mesContext, setMesContext] = useState('este mês');
  const [selectedPilar, setSelectedPilar] = useState('Todos');
  const [errorMsg, setErrorMsg] = useState('');
  const [successToast, setSuccessToast] = useState('');

  // Estado do Modal de Agendamento no Calendário
  const [schedulingPauta, setSchedulingPauta] = useState<PautaItem | null>(null);
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('18:00');

  // Carregar dados iniciais
  useEffect(() => {
    async function init() {
      try {
        setInitialLoading(true);
        const personaList = await getDoctorPersonas();
        const active = await getActiveDoctorPersona();
        setPersonas(personaList);

        const current = personaList.find((p) => p.id === active.id) || personaList[0] || DEFAULT_DOCTOR_PERSONA;
        setSelectedPersona(current);

        const allPautas = await getPautas(current.id);
        setPautas(allPautas);
      } catch (err) {
        console.error('Erro ao inicializar pautas:', err);
      } finally {
        setInitialLoading(false);
      }
    }
    init();
  }, []);

  // Alternar perfil médico selecionado
  const handleSelectDoctorPersona = async (p: DoctorPersona) => {
    setSelectedPersona(p);
    if (p.id) {
      await setActiveDoctorPersonaId(p.id);
    }
    // Carrega as pautas específicas deste médico
    const doctorPautas = await getPautas(p.id);
    setPautas(doctorPautas);
  };

  // Gerar pautas com IA calibradas pelo perfil médico selecionado
  const handleGeneratePautas = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/trends', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          persona: selectedPersona,
          mesContext,
          recentTopics: pautas.map((p) => p.titulo).slice(0, 15),
        }),
      });

      const data = await res.json();
      if (data.success && Array.isArray(data.pautas)) {
        const pautasComData: PautaItem[] = data.pautas.map((p: PautaItem) => ({
          ...p,
          especialidade: selectedPersona.especialidade,
          persona_id: selectedPersona.id,
          designada_kanban: false,
          created_at: new Date().toISOString(),
        }));

        // Adiciona as novas pautas no topo das existentes deste médico
        const updatedList = [...pautasComData, ...pautas.filter((old) => !pautasComData.some((novo) => novo.id === old.id))];
        setPautas(updatedList);
        await savePautas(pautasComData);

        confetti({ particleCount: 35, spread: 60, origin: { y: 0.8 } });
      } else {
        setErrorMsg(data.error || 'Erro ao gerar pautas com o Gemini.');
      }
    } catch (err: unknown) {
      console.error(err);
      setErrorMsg('Erro de conexão com o servidor ao gerar pautas.');
    } finally {
      setLoading(false);
    }
  };

  // Alternar envio para o Kanban
  const handleToggleKanban = async (pauta: PautaItem) => {
    try {
      const newState = await togglePautaKanban(pauta.id);
      setPautas((prev) =>
        prev.map((p) =>
          p.id === pauta.id
            ? {
                ...p,
                designada_kanban: newState,
                status: newState ? 'em_producao' : p.data_agendada ? 'agendada' : 'sugerida',
              }
            : p
        )
      );

      if (newState) {
        setSuccessToast(`Pauta "${pauta.titulo.slice(0, 35)}..." enviada para o Kanban (A Fazer)!`);
        confetti({ particleCount: 25, spread: 50, origin: { y: 0.85 } });
      } else {
        setSuccessToast(`Pauta removida da esteira do Kanban.`);
      }
      setTimeout(() => setSuccessToast(''), 3500);
    } catch (err) {
      console.error('Erro ao alternar kanban:', err);
    }
  };

  // Abrir modal de agendamento no Calendário
  const handleOpenScheduleModal = (pauta: PautaItem) => {
    setSchedulingPauta(pauta);
    // Sugere a data já salva ou hoje + 1 dia
    if (pauta.data_agendada) {
      setScheduleDate(pauta.data_agendada);
    } else {
      const amanha = new Date();
      amanha.setDate(amanha.getDate() + 1);
      setScheduleDate(amanha.toISOString().split('T')[0]);
    }
    setScheduleTime(pauta.horario_sugerido || '18:00');
  };

  // Confirmar agendamento no Calendário
  const handleConfirmSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schedulingPauta || !scheduleDate) return;

    try {
      await schedulePauta(schedulingPauta.id, scheduleDate, scheduleTime);
      setPautas((prev) =>
        prev.map((p) =>
          p.id === schedulingPauta.id
            ? {
                ...p,
                data_agendada: scheduleDate,
                horario_sugerido: scheduleTime,
                status: 'agendada',
              }
            : p
        )
      );

      setSuccessToast(`Pauta agendada no Calendário para ${scheduleDate.split('-').reverse().slice(0, 2).join('/')} às ${scheduleTime}!`);
      confetti({ particleCount: 35, spread: 60, origin: { y: 0.7 } });
      setSchedulingPauta(null);
      setTimeout(() => setSuccessToast(''), 3500);
    } catch (err) {
      console.error('Erro ao agendar no calendário:', err);
    }
  };

  // Remover pauta do Calendário
  const handleRemoveFromCalendar = async () => {
    if (!schedulingPauta) return;
    try {
      await schedulePauta(schedulingPauta.id, null);
      setPautas((prev) =>
        prev.map((p) =>
          p.id === schedulingPauta.id
            ? {
                ...p,
                data_agendada: undefined,
                status: p.designada_kanban ? 'em_producao' : 'sugerida',
              }
            : p
        )
      );
      setSchedulingPauta(null);
      setSuccessToast('Pauta removida do calendário.');
      setTimeout(() => setSuccessToast(''), 3000);
    } catch (err) {
      console.error('Erro ao desagendar pauta:', err);
    }
  };

  const filteredPautas = selectedPilar === 'Todos'
    ? pautas
    : pautas.filter((p) => p.pilar === selectedPilar);

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      {/* HEADER DA PÁGINA */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-sky-50 text-[#0284C7] border border-sky-200">
              Agente Trend Researcher & Editorial
            </span>
            <span className="text-xs text-slate-500 font-medium">• Calibração por Perfil Médico (4:5)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Gerador de Pautas & Estratégia de Conteúdo
          </h1>
          <p className="text-sm text-slate-600">
            Ideias calibradas para o perfil médico ativo, mesclando sua especialidade, clínica geral e temas humanizados.
          </p>
        </div>

        {/* Botão de Geração */}
        <button
          type="button"
          onClick={handleGeneratePautas}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-[#0284C7] to-[#0369A1] hover:from-[#0369A1] hover:to-[#0284C7] text-white text-sm font-bold shadow-md shadow-sky-600/20 transition-all disabled:opacity-50 hover:scale-[1.02] active:scale-[0.98] cursor-pointer shrink-0"
        >
          {loading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Pesquisando para {selectedPersona.nome.split(' ')[0]}...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Gerar 6 Pautas com IA</span>
            </>
          )}
        </button>
      </div>

      {/* SELETOR DE PERFIS MÉDICOS (ABAS / CARDS) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-[#0284C7]" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Selecione o Perfil Médico para Geração de Pautas:
            </span>
          </div>
          <Link
            href="/persona"
            className="text-xs font-bold text-[#0284C7] hover:underline flex items-center gap-1"
          >
            <span>Gerenciar / Criar Perfis</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>

        {/* Grade de abas de médicos cadastrados */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {personas.map((p) => {
            const isSelected = selectedPersona.id === p.id;

            return (
              <div
                key={p.id || p.nome}
                onClick={() => handleSelectDoctorPersona(p)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                  isSelected
                    ? 'bg-white border-[#0284C7] shadow-md shadow-sky-500/10 ring-2 ring-[#0284C7]/25'
                    : 'bg-white/80 hover:bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-sm shrink-0 ${
                      isSelected
                        ? 'bg-[#0284C7] text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {p.nome ? p.nome.charAt(p.nome.indexOf(' ') + 1 || 0).toUpperCase() : 'M'}
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 truncate leading-tight">
                      {p.nome}
                    </h3>
                    <p className="text-[11px] text-slate-500 truncate font-medium">
                      {p.especialidade} {p.subespecialidade ? `• ${p.subespecialidade}` : ''}
                    </p>
                    <span className="text-[10px] text-slate-400 font-mono block truncate">
                      {p.handle_instagram || '@instagram'}
                    </span>
                  </div>
                </div>

                {isSelected ? (
                  <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    Selecionado
                  </span>
                ) : (
                  <span className="text-[10px] text-slate-400 hover:text-slate-600 font-semibold px-2 py-0.5 rounded-full bg-slate-100 shrink-0">
                    Ativar
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* TOAST DE FEEDBACK RÁPIDO */}
      {successToast && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      {/* CONTROLES E FILTROS */}
      <div className="glass-panel p-5 rounded-3xl border border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4 bg-white shadow-2xs">
        {/* Contexto Sazonal */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <CalendarIcon className="w-4 h-4 text-[#D97706] shrink-0" />
          <span className="text-xs font-bold text-slate-700 shrink-0">Contexto Sazonal:</span>
          <select
            value={mesContext}
            onChange={(e) => setMesContext(e.target.value)}
            className="text-xs bg-slate-50 text-slate-800 px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#0284C7] w-full md:w-auto font-medium cursor-pointer"
          >
            <option value="este mês">Neste Mês (Atual)</option>
            <option value="Janeiro / Início de ano e metas de saúde">Janeiro (Metas de Saúde & Check-ups)</option>
            <option value="Fevereiro / Carnaval e excessos">Fevereiro (Exageros, Hidratação & Sono)</option>
            <option value="Maio / Mês das Mães e Saúde Feminina">Maio (Saúde da Mulher & Família)</option>
            <option value="Agosto / Mês dos Pais e Saúde Masculina">Agosto (Saúde Masculina & Prevenção)</option>
            <option value="Setembro Vermelho / Mês do Coração">Setembro (Setembro Vermelho - Coração)</option>
            <option value="Outubro Rosa">Outubro Rosa</option>
            <option value="Novembro Azul">Novembro Azul</option>
            <option value="Dezembro / Estresse de fim de ano e festas">Dezembro (Estresse, Festas & Rotina)</option>
          </select>
        </div>

        {/* Filtro por Pilar */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-thin">
          <Filter className="w-3.5 h-3.5 text-[#0284C7] shrink-0 hidden sm:block" />
          {PILARES_FILTRO.map((pilar) => (
            <button
              key={pilar}
              type="button"
              onClick={() => setSelectedPilar(pilar)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                selectedPilar === pilar
                  ? 'bg-[#0284C7] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
              }`}
            >
              {pilar}
            </button>
          ))}
        </div>
      </div>

      {/* MENSAGEM DE ERRO (SE HOUVER) */}
      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2 font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* GRADE DE PAUTAS EM BLOCOS */}
      {loading ? (
        <div className="p-16 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center text-[#0284C7] animate-bounce">
            <Sparkles className="w-6 h-6" />
          </div>
          <p className="text-sm font-bold text-slate-900">
            Analisando diretrizes de {selectedPersona.nome} e elaborando temas estratégicos...
          </p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            A IA está combinando o foco em {selectedPersona.especialidade}, princípios de clínica médica preventiva e relatos humanizados.
          </p>
        </div>
      ) : filteredPautas.length > 0 ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Mostrando <b>{filteredPautas.length}</b> pautas para <b>{selectedPersona.nome}</b></span>
            <span>Clique nos botões de cada bloco para designar ao <b>Calendário</b> ou ao <b>Kanban</b></span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredPautas.map((p) => (
              <PautaCard
                key={p.id}
                pauta={p}
                onOpenScheduleModal={handleOpenScheduleModal}
                onToggleKanban={handleToggleKanban}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="p-16 rounded-3xl border border-dashed border-slate-200 text-center space-y-4 bg-white">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center text-[#0284C7]">
            <Zap className="w-7 h-7" />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h3 className="text-base font-bold text-slate-900">
              Nenhuma pauta gerada ainda para {selectedPersona.nome}
            </h3>
            <p className="text-xs text-slate-500">
              Clique no botão abaixo para gerar 6 temas de alto valor e engajamento calibrados especificamente para este perfil médico.
            </p>
          </div>
          <button
            type="button"
            onClick={handleGeneratePautas}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold transition-colors shadow-sm cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Gerar 6 Pautas para {selectedPersona.nome.split(' ')[0]}</span>
          </button>
        </div>
      )}

      {/* MODAL PARA DESIGNAR AO CALENDÁRIO */}
      {schedulingPauta && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 max-w-md w-full shadow-2xl space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="space-y-1">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-50 text-[#0284C7] border border-sky-200">
                  {schedulingPauta.pilar}
                </span>
                <h3 className="text-sm font-bold text-slate-900 line-clamp-2">
                  {schedulingPauta.titulo}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSchedulingPauta(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmSchedule} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <CalendarIcon className="w-3.5 h-3.5 text-[#0284C7]" />
                  <span>Data da Publicação:</span>
                </label>
                <input
                  type="date"
                  required
                  value={scheduleDate}
                  onChange={(e) => setScheduleDate(e.target.value)}
                  className="w-full text-xs bg-slate-50 text-slate-800 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#0284C7] font-medium"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#0284C7]" />
                  <span>Horário Previsto:</span>
                </label>
                <input
                  type="time"
                  required
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                  className="w-full text-xs bg-slate-50 text-slate-800 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#0284C7] font-medium"
                />
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600">
                <p>
                  Ao confirmar, esta pauta aparecerá no dia marcado no <b>Calendário</b> para o perfil de{' '}
                  <b>{selectedPersona.nome}</b>.
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 gap-2">
                {schedulingPauta.data_agendada ? (
                  <button
                    type="button"
                    onClick={handleRemoveFromCalendar}
                    className="px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  >
                    Desagendar
                  </button>
                ) : (
                  <div />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSchedulingPauta(null)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold shadow-sm cursor-pointer"
                  >
                    Confirmar no Calendário
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
