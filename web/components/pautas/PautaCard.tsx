'use client';

import React from 'react';
import { PautaItem } from '@/lib/types';
import { Sparkles, ArrowRight, ShieldCheck, Flame, Calendar, Columns3, Check } from 'lucide-react';
import Link from 'next/link';

interface PautaCardProps {
  pauta: PautaItem;
  onSelectTema?: (tema: string, angulo: string) => void;
  onOpenScheduleModal?: (pauta: PautaItem) => void;
  onToggleKanban?: (pauta: PautaItem) => void;
}

export default function PautaCard({
  pauta,
  onSelectTema,
  onOpenScheduleModal,
  onToggleKanban,
}: PautaCardProps) {
  const getPilarBadge = (pilar: string) => {
    switch (pilar) {
      case 'Mito vs Verdade':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Prevenção':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Alerta Clínico':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'Estilo de Vida':
        return 'bg-cyan-50 text-cyan-700 border-cyan-200';
      case 'Bastidores/Humanizado':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      default:
        return 'bg-sky-50 text-[#0284C7] border-sky-200';
    }
  };

  const formatDataAgendada = (isoDate?: string) => {
    if (!isoDate) return '';
    try {
      const parts = isoDate.split('-');
      if (parts.length === 3) {
        return `${parts[2]}/${parts[1]}`;
      }
    } catch {}
    return isoDate;
  };

  const isAgendada = !!pauta.data_agendada;
  const isInKanban = !!pauta.designada_kanban;

  return (
    <div className="glass-card p-6 rounded-3xl flex flex-col justify-between space-y-4 group transition-all duration-200 hover:shadow-md border border-slate-200 bg-white">
      <div>
        {/* TOPO DO CARD: PILAR + ENGAJAMENTO */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className={`text-[11px] font-bold px-3 py-1 rounded-full border ${getPilarBadge(pauta.pilar)}`}>
            {pauta.pilar}
          </span>
          <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-[#E63946]" />
            Alto Engajamento
          </span>
        </div>

        {/* STATUS BADGES (CALENDÁRIO & KANBAN) */}
        {(isAgendada || isInKanban) && (
          <div className="flex flex-wrap items-center gap-1.5 mb-3">
            {isAgendada && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200">
                <Calendar className="w-3 h-3 text-emerald-600" />
                <span>Agendado: {formatDataAgendada(pauta.data_agendada)} ({pauta.horario_sugerido || '18:00'})</span>
              </span>
            )}
            {isInKanban && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-lg bg-sky-50 text-[#0284C7] border border-sky-200">
                <Columns3 className="w-3 h-3" />
                <span>No Kanban (A Fazer)</span>
              </span>
            )}
          </div>
        )}

        {/* TÍTULO DO TEMA */}
        <h3 className="text-base font-bold text-slate-900 group-hover:text-[#0284C7] transition-colors leading-snug mb-2">
          {pauta.titulo}
        </h3>

        {/* ÂNGULO / RESUMO */}
        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-3">
          {pauta.resumo_angulo}
        </p>

        {/* GATILHO DE ENGAJAMENTO */}
        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1">
          <span className="text-[#0284C7] font-bold block">🎯 Por que engaja:</span>
          <p className="line-clamp-2 leading-relaxed">{pauta.por_que_engaja}</p>
        </div>
      </div>

      {/* AÇÕES E DESIGNAÇÕES (CALENDÁRIO, KANBAN E ROTEIRIZAR) */}
      <div className="pt-3 border-t border-slate-100 space-y-3">
        {/* LINHA DE DESIGNAÇÃO RÁPIDA: CALENDÁRIO & KANBAN */}
        <div className="flex items-center justify-between gap-2">
          {/* Botão Calendário */}
          <button
            type="button"
            onClick={() => onOpenScheduleModal && onOpenScheduleModal(pauta)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              isAgendada
                ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200'
                : 'bg-slate-50 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 border border-slate-200 hover:border-emerald-200'
            }`}
            title={isAgendada ? 'Alterar data no calendário' : 'Adicionar ao calendário'}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span className="truncate">{isAgendada ? 'Agendado' : '+ Calendário'}</span>
          </button>

          {/* Botão Kanban */}
          <button
            type="button"
            onClick={() => onToggleKanban && onToggleKanban(pauta)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              isInKanban
                ? 'bg-sky-50 hover:bg-sky-100 text-[#0284C7] border border-sky-200'
                : 'bg-slate-50 hover:bg-sky-50 hover:text-[#0284C7] text-slate-700 border border-slate-200 hover:border-sky-200'
            }`}
            title={isInKanban ? 'Remover da esteira do Kanban' : 'Enviar para a esteira do Kanban'}
          >
            {isInKanban ? <Check className="w-3.5 h-3.5" /> : <Columns3 className="w-3.5 h-3.5" />}
            <span className="truncate">{isInKanban ? 'No Kanban' : '+ Kanban'}</span>
          </button>
        </div>

        {/* RODAPÉ DO CARD: RIGOR CFM + ROTEIRIZAR */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="text-[11px] text-slate-500 font-medium flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            Rigor CFM
          </span>

          {onSelectTema ? (
            <button
              type="button"
              onClick={() => onSelectTema(pauta.titulo, pauta.resumo_angulo)}
              className="flex items-center gap-1.5 text-xs font-bold text-[#0284C7] hover:text-white px-3.5 py-1.5 rounded-xl bg-sky-50 hover:bg-[#0284C7] border border-sky-200 transition-all shadow-2xs cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Roteirizar 4:5</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <Link
              href={`/carrossel?tema=${encodeURIComponent(pauta.titulo)}&angulo=${encodeURIComponent(pauta.resumo_angulo)}`}
              className="flex items-center gap-1.5 text-xs font-bold text-[#0284C7] hover:text-white px-3.5 py-1.5 rounded-xl bg-sky-50 hover:bg-[#0284C7] border border-sky-200 transition-all shadow-2xs"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Roteirizar 4:5</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
