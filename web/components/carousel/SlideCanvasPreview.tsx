'use client';

import React from 'react';
import { ColorPalette, DoctorPersona, SlideItem } from '@/lib/types';
import {
  Bookmark,
  CheckCircle2,
  ArrowRight,
  ArrowLeftRight,
  Volume2,
  Mic,
  Check,
  Send,
  MessageCircle,
} from 'lucide-react';
import AnatomicalIllustration from './AnatomicalIllustrations';

interface SlideCanvasPreviewProps {
  slide: SlideItem;
  totalSlides: number;
  palette: ColorPalette;
  persona: DoctorPersona;
  slideRef?: React.RefObject<HTMLDivElement | null>;
  hideFooter?: boolean;
  isExport?: boolean;
  id?: string;
  className?: string;
}

/**
 * Calcula luminância relativa para garantir conformidade de contraste WCAG AAA
 */
function getLuminance(hex: string): number {
  if (!hex) return 0.5;
  const clean = hex.replace('#', '');
  let r = 0.5, g = 0.5, b = 0.5;
  if (clean.length === 3) {
    r = parseInt(clean[0] + clean[0], 16) / 255;
    g = parseInt(clean[1] + clean[1], 16) / 255;
    b = parseInt(clean[2] + clean[2], 16) / 255;
  } else if (clean.length === 6) {
    r = parseInt(clean.substring(0, 2), 16) / 255;
    g = parseInt(clean.substring(2, 4), 16) / 255;
    b = parseInt(clean.substring(4, 6), 16) / 255;
  }
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Ilustração vetorial sutil médica (coração, aorta, arco aórtico e costelas)
 */
function AnatomicalIllustrationSvg() {
  return (
    <svg
      viewBox="0 0 400 500"
      className="absolute -right-16 -bottom-10 w-[85%] h-[85%] pointer-events-none opacity-[0.07] text-white select-none z-0 overflow-visible"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M190 220 C185 160, 205 100, 240 90 C270 80, 290 110, 290 150 C290 200, 270 260, 250 310" />
      <path d="M225 100 L220 50" />
      <path d="M245 92 L250 45" />
      <path d="M265 96 L280 55" />
      <path d="M160 210 C130 230, 120 280, 140 330 C160 380, 210 420, 250 440 C280 420, 310 370, 310 320 C310 270, 290 230, 250 230 C210 230, 190 210, 160 210 Z" />
      <path d="M220 240 C215 290, 230 350, 250 435" strokeDasharray="5 5" />
      <path d="M180 180 C150 170, 130 185, 120 200" />
      <path d="M185 195 C165 188, 145 200, 135 215" />
      <path d="M80 180 C110 200, 140 210, 160 210" opacity="0.5" />
      <path d="M70 240 C100 260, 130 270, 140 270" opacity="0.5" />
      <path d="M75 300 C110 320, 135 325, 150 330" opacity="0.5" />
      <path d="M90 360 C120 380, 155 385, 180 390" opacity="0.5" />
      <path d="M330 190 C300 210, 270 220, 255 220" opacity="0.5" />
      <path d="M340 250 C310 270, 285 280, 275 280" opacity="0.5" />
      <path d="M335 310 C305 330, 280 335, 270 340" opacity="0.5" />
    </svg>
  );
}

/**
 * Traçado Vetorial da Onda Cardíaca (ECG) Contínua com P-Q-R-S-T
 */
function EcgWaveSvg({ color = '#A594F9', className = 'h-24' }: { color?: string; className?: string }) {
  return (
    <div className={`w-full flex items-center justify-center pointer-events-none select-none opacity-90 ${className}`}>
      <svg
        viewBox="0 0 700 90"
        className="w-full h-full overflow-visible"
        fill="none"
        stroke={color}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M 0 45 L 140 45 L 158 38 L 170 45 L 182 45 L 195 65 L 220 8 L 245 84 L 268 40 L 285 45 L 420 45 L 438 38 L 450 45 L 462 45 L 475 65 L 500 8 L 525 84 L 548 40 L 565 45 L 700 45" />
      </svg>
    </div>
  );
}

/**
 * Círculos Concêntricos de Radar Sutil (conforme card_1.png)
 */
function RadarCirclesSvg({ color = 'rgba(255,255,255,0.06)' }: { color?: string }) {
  return (
    <svg
      viewBox="0 0 500 500"
      className="absolute -right-32 -top-32 w-[650px] h-[650px] pointer-events-none select-none z-0"
      fill="none"
      stroke={color}
      strokeWidth="2"
    >
      <circle cx="250" cy="250" r="80" />
      <circle cx="250" cy="250" r="140" />
      <circle cx="250" cy="250" r="200" />
      <circle cx="250" cy="250" r="260" />
    </svg>
  );
}

/**
 * Gráfico Barcode Contemporâneo (conforme Referência 4.jpg)
 */
function BarcodeSvg({ color = 'currentColor' }: { color?: string }) {
  return (
    <svg viewBox="0 0 120 30" className="w-28 h-7 opacity-75" fill={color}>
      <rect x="0" y="0" width="3" height="30" />
      <rect x="5" y="0" width="1.5" height="30" />
      <rect x="9" y="0" width="4" height="30" />
      <rect x="15" y="0" width="2" height="30" />
      <rect x="19" y="0" width="5" height="30" />
      <rect x="26" y="0" width="1.5" height="30" />
      <rect x="30" y="0" width="3" height="30" />
      <rect x="35" y="0" width="6" height="30" />
      <rect x="43" y="0" width="2" height="30" />
      <rect x="47" y="0" width="4" height="30" />
      <rect x="53" y="0" width="1.5" height="30" />
      <rect x="57" y="0" width="3" height="30" />
      <rect x="62" y="0" width="5" height="30" />
      <rect x="69" y="0" width="2" height="30" />
      <rect x="73" y="0" width="4" height="30" />
      <rect x="79" y="0" width="1.5" height="30" />
      <rect x="83" y="0" width="6" height="30" />
      <rect x="91" y="0" width="2.5" height="30" />
      <rect x="96" y="0" width="4" height="30" />
      <rect x="102" y="0" width="2" height="30" />
      <rect x="106" y="0" width="5" height="30" />
      <rect x="113" y="0" width="3" height="30" />
    </svg>
  );
}

/**
 * Renderizador de Arte Visual Médica (Vetores Anatômicos & Imagens IA)
 * Ajusta de acordo com o posicionamento: 'center_hero' | 'card_floating'
 */
function SlideVisualArtwork({
  slide,
  palette,
  isDarkTheme,
  placement,
  accentColor,
  cardBg,
  cardBorder,
  className = '',
}: {
  slide: SlideItem;
  palette: ColorPalette;
  isDarkTheme: boolean;
  placement: 'center_hero' | 'card_floating';
  accentColor: string;
  cardBg: string;
  cardBorder: string;
  className?: string;
}) {
  const hasArtwork = Boolean(slide.ilustracao_vetorial || slide.imagem_url);
  if (!hasArtwork) return null;

  if (placement === 'card_floating') {
    return (
      <div
        className={`p-7 rounded-3xl border-2 shadow-md flex flex-col items-center justify-center my-4 ${className}`}
        style={{ backgroundColor: cardBg, borderColor: cardBorder }}
      >
        <div
          className="w-full flex items-center justify-between pb-3 border-b mb-3 text-sm font-bold uppercase tracking-wider"
          style={{
            borderColor: isDarkTheme ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)',
            color: accentColor,
          }}
        >
          <span>Análise Anatômica & Visual</span>
          <span className="opacity-60 font-mono text-xs">DIAGRAMA //</span>
        </div>
        {slide.imagem_url ? (
          <div className="w-full max-h-[340px] overflow-hidden rounded-2xl flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={slide.imagem_url}
              alt={slide.titulo}
              className="w-full h-full object-cover max-h-[340px] rounded-2xl"
              crossOrigin="anonymous"
            />
          </div>
        ) : slide.ilustracao_vetorial ? (
          <AnatomicalIllustration id={slide.ilustracao_vetorial} palette={palette} size={300} />
        ) : null}
      </div>
    );
  }

  // center_hero: hero elegante no centro com respiração visual
  return (
    <div className={`my-4 flex flex-col items-center justify-center w-full ${className}`}>
      <div
        className="relative p-6 rounded-3xl flex items-center justify-center transition-all"
        style={{
          backgroundColor: isDarkTheme ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
          border: `1.5px solid ${palette.borderColor || (isDarkTheme ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)')}`,
          boxShadow: isDarkTheme
            ? `0 10px 40px -10px ${accentColor}25`
            : `0 10px 30px -10px ${accentColor}15`,
        }}
      >
        {slide.imagem_url ? (
          <div className="overflow-hidden rounded-2xl max-w-[620px] max-h-[420px] flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={slide.imagem_url}
              alt={slide.titulo}
              className="w-full h-full object-cover max-h-[420px] rounded-2xl"
              crossOrigin="anonymous"
            />
          </div>
        ) : slide.ilustracao_vetorial ? (
          <AnatomicalIllustration id={slide.ilustracao_vetorial} palette={palette} size={360} />
        ) : null}
      </div>
    </div>
  );
}

