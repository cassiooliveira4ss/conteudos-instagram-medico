'use client';

import React, { useState } from 'react';
import { DesignStyleType, SlideItem, SlideType, VisualImageType } from '@/lib/types';
import {
  Plus,
  Trash2,
  Edit3,
  Type,
  FileText,
  ListPlus,
  X,
  Sparkles,
  RefreshCw,
  Layout,
  ArrowLeftRight,
  Highlighter,
  Stamp,
  BookOpen,
  Bookmark,
  MessageSquare,
  ExternalLink,
  Users,
  HelpCircle,
  Camera,
  Layers,
  PenTool,
  Palette,
  Wand2,
} from 'lucide-react';

interface SlideEditorProps {
  slides: SlideItem[];
  currentIndex: number;
  onSelectSlide: (index: number) => void;
  onChangeSlide: (index: number, updatedSlide: SlideItem) => void;
  onAddSlide: () => void;
  onDeleteSlide: (index: number) => void;
  tema?: string;
}

const SLIDE_TYPES: SlideType[] = [
  'Capa',
  'Conteúdo',
  'Mito vs Verdade',
  'Alerta',
  'Dica Prática',
  'CTA Final',
];

const ESTILOS_DESIGN: { id: DesignStyleType; nome: string; desc: string; icon: React.ComponentType<{ className?: string }> }[] = [
  {
    id: 'clinical_contrast_cards',
    nome: 'Clinical Contrast & ECG (Dra. Marcela)',
    desc: 'Benchmark Oficial: Fundo Índigo, Título em 2 tons, cards com borda fina branca e onda cardíaca contínua.',
    icon: Sparkles,
  },
  {
    id: 'editorial_stamp',
    nome: 'Editorial Nobre com Serif & Selo',
    desc: 'Estilo Revista de Prestígio (Refs 2, 8 e 10): Tipografia serifada nobre com itálicos, selo postal serrilhado e respiro.',
    icon: Stamp,
  },
  {
    id: 'ui_card_tradutor',
    nome: 'Card UI Tradutor / Comparativo',
    desc: 'Estilo Tradutor Oficial (Ref 3): Card flutuante nas cores oficiais do brandbook com seletores de fala vs realidade clínica.',
    icon: ArrowLeftRight,
  },
  {
    id: 'pop_tarja',
    nome: 'Pop Editorial com Tarja & Barcode',
    desc: 'Estilo Pop (Refs 4 e 9): Título massivo em caixa alta, tarja adesiva marcante e barcode contemporâneo.',
    icon: Highlighter,
  },
  {
    id: 'magazine_minimal',
    nome: 'Minimalismo Médico Puro',
    desc: 'Estilo Minimal (Refs 12, 6 e 7): Espaço negativo generoso, tipografia refinada e pílula de seta minimalista.',
    icon: BookOpen,
  },
];

