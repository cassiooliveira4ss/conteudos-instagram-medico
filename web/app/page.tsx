'use client';

import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { getDoctorPersona, getCarrossels, getPautas } from '@/lib/supabase/db';
import { CarouselPost, ColorPalette, DoctorPersona, PautaItem } from '@/lib/types';
import { COLOR_PRESETS, DEFAULT_DOCTOR_PERSONA } from '@/lib/constants';
import SlideCanvasPreview from '@/components/carousel/SlideCanvasPreview';
import SlideStage from '@/components/carousel/SlideStage';
import PautaCard from '@/components/pautas/PautaCard';
import { generateCanvaCsv, downloadFile } from '@/lib/export-utils';
import {
  Sparkles,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Flame,
  CheckCircle2,
  FileSpreadsheet,
} from 'lucide-react';
import confetti from 'canvas-confetti';

const TOPICOS_RAPIDOS = [
  'Pressão Alta: Por que esperar sentir dor é o maior perigo?',
  'Café faz mal para o coração? O que a ciência diz',
  '3 Sinais no seu corpo que indicam estresse cardiovascular',
  'Colesterol Alto: Mitos e Verdades no consultório',
];

export default function HomePage() {
  const [persona, setPersona] = useState<DoctorPersona>(DEFAULT_DOCTOR_PERSONA);
  const [carrossels, setCarrossels] = useState<CarouselPost[]>([]);
  const [pautas, setPautas] = useState<PautaItem[]>([]);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  // Post Demo 4:5
  const [interactivePost, setInteractivePost] = useState<CarouselPost>({
    id: 'demo_home',
    tema: 'Pressão Alta: Por que esperar sentir dor é o maior perigo?',
    angulo: 'Prevenção e perigo da hipertensão silenciosa',
    especialidade: 'Cardiologia',
    total_slides: 5,
    paleta: COLOR_PRESETS[0],
    slides: [
      {
        id: 'h1',
        numero: 1,
        tipo: 'Capa',
        titulo: 'Esperar sentir dor para medir a pressão?',
        subtitulo: 'Descubra por que esse é o maior erro da prevenção cardiovascular.',
        palavra_destaque: 'Silenciosa',
        estilo_design: 'editorial_stamp',
      },
      {
        id: 'h2',
        numero: 2,
        tipo: 'Conteúdo',
        titulo: 'A Vilã Silenciosa',
        texto: 'Ao contrário do que a maioria acredita, a hipertensão na maioria das vezes NÃO causa dor de cabeça ou tontura.',
        pontos: ['Sem sintomas nas fases iniciais', 'Dano progressivo nos vasos e coração'],
        estilo_design: 'pop_tarja',
        tarja_texto: 'SEM NENHUM SINTOMA PRÉVIO',
      },
      {
        id: 'h3',
        numero: 3,
        tipo: 'Mito vs Verdade',
        titulo: 'Mito vs Verdade',
        texto: 'Mito: "Minha pressão está ótima porque não sinto nada."\nVerdade: O único modo seguro é medindo com aparelho calibrado!',
        tradutor_lado_a: '“Não sinto nada, então está tudo 100%.”',
        tradutor_lado_b: 'Vasos e coração sofrem sobrecarga silenciosa.',
        estilo_design: 'ui_card_tradutor',
      },
      {
        id: 'h4',
        numero: 4,
        tipo: 'Dica Prática',
        titulo: 'Como Agir a Partir de Hoje',
        texto: 'Pequenas mudanças diárias reduzem em até 80% o risco de complicações:',
        pontos: ['30 min de caminhada diária', 'Controle do sal e estresse', 'Check-up preventivo'],
        estilo_design: 'magazine_minimal',
      },
      {
        id: 'h5',
        numero: 5,
        tipo: 'CTA Final',
        titulo: 'Cuidar de você é prioridade',
        texto: 'Quando foi a última vez que você mediu a sua pressão? Salve este post e compartilhe com sua família!',
        estilo_design: 'magazine_minimal',
      },
    ],
    legenda: 'Você sabia que a pressão alta é conhecida na cardiologia como a "vilã silenciosa"?\n\nSalve este post para consultar sempre!',
    hashtags: ['#cardiologia', '#saudecardiaca', '#prevencao', '#estilodevida', '#medicinahumanizada'],
    created_at: new Date().toISOString(),
  });

  useEffect(() => {
    async function loadData() {
      try {
        const [loadedPersona, loadedPosts, loadedPautas] = await Promise.all([
          getDoctorPersona(),
          getCarrossels(),
          getPautas(),
        ]);
        setPersona(loadedPersona);
        setCarrossels(loadedPosts);
        setPautas(loadedPautas);
      } catch (err) {
        console.error('Erro ao carregar dashboard:', err);
      }
    }
    loadData();
  }, []);

  const handleQuickTopicSelect = (topic: string) => {
    setInteractivePost((prev) => ({
      ...prev,
      tema: topic,
      slides: prev.slides.map((s, idx) =>
        idx === 0
          ? { ...s, titulo: topic }
          : s
      ),
    }));
    setActiveSlideIndex(0);
    confetti({ particleCount: 25, spread: 50 });
  };

  return (
    <div className="space-y-16">
      {/* ==================================================================== */}
      {/* 1. HERO SECTION (DERMEXCEL LUXURY EDITORIAL TEMPLATE) */}
      {/* ==================================================================== */}
      <section className="hero">
        <h1 className="small-team" id="smallTeam">
          <span className="word"><span>Conteúdo</span></span>&nbsp;
          <span className="word"><span>médico,</span></span>
        </h1>

        <div className="big-results-wrap">
          <div className="big-results" id="bigResults">
            <span className="letter">b</span>
            <span className="letter">i</span>
            <span className="letter">g</span>
            <span className="letter">&nbsp;</span>
            <span className="letter">r</span>
            <span className="letter">e</span>
            <span className="letter">s</span>
            <span className="letter">u</span>
            <span className="letter">l</span>
            <span className="letter">t</span>
            <span className="letter">s</span>
          </div>
        </div>

        {/* Card Row of Editorial Portraits (Tilted Fan Effect) */}
        {/* Card Row of Medical Carousel Posts (4:5 Tilted Fan Effect) */}
        <div className="cards-row" id="cardsRow">
          <div className="card card-1" title="Capa: Esperar sentir dor para medir a pressão?">
            <img src="/posts/card_1.png" alt="Post Médico - Capa: Esperar sentir dor para medir a pressão?" />
          </div>
          <div className="card card-2" title="Contraste Clínico: A Vilã Silenciosa">
            <img src="/posts/card_2.png" alt="Post Médico - Contraste Clínico: A Vilã Silenciosa" />
          </div>
          <div className="card card-3" title="Fisiopatologia: O que acontece escondido?">
            <img src="/posts/card_3.png" alt="Post Médico - Fisiopatologia: O que acontece escondido?" />
          </div>
          <div className="card card-4" title="Supernicho: Operou na infância e nunca mais foi ao cardio?">
            <img src="/posts/card_4.png" alt="Post Médico - Supernicho: Cardiopatia Congênita no Adulto" />
          </div>
          <div className="card card-5" title="Comparação de Exames: Holter 24h vs ECG 10s">
            <img src="/posts/card_5.png" alt="Post Médico - Comparação de Exames: Holter 24h vs ECG 10s" />
          </div>
          <div className="card card-6" title="Cardiologia do Esporte: CrossFit e Corrida">
            <img src="/posts/card_6.png" alt="Post Médico - Cardiologia do Esporte: CrossFit e Corrida" />
          </div>
          <div className="card card-7" title="Guia Prático: Como Medir Corretamente">
            <img src="/posts/card_7.png" alt="Post Médico - Guia Prático: Como Medir Corretamente" />
          </div>
          <div className="card card-8" title="CTA Final: Cuidar do seu coração é uma escolha diária">
            <img src="/posts/card_8.png" alt="Post Médico - CTA Final: Salvar e Compartilhar" />
          </div>
        </div>

        {/* Subline Action */}
        <div className="subline" id="subline">
          <Link href="/carrossel" className="arrow-pill">
            <span>Roteirizar Carrossel 4:5</span>
            <span className="ar">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="7" y1="17" x2="17" y2="7" />
                <polyline points="7 7 17 7 17 17" />
              </svg>
            </span>
          </Link>
          <div className="subline-text">
            8 pilares clínicos • Formato 4:5 oficial do feed • Zero cara de IA genérica.
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 2. ESTÚDIO INTERATIVO & SIMULADOR AO VIVO (4:5) */}
      {/* ==================================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-10 rounded-3xl bg-white border border-[#E5E3DC] shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ECEAE3] text-[#141413] text-xs font-bold uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-[#141413]" />
                <span>Simulador de Postagem em Tempo Real</span>
              </div>

              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#141413] tracking-tight leading-tight">
                Design editorial autêntico com <span className="font-serif italic font-normal">tipografia mista,</span> selos e cartões de tradução.
              </h2>

              <p className="text-sm sm:text-base text-[#706E66] leading-relaxed">
                Escolha um tema abaixo para ver como o algoritmo transforma o conhecimento médico em um carrossel de alto impacto visual e retenção no feed:
              </p>

              {/* Chips de Tópicos Rápidos */}
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#706E66] block">
                  ⚡ Selecione um tema para o simulador:
                </span>
                <div className="flex flex-wrap gap-2">
                  {TOPICOS_RAPIDOS.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => handleQuickTopicSelect(topic)}
                      className="text-xs font-bold px-3.5 py-2 rounded-xl bg-[#F6F5F2] hover:bg-[#141413] text-[#4A4842] hover:text-[#F6F5F2] border border-[#E5E3DC] transition-all text-left truncate max-w-xs shadow-2xs"
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  href={`/carrossel?tema=${encodeURIComponent(interactivePost.tema)}`}
                  className="px-6 py-3 rounded-full bg-[#141413] hover:bg-[#2E2D29] text-[#F6F5F2] text-sm font-bold transition-all inline-flex items-center gap-2 shadow-md"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Abrir no Carousel Studio</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  href="/pautas"
                  className="px-5 py-3 rounded-full bg-[#F6F5F2] hover:bg-[#E5E3DC] border border-[#E5E3DC] text-[#141413] text-sm font-bold transition-all"
                >
                  Gerador de Pautas do Mês
                </Link>
              </div>
            </div>

            {/* Simulador 4:5 */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="w-full max-w-[340px] space-y-3">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-bold text-[#141413]">
                    Preview do Feed (4:5)
                  </span>
                  <span className="text-[10px] font-mono font-bold text-[#706E66] bg-[#ECEAE3] px-2 py-0.5 rounded">
                    1080 x 1350 px
                  </span>
                </div>

                <SlideStage className="rounded-2xl overflow-hidden shadow-xl border border-[#E5E3DC]">
                  <SlideCanvasPreview
                    slide={interactivePost.slides[activeSlideIndex] || interactivePost.slides[0]}
                    totalSlides={interactivePost.slides.length}
                    palette={interactivePost.paleta}
                    persona={persona}
                  />
                </SlideStage>

                {/* Paginação */}
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveSlideIndex((p) => Math.max(0, p - 1))}
                    disabled={activeSlideIndex === 0}
                    className="p-2 rounded-xl bg-[#F6F5F2] hover:bg-[#E5E3DC] text-[#141413] disabled:opacity-30 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <div className="flex items-center gap-1.5">
                    {interactivePost.slides.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveSlideIndex(idx)}
                        className={`h-2 rounded-full transition-all ${
                          idx === activeSlideIndex ? 'w-5 bg-[#141413]' : 'w-2 bg-[#E5E3DC]'
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveSlideIndex((p) => Math.min(interactivePost.slides.length - 1, p + 1))}
                    disabled={activeSlideIndex === interactivePost.slides.length - 1}
                    className="p-2 rounded-xl bg-[#F6F5F2] hover:bg-[#E5E3DC] text-[#141413] disabled:opacity-30 transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 3. SECTION 2: CLINICAL FRAMEWORK ARCHITECTURE (DERMEXCEL STYLE) */}
      {/* ==================================================================== */}
      <section className="team-section">
        <div className="team-head">
          <div>
            <div className="eyebrow">CLINICAL FRAMEWORK ARCHITECTURE</div>
            <h2>
              Biocentric Integration<br />of <em>Medical Science</em> and <em>Digital Voice</em>.
            </h2>
          </div>
          <p>
            Explore o framework sistemático de conteúdo médico humanizado, equilibrando rigor científico do CFM com copywriting de alta retenção no Instagram.
          </p>
        </div>

        <div className="team-grid" id="teamGrid">
          <div className="t-card">
            <img src="https://cdn.shopify.com/s/files/1/0185/5999/1872/files/enr-1x1-01.jpg?v=1782002435?w=400&h=540&fit=crop&crop=faces&q=80" alt="Cardiologia Preventiva" />
            <div className="t-meta">
              <div className="nm">Cardiologia & Longevidade</div>
              <div className="rl">Prevenção Primária</div>
            </div>
          </div>

          <div className="t-card">
            <img src="https://cdn.shopify.com/s/files/1/0185/5999/1872/files/dermd_portrait-02.jpg?v=1782006127?w=400&h=540&fit=crop&crop=faces&q=80" alt="Medicina do Estilo de Vida" />
            <div className="t-meta">
              <div className="nm">Medicina do Estilo de Vida</div>
              <div className="rl">Sono, Estresse & Nutrição</div>
            </div>
          </div>

          <div className="t-card">
            <img src="https://cdn.shopify.com/s/files/1/0185/5999/1872/files/moist-3x4-05.jpg?v=1781995150?w=400&h=540&fit=crop&crop=faces&q=80" alt="Dermatologia & Saúde Integral" />
            <div className="t-meta">
              <div className="nm">Dermatologia Clínica</div>
              <div className="rl">Saúde da Pele & Barreira</div>
            </div>
          </div>

          <div className="t-card">
            <img src="https://cdn.shopify.com/s/files/1/0185/5999/1872/files/lit-3x4-09.jpg?v=1781989746?w=400&h=540&fit=crop&crop=faces&q=80" alt="Endocrinologia & Metabolismo" />
            <div className="t-meta">
              <div className="nm">Endocrinologia & Metabologia</div>
              <div className="rl">Equilíbrio Hormonal</div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 4. SECTION 3: STATS (DERMEXCEL STYLE) */}
      {/* ==================================================================== */}
      <section className="stats">
        <div className="stats-inner">
          <h3>
            Cellular Clinical<br /> <em>Intelligence</em>.
          </h3>
          <div className="stat-block">
            <div className="num"><span>64</span><small>+</small></div>
            <div className="lbl">Carrosséis Shipped</div>
          </div>
          <div className="stat-block">
            <div className="num"><span>4</span><small>:5</small></div>
            <div className="lbl">Formato Oficial Feed</div>
          </div>
          <div className="stat-block">
            <div className="num"><span>100</span><small>%</small></div>
            <div className="lbl">Rigor Ético CFM</div>
          </div>
        </div>
      </section>
    </div>
  );
}