/**
 * SlideCanvasPreview: Artboard Oficial Nativo 1080 x 1350 px (Instagram Feed 4:5)
 * 
 * PADRÃO WYSIWYG: Todas as dimensões, fontes, paddings e quebras de linha são
 * calibradas estritamente para 1080x1350 px. Na tela, o componente é envolvido pelo
 * SlideStage que projeta este artboard com escala vetorial precisa.
 */
export default function SlideCanvasPreview({
  slide: incomingSlide,
  totalSlides,
  palette,
  persona,
  slideRef,
  hideFooter = false,
  id,
  className = '',
}: SlideCanvasPreviewProps) {
  const slide: SlideItem = incomingSlide || {
    id: 'slide_fallback',
    numero: 1,
    tipo: 'Capa',
    titulo: 'Título do Carrossel',
    subtitulo: 'Subtítulo explicativo',
    texto: '',
    pontos: [],
    dica_visual: '',
  };

  const isCapa = slide.tipo === 'Capa' || slide.numero === 1;
  const isCTA = slide.tipo === 'CTA Final' || slide.numero === totalSlides;
  const isMitoVerdade = slide.tipo === 'Mito vs Verdade';

  const layoutFavorito = persona.brandbook?.estilo_layout_favorito || 'clinical_contrast_cards';
  const tipografia = persona.brandbook?.estilo_tipografico || 'geometric_sans';
  const caixaTitulo = persona.brandbook?.caixa_titulo || 'all_caps';

  // Determina o estilo de design visual do slide
  const estilo = slide.estilo_design || (
    isCapa ? layoutFavorito :
    isMitoVerdade ? (layoutFavorito === 'clinical_contrast_cards' ? 'clinical_contrast_cards' : 'ui_card_tradutor') :
    slide.tipo === 'Alerta' ? (layoutFavorito === 'clinical_contrast_cards' ? 'clinical_contrast_cards' : 'pop_tarja') :
    layoutFavorito
  );

  // Sistema Dinâmico de Contraste e Proteção Visual WCAG AAA
  const isDarkTheme = palette.bgDark !== false || getLuminance(palette.bgPrimary || '#28234B') < 0.45;
  const textColorPrimary = isDarkTheme ? '#FFFFFF' : '#0F172A';
  const textColorSecondary = isDarkTheme ? '#CBD5E1' : '#475569';
  const accentColor = palette.accentPrimary || (isDarkTheme ? '#A594F9' : '#0284C7');

  // Cores adaptativas seguras para Cards
  const cardBg = isDarkTheme ? 'rgba(255, 255, 255, 0.07)' : '#FFFFFF';
  const cardBorder = isDarkTheme ? 'rgba(255, 255, 255, 0.15)' : '#E2E8F0';
  const cardTextColor = isDarkTheme ? '#FFFFFF' : '#0F172A';
  const cardSubtextColor = isDarkTheme ? '#E2E8F0' : '#334155';

  const isAllCaps = caixaTitulo === 'all_caps' || estilo === 'clinical_contrast_cards' || estilo === 'pop_tarja';

  const fontTitleClass =
    isAllCaps
      ? 'font-sans uppercase font-black tracking-tight leading-[1.08]'
      : tipografia === 'editorial_serif' || estilo === 'editorial_stamp'
      ? 'font-serif font-bold tracking-normal leading-[1.12]'
      : tipografia === 'bold_impact'
      ? 'font-sans uppercase font-black tracking-tighter leading-none'
      : 'font-sans font-extrabold tracking-tight leading-snug';

  // Suporte a degradê vertical/radial
  const hasGradient = palette.bgGradientType && palette.bgGradientType !== 'none';
  const bgGradient =
    palette.bgGradientType === 'radial'
      ? `radial-gradient(circle at 50% 25%, ${palette.bgSecondary || '#362C5B'} 0%, ${palette.bgPrimary} 100%)`
      : hasGradient || palette.bgSecondary
      ? `linear-gradient(180deg, ${palette.bgSecondary || '#362C5B'} 0%, ${palette.bgPrimary} 100%)`
      : undefined;

  // Textura anatômica ou círculos concêntricos
  const showAnatomicalTexture =
    slide.anatomical_texture !== false &&
    (persona.brandbook?.elementos_avancados?.ilustracao_anatomica ||
      estilo === 'clinical_contrast_cards' ||
      palette.id === 'deep-indigo-clinical');

  const isDuotone =
    palette.photoOverlayMode === 'duotone' ||
    estilo === 'clinical_contrast_cards' ||
    palette.id === 'deep-indigo-clinical';

  // Processamento de Título em 2 tons para estilos modernos
  const words = (slide.titulo || '').trim().split(' ');
  const splitIndex = Math.max(1, Math.ceil(words.length * 0.55));
  const titlePart1 = words.slice(0, splitIndex).join(' ');
  const titlePart2 = words.slice(splitIndex).join(' ');

  // Dados inteligentes para tradutor / comparativo
  const tradutorA = slide.tradutor_lado_a || slide.texto || (slide.pontos && slide.pontos[0]) || 'O que você costuma sentir';
  const tradutorB = slide.tradutor_lado_b || (slide.pontos && (slide.pontos[1] || slide.pontos[0])) || slide.subtitulo || 'O que o diagnóstico revela precocemente';

  // Posicionamento visual inteligente do desenho ou imagem
  const visualPlacement = slide.imagem_posicao || (
    slide.ilustracao_vetorial
      ? 'center_hero'
      : (slide.estilo_visual_imagem === 'desenho_anatomico' || slide.estilo_visual_imagem === 'figura_cientifica' || slide.estilo_visual_imagem === 'esboco_minimalista')
      ? 'center_hero'
      : 'background_subtle'
  );
  const hasArtwork = Boolean(slide.ilustracao_vetorial || slide.imagem_url);

  return (
    <div
      ref={slideRef}
      id={id || `slide-canvas-${slide.numero}`}
      className={`w-[1080px] h-[1350px] min-w-[1080px] min-h-[1350px] max-w-[1080px] max-h-[1350px] relative overflow-hidden flex flex-col justify-between p-16 select-none font-sans ${className}`}
      style={{
        backgroundColor: palette.bgPrimary || '#28234B',
        background: bgGradient || palette.bgPrimary || '#28234B',
        color: textColorPrimary,
        borderColor: palette.borderColor || (isDarkTheme ? 'rgba(255,255,255,0.12)' : '#E2E8F0'),
      }}
    >
      {/* 1. MARCA D'ÁGUA / FUNDO SUTIL (Quando configurado como fundo) */}
      {visualPlacement === 'background_subtle' && (
        <>
          {slide.imagem_url && (
            <div className="absolute inset-0 z-0 overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={slide.imagem_url}
                alt={slide.titulo}
                className="w-full h-full object-cover object-center brightness-95 contrast-105"
                crossOrigin="anonymous"
              />
              <div
                className="absolute inset-0"
                style={{
                  background: isDarkTheme
                    ? `linear-gradient(180deg, ${palette.bgPrimary}D9 0%, ${palette.bgPrimary}55 35%, ${palette.bgPrimary}F2 100%)`
                    : `linear-gradient(180deg, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.40) 35%, rgba(255,255,255,0.95) 100%)`,
                }}
              />
            </div>
          )}

          {!slide.imagem_url && slide.ilustracao_vetorial && (
            <div className="absolute -right-16 -bottom-16 pointer-events-none opacity-20 z-0 select-none overflow-hidden">
              <AnatomicalIllustration
                id={slide.ilustracao_vetorial}
                palette={palette}
                size={700}
              />
            </div>
          )}
        </>
      )}

      {/* 2. TEXTURAS VETORIAIS SUTIS */}
      {showAnatomicalTexture && !slide.ilustracao_vetorial && <AnatomicalIllustrationSvg />}
      {isDarkTheme && estilo === 'clinical_contrast_cards' && <RadarCirclesSvg />}

      {/* 4. CORPO DO SLIDE: 5 ESTILOS VISUAIS DE ESTÚDIO */}
      <div className="relative z-10 flex-1 flex flex-col justify-center py-4">

        {/* ==================================================================== */}
        {/* ESTILO 1: CLINICAL CONTRAST CARDS (Fiel a card_1.png e card_4.png)   */}
        {/* ==================================================================== */}
        {estilo === 'clinical_contrast_cards' ? (
          isCTA ? (
            /* CTA Estilo 1 */
            <div className="space-y-8 text-left">
              <div className="space-y-4">
                <span
                  className="text-xl font-bold uppercase tracking-wider px-7 py-2.5 rounded-full border-2 inline-block"
                  style={{
                    backgroundColor: isDarkTheme ? 'rgba(255,255,255,0.08)' : 'rgba(2,132,199,0.08)',
                    borderColor: isDarkTheme ? 'rgba(255,255,255,0.2)' : 'rgba(2,132,199,0.2)',
                    color: isDarkTheme ? '#C4B5FD' : '#0284C7',
                  }}
                >
                  {slide.tarja_texto || 'PREVENÇÃO & AÇÃO'}
                </span>

                <h1 className={`text-[72px] ${fontTitleClass}`}>
                  <span style={{ color: textColorPrimary }}>{titlePart1} </span>
                  <span style={{ color: accentColor }}>{titlePart2}</span>
                </h1>
              </div>

              <div
                className="p-10 rounded-3xl border-2 space-y-5 shadow-sm"
                style={{ backgroundColor: cardBg, borderColor: cardBorder }}
              >
                <p className="text-[32px] leading-relaxed font-normal" style={{ color: cardTextColor }}>
                  {slide.texto || 'O esclarecimento e a prevenção ativa são os primeiros passos para a tranquilidade e longevidade do seu coração.'}
                </p>
                <div className="pt-4 border-t" style={{ borderColor: isDarkTheme ? 'rgba(255,255,255,0.12)' : '#E2E8F0' }}>
                  <p className="text-[26px] font-medium opacity-85" style={{ color: cardSubtextColor }}>
                    {slide.subtitulo || 'Compartilhe com quem precisa entender essa escolha com antecedência.'}
                  </p>
                </div>
              </div>

              {/* Duplo Botão Nativo de Ação do Instagram */}
              <div className="grid grid-cols-2 gap-5 pt-2">
                <div
                  className="p-6 rounded-2xl text-[26px] font-bold flex items-center justify-center gap-4 shadow-md transition-all"
                  style={{
                    backgroundColor: accentColor,
                    color: getLuminance(accentColor) > 0.5 ? '#0F172A' : '#FFFFFF',
                  }}
                >
                  <Send className="w-7 h-7 shrink-0" />
                  <span className="truncate">Enviar p/ amigos</span>
                </div>

                <div
                  className="p-6 rounded-2xl text-[26px] font-bold flex items-center justify-center gap-4 border-2 transition-all"
                  style={{
                    borderColor: isDarkTheme ? 'rgba(255,255,255,0.3)' : 'rgba(15,23,42,0.25)',
                    backgroundColor: isDarkTheme ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.04)',
                    color: textColorPrimary,
                  }}
                >
                  <Bookmark className="w-7 h-7 shrink-0" />
                  <span className="truncate">Salvar p/ consultar</span>
                </div>
              </div>

              <EcgWaveSvg color={accentColor} className="h-20" />
            </div>
          ) : isCapa ? (
            /* Capa Estilo 1 */
            <div className="flex-1 flex flex-col justify-between py-2 text-left">
              {/* Bloco Superior: Categoria + Título Hero + Subtítulo */}
              <div className="space-y-6">
                <div>
                  <span
                    className="text-xl font-bold uppercase tracking-wider px-7 py-2.5 rounded-full border-2 inline-flex items-center gap-2"
                    style={{
                      backgroundColor: isDarkTheme ? 'rgba(255,255,255,0.08)' : 'rgba(2,132,199,0.08)',
                      borderColor: isDarkTheme ? 'rgba(255,255,255,0.2)' : 'rgba(2,132,199,0.2)',
                      color: isDarkTheme ? '#C4B5FD' : '#0284C7',
                    }}
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    {slide.tarja_texto || 'PREVENÇÃO CARDIOVASCULAR'}
                  </span>
                </div>

                <h1 className="text-[78px] font-sans uppercase font-black tracking-tight leading-[1.05]">
                  <span style={{ color: textColorPrimary }}>{titlePart1} </span>
                  <span style={{ color: accentColor }}>{titlePart2}</span>
                </h1>

                {slide.subtitulo && slide.subtitulo.trim() && (
                  <p className="text-[34px] font-medium leading-relaxed opacity-90 max-w-[920px]" style={{ color: textColorSecondary }}>
                    {slide.subtitulo}
                  </p>
                )}
              </div>

              {/* Arte Visual Anatômica se presente */}
              {hasArtwork && visualPlacement !== 'background_subtle' && (
                <SlideVisualArtwork
                  slide={slide}
                  palette={palette}
                  isDarkTheme={isDarkTheme}
                  placement={visualPlacement}
                  accentColor={accentColor}
                  cardBg={cardBg}
                  cardBorder={cardBorder}
                />
              )}

              {/* Bloco Inferior: Card Monitor Clínico que Preenche o Espaço com Elegância */}
              <div
                className="p-8 rounded-3xl border-2 space-y-4 shadow-lg backdrop-blur-xs mt-6"
                style={{ backgroundColor: cardBg, borderColor: cardBorder }}
              >
                <div className="flex items-center justify-between text-xl font-bold tracking-wider uppercase border-b pb-3" style={{ borderColor: isDarkTheme ? 'rgba(255,255,255,0.12)' : '#E2E8F0', color: accentColor }}>
                  <span className="flex items-center gap-2">
                    <span className="font-mono">ECG //</span> RITMO & CONDUTA CLÍNICA
                  </span>
                  <span className="text-lg opacity-80" style={{ color: textColorSecondary }}>
                    DESLIZE PARA O LADO ➔
                  </span>
                </div>

                <EcgWaveSvg color={accentColor} className="h-20" />

                {slide.texto ? (
                  <p className="text-[26px] font-medium leading-snug pt-1" style={{ color: cardTextColor }}>
                    {slide.texto}
                  </p>
                ) : (
                  <p className="text-[24px] font-medium leading-snug pt-1 opacity-80" style={{ color: cardTextColor }}>
                    Entenda como a medicina preventiva e os exames de imagem identificam o risco antes dos primeiros sintomas.
                  </p>
                )}
              </div>
            </div>
          ) : (
            /* Conteúdo Estilo 1 */
            <div className="space-y-8 text-left">
              {/* Pill de Categoria no Topo */}
              {slide.tarja_texto && slide.tarja_texto.trim() && (
                <span
                  className="text-xl font-bold uppercase tracking-wider px-7 py-2.5 rounded-full border-2 inline-block"
                  style={{
                    backgroundColor: isDarkTheme ? 'rgba(255,255,255,0.08)' : 'rgba(2,132,199,0.08)',
                    borderColor: isDarkTheme ? 'rgba(255,255,255,0.2)' : 'rgba(2,132,199,0.2)',
                    color: isDarkTheme ? '#C4B5FD' : '#0284C7',
                  }}
                >
                  {slide.tarja_texto}
                </span>
              )}

              {/* Título Hero em 2 Tons */}
              <h1 className={`text-[68px] ${fontTitleClass}`}>
                <span style={{ color: textColorPrimary }}>{titlePart1} </span>
                <span style={{ color: accentColor }}>{titlePart2}</span>
              </h1>

              {/* Subtítulo ou Texto de Apoio */}
              {slide.subtitulo && slide.subtitulo.trim() && (
                <p className="text-[32px] font-medium leading-relaxed opacity-90" style={{ color: textColorSecondary }}>
                  {slide.subtitulo}
                </p>
              )}

              {/* Arte Visual Anatômica se presente */}
              {hasArtwork && visualPlacement !== 'background_subtle' && (
                <SlideVisualArtwork
                  slide={slide}
                  palette={palette}
                  isDarkTheme={isDarkTheme}
                  placement={visualPlacement}
                  accentColor={accentColor}
                  cardBg={cardBg}
                  cardBorder={cardBorder}
                />
              )}

              {/* Card Comparativo com Borda Fina Luminosa (Fiel a Referência Dra. Marcela) */}
              {slide.tradutor_lado_a || slide.tradutor_lado_b || (slide.comparativo_lado_a_itens && slide.comparativo_lado_a_itens.length > 0) ? (
                <div className="grid grid-cols-2 gap-6 pt-2">
                  <div
                    className="p-9 rounded-3xl border-2 space-y-6 flex flex-col justify-between min-h-[460px] shadow-sm"
                    style={{ backgroundColor: cardBg, borderColor: cardBorder }}
                  >
                    <div>
                      <span
                        className="text-[28px] font-bold uppercase tracking-wider block pb-4 border-b-2"
                        style={{ borderColor: isDarkTheme ? 'rgba(255,255,255,0.15)' : '#E2E8F0', color: textColorSecondary }}
                      >
                        {slide.tradutor_lado_a || 'Via Percutânea'}
                      </span>
                      <div className="space-y-4 pt-4">
                        {slide.comparativo_lado_a_itens?.map((item, idx) => (
                          <div key={idx} className="flex items-start gap-3 text-[26px] font-medium leading-snug" style={{ color: cardTextColor }}>
                            <span className="opacity-70 font-mono text-2xl">•</span>
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div
                    className="p-9 rounded-3xl border-2 space-y-6 flex flex-col justify-between min-h-[460px] shadow-sm"
                    style={{
                      backgroundColor: isDarkTheme ? 'rgba(165,148,249,0.12)' : 'rgba(2,132,199,0.06)',
                      borderColor: isDarkTheme ? 'rgba(165,148,249,0.35)' : 'rgba(2,132,199,0.3)',
                    }}
                  >
                    <div>
                      <span
                        className="text-[28px] font-bold uppercase tracking-wider block pb-4 border-b-2"
                        style={{ borderColor: isDarkTheme ? 'rgba(165,148,249,0.25)' : 'rgba(2,132,199,0.2)', color: accentColor }}
                      >
                        {slide.tradutor_lado_b || 'Cirurgia Aberta'}
                      </span>
                      <div className="space-y-4 pt-4">
                        {slide.comparativo_lado_b_itens?.map((item, idx) => (
                          <div key={idx} className="flex items-start gap-3 text-[26px] font-medium leading-snug" style={{ color: cardTextColor }}>
                            <span style={{ color: accentColor }} className="font-mono text-2xl">•</span>
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ) : slide.texto ? (
                <div
                  className="p-12 rounded-3xl border-2 leading-relaxed shadow-sm space-y-6"
                  style={{ backgroundColor: cardBg, borderColor: cardBorder }}
                >
                  <p className="text-[34px] font-medium leading-relaxed" style={{ color: cardTextColor }}>
                    {slide.texto}
                  </p>
                </div>
              ) : null}

              {/* Bullets em Círculo Vazado (◦) */}
              {slide.pontos && slide.pontos.length > 0 && (
                <div className="space-y-4 pt-2">
                  {slide.pontos.map((ponto, pIdx) => (
                    <div
                      key={pIdx}
                      className="p-7 rounded-2xl border-2 flex items-start gap-5 text-[28px] font-medium shadow-xs"
                      style={{ backgroundColor: cardBg, borderColor: cardBorder, color: cardTextColor }}
                    >
                      <span className="font-mono shrink-0 text-3xl" style={{ color: accentColor }}>◦</span>
                      <span className="leading-snug">{ponto}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        ) : estilo === 'editorial_stamp' ? (
          /* ==================================================================== */
          /* ESTILO 2: EDITORIAL COM SERIF & SELO (Inspirado em 8.jpg e 10.jpg)   */
          /* ==================================================================== */
          isCTA ? (
            /* CTA Estilo 2 */
            <div className="space-y-8 text-left">
              <div className="space-y-4">
                <h1 className="text-[74px] font-serif font-bold tracking-tight leading-[1.08]" style={{ color: textColorPrimary }}>
                  {titlePart1} <span className="italic font-normal" style={{ color: isDarkTheme ? '#FEF08A' : accentColor }}>{titlePart2}</span>
                </h1>

                {/* Selo Postal Serrilhado Nobre */}
                <div className="inline-block pt-1">
                  <div
                    className="px-8 py-3 text-2xl font-serif italic font-bold tracking-wide shadow-sm inline-flex items-center"
                    style={{
                      backgroundColor: accentColor,
                      color: getLuminance(accentColor) > 0.5 ? '#0F172A' : '#FFFFFF',
                      clipPath: 'polygon(0% 0%, 4% 50%, 0% 100%, 96% 100%, 100% 50%, 96% 0%)',
                    }}
                  >
                    {slide.palavra_destaque || slide.tarja_texto || 'AÇÃO RECOMENDADA'}
                  </div>
                </div>
              </div>

              <div
                className="p-12 rounded-3xl border-2 leading-relaxed shadow-sm space-y-4"
                style={{ backgroundColor: cardBg, borderColor: cardBorder }}
              >
                <p className="text-[34px] font-serif italic leading-relaxed" style={{ color: cardTextColor }}>
                  &ldquo;{slide.texto || 'A melhor decisão médica é aquela tomada com informação de qualidade, antes de qualquer emergência.'}&rdquo;
                </p>
                {slide.subtitulo && (
                  <p className="text-[26px] pt-4 font-sans opacity-85" style={{ color: textColorSecondary }}>
                    {slide.subtitulo}
                  </p>
                )}
              </div>

              {/* Assinatura de Estúdio Editorial e Botão Nobre */}
              <div
                className="p-7 rounded-2xl border-2 flex items-center justify-between"
                style={{
                  backgroundColor: isDarkTheme ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)',
                  borderColor: isDarkTheme ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.1)',
                }}
              >
                <div className="flex flex-col">
                  <span className="text-3xl font-bold font-serif" style={{ color: textColorPrimary }}>
                    {persona.nome}
                  </span>
                  <span className="text-xl opacity-75" style={{ color: textColorSecondary }}>
                    {persona.especialidade}
                  </span>
                </div>
                <div
                  className="px-8 py-4 text-2xl font-semibold rounded-xl border-2 flex items-center gap-3"
                  style={{
                    borderColor: accentColor,
                    color: accentColor,
                    backgroundColor: isDarkTheme ? 'rgba(165,148,249,0.12)' : 'rgba(165,148,249,0.08)',
                  }}
                >
                  <Bookmark className="w-7 h-7" />
                  <span>Salvar no Feed</span>
                </div>
              </div>
            </div>
          ) : (
            /* Conteúdo Estilo 2 */
            <div className="space-y-8 text-left">
              <div className="space-y-4">
                {/* TÍTULO COMPLETO COM SERIF NOBRE */}
                <h1 className="text-[76px] font-serif font-bold tracking-tight leading-[1.08]" style={{ color: textColorPrimary }}>
                  {titlePart1} <span className="italic font-normal" style={{ color: isDarkTheme ? '#FEF08A' : accentColor }}>{titlePart2}</span>
                </h1>

                {slide.subtitulo && slide.subtitulo.trim() && (
                  <p className="text-[34px] font-sans font-medium tracking-tight opacity-90 leading-relaxed" style={{ color: textColorSecondary }}>
                    {slide.subtitulo}
                  </p>
                )}

                {/* Selo / Stamp Postal Serrilhado Nobre */}
                {(slide.palavra_destaque || slide.tarja_texto) && (
                  <div className="inline-block pt-1">
                    <div
                      className="px-8 py-3 text-2xl font-serif italic font-bold tracking-wide shadow-sm inline-flex items-center"
                      style={{
                        backgroundColor: accentColor,
                        color: getLuminance(accentColor) > 0.5 ? '#0F172A' : '#FFFFFF',
                        clipPath: 'polygon(0% 0%, 4% 50%, 0% 100%, 96% 100%, 100% 50%, 96% 0%)',
                      }}
                    >
                      {slide.palavra_destaque || slide.tarja_texto}
                    </div>
                  </div>
                )}
              </div>

              {/* Arte Visual Anatômica se presente */}
              {hasArtwork && visualPlacement !== 'background_subtle' && (
                <SlideVisualArtwork
                  slide={slide}
                  palette={palette}
                  isDarkTheme={isDarkTheme}
                  placement={visualPlacement}
                  accentColor={accentColor}
                  cardBg={cardBg}
                  cardBorder={cardBorder}
                />
              )}

              {slide.texto && (
                <div
                  className="p-12 rounded-3xl border-2 leading-relaxed shadow-sm"
                  style={{ backgroundColor: cardBg, borderColor: cardBorder }}
                >
                  <p className="text-[34px] font-normal leading-relaxed" style={{ color: cardTextColor }}>
                    {slide.texto}
                  </p>
                </div>
              )}

              {slide.pontos && slide.pontos.length > 0 && (
                <div className="space-y-4 pt-2">
                  {slide.pontos.map((ponto, pIdx) => (
                    <div key={pIdx} className="flex items-start gap-4 text-[28px]" style={{ color: cardTextColor }}>
                      <span className="font-serif italic font-bold leading-none text-3xl" style={{ color: accentColor }}>—</span>
                      <span className="leading-relaxed">{ponto}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        ) : estilo === 'ui_card_tradutor' ? (
          /* ==================================================================== */
          /* ESTILO 3: UI CARD TRADUTOR REAL (Cores do Brandbook da Persona)       */
          /* ==================================================================== */
          isCTA ? (
            /* CTA Estilo 3 */
            <div className="space-y-8">
              <div className="text-left space-y-3">
                <h2 className="text-[68px] font-black uppercase tracking-tight leading-[1.08]" style={{ color: textColorPrimary }}>
                  {slide.titulo || 'COMO DAR O PRÓXIMO PASSO?'}
                </h2>
                <p className="text-[32px] font-normal opacity-90 leading-relaxed" style={{ color: textColorSecondary }}>
                  {slide.subtitulo || 'Escolha como aplicar este conhecimento hoje:'}
                </p>
              </div>

              {/* Card Flutuante UI nas cores do brandbook da persona médica */}
              <div
                className="p-10 rounded-3xl shadow-2xl border-2 space-y-7 transition-all"
                style={{
                  backgroundColor: isDarkTheme ? (palette.bgSecondary || '#362C5B') : (palette.bgCard || '#FFFFFF'),
                  borderColor: isDarkTheme ? 'rgba(165,148,249,0.35)' : 'rgba(0,0,0,0.1)',
                  color: isDarkTheme ? '#FFFFFF' : textColorPrimary,
                }}
              >
                <div
                  className="flex items-center justify-between text-xl pb-5 font-bold border-b-2"
                  style={{ borderColor: isDarkTheme ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.08)' }}
                >
                  <span
                    className="px-6 py-2.5 rounded-full border-2 flex items-center gap-2"
                    style={{
                      backgroundColor: isDarkTheme ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.05)',
                      borderColor: isDarkTheme ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.08)',
                    }}
                  >
                    Opções Práticas ▾
                  </span>
                  <ArrowLeftRight className="w-7 h-7" style={{ color: accentColor }} />
                  <span
                    className="px-6 py-2.5 rounded-full border-2 flex items-center gap-2"
                    style={{
                      backgroundColor: isDarkTheme ? 'rgba(165,148,249,0.2)' : 'rgba(165,148,249,0.12)',
                      borderColor: isDarkTheme ? 'rgba(165,148,249,0.4)' : 'rgba(165,148,249,0.3)',
                    }}
                  >
                    Ação Recomendada ▾
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-5">
                  <div
                    className="p-8 rounded-2xl min-h-[220px] border-2 space-y-4 flex flex-col justify-between"
                    style={{
                      backgroundColor: isDarkTheme ? 'rgba(0,0,0,0.28)' : 'rgba(0,0,0,0.03)',
                      borderColor: isDarkTheme ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)',
                    }}
                  >
                    <p className="text-[26px] font-medium leading-snug">
                      {slide.tradutor_lado_a || 'Ainda com alguma dúvida? Comente aqui embaixo.'}
                    </p>
                    <div className="flex items-center gap-2 font-bold opacity-80" style={{ color: accentColor }}>
                      <MessageCircle className="w-6 h-6" />
                      <span className="text-xl">Deixe sua pergunta</span>
                    </div>
                  </div>

                  <div
                    className="p-8 rounded-2xl min-h-[220px] border-2 space-y-4 flex flex-col justify-between"
                    style={{
                      backgroundColor: isDarkTheme ? 'rgba(165,148,249,0.18)' : 'rgba(165,148,249,0.08)',
                      borderColor: isDarkTheme ? 'rgba(165,148,249,0.4)' : 'rgba(165,148,249,0.25)',
                    }}
                  >
                    <p className="text-[26px] font-bold leading-snug">
                      {slide.tradutor_lado_b || 'Salve para não esquecer no próximo check-up.'}
                    </p>
                    <div className="flex items-center gap-2 font-bold" style={{ color: accentColor }}>
                      <Bookmark className="w-6 h-6" />
                      <span className="text-xl">Salvar no Perfil</span>
                    </div>
                  </div>
                </div>
              </div>

              {slide.texto && (
                <p className="text-[26px] px-4 text-center font-normal opacity-85 leading-relaxed" style={{ color: textColorSecondary }}>
                  {slide.texto}
                </p>
              )}
            </div>
          ) : (
            /* Conteúdo Estilo 3 */
            <div className="space-y-7">
              {/* Título do Slide no Topo */}
              <div className="text-left space-y-3">
                <h2 className="text-[68px] font-black uppercase tracking-tight leading-[1.08]" style={{ color: textColorPrimary }}>
                  {slide.titulo}
                </h2>
                {slide.subtitulo && (
                  <p className="text-[32px] font-normal opacity-90 leading-relaxed" style={{ color: textColorSecondary }}>
                    {slide.subtitulo}
                  </p>
                )}
              </div>

              {/* Arte Visual Anatômica se presente */}
              {hasArtwork && visualPlacement !== 'background_subtle' && (
                <SlideVisualArtwork
                  slide={slide}
                  palette={palette}
                  isDarkTheme={isDarkTheme}
                  placement={visualPlacement}
                  accentColor={accentColor}
                  cardBg={cardBg}
                  cardBorder={cardBorder}
                />
              )}

              {/* Card Flutuante UI Tradutor (Harmonizado com a Paleta Oficial da Persona) */}
              <div
                className="p-10 rounded-3xl shadow-2xl border-2 space-y-7 transition-all"
                style={{
                  backgroundColor: isDarkTheme ? (palette.bgSecondary || '#362C5B') : (palette.bgCard || '#FFFFFF'),
                  borderColor: isDarkTheme ? 'rgba(165,148,249,0.3)' : 'rgba(0,0,0,0.1)',
                  color: isDarkTheme ? '#FFFFFF' : textColorPrimary,
                }}
              >
                {/* Header do Tradutor: Seletores com Seta Dupla */}
                <div
                  className="flex items-center justify-between text-xl pb-5 font-bold border-b-2"
                  style={{ borderColor: isDarkTheme ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.08)' }}
                >
                  <span
                    className="px-6 py-2.5 rounded-full backdrop-blur-xs flex items-center gap-2 border-2"
                    style={{
                      backgroundColor: isDarkTheme ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.05)',
                      borderColor: isDarkTheme ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.08)',
                    }}
                  >
                    O que o paciente relata ▾
                  </span>
                  <ArrowLeftRight className="w-7 h-7" style={{ color: accentColor }} />
                  <span
                    className="px-6 py-2.5 rounded-full backdrop-blur-xs flex items-center gap-2 border-2"
                    style={{
                      backgroundColor: isDarkTheme ? 'rgba(165,148,249,0.2)' : 'rgba(165,148,249,0.12)',
                      borderColor: isDarkTheme ? 'rgba(165,148,249,0.4)' : 'rgba(165,148,249,0.3)',
                    }}
                  >
                    A realidade clínica ▾
                  </span>
                </div>

                {/* Duas Colunas com Contraste 100% Garantido */}
                <div className="grid grid-cols-2 gap-5">
                  {/* Lado A: Paciente */}
                  <div
                    className="p-8 rounded-2xl min-h-[240px] border-2 space-y-4 flex flex-col justify-between"
                    style={{
                      backgroundColor: isDarkTheme ? 'rgba(0,0,0,0.28)' : 'rgba(0,0,0,0.03)',
                      borderColor: isDarkTheme ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)',
                    }}
                  >
                    <p className="text-[28px] font-medium leading-snug" style={{ color: isDarkTheme ? '#FFFFFF' : textColorPrimary }}>
                      {tradutorA}
                    </p>
                    <div className="flex items-center gap-2 text-lg pt-2" style={{ color: textColorSecondary }}>
                      <Mic className="w-6 h-6" />
                      <Volume2 className="w-6 h-6" />
                    </div>
                  </div>

                  {/* Lado B: Fato Clínico */}
                  <div
                    className="p-8 rounded-2xl min-h-[240px] border-2 space-y-4 flex flex-col justify-between"
                    style={{
                      backgroundColor: isDarkTheme ? 'rgba(165,148,249,0.18)' : 'rgba(165,148,249,0.08)',
                      borderColor: isDarkTheme ? 'rgba(165,148,249,0.38)' : 'rgba(165,148,249,0.25)',
                    }}
                  >
                    <p className="text-[28px] font-bold leading-snug" style={{ color: isDarkTheme ? '#FFFFFF' : textColorPrimary }}>
                      {tradutorB}
                    </p>
                    <div className="flex items-center gap-2 text-lg pt-2 font-bold" style={{ color: accentColor }}>
                      <Check className="w-6 h-6" />
                      <span>Fato Médico</span>
                    </div>
                  </div>
                </div>
              </div>

              {slide.texto && slide.texto !== tradutorA && (
                <p className="text-[26px] px-4 text-center font-normal opacity-85 leading-relaxed" style={{ color: textColorSecondary }}>
                  {slide.texto}
                </p>
              )}
            </div>
          )
        ) : estilo === 'pop_tarja' ? (
          /* ==================================================================== */
          /* ESTILO 4: POP EDITORIAL COM TARJA & BARCODE (Fiel à Ref 4.jpg & 9)   */
          /* ==================================================================== */
          isCTA ? (
            /* CTA Estilo 4 */
            <div className="space-y-8 text-left">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-4 flex-1">
                  <h2 className="text-[76px] font-black uppercase tracking-tighter leading-none" style={{ color: textColorPrimary }}>
                    {slide.titulo || 'NÃO GUARDE ESSE CONHECIMENTO!'}
                  </h2>

                  <div className="inline-block pt-1">
                    <span className="text-2xl px-8 py-3.5 bg-amber-300 text-slate-950 font-black uppercase rounded-sm shadow-xs tracking-wide inline-block">
                      {slide.tarja_texto || slide.palavra_destaque || 'COMPARTILHE NO DIRECT OU SALVE'}
                    </span>
                  </div>
                </div>

                <div className="shrink-0 pt-1">
                  <BarcodeSvg color={textColorSecondary} />
                </div>
              </div>

              <div
                className="p-12 rounded-3xl border-l-8 leading-relaxed shadow-sm"
                style={{
                  backgroundColor: cardBg,
                  borderLeftColor: '#F59E0B',
                  borderTopColor: cardBorder,
                  borderRightColor: cardBorder,
                  borderBottomColor: cardBorder,
                }}
              >
                <p className="text-[34px] font-bold leading-relaxed" style={{ color: cardTextColor }}>
                  {slide.texto || 'Envie este post agora para quem você sabe que precisa priorizar a saúde e fazer os exames em dia.'}
                </p>
              </div>

              {/* Botão de Alto Impacto */}
              <div
                className="p-7 text-[28px] rounded-2xl font-black uppercase tracking-wider flex items-center justify-center gap-4 shadow-md"
                style={{
                  backgroundColor: accentColor,
                  color: getLuminance(accentColor) > 0.5 ? '#0F172A' : '#FFFFFF',
                }}
              >
                <Send className="w-8 h-8" />
                <span>Toque no aviãozinho e envie</span>
              </div>
            </div>
          ) : (
            /* Conteúdo Estilo 4 */
            <div className="space-y-8 text-left">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-4 flex-1">
                  {/* Título Massivo em Caixa Alta */}
                  <h2 className="text-[78px] font-black uppercase tracking-tighter leading-none" style={{ color: textColorPrimary }}>
                    {slide.titulo}
                  </h2>

                  {/* Tarja Adesiva Marcante */}
                  {(slide.tarja_texto || slide.palavra_destaque) && (
                    <div className="inline-block pt-1">
                      <span className="text-2xl px-8 py-3.5 bg-amber-300 text-slate-950 font-black uppercase rounded-sm shadow-xs tracking-wide inline-block">
                        {slide.tarja_texto || slide.palavra_destaque}
                      </span>
                    </div>
                  )}
                </div>

                {/* Barcode Contemporâneo no Canto Superior */}
                <div className="shrink-0 pt-1">
                  <BarcodeSvg color={textColorSecondary} />
                </div>
              </div>

              {slide.subtitulo && (
                <p className="text-[30px] font-bold uppercase tracking-wider opacity-90" style={{ color: accentColor }}>
                  {slide.subtitulo}
                </p>
              )}

              {/* Arte Visual Anatômica se presente */}
              {hasArtwork && visualPlacement !== 'background_subtle' && (
                <SlideVisualArtwork
                  slide={slide}
                  palette={palette}
                  isDarkTheme={isDarkTheme}
                  placement={visualPlacement}
                  accentColor={accentColor}
                  cardBg={cardBg}
                  cardBorder={cardBorder}
                />
              )}

              {slide.texto && (
                <div
                  className="p-12 rounded-3xl border-l-8 leading-relaxed shadow-sm"
                  style={{
                    backgroundColor: cardBg,
                    borderLeftColor: accentColor,
                    borderTopColor: cardBorder,
                    borderRightColor: cardBorder,
                    borderBottomColor: cardBorder,
                  }}
                >
                  <p className="text-[34px] font-medium leading-relaxed" style={{ color: cardTextColor }}>
                    {slide.texto}
                  </p>
                </div>
              )}

              {/* Bullets com Checkmarks Destacados */}
              {slide.pontos && slide.pontos.length > 0 && (
                <div className="space-y-4 pt-2">
                  {slide.pontos.map((ponto, pIdx) => (
                    <div
                      key={pIdx}
                      className="p-7 rounded-2xl text-[28px] gap-4 border-2 flex items-center font-semibold shadow-xs"
                      style={{ borderColor: cardBorder, backgroundColor: cardBg, color: cardTextColor }}
                    >
                      <CheckCircle2 className="w-8 h-8 text-emerald-500 shrink-0" />
                      <span>{ponto}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        ) : (
          /* ==================================================================== */
          /* ESTILO 5: MINIMAL MAGAZINE & RESPIRO PURO (Fiel a 12.jpg e 7.jpg)    */
          /* ==================================================================== */
          isCTA ? (
            /* CTA Estilo 5 */
            <div className="space-y-10 text-left">
              <div className="space-y-4">
                <span
                  className="text-xl font-bold uppercase tracking-widest px-7 py-2.5 rounded-full border-2 inline-block"
                  style={{
                    backgroundColor: isDarkTheme ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
                    borderColor: cardBorder,
                    color: textColorSecondary,
                  }}
                >
                  CONCLUSÃO & AÇÃO
                </span>

                <h2 className="text-[78px] font-extrabold tracking-tight leading-[1.06]" style={{ color: textColorPrimary }}>
                  {titlePart1} <span className="italic font-normal" style={{ color: accentColor }}>{titlePart2}</span>
                </h2>
              </div>

              <div
                className="p-12 rounded-3xl border-2 leading-relaxed shadow-xs"
                style={{ backgroundColor: cardBg, borderColor: cardBorder }}
              >
                <p className="text-[34px] leading-relaxed font-normal" style={{ color: cardTextColor }}>
                  {slide.texto || 'A prevenção consciente transforma o futuro da sua saúde. Agende sua consulta e mantenha seus exames em dia.'}
                </p>
              </div>

              {/* Pílula de Ação Minimalista com Seta */}
              <div className="pt-4 flex items-center justify-between">
                <div
                  className="px-9 py-5 text-2xl rounded-full border-2 flex items-center gap-4 font-semibold transition-all"
                  style={{
                    backgroundColor: isDarkTheme ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)',
                    borderColor: accentColor,
                    color: textColorPrimary,
                  }}
                >
                  <span>Salvar para a consulta</span>
                  <span className="font-mono" style={{ color: accentColor }}>──────&gt;</span>
                </div>

                <span className="text-2xl opacity-70 font-mono" style={{ color: textColorSecondary }}>
                  {persona.handle_instagram}
                </span>
              </div>
            </div>
          ) : (
            /* Conteúdo Estilo 5 */
            <div className="space-y-10 text-left">
              <div className="space-y-4">
                <h2 className="text-[78px] font-extrabold tracking-tight leading-[1.06]" style={{ color: textColorPrimary }}>
                  {titlePart1} <span className="italic font-normal" style={{ color: accentColor }}>{titlePart2}</span>
                </h2>

                {slide.subtitulo && (
                  <p className="text-[34px] font-normal leading-relaxed opacity-90" style={{ color: textColorSecondary }}>
                    {slide.subtitulo}
                  </p>
                )}
              </div>

              {/* Arte Visual Anatômica se presente */}
              {hasArtwork && visualPlacement !== 'background_subtle' && (
                <SlideVisualArtwork
                  slide={slide}
                  palette={palette}
                  isDarkTheme={isDarkTheme}
                  placement={visualPlacement}
                  accentColor={accentColor}
                  cardBg={cardBg}
                  cardBorder={cardBorder}
                />
              )}

              {slide.texto && (
                <div
                  className="p-12 rounded-3xl border-2 leading-relaxed shadow-xs"
                  style={{ backgroundColor: cardBg, borderColor: cardBorder }}
                >
                  <p className="text-[34px] leading-relaxed font-normal" style={{ color: cardTextColor }}>
                    {slide.texto}
                  </p>
                </div>
              )}

              {/* Passo a Passo ou Tópicos com Badges Circulares Limpos */}
              {slide.pontos && slide.pontos.length > 0 && (
                <div className="space-y-4">
                  {slide.pontos.map((p, pIdx) => (
                    <div
                      key={pIdx}
                      className="p-8 rounded-2xl text-[28px] gap-6 border-2 flex items-start font-medium"
                      style={{ backgroundColor: cardBg, borderColor: cardBorder, color: cardTextColor }}
                    >
                      <span
                        className="w-12 h-12 text-2xl rounded-full flex items-center justify-center font-bold text-white shrink-0 mt-0.5"
                        style={{ backgroundColor: accentColor }}
                      >
                        {pIdx + 1}
                      </span>
                      <span className="leading-snug">{p}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Pílula de Seta Minimalista Fiel a 12.jpg [ ──────> ] */}
              <div className="pt-2 flex items-center">
                <div
                  className="px-8 py-3 text-xl rounded-full border-2 flex items-center gap-3 font-medium opacity-85"
                  style={{ borderColor: cardBorder, color: textColorSecondary }}
                >
                  <span className="text-base font-mono tracking-wider">continua</span>
                  <span className="font-mono">──────&gt;</span>
                </div>
              </div>
            </div>
          )
        )}

      </div>

      {/* 5. FOOTER ULTRACLEAN (Zero Poluição / Respiro Máximo Conforme Feedback) */}
      {!hideFooter && (
        <div
          className="relative z-10 w-full flex items-center justify-between border-t-2 pt-7"
          style={{ borderColor: isDarkTheme ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.08)' }}
        >
          <span className="text-2xl font-medium opacity-75 lowercase tracking-tight" style={{ color: textColorSecondary }}>
            {persona.handle_instagram}
          </span>

          <div
            className="w-14 h-14 rounded-full flex items-center justify-center border-2 shadow-xs transition-transform hover:scale-105"
            style={{
              backgroundColor: isDarkTheme ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.06)',
              borderColor: isDarkTheme ? 'rgba(255,255,255,0.2)' : 'rgba(15,23,42,0.15)',
              color: textColorPrimary,
            }}
          >
            <ArrowRight className="w-7 h-7" />
          </div>
        </div>
      )}
    </div>
  );
}