const CTA_PRESETS = [
  {
    id: 'salvar_compartilhar',
    nome: 'Salvar & Compartilhar',
    desc: 'Autoridade médica e prevenção familiar.',
    icon: Bookmark,
    titulo: 'Gostou deste conteúdo? Salve e compartilhe.',
    texto: 'O esclarecimento preventivo é o primeiro passo para a longevidade. Envie para quem precisa dessa orientação hoje.',
    subtitulo: 'Compartilhe com quem precisa entender essa escolha com antecedência.',
    tarja: 'PREVENÇÃO & AÇÃO',
    palavra: 'COMPARTILHE',
  },
  {
    id: 'comente_direct',
    nome: 'Comente Palavra-Chave (Direct)',
    desc: 'Automação de Direct e entrega de material/PDF gratuito.',
    icon: MessageSquare,
    titulo: 'Quer receber o Guia Preventivo Completo?',
    texto: 'Comente a palavra "CORAÇÃO" ou "CHECKUP" aqui embaixo que te envio o material gratuito em PDF direto no seu Direct.',
    subtitulo: 'Material prático baseado em diretrizes médicas oficiais.',
    tarja: 'MATERIAL NO DIRECT',
    palavra: 'COMENTE NO POST',
  },
  {
    id: 'link_bio',
    nome: 'Agendar Consulta / Link na Bio',
    desc: 'Conversão de pacientes para atendimento clínico.',
    icon: ExternalLink,
    titulo: 'Cuide da sua saúde com avaliação individualizada.',
    texto: 'Exames alterados ou sintomas silenciosos exigem acompanhamento presencial. Acesse o link da minha bio para agendar sua consulta.',
    subtitulo: 'Atendimento humanizado em cardiologia clínica e preventiva.',
    tarja: 'AVALIAÇÃO MÉDICA',
    palavra: 'LINK NA BIO',
  },
  {
    id: 'marcar_familiar',
    nome: 'Marcar Familiar ou Amigo',
    desc: 'Lembrete de saúde para pais, cônjuges ou amigos.',
    icon: Users,
    titulo: 'Quem na sua família precisa ler isto hoje?',
    texto: 'Muitas condições cardíacas evoluem silenciosamente. Marque aqui alguém especial para lembrar da importância de manter os exames em dia.',
    subtitulo: 'Cuidar de quem amamos é um ato de prevenção diária.',
    tarja: 'LEMBRETE DE SAÚDE',
    palavra: 'MARQUE ALGUÉM',
  },
  {
    id: 'pergunta_debate',
    nome: 'Pergunta & Debate Clínico',
    desc: 'Estimula dúvidas reais e comentários no post.',
    icon: HelpCircle,
    titulo: 'E você, quando fez seu último check-up?',
    texto: 'Você já realizou este exame ou costuma adiar as consultas de rotina? Deixe sua pergunta nos comentários que vou responder pessoalmente!',
    subtitulo: 'Tire suas dúvidas diretamente com a médica especialista.',
    tarja: 'DEBATE CLÍNICO',
    palavra: 'DEIXE SUA DÚVIDA',
  },
];

const VISUAL_IMAGE_STYLES: {
  id: VisualImageType;
  nome: string;
  badge: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'foto_editorial',
    nome: 'Fotografia Editorial',
    badge: '35mm Real',
    desc: 'Luz natural, consultório ou estilo de vida autêntico, sem cara de IA.',
    icon: Camera,
  },
  {
    id: 'desenho_anatomico',
    nome: 'Desenho / Ilustração',
    badge: 'Traço Nobre',
    desc: 'Ilustração médica artística em traço fino e estilo gravura clássica.',
    icon: Palette,
  },
  {
    id: 'figura_cientifica',
    nome: 'Figura Científica 3D',
    badge: 'Diagnóstico',
    desc: 'Visualização tomográfica, angiotomografia e modelo 3D translúcido.',
    icon: Layers,
  },
  {
    id: 'esboco_minimalista',
    nome: 'Esboço Minimalista',
    badge: 'Line Art',
    desc: 'Traço contínuo moderno, metáfora conceitual e sofisticação limpa.',
    icon: PenTool,
  },
];

