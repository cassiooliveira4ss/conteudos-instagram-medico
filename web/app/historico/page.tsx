'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { getCarrossels, deleteCarrossel } from '@/lib/supabase/db';
import { CarouselPost } from '@/lib/types';
import { generateCanvaCsv, downloadFile } from '@/lib/export-utils';
import { Trash2, Edit3, FileSpreadsheet, Search, Sparkles, ArrowRight, Calendar } from 'lucide-react';
import { InstagramIcon } from '@/components/ui/InstagramIcon';
import confetti from 'canvas-confetti';

export default function HistoricoPage() {
  const [carrossels, setCarrossels] = useState<CarouselPost[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const posts = await getCarrossels();
        setCarrossels(posts);
      } catch (err) {
        console.error('Erro ao carregar histórico:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (window.confirm('Tem certeza que deseja remover este carrossel do histórico?')) {
      await deleteCarrossel(id);
      setCarrossels((prev) => prev.filter((c) => c.id !== id));
    }
  };

  const handleDownloadCsv = (post: CarouselPost, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const csvContent = generateCanvaCsv(post);
    const safeTitle = post.tema.toLowerCase().replace(/[^a-z0-9]/g, '_').substring(0, 25);
    downloadFile(`carrossel_4x5_${safeTitle}.csv`, csvContent);
    confetti({ particleCount: 30, spread: 50 });
  };

  const filtered = carrossels.filter((c) =>
    c.tema.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.legenda.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-sky-50 text-[#0284C7] border border-sky-200">
              Galeria de Produção (Formato 4:5)
            </span>
            <span className="text-xs text-slate-500 font-medium">• {carrossels.length} posts salvos</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Meus Carrosséis & Histórico de Publicações
          </h1>
          <p className="text-sm text-slate-600">
            Acesse seus roteiros, edite textos, mude paletas de cores ou baixe o arquivo para o Canva.
          </p>
        </div>

        <Link
          href="/carrossel"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold transition-all shadow-md shadow-sky-600/20 self-start sm:self-auto"
        >
          <Sparkles className="w-4 h-4" />
          <span>Criar Novo Post</span>
        </Link>
      </div>

      {/* BARRA DE PESQUISA */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Buscar por tema ou palavra-chave..."
          className="w-full text-xs sm:text-sm bg-white text-slate-900 pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 focus:outline-none focus:border-[#0284C7] shadow-2xs font-medium"
        />
      </div>

      {/* LISTAGEM */}
      {loading ? (
        <div className="p-16 text-center text-sm text-slate-500">Carregando carrosséis salvos...</div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((post) => (
            <div
              key={post.id}
              className="glass-card p-6 rounded-3xl flex flex-col justify-between space-y-4 hover:border-sky-300 transition-all group"
            >
              <div>
                {/* Header do Card */}
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-mono font-bold text-[#0284C7] px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-200">
                    {post.total_slides || post.slides.length} SLIDES (4:5)
                  </span>

                  {/* Amostra da Paleta Salva */}
                  <div className="flex items-center gap-1.5 p-1.5 rounded-xl bg-slate-100 border border-slate-200" title={`Paleta: ${post.paleta?.nome || 'Custom'}`}>
                    <div
                      className="w-3.5 h-3.5 rounded-full border border-slate-300 shadow-2xs"
                      style={{ backgroundColor: post.paleta?.bgPrimary || '#FFFFFF' }}
                    />
                    <div
                      className="w-3.5 h-3.5 rounded-full border border-slate-300 shadow-2xs"
                      style={{ backgroundColor: post.paleta?.accentPrimary || '#0284C7' }}
                    />
                    <div
                      className="w-3.5 h-3.5 rounded-full border border-slate-300 shadow-2xs"
                      style={{ backgroundColor: post.paleta?.accentSecondary || '#E63946' }}
                    />
                  </div>
                </div>

                <h3 className="text-base font-bold text-slate-900 group-hover:text-[#0284C7] transition-colors line-clamp-2 mb-2">
                  {post.tema}
                </h3>

                <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed mb-3">
                  {post.slides[0]?.subtitulo || post.legenda}
                </p>

                {/* Hashtags */}
                <div className="flex flex-wrap gap-1">
                  {(post.hashtags || []).slice(0, 3).map((tag, tIdx) => (
                    <span key={tIdx} className="text-[10px] text-slate-500 font-mono font-medium">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Ações */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-1 text-[11px] text-slate-400 font-medium">
                  <Calendar className="w-3 h-3" />
                  <span>{new Date(post.created_at).toLocaleDateString('pt-BR')}</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => handleDownloadCsv(post, e)}
                    title="Baixar CSV 4:5 para o Canva"
                    className="p-2 rounded-xl bg-slate-100 hover:bg-sky-50 text-[#0284C7] border border-slate-200 transition-colors"
                  >
                    <FileSpreadsheet className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => handleDelete(post.id, e)}
                    title="Excluir"
                    className="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <Link
                    href={`/carrossel?id=${post.id}`}
                    className="flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-[#0284C7] text-[#0284C7] hover:text-white border border-sky-200 transition-all shadow-2xs"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Abrir</span>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-16 rounded-3xl border border-dashed border-slate-200 text-center space-y-4 bg-white">
          <InstagramIcon className="w-12 h-12 text-[#0284C7] mx-auto opacity-60" />
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900">Nenhum post encontrado</h3>
            <p className="text-xs text-slate-500">
              {searchQuery ? 'Tente outra busca por palavra-chave.' : 'Crie seu primeiro carrossel 4:5 no estúdio para salvar no histórico.'}
            </p>
          </div>
          <Link
            href="/carrossel"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold transition-colors shadow-sm"
          >
            <Sparkles className="w-4 h-4" />
            <span>Criar Carrossel Agora</span>
          </Link>
        </div>
      )}
    </div>
  );
}
