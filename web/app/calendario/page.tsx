'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  Clock,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Filter,
  X,
} from 'lucide-react';
import { getDoctorPersonas, getActiveDoctorPersona, getPautas, schedulePauta } from '@/lib/supabase/db';
import { DoctorPersona, PautaItem } from '@/lib/types';
import confetti from 'canvas-confetti';

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export default function CalendarioPage() {
  const [personas, setPersonas] = useState<DoctorPersona[]>([]);
  const [selectedPersonaId, setSelectedPersonaId] = useState<string>('todos');
  const [pautas, setPautas] = useState<PautaItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Mês e Ano corrente
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [selectedDayToSchedule, setSelectedDayToSchedule] = useState<number | null>(null);
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);

  // Carregar dados
  const loadData = async () => {
    try {
      setLoading(true);
      const personaList = await getDoctorPersonas();
      const active = await getActiveDoctorPersona();
      setPersonas(personaList);
      setSelectedPersonaId(active.id || 'todos');

      const allPautas = await getPautas();
      setPautas(allPautas);
    } catch (err) {
      console.error('Erro ao carregar dados do calendário:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Navegação de mês
  const handlePrevMonth = () => {
    setCurrentDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  // Cálculos do grid mensal
  const ano = currentDate.getFullYear();
  const mes = currentDate.getMonth(); // 0 a 11
  const nomeMes = currentDate.toLocaleString('pt-BR', { month: 'long' });
  const primeiroDiaSemana = new Date(ano, mes, 1).getDay(); // 0 (Dom) a 6 (Sáb)
  const totalDiasMes = new Date(ano, mes + 1, 0).getDate();

  // Filtrar pautas pela persona selecionada
  const pautasFiltradas = selectedPersonaId === 'todos'
    ? pautas
    : pautas.filter((p) => !p.persona_id || p.persona_id === selectedPersonaId);

  // Pautas agendadas no mês corrente
  const getPautasDoDia = (dia: number) => {
    const dataIso = `${ano}-${String(mes + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
    return pautasFiltradas.filter((p) => p.data_agendada === dataIso);
  };

  // Pautas ainda não agendadas
  const pautasNaoAgendadas = pautasFiltradas.filter((p) => !p.data_agendada);

  // Agendar uma pauta para o dia selecionado
  const handleAssignPautaToDay = async (pauta: PautaItem, dia: number) => {
    const dataIso = `${ano}-${String(mes + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
    await schedulePauta(pauta.id, dataIso, pauta.horario_sugerido || '18:00');

    setPautas((prev) =>
      prev.map((p) => (p.id === pauta.id ? { ...p, data_agendada: dataIso, status: 'agendada' } : p))
    );

    setScheduleModalOpen(false);
    confetti({ particleCount: 40, spread: 60, origin: { y: 0.7 } });
  };

  // Desagendar pauta
  const handleUnschedulePauta = async (pautaId: string | number, e: React.MouseEvent) => {
    e.stopPropagation();
    await schedulePauta(pautaId, null);
    setPautas((prev) =>
      prev.map((p) => (p.id === pautaId ? { ...p, data_agendada: undefined, status: 'sugerida' } : p))
    );
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      {/* HEADER DO CALENDÁRIO */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-sky-50 text-[#0284C7] border border-sky-200">
              Cronograma Estratégico
            </span>
            <span className="text-xs text-slate-500 font-medium">• Calendário Mensal de Publicações</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight capitalize">
            {nomeMes} {ano}
          </h1>
          <p className="text-sm text-slate-600">
            Distribua suas pautas ao longo das semanas, planeje a cadência e visualize os conteúdos agendados.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Seletor de Médico */}
          <div className="flex items-center gap-1.5 p-1 bg-white rounded-2xl border border-slate-200 shadow-2xs">
            <Filter className="w-3.5 h-3.5 text-slate-400 ml-2" />
            <select
              value={selectedPersonaId}
              onChange={(e) => setSelectedPersonaId(e.target.value)}
              className="text-xs font-bold text-slate-800 bg-transparent py-1.5 pr-3 pl-1 focus:outline-none cursor-pointer"
            >
              <option value="todos">Todos os Médicos</option>
              {personas.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome} ({p.especialidade})
                </option>
              ))}
            </select>
          </div>

          {/* Navegação de Mês */}
          <div className="flex items-center gap-1 bg-white p-1 rounded-2xl border border-slate-200 shadow-2xs">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-600"
              title="Mês anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleToday}
              className="px-3 py-1 rounded-xl hover:bg-slate-100 text-xs font-bold text-slate-700"
            >
              Hoje
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-600"
              title="Próximo mês"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* GRID DO CALENDÁRIO */}
      <div className="glass-panel p-4 sm:p-6 rounded-3xl border border-slate-200 bg-white shadow-xs space-y-4">
        {/* Cabeçalho dos Dias da Semana */}
        <div className="grid grid-cols-7 gap-2 text-center pb-2 border-b border-slate-100">
          {DIAS_SEMANA.map((dia, idx) => (
            <span
              key={dia}
              className={`text-xs font-bold uppercase tracking-wider ${
                idx === 0 || idx === 6 ? 'text-slate-400' : 'text-slate-700'
              }`}
            >
              {dia}
            </span>
          ))}
        </div>

        {/* Células dos Dias */}
        <div className="grid grid-cols-7 gap-2">
          {/* Dias em branco antes do primeiro dia */}
          {Array.from({ length: primeiroDiaSemana }).map((_, i) => (
            <div key={`empty-${i}`} className="min-h-[110px] rounded-2xl bg-slate-50/40 border border-transparent" />
          ))}

          {/* Dias do Mês */}
          {Array.from({ length: totalDiasMes }).map((_, i) => {
            const diaNum = i + 1;
            const pautasDoDia = getPautasDoDia(diaNum);
            const hoje = new Date();
            const isHoje =
              hoje.getDate() === diaNum && hoje.getMonth() === mes && hoje.getFullYear() === ano;

            return (
              <div
                key={`day-${diaNum}`}
                onClick={() => {
                  setSelectedDayToSchedule(diaNum);
                  setScheduleModalOpen(true);
                }}
                className={`min-h-[120px] p-2.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between group ${
                  isHoje
                    ? 'border-[#0284C7] bg-sky-50/30 shadow-xs ring-1 ring-[#0284C7]/20'
                    : 'border-slate-200 bg-white hover:border-sky-300 hover:bg-sky-50/10'
                }`}
              >
                {/* Topo do Dia */}
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center ${
                      isHoje ? 'bg-[#0284C7] text-white shadow-2xs' : 'text-slate-800'
                    }`}
                  >
                    {diaNum}
                  </span>
                  <button
                    type="button"
                    className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-[#0284C7] transition-opacity"
                    title="Agendar pauta neste dia"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Posts Agendados no Dia */}
                <div className="space-y-1 my-1 overflow-y-auto max-h-[80px] scrollbar-none">
                  {pautasDoDia.map((p) => (
                    <div
                      key={p.id}
                      onClick={(e) => e.stopPropagation()}
                      className="group/card relative p-1.5 rounded-xl bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-sky-300 text-[11px] transition-all"
                    >
                      <div className="flex items-center justify-between gap-1 mb-0.5">
                        <span className="font-bold text-[#0284C7] truncate text-[9px]">
                          {p.horario_sugerido || '18:00'}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => handleUnschedulePauta(p.id, e)}
                          className="opacity-0 group-hover/card:opacity-100 text-slate-400 hover:text-rose-600"
                          title="Remover do calendário"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                      <p className="font-semibold text-slate-900 line-clamp-1 leading-tight">
                        {p.titulo}
                      </p>
                      <Link
                        href={`/carrossel?tema=${encodeURIComponent(p.titulo)}&angulo=${encodeURIComponent(p.resumo_angulo || '')}`}
                        className="inline-flex items-center gap-0.5 text-[9px] font-bold text-[#0284C7] mt-1 hover:underline"
                      >
                        <span>Roteirizar</span>
                        <ArrowRight className="w-2.5 h-2.5" />
                      </Link>
                    </div>
                  ))}
                </div>

                {/* Rodapé do Dia se Vazio */}
                {pautasDoDia.length === 0 && (
                  <span className="text-[10px] text-slate-300 group-hover:text-slate-400 transition-colors">
                    + Agendar
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* DRAWER / SEÇÃO INFERIOR: PAUTAS DISPONÍVEIS PARA AGENDAMENTO */}
      <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-slate-200 bg-white space-y-4 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-600" />
            <h2 className="text-sm font-bold text-slate-900">
              Pautas Disponíveis para o Calendário ({pautasNaoAgendadas.length})
            </h2>
          </div>
          <Link
            href="/pautas"
            className="text-xs font-bold text-[#0284C7] hover:underline flex items-center gap-1"
          >
            <span>Gerar Mais Pautas com IA</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {pautasNaoAgendadas.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">
            Todas as pautas cadastradas já estão distribuídas no calendário! Acesse a aba <b>Pautas do Mês</b> para gerar novas sugestões.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {pautasNaoAgendadas.slice(0, 6).map((p) => (
              <div
                key={p.id}
                className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-slate-300 transition-all flex flex-col justify-between space-y-2"
              >
                <div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-50 text-[#0284C7] border border-sky-200">
                    {p.pilar}
                  </span>
                  <h4 className="text-xs font-bold text-slate-900 mt-1.5 line-clamp-2">{p.titulo}</h4>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200/60">
                  <span className="text-[10px] text-slate-500">{p.especialidade}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDayToSchedule(15);
                      setScheduleModalOpen(true);
                    }}
                    className="text-[11px] font-bold text-[#0284C7] hover:text-[#0369A1] flex items-center gap-1"
                  >
                    <span>Agendar</span>
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* MODAL DE SELEÇÃO DE PAUTA PARA AGENDAMENTO */}
      {scheduleModalOpen && selectedDayToSchedule && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 max-w-lg w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                  <CalendarIcon className="w-4 h-4 text-[#0284C7]" />
                  Agendar Pauta para Dia {selectedDayToSchedule} de {nomeMes}
                </h3>
                <p className="text-[11px] text-slate-500">Selecione uma das pautas abaixo para adicionar ao dia.</p>
              </div>
              <button
                type="button"
                onClick={() => setScheduleModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
              {pautasFiltradas.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">
                  Nenhuma pauta encontrada. Gere pautas na aba "Pautas do Mês".
                </p>
              ) : (
                pautasFiltradas.map((p) => {
                  const isAlreadyScheduled = p.data_agendada?.endsWith(
                    `-${String(selectedDayToSchedule).padStart(2, '0')}`
                  );

                  return (
                    <div
                      key={p.id}
                      onClick={() => handleAssignPautaToDay(p, selectedDayToSchedule)}
                      className={`p-3 rounded-2xl border text-xs cursor-pointer transition-all flex items-center justify-between gap-3 ${
                        isAlreadyScheduled
                          ? 'border-emerald-300 bg-emerald-50/50'
                          : 'border-slate-200 hover:border-sky-300 hover:bg-sky-50/30'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-600">
                          {p.pilar}
                        </span>
                        <h4 className="font-bold text-slate-900 line-clamp-1">{p.titulo}</h4>
                        <p className="text-[11px] text-slate-500 line-clamp-1">{p.resumo_angulo}</p>
                      </div>

                      {isAlreadyScheduled ? (
                        <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-700 shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Agendado
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="px-3 py-1 rounded-xl bg-[#0284C7] text-white text-xs font-bold shrink-0 hover:bg-[#0369A1]"
                        >
                          Escolher
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setScheduleModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