export default function SlideEditor({
  slides,
  currentIndex,
  onSelectSlide,
  onChangeSlide,
  onAddSlide,
  onDeleteSlide,
  tema,
}: SlideEditorProps) {
  const currentSlide = slides[currentIndex] || slides[0];
  const [generatingImg, setGeneratingImg] = useState(false);
  const [suggestingPrompt, setSuggestingPrompt] = useState(false);

  const handleFieldChange = (field: keyof SlideItem, value: unknown) => {
    onChangeSlide(currentIndex, {
      ...currentSlide,
      [field]: value,
    });
  };

  const handleAddPoint = () => {
    const pontos = currentSlide.pontos || [];
    handleFieldChange('pontos', [...pontos, 'Novo ponto chave']);
  };

  const handleUpdatePoint = (pointIndex: number, text: string) => {
    const pontos = [...(currentSlide.pontos || [])];
    pontos[pointIndex] = text;
    handleFieldChange('pontos', pontos);
  };

  const handleRemovePoint = (pointIndex: number) => {
    const pontos = (currentSlide.pontos || []).filter((_, i) => i !== pointIndex);
    handleFieldChange('pontos', pontos);
  };

  const handleSuggestPrompt = async () => {
    setSuggestingPrompt(true);
    const estiloEscolhido = currentSlide.estilo_visual_imagem || 'foto_editorial';
    try {
      const res = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'suggest_prompt',
          tema: tema || currentSlide.titulo,
          titulo: currentSlide.titulo,
          subtitulo: currentSlide.subtitulo || '',
          texto: currentSlide.texto || '',
          tipoSlide: currentSlide.tipo,
          estiloVisual: estiloEscolhido,
        }),
      });
      const data = await res.json();
      if (data.success && data.prompt) {
        handleFieldChange('imagem_prompt', data.prompt);
      }
    } catch (e) {
      console.error('Erro ao sugerir prompt visual:', e);
    } finally {
      setSuggestingPrompt(false);
    }
  };

  const handleGenerateImage = async () => {
    const estiloEscolhido = currentSlide.estilo_visual_imagem || 'foto_editorial';
    setGeneratingImg(true);
    try {
      const res = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: currentSlide.imagem_prompt || '',
          tema: tema || currentSlide.titulo,
          titulo: currentSlide.titulo,
          subtitulo: currentSlide.subtitulo || '',
          texto: currentSlide.texto || '',
          tipoSlide: currentSlide.tipo,
          estiloVisual: estiloEscolhido,
        }),
      });
      const data = await res.json();
      if (data.success && data.imageUrl) {
        onChangeSlide(currentIndex, {
          ...currentSlide,
          imagem_url: data.imageUrl,
          imagem_prompt: data.promptUsado || currentSlide.imagem_prompt,
          estilo_visual_imagem: estiloEscolhido,
        });
      } else {
        alert(data.error || 'Erro ao gerar ilustração visual.');
      }
    } catch (e) {
      console.error(e);
      alert('Erro ao conectar com serviço de imagem.');
    } finally {
      setGeneratingImg(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Navegador de Miniaturas de Slides */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Selecione o Slide para Editar ({slides.length} slides)
          </label>
          <button
            type="button"
            onClick={onAddSlide}
            className="text-xs text-[#0284C7] hover:text-white flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-[#0284C7] border border-sky-200 transition-all font-semibold shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5" />
            Adicionar Slide
          </button>
        </div>

        <div className="flex items-center gap-2.5 overflow-x-auto pb-2 scrollbar-thin">
          {slides.map((s, idx) => {
            const isSelected = idx === currentIndex;
            return (
              <button
                key={s.id || idx}
                type="button"
                onClick={() => onSelectSlide(idx)}
                className={`flex-shrink-0 w-28 p-3 rounded-2xl text-left border transition-all shadow-2xs ${
                  isSelected
                    ? 'border-[#0284C7] bg-sky-50/80 ring-2 ring-[#0284C7]/20 shadow-md'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-mono font-bold text-[#0284C7]">
                    #{idx + 1}
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-medium truncate max-w-[50px]">
                    {s.tipo}
                  </span>
                </div>
                <p className="text-xs font-bold text-slate-900 line-clamp-2 leading-tight">
                  {s.titulo || `Slide ${idx + 1}`}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Formulário de Edição do Slide Selecionado */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <Edit3 className="w-4 h-4 text-[#0284C7]" />
            <h4 className="text-sm font-bold text-slate-900">
              Editando Slide {currentIndex + 1} de {slides.length}
            </h4>
          </div>

          <div className="flex items-center gap-2">
            {/* Seletor de Tipo */}
            <select
              value={currentSlide.tipo}
              onChange={(e) => handleFieldChange('tipo', e.target.value as SlideType)}
              className="text-xs bg-slate-50 text-slate-800 px-3 py-1.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#0284C7] font-medium"
            >
              {SLIDE_TYPES.map((t) => (
                <option key={t} value={t}>
                  Tipo: {t}
                </option>
              ))}
            </select>

            {slides.length > 2 && (
              <button
                type="button"
                onClick={() => onDeleteSlide(currentIndex)}
                title="Excluir este slide"
                className="p-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* 🎯 PRESETS ESTRATÉGICOS DE CTA MÉDICA (Exibido no slide de CTA Final) */}
        {(currentSlide.tipo === 'CTA Final' || currentSlide.numero === slides.length) && (
          <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200/80 space-y-3 shadow-2xs">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-[#0284C7] flex items-center gap-1.5">
                <Bookmark className="w-3.5 h-3.5" />
                Opções & Presets de Posts com CTA
              </label>
              <span className="text-[10px] font-semibold text-sky-800 bg-white px-2 py-0.5 rounded-full border border-sky-200">
                1-Clique para aplicar
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {CTA_PRESETS.map((preset) => {
                const Icon = preset.icon;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      onChangeSlide(currentIndex, {
                        ...currentSlide,
                        titulo: preset.titulo,
                        texto: preset.texto,
                        subtitulo: preset.subtitulo,
                        tarja_texto: preset.tarja,
                        palavra_destaque: preset.palavra,
                        tradutor_lado_a: 'Tem dúvidas sobre o tema?',
                        tradutor_lado_b: 'Quer prevenir na prática?',
                      });
                    }}
                    className="p-2.5 rounded-xl border border-sky-200 bg-white hover:border-[#0284C7] hover:bg-sky-50 text-left transition-all group flex flex-col justify-between shadow-2xs"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <div className="p-1.5 rounded-lg bg-sky-100 text-[#0284C7] group-hover:bg-[#0284C7] group-hover:text-white transition-colors">
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-xs font-bold text-slate-900 group-hover:text-[#0284C7] transition-colors leading-tight">
                        {preset.nome}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500 leading-snug line-clamp-2">
                      {preset.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 🎨 SELETOR DE ESTILO VISUAL DO SLIDE (Inspirado nas Referências 1 a 4) */}
        <div className="space-y-2.5">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <Layout className="w-3.5 h-3.5 text-[#0284C7]" />
            Estilo Visual do Slide (Design de Estúdio)
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {ESTILOS_DESIGN.map((estilo) => {
              const isSelected = (currentSlide.estilo_design || (
                currentSlide.tipo === 'Capa' || currentSlide.numero === 1 ? 'editorial_stamp' :
                currentSlide.tipo === 'Mito vs Verdade' ? 'ui_card_tradutor' :
                currentSlide.tipo === 'Alerta' ? 'pop_tarja' :
                'magazine_minimal'
              )) === estilo.id;

              const Icon = estilo.icon;

              return (
                <button
                  key={estilo.id}
                  type="button"
                  onClick={() => handleFieldChange('estilo_design', estilo.id)}
                  className={`p-3 rounded-2xl text-left border transition-all flex items-start gap-2.5 shadow-2xs ${
                    isSelected
                      ? 'border-[#0284C7] bg-sky-50/90 ring-2 ring-[#0284C7]/20'
                      : 'border-slate-200 bg-slate-50 hover:bg-white hover:border-slate-300'
                  }`}
                >
                  <div className={`p-2 rounded-xl mt-0.5 ${isSelected ? 'bg-[#0284C7] text-white' : 'bg-white text-slate-600 border border-slate-200'}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">{estilo.nome}</span>
                    <span className="text-[11px] text-slate-500 line-clamp-2 leading-tight">{estilo.desc}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Campo: Título Principal */}
        <div>
          <label className="text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
            <Type className="w-3.5 h-3.5 text-[#0284C7]" />
            Título do Slide
          </label>
          <input
            type="text"
            value={currentSlide.titulo}
            onChange={(e) => handleFieldChange('titulo', e.target.value)}
            placeholder="Ex: Esperar sentir dor para medir a pressão?"
            className="w-full text-sm bg-slate-50 text-slate-900 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#0284C7] focus:bg-white transition-colors font-semibold"
          />
        </div>

        {/* Campo Dinâmico: Palavra em Destaque / Selo / Tarja */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <Stamp className="w-3.5 h-3.5 text-[#0284C7]" />
              Palavra no Selo / Destaque
            </label>
            <input
              type="text"
              value={currentSlide.palavra_destaque || ''}
              onChange={(e) => handleFieldChange('palavra_destaque', e.target.value)}
              placeholder="Ex: Silenciosa (aparece no selo recortado)"
              className="w-full text-xs bg-slate-50 text-slate-900 px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#0284C7] focus:bg-white"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <Highlighter className="w-3.5 h-3.5 text-[#D97706]" />
              Texto da Tarja / Marca-texto
            </label>
            <input
              type="text"
              value={currentSlide.tarja_texto || ''}
              onChange={(e) => handleFieldChange('tarja_texto', e.target.value)}
              placeholder="Ex: MESMO SEM SENTIR NADA"
              className="w-full text-xs bg-slate-50 text-slate-900 px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#0284C7] focus:bg-white"
            />
          </div>
        </div>

        {/* Campos Específicos para Comparativo Clínico / Tradutor */}
        <div className="p-3.5 rounded-2xl bg-indigo-50/60 border border-indigo-200/80 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#362C5B] flex items-center gap-1.5">
              <ArrowLeftRight className="w-3.5 h-3.5" />
              Comparativo Clínico (Lado A vs Lado B)
            </span>
            <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={currentSlide.anatomical_texture !== false}
                onChange={(e) => handleFieldChange('anatomical_texture', e.target.checked)}
                className="rounded border-slate-300 text-indigo-700 focus:ring-indigo-500"
              />
              <span>Textura Anatômica</span>
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <span className="text-[10px] font-semibold text-slate-600 block mb-1">Lado A (ex: Via Percutânea / Paciente diz):</span>
              <input
                type="text"
                value={currentSlide.tradutor_lado_a || ''}
                onChange={(e) => handleFieldChange('tradutor_lado_a', e.target.value)}
                placeholder="Ex: Via Percutânea (furinho na virilha)"
                className="w-full text-xs bg-white text-slate-900 px-2.5 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:border-[#0284C7]"
              />
            </div>
            <div>
              <span className="text-[10px] font-semibold text-slate-600 block mb-1">Lado B (ex: Cirurgia Aberta / Fato Clínico):</span>
              <input
                type="text"
                value={currentSlide.tradutor_lado_b || ''}
                onChange={(e) => handleFieldChange('tradutor_lado_b', e.target.value)}
                placeholder="Ex: Cirurgia Aberta (indicação precisa)"
                className="w-full text-xs bg-white text-slate-900 px-2.5 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:border-[#0284C7]"
              />
            </div>
          </div>
        </div>

        {/* Campo: Subtítulo */}
        <div>
          <label className="text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-[#D97706]" />
            Subtítulo ou Chamada
          </label>
          <input
            type="text"
            value={currentSlide.subtitulo || ''}
            onChange={(e) => handleFieldChange('subtitulo', e.target.value)}
            placeholder="Ex: Descubra por que esse é o maior erro da prevenção..."
            className="w-full text-sm bg-slate-50 text-slate-900 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#0284C7] focus:bg-white transition-colors"
          />
        </div>

        {/* Campo: Texto Principal */}
        {currentSlide.tipo !== 'Capa' && (
          <div>
            <label className="text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-[#0D9488]" />
              Texto do Conteúdo (Direto e conciso)
            </label>
            <textarea
              rows={3}
              value={currentSlide.texto || ''}
              onChange={(e) => handleFieldChange('texto', e.target.value)}
              placeholder="Digite a explicação central do slide em frases curtas e cativantes..."
              className="w-full text-sm bg-slate-50 text-slate-900 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#0284C7] focus:bg-white transition-colors resize-y leading-relaxed"
            />
          </div>
        )}

        {/* Campo: Tópicos / Pontos Chave */}
        {currentSlide.tipo !== 'Capa' && currentSlide.tipo !== 'CTA Final' && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <ListPlus className="w-3.5 h-3.5 text-[#9333EA]" />
                Pontos em Tópicos (Opcional)
              </label>
              <button
                type="button"
                onClick={handleAddPoint}
                className="text-xs text-[#9333EA] hover:underline font-bold flex items-center gap-1"
              >
                + Adicionar ponto
              </button>
            </div>

            {currentSlide.pontos && currentSlide.pontos.length > 0 ? (
              <div className="space-y-2">
                {currentSlide.pontos.map((ponto, pIdx) => (
                  <div key={pIdx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={ponto}
                      onChange={(e) => handleUpdatePoint(pIdx, e.target.value)}
                      className="w-full text-xs bg-slate-50 text-slate-900 px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#0284C7] focus:bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemovePoint(pIdx)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">Nenhum ponto em tópico adicionado.</p>
            )}
          </div>
        )}

        {/* 🎨 SEÇÃO DE CRIAÇÃO VISUAL COM IA (FOTOS, FIGURAS & DESENHOS MÉDICOS) */}
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-sky-50 via-indigo-50/40 to-slate-50 border border-sky-200 space-y-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <div>
              <label className="text-xs font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#0284C7]" />
                Criação Visual com IA (Fotos, Figuras & Desenhos)
              </label>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Identifica o tema do post e gera o recurso visual no estilo desejado (1080x1350 px).
              </p>
            </div>
            {currentSlide.imagem_url && (
              <button
                type="button"
                onClick={() => handleFieldChange('imagem_url', '')}
                className="text-[11px] text-rose-600 hover:underline font-bold flex items-center gap-1 shrink-0"
              >
                <X className="w-3.5 h-3.5" />
                Remover Visual
              </button>
            )}
          </div>

          {/* Seletor de Estilo Visual (Fotos, Ilustrações, 3D, Esboço) */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Escolha o Tipo de Arte Visual:
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {VISUAL_IMAGE_STYLES.map((style) => {
                const IconComp = style.icon;
                const isSelected =
                  (currentSlide.estilo_visual_imagem || 'foto_editorial') === style.id;
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => handleFieldChange('estilo_visual_imagem', style.id)}
                    className={`flex flex-col items-start text-left p-2.5 rounded-xl border transition-all ${
                      isSelected
                        ? 'border-[#0284C7] bg-white ring-2 ring-[#0284C7]/20 shadow-xs'
                        : 'border-slate-200/80 bg-white/70 hover:bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full mb-1">
                      <IconComp
                        className={`w-4 h-4 ${isSelected ? 'text-[#0284C7]' : 'text-slate-500'}`}
                      />
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md ${
                          isSelected
                            ? 'bg-sky-100 text-[#0284C7]'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {style.badge}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-slate-800 leading-tight">
                      {style.nome}
                    </span>
                    <span className="text-[10px] text-slate-500 line-clamp-2 mt-0.5">
                      {style.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Campo de Descrição / Prompt e Botões */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-slate-700">
                Diretriz da Cena / Conceito do Post:
              </label>
              <button
                type="button"
                onClick={handleSuggestPrompt}
                disabled={suggestingPrompt}
                className="text-[11px] text-[#0284C7] hover:underline font-bold flex items-center gap-1 disabled:opacity-50"
              >
                {suggestingPrompt ? (
                  <>
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    <span>Lendo conteúdo do post...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-3 h-3" />
                    <span>✨ Sugerir com IA (pelo conteúdo)</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={currentSlide.imagem_prompt || ''}
                onChange={(e) => handleFieldChange('imagem_prompt', e.target.value)}
                placeholder={
                  (currentSlide.estilo_visual_imagem === 'desenho_anatomico' &&
                    'Ex: Ilustração anatômica em traço fino do coração com destaque na circulação coronária') ||
                  (currentSlide.estilo_visual_imagem === 'figura_cientifica' &&
                    'Ex: Visualização 3D diagnóstica luminosa de artérias coronárias em tomografia') ||
                  (currentSlide.estilo_visual_imagem === 'esboco_minimalista' &&
                    'Ex: Linha contínua minimalista de uma xícara de café conectada a um batimento cardíaco') ||
                  'Ex: Fotografia editorial 35mm com luz natural de consultório moderno e acolhedor (ou clique em sugerir)'
                }
                className="w-full text-xs bg-white text-slate-900 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#0284C7] shadow-2xs"
              />
              <button
                type="button"
                onClick={handleGenerateImage}
                disabled={generatingImg}
                className="shrink-0 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#0284C7] via-[#0369A1] to-[#1E1B4B] hover:brightness-110 text-white text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                {generatingImg ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Gerando Arte...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {currentSlide.estilo_visual_imagem === 'desenho_anatomico'
                        ? 'Gerar Desenho'
                        : currentSlide.estilo_visual_imagem === 'figura_cientifica'
                        ? 'Gerar Figura 3D'
                        : currentSlide.estilo_visual_imagem === 'esboco_minimalista'
                        ? 'Gerar Esboço'
                        : 'Gerar Fotografia'}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Card de Visual Aplicado */}
          {currentSlide.imagem_url && (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-white border border-slate-200 shadow-2xs">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={currentSlide.imagem_url}
                alt="Preview do visual"
                className="w-14 h-16 rounded-lg object-cover border border-slate-200 shadow-2xs shrink-0"
                crossOrigin="anonymous"
              />
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    {VISUAL_IMAGE_STYLES.find((s) => s.id === currentSlide.estilo_visual_imagem)?.nome ||
                      'Fotografia Editorial'}
                  </span>
                  <span className="text-[11px] text-emerald-700 font-bold">
                    ✓ Aplicado no slide (4:5)
                  </span>
                </div>
                {currentSlide.imagem_prompt && (
                  <p className="text-[11px] text-slate-500 truncate">
                    &quot;{currentSlide.imagem_prompt}&quot;
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
