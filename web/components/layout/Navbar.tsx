'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Menu,
  X,
  Sparkles,
  Calendar,
  Columns3,
  Layers,
  FolderClock,
  UserCheck,
  ArrowUpRight,
  Home,
  ShieldCheck,
} from 'lucide-react';
import MedExcelLogo from '@/components/ui/MedExcelLogo';

const NAV_ITEMS = [
  {
    label: 'Início',
    href: '/',
    description: 'Visão geral & atalhos rápidos',
    icon: Home,
  },
  {
    label: 'Pautas do Mês',
    href: '/pautas',
    description: 'Geração de ideias estratégicas com IA',
    icon: Sparkles,
  },
  {
    label: 'Calendário',
    href: '/calendario',
    description: 'Agendamento & planejamento mensal',
    icon: Calendar,
  },
  {
    label: 'Kanban',
    href: '/kanban',
    description: 'Esteira de produção dos posts',
    icon: Columns3,
  },
  {
    label: 'Carousel Studio 4:5',
    href: '/carrossel',
    description: 'Estúdio de roteiro, design & exportação',
    icon: Layers,
  },
  {
    label: 'Meus Posts',
    href: '/historico',
    description: 'Histórico & carrosséis salvos',
    icon: FolderClock,
  },
  {
    label: 'Persona Médica',
    href: '/persona',
    description: 'Brandbook, Voice-DNA e perfis médicos',
    icon: UserCheck,
  },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  // Fecha o menu ao pressionar a tecla ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Fecha o menu se a rota mudar
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  return (
    <>
      <nav className="nav" id="nav">
        {/* LADO ESQUERDO: BOTÃO DO MENU + LOGO */}
        <div className="flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#E5E3DC] hover:border-[#141413] bg-[#ECEAE3] hover:bg-[#141413] text-[#141413] hover:text-[#F6F5F2] transition-all text-xs font-bold tracking-wider uppercase group shadow-2xs cursor-pointer"
            aria-label="Abrir Menu de Páginas"
            title="Abrir Menu de Páginas (Lado Esquerdo)"
          >
            <Menu className="w-4 h-4 transition-transform group-hover:scale-110" />
            <span className="text-xs font-extrabold tracking-wider">Menu</span>
          </button>

          <Link href="/" className="logo flex items-center gap-2.5 group">
            <MedExcelLogo size={26} className="w-6.5 h-6.5 transition-transform group-hover:scale-105" />
            <span className="font-extrabold tracking-wider text-sm sm:text-base text-[#141413]">
              MEDEXCEL
            </span>
          </Link>
        </div>

        {/* LADO DIREITO: BOTÃO DE AÇÃO */}
        <Link href="/carrossel" className="nav-cta">
          <span>Criar Post 4:5</span>
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          >
            <line x1="7" y1="17" x2="17" y2="7" />
            <polyline points="7 7 17 7 17 17" />
          </svg>
        </Link>
      </nav>

      {/* OVERLAY DE FUNDO COM BLUR */}
      <div
        className={`fixed inset-0 z-50 bg-[#141413]/40 backdrop-blur-xs transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsOpen(false)}
        aria-hidden="true"
      />

      {/* DRAWER LATERAL ESQUERDO */}
      <aside
        className={`fixed top-0 left-0 bottom-0 z-50 w-80 sm:w-96 max-w-[88vw] bg-[#F6F5F2] border-r border-[#E5E3DC] shadow-2xl flex flex-col justify-between transition-transform duration-300 ease-out transform ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Menu Lateral de Navegação"
      >
        {/* HEADER DO DRAWER */}
        <div className="p-5 sm:p-6 border-b border-[#E5E3DC] flex items-center justify-between bg-[#ECEAE3]/60">
          <Link
            href="/"
            onClick={() => setIsOpen(false)}
            className="logo flex items-center gap-2 text-base tracking-wider"
          >
            <MedExcelLogo size={24} className="w-6 h-6" />
            <span className="font-extrabold tracking-wider text-sm sm:text-base text-[#141413]">
              MEDEXCEL
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="p-2 rounded-full text-[#706E66] hover:text-[#141413] hover:bg-[#E5E3DC] transition-all cursor-pointer"
            aria-label="Fechar Menu"
            title="Fechar (ESC)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* LISTA DE PÁGINAS COM ÍCONES E DESCRIÇÕES */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-1.5 scrollbar-thin">
          <div className="px-3 pb-2 text-[10px] font-extrabold uppercase tracking-widest text-[#706E66]">
            Páginas da Plataforma
          </div>

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={`group flex items-center gap-3.5 p-3 rounded-2xl transition-all ${
                  isActive
                    ? 'bg-[#141413] text-[#F6F5F2] shadow-sm'
                    : 'text-[#4A4842] hover:bg-[#ECEAE3] hover:text-[#141413]'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                    isActive
                      ? 'bg-[#2E2D29] text-[#F6F5F2]'
                      : 'bg-white border border-[#E5E3DC] text-[#141413] group-hover:border-[#141413]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-sm font-bold truncate">
                      {item.label}
                    </span>
                    {isActive && (
                      <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                    )}
                  </div>
                  <p
                    className={`text-[11px] truncate leading-tight mt-0.5 ${
                      isActive ? 'text-[#C5C3BC]' : 'text-[#706E66]'
                    }`}
                  >
                    {item.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>

        {/* FOOTER DO DRAWER */}
        <div className="p-4 sm:p-5 border-t border-[#E5E3DC] bg-[#ECEAE3]/60 space-y-3">
          <Link
            href="/carrossel"
            onClick={() => setIsOpen(false)}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-[#141413] text-[#F6F5F2] text-xs font-bold tracking-wide hover:bg-[#2E2D29] transition-all shadow-sm"
          >
            <span>Criar Post 4:5 com IA</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>

          <div className="flex items-center justify-between text-[10px] text-[#706E66] px-1 font-medium">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              CFM 2.336/2023
            </span>
            <span>Instagram Feed 4:5</span>
          </div>
        </div>
      </aside>
    </>
  );
}
