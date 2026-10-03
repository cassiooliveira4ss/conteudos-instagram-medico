'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Sparkles,
  Palette,
  Edit3,
  FileText,
  Save,
  Check,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Grid,
  Square,
  AlertCircle,
  ThumbsUp,
  ThumbsDown,
  Download,
  X,
} from 'lucide-react';
import { getDoctorPersona, getCarrossels, saveCarrossel, submitCarrosselFeedback } from '@/lib/supabase/db';
import { CarouselPost, ColorPalette, DoctorPersona, SlideItem } from '@/lib/types';
import { COLOR_PRESETS, DEFAULT_DOCTOR_PERSONA } from '@/lib/constants';
import SlideCanvasPreview from '@/components/carousel/SlideCanvasPreview';
import SlideStage from '@/components/carousel/SlideStage';
import SlideEditor from '@/components/carousel/SlideEditor';
import ColorPalettePicker from '@/components/carousel/ColorPalettePicker';
import CaptionExportBox from '@/components/carousel/CaptionExportBox';
import { exportCarouselAsZip } from '@/lib/export-engine';
import confetti from 'canvas-confetti';


function CarouselStudioContent() {
  const searchParams = useSearchParams();
  const paramTema = searchParams.get('tema') || '';
  const paramAngulo = searchParams.get('angulo') || '';
  const paramId = searchParams.get('id') || '';

  const [persona, setPersona] = useState<DoctorPersona>(DEFAULT_DOCTOR_PERSONA);
  const [activeTab, setActiveTab] = useState<'editor' | 'cores' | 'legenda'>('editor');
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [viewMode, setViewMode] = useState<'single' | 'grid'>('single');
  const [loadingAi, setLoadingAi] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Estado do Tema e Carrossel
  const [themeInput, setThemeInput] = useState(paramTema || 'Pressão Alta: Por que esperar sentir dor é o maior perigo?');
  const [angleInput, setAngleInput] = useState(paramAngulo || 'Dúvida comum de consultório, foco em desmistificar a hipertensão silenciosa.');
  const [totalSlidesInput, setTotalSlidesInput] = useState(6);

  // Carrossel Ativo (Padrão 4:5 Claro)
  const [post, setPost] = useState<CarouselPost>({
    id: `post_${Date.now()}`,
    tema: 'Pressão Alta: Por que esperar sentir dor é o maior perigo?',
    angulo: 'Prevenção e perigo da hipertensão silenciosa',
    especialidade: 'Cardiologia',
    total_slides: 6,
    paleta: COLOR_PRESETS[0], // Clean Clinical White
    slides: [
      {
        id: 's1',
        numero: 1,
        tipo: 'Capa',
        titulo: 'Esperar sentir dor para medir a pressão?',
        subtitulo: 'Descubra por que esse é o maior erro da prevenção cardiovascular.',
        dica_visual: 'Linha de pulso em carmim e fundo branco platina',
      },
      {
        id: 's2',
        numero: 2,
        tipo: 'Conteúdo',
        titulo: 'A Vilã Silenciosa',
        texto: 'Ao contrário do que a maioria acredita, a hipertensão arterial na maioria das vezes NÃO causa dor de cabeça, tontura ou qualquer outro sintoma evidente.',
        pontos: ['Sem sintomas nas fases iniciais', 'Dano progressivo nos vasos e coração'],
        dica_visual: 'Card de destaque suave',
      },
      {
        id: 's3',
        numero: 3,
        tipo: 'Mito vs Verdade',
        titulo: 'Mito vs Verdade',
        texto: 'Mito: "Minha pressão está ótima porque não sinto nada."\nVerdade: O único modo confiável de saber é medindo com aparelho calibrado!',
        pontos: ['Medição regular semestral', 'Registro em horários variados'],
        dica_visual: 'Comparativo visual limpo',
      },
      {
        id: 's4',
        numero: 4,
        tipo: 'Conteúdo',
        titulo: 'O Que a Pressão Alta Descontrolada Faz',
        texto: 'Quando não tratada a tempo, a pressão alta sobrecarrega silenciosamente os órgãos nobres:',
        pontos: ['Coração (Risco de infarto e insuficiência)', 'Cérebro (Risco de AVC)', 'Rins (Perda de função renal)'],
        dica_visual: 'Ícones dos 3 órgãos vitais',
      },
      {
        id: 's5',
        numero: 5,
        tipo: 'Dica Prática',
        titulo: 'Como Medir Corretamente em Casa',
        texto: '1. Fique em repouso por 5 minutos antes da medição.\n2. Não tome café ou fume 30 min antes.\n3. Braço apoiado na altura do coração com as costas retas.',
        pontos: ['Repouso de 5 min', 'Sem café antes', 'Braço na altura do coração'],
        dica_visual: 'Checklist ilustrado',
      },
      {
        id: 's6',
        numero: 6,
        tipo: 'CTA Final',
        titulo: 'Cuidar da sua pressão é um ato de amor',
        texto: 'Quando foi a última vez que você mediu a sua pressão? Salve este post e compartilhe com seus familiares!',
        dica_visual: 'Ícone de salvar e compartilhar',
      },
    ],
    legenda: 'Você sabia que a pressão alta é conhecida na cardiologia como a "vilã silenciosa"?\n\nMuitas pessoas deixam de medir a pressão porque acreditam que só terão alterações se sentirem dor na nuca ou tontura. Mas a verdade é que a hipertensão age silenciosamente por anos antes de dar qualquer sinal!\n\nA única forma segura de proteger o seu coração é medir a pressão regularmente com o aparelho calibrado.\n\nSalve este post para não esquecer essas dicas e compartilhe com quem você ama!',
    hashtags: ['#cardiologia', '#hipertensao', '#pressaoalta', '#saudecardiaca', '#prevencao', '#medicinahumanizada'],
    created_at: new Date().toISOString(),
  });

function createDefaultSlides(tema: string, angulo?: string, persona?: DoctorPersona): SlideItem[] {
  const layout = persona?.brandbook?.estilo_layout_favorito || 'clinical_contrast_cards';
  const now = Date.now();
  return [
    {
      id: `s1_${now}`,
      numero: 1,
      tipo: 'Capa',
      titulo: tema || 'Título do Carrossel',
      subtitulo: angulo || 'O que você precisa saber para proteger sua saúde hoje.',
      dica_visual: 'Destaque visual minimalista e impactante',
      estilo_design: layout,
    },
    {
      id: `s2_${now}`,
      numero: 2,
      tipo: 'Conteúdo',
      titulo: 'O Que a Ciência Revela',
      texto: angulo || 'Muitas dúvidas surgem no consultório sobre este assunto. Vamos analisar com base em evidências clínicas.',
      pontos: ['Evidência científica comprovada', 'Diferença entre mito e prática'],
      dica_visual: 'Card de destaque suave',
      estilo_design: layout,
    },
    {
      id: `s3_${now}`,
      numero: 3,
      tipo: 'Mito vs Verdade',
      titulo: 'Mito vs Verdade',
      texto: 'Mito: "Basta seguir orientações genéricas da internet."\nVerdade: Cada caso clínico exige avaliação médica individualizada e criteriosa.',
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
      estilo_design: layout,
    },
    {
      id: `s5_${now}`,
      numero: 5,
      tipo: 'Dica Prática',
      titulo: 'Como Agir com Segurança',
      texto: '1. Mantenha seus exames em dia.\n2. Não tome decisões sem orientação especializada.\n3. Converse com seu médico de confiança.',
      pontos: ['Check-up preventivo em dia', 'Ajuste personalizado'],
      dica_visual: 'Checklist ilustrado',
      estilo_design: layout,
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

  useEffect(() => {
    async function loadInitial() {
      const p = await getDoctorPersona();
      setPersona(p);

      if (paramId) {
        const posts = await getCarrossels();
        const found = posts.find((c) => c.id === paramId);
        if (found) {
          const finalTema = found.tema || paramTema || 'Tema Clínico';
          const finalAngulo = found.angulo || paramAngulo || '';
          const validSlides =
            found.slides && Array.isArray(found.slides) && found.slides.length > 0
              ? found.slides
              : createDefaultSlides(finalTema, finalAngulo, p);

          const postWithSlides: CarouselPost = {
            ...found,
            tema: finalTema,
            angulo: finalAngulo,
            slides: validSlides,
            total_slides: validSlides.length,
            paleta: found.paleta || p.brandbook?.paleta || COLOR_PRESETS[0],
          };
          setPost(postWithSlides);
          setThemeInput(finalTema);
          setAngleInput(finalAngulo);
          setTotalSlidesInput(validSlides.length);
        } else if (paramTema) {
          const validSlides = createDefaultSlides(paramTema, paramAngulo, p);
          setPost((prev) => ({
            ...prev,
            id: paramId,
            tema: paramTema,
            angulo: paramAngulo || '',
            slides: validSlides,
            total_slides: validSlides.length,
            paleta: p.brandbook?.paleta || prev.paleta,
          }));
          setThemeInput(paramTema);
          setAngleInput(paramAngulo || '');
          setTotalSlidesInput(validSlides.length);
        }
      } else if (paramTema) {
        const validSlides = createDefaultSlides(paramTema, paramAngulo, p);
        setPost((prev) => ({
          ...prev,
          tema: paramTema,
          angulo: paramAngulo || '',
          slides: validSlides,
          total_slides: validSlides.length,
          paleta: p.brandbook?.paleta || prev.paleta,
        }));
        setThemeInput(paramTema);
        setAngleInput(paramAngulo || '');
        setTotalSlidesInput(validSlides.length);
      } else {
        // Inicializa o novo carrossel com o Design System / Brandbook extraído da persona ativa!
        const brandPalette = p.brandbook?.paleta;
        if (brandPalette && brandPalette.bgPrimary && brandPalette.accentPrimary) {
          setPost((prev) => ({
            ...prev,
            paleta: brandPalette,
            especialidade: p.especialidade,
          }));
        }
      }
    }
    loadInitial();
  }, [paramId, paramTema, paramAngulo]);

  // Roteirizar com IA (Gemini)
  const handleGenerateWithAi = async () => {
    if (!themeInput.trim()) {
      setErrorMsg('Por favor, informe o tema do carrossel.');
      return;
    }

    setLoadingAi(true);
    setErrorMsg('');
    try {
      const activePalette = post.paleta || persona.brandbook?.paleta || COLOR_PRESETS[0];

      const res = await fetch('/api/carousel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          persona,
          tema: themeInput,
          angulo: angleInput,
          total_slides: totalSlidesInput,
          paleta: activePalette,
          paletaId: activePalette.id,
        }),
      });

      const data = await res.json();
      if (data.success && data.carrossel) {
        setPost(data.carrossel);
        setCurrentSlideIndex(0);
        confetti({ particleCount: 50, spread: 70, origin: { y: 0.7 } });
      } else {
        setErrorMsg(data.error || 'Erro ao gerar roteiro de carrossel.');
      }
    } catch (err: unknown) {
      console.error(err);
      setErrorMsg('Erro de conexão ao chamar a IA do Gemini.');
    } finally {
      setLoadingAi(false);
    }
  };

  // Salvar no Banco
  const handleSavePost = async () => {
    try {
      const saved = await saveCarrossel(post);
      setPost(saved);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.85 } });
    } catch (err) {
      console.error('Erro ao salvar carrossel:', err);
    }
  };

  // Atualizar Paleta
  const handleUpdatePalette = (newPalette: ColorPalette) => {
    setPost((prev) => ({
      ...prev,
      paleta: newPalette,
    }));
  };

  // Atualizar Slide
  const handleUpdateSlide = (index: number, updatedSlide: SlideItem) => {
    setPost((prev) => {
      const newSlides = [...prev.slides];
      newSlides[index] = updatedSlide;
      return { ...prev, slides: newSlides };
    });
  };

  // Adicionar Slide
  const handleAddSlide = () => {
    setPost((prev) => {
      const nextNum = prev.slides.length + 1;
      const newSlide: SlideItem = {
        id: `slide_${nextNum}_${Date.now()}`,
        numero: nextNum,
        tipo: 'Conteúdo',
        titulo: `Novo Ponto Importante`,
        texto: 'Digite aqui a explicação concisa deste slide.',
        dica_visual: 'Card ilustrativo',
      };
      const updatedSlides = [...prev.slides, newSlide];
      return {
        ...prev,
        total_slides: updatedSlides.length,
        slides: updatedSlides,
      };
    });
    setCurrentSlideIndex(post.slides.length);
  };

  // Excluir Slide
  const handleDeleteSlide = (index: number) => {
    if (post.slides.length <= 2) return;
    setPost((prev) => {
      const filtered = prev.slides.filter((_, i) => i !== index);
      const renumbered = filtered.map((s, i) => ({ ...s, numero: i + 1 }));
      return {
        ...prev,
        total_slides: renumbered.length,
        slides: renumbered,
      };
    });
    if (currentSlideIndex >= post.slides.length - 1) {
      setCurrentSlideIndex(Math.max(0, post.slides.length - 2));
    }
  };

  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [feedbackReason, setFeedbackReason] = useState<'muito_ia' | 'muito_formal' | 'texto_longo' | 'cores_inadequadas' | 'pouco_cientifico'>('muito_ia');
  const [feedbackCustomText, setFeedbackCustomText] = useState('');
  const [feedbackSent, setFeedbackSent] = useState<'positivo' | 'negativo' | null>(null);
  const [isExportingZip, setIsExportingZip] = useState(false);


  // Ações de Feedback Loop da IA
  const handleThumbsUp = async () => {
    try {
      await submitCarrosselFeedback(post.id, persona.id || 'persona_default', {
        id: `fb_${Date.now()}`,
        post_id: post.id,
        persona_id: persona.id || 'persona_default',
        tipo: 'positivo',
        criado_em: new Date().toISOString(),
      });
      setFeedbackSent('positivo');
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.75 } });
      setTimeout(() => setFeedbackSent(null), 4000);
    } catch (err) {
      console.error('Erro ao salvar feedback positivo:', err);
    }
  };

  const handleThumbsDownSubmit = async () => {
    try {
      await submitCarrosselFeedback(post.id, persona.id || 'persona_default', {
        id: `fb_${Date.now()}`,
        post_id: post.id,
        persona_id: persona.id || 'persona_default',
        tipo: 'negativo',
        motivo: feedbackReason,
        comentario: feedbackCustomText,
        criado_em: new Date().toISOString(),
      });
      setFeedbackSent('negativo');
      setFeedbackModalOpen(false);
      setTimeout(() => setFeedbackSent(null), 4000);
    } catch (err) {
      console.error('Erro ao salvar feedback negativo:', err);
    }
  };

  // Exportação rápida de ZIP 4:5
  const handleQuickExportZip = async () => {
    setIsExportingZip(true);
    try {
      const nodes: HTMLElement[] = [];
      for (let i = 1; i <= post.slides.length; i++) {
        // Tenta pegar do container de alta definição ou da tela
        const el = document.getElementById(`export-canvas-${i}`) || document.getElementById(`slide-canvas-${i}`);
        if (el) nodes.push(el);
      }

      if (nodes.length === 0) {
        alert('Slides não encontrados para exportação. Aguarde o carregamento.');
        return;
      }

      await exportCarouselAsZip(post, nodes);
      confetti({ particleCount: 80, spread: 90, origin: { y: 0.7 } });
    } catch (err) {
      console.error('Erro ao exportar carrossel em ZIP:', err);
      alert('Houve um erro ao gerar o arquivo .ZIP.');
    } finally {
      setIsExportingZip(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* BARRA SUPERIOR: TEMA & IA */}
      <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-slate-200 space-y-4 shadow-sm bg-white">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-sky-50 text-[#0284C7] border border-sky-200">
                Carousel Studio AI • Proporção 4:5 Feed
              </span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                Médico: <b>{persona.nome}</b>
              </span>
              {persona.brandbook?.paleta?.nome && (
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-600" />
                  Brandbook: <b>{persona.brandbook.paleta.nome}</b> ({persona.brandbook.estilo_layout_favorito || 'editorial_stamp'})
                </span>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Estúdio de Roteiro & Design do Carrossel
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Feedback Loop (Aprender com Bons e Ruins) */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-2xl border border-slate-200">
              <button
                type="button"
                onClick={handleThumbsUp}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  feedbackSent === 'positivo'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'hover:bg-white text-slate-700 hover:text-emerald-700'
                }`}
                title="Salvar como Exemplo de Ouro (A IA usará este post como padrão nos próximos roteiros)"
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                <span>{feedbackSent === 'positivo' ? 'Exemplo Salvo!' : 'Amei (Few-Shot)'}</span>
              </button>

              <button
                type="button"
                onClick={() => setFeedbackModalOpen(true)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  feedbackSent === 'negativo'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'hover:bg-white text-slate-700 hover:text-rose-700'
                }`}
                title="Não gostei - Criar restrição para a IA não repetir este erro"
              >
                <ThumbsDown className="w-3.5 h-3.5" />
                <span>{feedbackSent === 'negativo' ? 'Restrição Salva!' : 'Ajustar IA'}</span>
              </button>
            </div>

            {/* Exportar Pacote .ZIP */}
            <button
              type="button"
              onClick={handleQuickExportZip}
              disabled={isExportingZip}
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-sky-600 to-sky-700 hover:from-sky-700 hover:to-sky-600 text-white text-xs sm:text-sm font-bold shadow-md shadow-sky-600/20 transition-all disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>{isExportingZip ? 'Gerando ZIP...' : 'Baixar ZIP 4:5'}</span>
            </button>

            <button
              type="button"
              onClick={handleSavePost}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all ${
                savedSuccess
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 shadow-2xs'
              }`}
            >
              {savedSuccess ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Salvo!</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 text-[#0284C7]" />
                  <span>Salvar</span>
                </>
              )}
            </button>
          </div>
        </div>


        {/* Inputs de Criação */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2">
          <div className="md:col-span-6 space-y-1">
            <label className="text-xs font-bold text-slate-700">Tema ou Dúvida Central do Post</label>
            <input
              type="text"
              value={themeInput}
              onChange={(e) => setThemeInput(e.target.value)}
              placeholder="Ex: Café e Coração: Amigo ou Inimigo?"
              className="w-full text-xs sm:text-sm bg-slate-50 text-slate-900 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#0284C7] focus:bg-white font-medium"
            />
          </div>

          <div className="md:col-span-4 space-y-1">
            <label className="text-xs font-bold text-slate-700">Ângulo / Objetivo do Conteúdo</label>
            <input
              type="text"
              value={angleInput}
              onChange={(e) => setAngleInput(e.target.value)}
              placeholder="Ex: Desmistificar, tom acolhedor"
              className="w-full text-xs sm:text-sm bg-slate-50 text-slate-900 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#0284C7] focus:bg-white font-medium"
            />
          </div>

          <div className="md:col-span-2 flex items-end">
            <button
              type="button"
              onClick={handleGenerateWithAi}
              disabled={loadingAi}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#0369A1] hover:from-[#0369A1] hover:to-[#0284C7] text-white text-xs sm:text-sm font-bold shadow-md shadow-sky-600/20 transition-all disabled:opacity-50"
            >
              {loadingAi ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Gerando...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Roteirizar IA</span>
                </>
              )}
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {/* ÁREA PRINCIPAL DO ESTÚDIO (2 COLUNAS) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* COLUNA ESQUERDA: ABAS DE CONTROLE (EDITOR / CORES / LEGENDA) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Navegação de Abas */}
          <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
            <button
              type="button"
              onClick={() => setActiveTab('editor')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'editor'
                  ? 'bg-sky-50 text-[#0284C7] border border-sky-200 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Edit3 className="w-4 h-4 text-[#0284C7]" />
              <span>✍️ Roteiro & Slides</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('cores')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'cores'
                  ? 'bg-sky-50 text-[#0284C7] border border-sky-200 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Palette className="w-4 h-4 text-[#0284C7]" />
              <span>🎨 Identidade Visual</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('legenda')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'legenda'
                  ? 'bg-sky-50 text-[#0284C7] border border-sky-200 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <FileText className="w-4 h-4 text-[#D97706]" />
              <span>📝 Legenda & Export</span>
            </button>
          </div>

          {/* Conteúdo da Aba Ativa */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-200 bg-white shadow-xs">
            {activeTab === 'editor' && (
              <SlideEditor
                slides={post.slides}
                currentIndex={currentSlideIndex}
                onSelectSlide={(idx) => setCurrentSlideIndex(idx)}
                onChangeSlide={handleUpdateSlide}
                onAddSlide={handleAddSlide}
                onDeleteSlide={handleDeleteSlide}
                tema={post.tema}
              />
            )}

            {activeTab === 'cores' && (
              <ColorPalettePicker
                palette={post.paleta}
                personaPalette={persona.brandbook?.paleta}
                onChange={handleUpdatePalette}
              />
            )}

            {activeTab === 'legenda' && (
              <CaptionExportBox
                post={post}
                persona={persona}
                currentSlideIndex={currentSlideIndex}
                onUpdateLegenda={(leg) => setPost((prev) => ({ ...prev, legenda: leg }))}
                onUpdateHashtags={(tags) => setPost((prev) => ({ ...prev, hashtags: tags }))}
              />
            )}
          </div>
        </div>

        {/* COLUNA DIREITA: LIVE INSTAGRAM PREVIEW 4:5 */}
        <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
          <div className="glass-panel p-5 sm:p-6 rounded-3xl border border-slate-200 space-y-4 shadow-md bg-white">
            {/* Controles do Preview */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Live Instagram Preview (4:5)
                </span>
              </div>

              {/* Alternar modo de visualização */}
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => setViewMode('single')}
                  className={`p-1.5 rounded-lg ${viewMode === 'single' ? 'bg-[#0284C7] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
                  title="Slide Único"
                >
                  <Square className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-lg ${viewMode === 'grid' ? 'bg-[#0284C7] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
                  title="Grade com Todos os Slides"
                >
                  <Grid className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* MODO SLIDE ÚNICO (4:5) */}
            {viewMode === 'single' ? (
              <div className="space-y-4">
                <div className="max-w-[380px] mx-auto">
                  <SlideStage className="shadow-2xl">
                    <SlideCanvasPreview
                      slide={post.slides[currentSlideIndex] || post.slides[0]}
                      totalSlides={post.slides.length}
                      palette={post.paleta}
                      persona={persona}
                    />
                  </SlideStage>
                </div>

                {/* Paginação do Preview */}
                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setCurrentSlideIndex((prev) => Math.max(0, prev - 1))}
                    disabled={currentSlideIndex === 0}
                    className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 disabled:opacity-30 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <div className="flex items-center gap-1.5">
                    {post.slides.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setCurrentSlideIndex(idx)}
                        className={`h-2 rounded-full transition-all ${
                          idx === currentSlideIndex
                            ? 'w-6 bg-[#0284C7]'
                            : 'w-2 bg-slate-300 hover:bg-slate-400'
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setCurrentSlideIndex((prev) => Math.min(post.slides.length - 1, prev + 1))}
                    disabled={currentSlideIndex === post.slides.length - 1}
                    className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 disabled:opacity-30 transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              /* MODO GRADE COMPLETA (4:5) */
              <div className="grid grid-cols-2 gap-3 max-h-[520px] overflow-y-auto pr-1 scrollbar-thin">
                {post.slides.map((slide, sIdx) => (
                  <div
                    key={slide.id || sIdx}
                    onClick={() => {
                      setCurrentSlideIndex(sIdx);
                      setViewMode('single');
                    }}
                    className="cursor-pointer group hover:scale-[1.02] transition-transform"
                  >
                    <SlideStage className="border border-slate-200 shadow-xs">
                      <SlideCanvasPreview
                        slide={slide}
                        totalSlides={post.slides.length}
                        palette={post.paleta}
                        persona={persona}
                      />
                    </SlideStage>
                    <span className="text-[11px] font-semibold text-slate-600 text-center block mt-1">
                      Slide {sIdx + 1} ({slide.tipo})
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* CONTAINER INVISÍVEL PARA EXPORTAÇÃO HD (1080x1350 px) */}

      <div
        id="export-slides-container"
        className="fixed -left-[9999px] top-0 pointer-events-none opacity-0"
        style={{ width: '1080px' }}
      >
        {post.slides.map((s, idx) => (
          <div key={s.id || idx} style={{ width: '1080px', height: '1350px' }}>
            <SlideCanvasPreview
              id={`export-canvas-${idx + 1}`}
              slide={{ ...s, numero: idx + 1 }}
              totalSlides={post.slides.length}
              palette={post.paleta}
              persona={persona}
            />
          </div>
        ))}
      </div>

      {/* MODAL DE FEEDBACK NEGATIVO / AJUSTE DE IA */}
      {feedbackModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 max-w-md w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                <ThumbsDown className="w-5 h-5 text-rose-600" />
                O que a IA deve evitar nos próximos posts?
              </h3>
              <button
                type="button"
                onClick={() => setFeedbackModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Isso criará uma regra negativa no Voice-DNA de <b>{persona.nome}</b> para que a IA não repita esse erro.
            </p>

            <div className="space-y-2">
              {[
                { id: 'muito_ia', label: '🤖 Soou como IA genérica ou clichê' },
                { id: 'texto_longo', label: '📜 Texto longo ou denso demais nos slides' },
                { id: 'muito_formal', label: '🧊 Tom muito frio, solene ou distante' },
                { id: 'cores_inadequadas', label: '🎨 Cores ou diagramação visual ruim' },
                { id: 'pouco_cientifico', label: '🔬 Pouco embasamento ou clareza médica' },
              ].map((item) => (
                <label
                  key={item.id}
                  className={`flex items-center gap-2.5 p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                    feedbackReason === item.id
                      ? 'border-rose-500 bg-rose-50 text-rose-900 font-bold'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <input
                    type="radio"
                    name="feedbackReason"
                    value={item.id}
                    checked={feedbackReason === item.id}
                    onChange={(e) => setFeedbackReason(e.target.value as any)}
                    className="accent-rose-600"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>

            <div className="space-y-1 pt-1">
              <label className="text-xs font-bold text-slate-700">Comentário Adicional (Opcional):</label>
              <input
                type="text"
                value={feedbackCustomText}
                onChange={(e) => setFeedbackCustomText(e.target.value)}
                placeholder="Ex: Não use termos como 'segredo' ou metáforas longas"
                className="w-full text-xs bg-slate-50 text-slate-900 px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-rose-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setFeedbackModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleThumbsDownSubmit}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 shadow-md shadow-rose-600/20"
              >
                Salvar Regra na IA
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🚀 PALCO OFF-SCREEN DEDICADO PARA EXPORTAÇÃO HD 1080x1350 (4:5 INSTAGRAM FEED) */}
      <div
        id="offscreen-export-stage"
        aria-hidden="true"
        className="pointer-events-none select-none"
        style={{
          position: 'fixed',
          left: '-99999px',
          top: 0,
          width: '1080px',
          opacity: 0,
          zIndex: -9999,
        }}
      >
        {post.slides.map((slide, idx) => (
          <div
            key={`export-container-${slide.id || idx}`}
            id={`export-canvas-${idx + 1}`}
            style={{
              width: '1080px',
              height: '1350px',
              minWidth: '1080px',
              minHeight: '1350px',
              maxWidth: '1080px',
              maxHeight: '1350px',
              overflow: 'hidden',
              boxSizing: 'border-box',
            }}
          >
            <SlideCanvasPreview
              slide={slide}
              totalSlides={post.slides.length}
              palette={post.paleta}
              persona={persona}
              isExport={true}
              id={`export-slide-${idx + 1}`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}


export default function CarouselStudioPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-500">Carregando Carousel Studio...</div>}>
      <CarouselStudioContent />
    </Suspense>
  );
}
