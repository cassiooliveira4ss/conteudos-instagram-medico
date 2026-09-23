'use client';

import React, { useState } from 'react';
import { CarouselPost, DoctorPersona } from '@/lib/types';
import { generateCanvaCsv, downloadFile } from '@/lib/export-utils';
import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import confetti from 'canvas-confetti';
import { Copy, Check, Download, FileSpreadsheet, FileText, Image as ImageIcon, Sparkles, Hash } from 'lucide-react';

interface CaptionExportBoxProps {
  post: CarouselPost;
  persona: DoctorPersona;
  currentSlideIndex?: number;
  onUpdateLegenda: (newLegenda: string) => void;
  onUpdateHashtags: (newHashtags: string[]) => void;
}

export default function CaptionExportBox({
  post,
  persona,
  currentSlideIndex = 0,
  onUpdateLegenda,
  onUpdateHashtags,
}: CaptionExportBoxProps) {
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [copiedHashtags, setCopiedHashtags] = useState(false);
  const [isExportingPng, setIsExportingPng] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  const fullCaptionWithHashtags = `${post.legenda}\n\n${post.hashtags.join(' ')}`;

  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(fullCaptionWithHashtags);
      setCopiedCaption(true);
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.85 } });
      setTimeout(() => setCopiedCaption(false), 3000);
    } catch (err) {
      console.error('Erro ao copiar legenda:', err);
    }
  };

  const handleCopyHashtagsOnly = async () => {
    try {
      await navigator.clipboard.writeText(post.hashtags.join(' '));
      setCopiedHashtags(true);
      setTimeout(() => setCopiedHashtags(false), 2500);
    } catch (err) {
      console.error('Erro ao copiar hashtags:', err);
    }
  };

  const handleExportCanvaCsv = () => {
    const csvContent = generateCanvaCsv(post);
    const safeTitle = post.tema.toLowerCase().replace(/[^a-z0-9]/g, '_').substring(0, 25);
    downloadFile(`carrossel_canva_4x5_${safeTitle}.csv`, csvContent);
    confetti({ particleCount: 50, spread: 70, origin: { y: 0.8 } });
  };

  const handleExportCurrentSlidePng = async () => {
    setIsExportingPng(true);
    try {
      const slideNum = currentSlideIndex + 1;
      const element =
        document.getElementById(`export-canvas-${slideNum}`) ||
        document.getElementById(`slide-canvas-${slideNum}`);

      if (element) {
        const { exportSingleSlideAsPng } = await import('@/lib/export-engine');
        const safeTitle = (post.tema || 'slide')
          .slice(0, 20)
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-zA-Z0-9_-]/g, '_');
        await exportSingleSlideAsPng(element, `slide_${slideNum}_4x5_${safeTitle}.png`);
        confetti({ particleCount: 40, spread: 60, origin: { y: 0.8 } });
      } else {
        alert('Não foi possível localizar o slide atual para exportar.');
      }
    } catch (err) {
      console.error('Erro ao exportar PNG:', err);
      alert('Não foi possível gerar a imagem no momento.');
    } finally {
      setIsExportingPng(false);
    }
  };

  const handleExportPdf = async () => {
    setIsExportingPdf(true);
    try {
      if (typeof document !== 'undefined' && document.fonts) {
        try {
          await document.fonts.ready;
        } catch {
          // ignore
        }
      }

      // Cria PDF em proporção 4:5 vertical (1080x1350)
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [1080, 1350],
      });

      let addedPages = 0;
      for (let i = 1; i <= post.slides.length; i++) {
        const element =
          document.getElementById(`export-canvas-${i}`) ||
          document.getElementById(`slide-canvas-${i}`);

        if (element) {
          const isNative = element.clientWidth >= 1000;
          const dataUrl = await toPng(element, {
            width: 1080,
            height: 1350,
            pixelRatio: isNative ? 1 : Math.round(1080 / (element.clientWidth || 360)),
            quality: 1,
            cacheBust: true,
          });

          if (addedPages > 0) {
            pdf.addPage([1080, 1350], 'portrait');
          }
          pdf.addImage(dataUrl, 'PNG', 0, 0, 1080, 1350);
          addedPages++;
        }
      }

      if (addedPages > 0) {
        const safeTitle = (post.tema || 'carrossel')
          .slice(0, 25)
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-zA-Z0-9_-]/g, '_');
        pdf.save(`carrossel_4x5_${safeTitle}.pdf`);
        confetti({ particleCount: 60, spread: 80, origin: { y: 0.8 } });
      } else {
        alert('Nenhum slide encontrado para compilar o PDF.');
      }
    } catch (err) {
      console.error('Erro ao exportar PDF:', err);
      alert('Erro ao compilar PDF.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. EXPORTAÇÕES E AÇÕES RÁPIDAS */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Download className="w-4 h-4 text-[#0284C7]" />
            Central de Exportação (Formato 4:5 Instagram)
          </h3>
          <span className="text-[11px] text-[#0284C7] font-bold px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-200">
            1080 x 1350 px
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          {/* Exportar Pacote Completo ZIP (Slides + Legenda) */}
          <button
            type="button"
            onClick={async () => {
              try {
                const nodes: HTMLElement[] = [];
                for (let i = 1; i <= post.slides.length; i++) {
                  const el =
                    document.getElementById(`export-canvas-${i}`) ||
                    document.getElementById(`slide-canvas-${i}`);
                  if (el) nodes.push(el);
                }
                if (nodes.length === 0) {
                  alert('Não foi possível localizar os slides renderizados para exportação.');
                  return;
                }
                const { exportCarouselAsZip } = await import('@/lib/export-engine');
                await exportCarouselAsZip(post, nodes);
                confetti({ particleCount: 70, spread: 80, origin: { y: 0.7 } });
              } catch (e) {
                console.error(e);
                alert('Erro ao exportar arquivo ZIP.');
              }
            }}
            className="p-4 rounded-xl bg-gradient-to-br from-sky-50 to-sky-100/50 hover:from-sky-100 hover:to-sky-200/50 border border-sky-300 text-left transition-all flex flex-col justify-between group shadow-sm ring-1 ring-sky-400/20"
          >
            <div className="flex items-center justify-between mb-2">
              <Download className="w-5 h-5 text-[#0284C7] group-hover:scale-110 transition-transform" />
              <span className="text-[10px] font-extrabold text-[#0284C7] uppercase tracking-wider bg-white px-2 py-0.5 rounded-full border border-sky-200">
                Recomendado
              </span>
            </div>
            <div>
              <span className="text-xs font-extrabold text-slate-900 block">Baixar Pacote .ZIP</span>
              <span className="text-[11px] text-slate-600">Todos slides 4:5 + legenda.txt</span>
            </div>
          </button>

          {/* Exportar Canva CSV */}
          <button
            type="button"
            onClick={handleExportCanvaCsv}
            className="p-4 rounded-xl bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-[#0284C7] text-left transition-all flex flex-col justify-between group shadow-2xs"
          >
            <div className="flex items-center justify-between mb-2">
              <FileSpreadsheet className="w-5 h-5 text-[#0284C7] group-hover:scale-110 transition-transform" />
              <span className="text-[10px] font-bold text-[#0284C7] uppercase tracking-wider">CSV Lote</span>
            </div>
            <div>
              <span className="text-xs font-bold text-slate-900 block">Exportar p/ Canva</span>
              <span className="text-[11px] text-slate-500">Criar em Lote no seu template</span>
            </div>
          </button>

          {/* Baixar PNG do Slide */}
          <button
            type="button"
            onClick={handleExportCurrentSlidePng}
            disabled={isExportingPng}
            className="p-4 rounded-xl bg-slate-50 hover:bg-rose-50 border border-slate-200 hover:border-[#E63946] text-left transition-all flex flex-col justify-between group shadow-2xs disabled:opacity-50"
          >
            <div className="flex items-center justify-between mb-2">
              <ImageIcon className="w-5 h-5 text-[#E63946] group-hover:scale-110 transition-transform" />
              <span className="text-[10px] font-bold text-[#E63946] uppercase tracking-wider">PNG 4:5</span>
            </div>
            <div>
              <span className="text-xs font-bold text-slate-900 block">
                {isExportingPng ? 'Gerando...' : 'Baixar Slide Capa (PNG)'}
              </span>
              <span className="text-[11px] text-slate-500">Alta resolução (1080x1350)</span>
            </div>
          </button>

          {/* Baixar PDF */}
          <button
            type="button"
            onClick={handleExportPdf}
            disabled={isExportingPdf}
            className="p-4 rounded-xl bg-slate-50 hover:bg-amber-50 border border-slate-200 hover:border-[#D97706] text-left transition-all flex flex-col justify-between group shadow-2xs disabled:opacity-50"
          >
            <div className="flex items-center justify-between mb-2">
              <FileText className="w-5 h-5 text-[#D97706] group-hover:scale-110 transition-transform" />
              <span className="text-[10px] font-bold text-[#D97706] uppercase tracking-wider">PDF 4:5</span>
            </div>
            <div>
              <span className="text-xs font-bold text-slate-900 block">
                {isExportingPdf ? 'Compilando...' : 'Exportar PDF'}
              </span>
              <span className="text-[11px] text-slate-500">Documento montado</span>
            </div>
          </button>
        </div>

      </div>

      {/* 2. LEGENDA DO INSTAGRAM */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#0284C7]" />
            Legenda Otimizada para o Instagram
          </label>
          <button
            type="button"
            onClick={handleCopyCaption}
            className={`text-xs px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 font-bold transition-all ${
              copiedCaption
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-[#0284C7] hover:bg-[#0369A1] text-white shadow-md shadow-sky-600/20'
            }`}
          >
            {copiedCaption ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Legenda Copiada!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copiar Legenda</span>
              </>
            )}
          </button>
        </div>

        <textarea
          rows={7}
          value={post.legenda}
          onChange={(e) => onUpdateLegenda(e.target.value)}
          placeholder="Texto da legenda do Instagram..."
          className="w-full text-xs sm:text-sm bg-slate-50 text-slate-800 p-3.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#0284C7] focus:bg-white transition-colors leading-relaxed resize-y font-normal"
        />
      </div>

      {/* 3. HASHTAGS ESTRATÉGICAS */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <Hash className="w-4 h-4 text-[#0284C7]" />
            Hashtags Estratégicas Sugeridas
          </label>
          <button
            type="button"
            onClick={handleCopyHashtagsOnly}
            className="text-xs text-slate-600 hover:text-slate-900 flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 transition-colors font-medium"
          >
            {copiedHashtags ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
            <span>{copiedHashtags ? 'Copiadas' : 'Copiar Hashtags'}</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {post.hashtags.map((tag, idx) => (
            <span
              key={idx}
              className="text-xs font-mono font-medium px-2.5 py-1 rounded-lg bg-sky-50 text-[#0284C7] border border-sky-200"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
