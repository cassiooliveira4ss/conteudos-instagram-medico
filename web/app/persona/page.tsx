'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  getDoctorPersonas,
  getActiveDoctorPersona,
  setActiveDoctorPersonaId,
  saveDoctorPersona,
  deleteDoctorPersona,
} from '@/lib/supabase/db';
import { compressImageFile } from '@/lib/idb';
import {
  DoctorPersona,
  BrandbookData,
  VoiceDnaData,
  VisualReferenceItem,
  DesignStyleType,
  CarouselPost,
} from '@/lib/types';
import { DEFAULT_DOCTOR_PERSONA, ESPECIALIDADES_SUGERIDAS, COLOR_PRESETS, DRA_MARCELA_BENCHMARK_PERSONA } from '@/lib/constants';
import { isSupabaseConfigured } from '@/lib/supabase/client';
import {
  Save,
  Check,
  ShieldCheck,
  Database,
  Sparkles,
  User,
  MessageSquare,
  Plus,
  Trash2,
  CheckCircle2,
  Copy,
  Users,
  Upload,
  Link2,
  Palette,
  Mic,
  Brain,
  X,
  RefreshCw,
  Sliders,
  ThumbsUp,
  AlertOctagon,
  Image as ImageIcon,
  ExternalLink,
  FileText,
} from 'lucide-react';
import { InstagramIcon } from '@/components/ui/InstagramIcon';
import confetti from 'canvas-confetti';

export default function PersonaPage() {
  const [personas, setPersonas] = useState<DoctorPersona[]>([DEFAULT_DOCTOR_PERSONA]);
  const [activePersonaId, setActivePersonaId] = useState<string>('persona_default');
  const [selectedPersonaId, setSelectedPersonaId] = useState<string>('persona_default');
  const [currentEditingPersona, setCurrentEditingPersona] = useState<DoctorPersona>(DEFAULT_DOCTOR_PERSONA);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Aba interna de edição da persona
  const [activeInnerTab, setActiveInnerTab] = useState<'identificacao' | 'brandbook' | 'voice_dna' | 'memoria'>(
    'identificacao'
  );

  // Estado da análise com IA de referências
  const [isAnalyzingReferences, setIsAnalyzingReferences] = useState(false);
  const [referenceLinkInput, setReferenceLinkInput] = useState('');
  const [referenceNotesInput, setReferenceNotesInput] = useState('');
  const [newProhibitedWord, setNewProhibitedWord] = useState('');
  const [newVocabWord, setNewVocabWord] = useState('');
  const [newTraducaoWord, setNewTraducaoWord] = useState('');
  const [newTraumaWord, setNewTraumaWord] = useState('');
  const [newPonteWord, setNewPonteWord] = useState('');
  const [isCompressingImages, setIsCompressingImages] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Carregar personas ao iniciar
  const loadData = async () => {
    try {
      setLoading(true);
      const list = await getDoctorPersonas();
      const active = await getActiveDoctorPersona();

      setPersonas(list);
      const activeId = active.id || list[0]?.id || 'persona_default';
      setActivePersonaId(activeId);
      setSelectedPersonaId(activeId);

      const found = list.find((p) => p.id === activeId) || list[0] || DEFAULT_DOCTOR_PERSONA;
      setCurrentEditingPersona(found);
    } catch (err) {
      console.error('Erro ao carregar personas:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Alternar persona selecionada para edição
  const handleSelectPersona = (p: DoctorPersona) => {
    const targetId = p.id || 'persona_default';
    setSelectedPersonaId(targetId);
    setCurrentEditingPersona(p);
    setDeleteConfirmId(null);
  };

  // Definir persona como a ativa do sistema
  const handleSetActive = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    await setActiveDoctorPersonaId(id);
    setActivePersonaId(id);
    confetti({ particleCount: 30, spread: 50, origin: { y: 0.85 } });
  };

  // Criar nova persona
  const handleCreateNewPersona = () => {
    const newId = `persona_${Date.now()}`;
    const newPersona: DoctorPersona = {
      id: newId,
      nome: 'Dra. Nova Especialista',
      crm_rqe: 'CRM 00000/UF • RQE 0000',
      especialidade: 'Dermatologia',
      subespecialidade: 'Estética & Saúde da Pele',
      handle_instagram: '@dr.novo',
      tom_de_voz: 'Tom acolhedor, sofisticado, científico e de fácil compreensão para o público geral.',
      diretrizes_eticas: 'Conforme CODAME/CFM: Sem sensacionalismo, sem garantia de resultados, foco em saúde e prevenção.',
      paleta_padrao_id: 'clean-clinical-white',
      brandbook: {
        paleta: COLOR_PRESETS[0],
        estilo_tipografico: 'editorial_serif',
        estilo_layout_favorito: 'editorial_stamp',
        densidade_texto: 'equilibrado',
        elementos_visuais: ['selo_serrilhado', 'tarja_amarela', 'foto_editorial_35mm'],
      },
      voice_dna: {
        grau_formalidade: 2,
        vocabulario_chave: ['saúde da pele', 'autocuidado consciente', 'prevenção'],
        palavras_proibidas: ['Descubra o segredo', 'Você sabia?', 'O milagre', 'Arraste para o lado'],
        gatilhos_humanizacao: ['relato de consultório', 'linguagem acolhedora'],
      },
      referencias_visuais: [],
      exemplos_ouro: [],
      restricoes_negativas: [],
    };

    setPersonas((prev) => [...prev, newPersona]);
    setSelectedPersonaId(newId);
    setCurrentEditingPersona(newPersona);
    setActiveInnerTab('identificacao');
  };

  // Duplicar persona existente
  const handleDuplicatePersona = () => {
    const newId = `persona_${Date.now()}`;
    const duplicated: DoctorPersona = {
      ...currentEditingPersona,
      id: newId,
      nome: `${currentEditingPersona.nome} (Cópia)`,
    };

    setPersonas((prev) => [...prev, duplicated]);
    setSelectedPersonaId(newId);
    setCurrentEditingPersona(duplicated);
  };

  // Carregar Perfil Benchmark (Dra. Marcela)
  const handleLoadDraMarcelaBenchmark = () => {
    const benchmarkId = DRA_MARCELA_BENCHMARK_PERSONA.id || 'persona_dra_marcela';
    const existingIndex = personas.findIndex((p) => p.id === benchmarkId);
    if (existingIndex >= 0) {
      setSelectedPersonaId(benchmarkId);
      setCurrentEditingPersona(personas[existingIndex]);
      setActiveInnerTab('brandbook');
    } else {
      setPersonas((prev) => [...prev, DRA_MARCELA_BENCHMARK_PERSONA]);
      setSelectedPersonaId(benchmarkId);
      setCurrentEditingPersona(DRA_MARCELA_BENCHMARK_PERSONA);
      setActiveInnerTab('brandbook');
    }
    confetti({ particleCount: 35, spread: 60, origin: { y: 0.85 } });
  };

  // Salvar persona atual
  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    try {
      const saved = await saveDoctorPersona(currentEditingPersona);

      setPersonas((prev) => {
        const index = prev.findIndex((p) => p.id === saved.id);
        if (index >= 0) {
          const next = [...prev];
          next[index] = saved;
          return next;
        }
        return [...prev, saved];
      });

      setSelectedPersonaId(saved.id || 'persona_default');
      setCurrentEditingPersona(saved);
      setActivePersonaId(saved.id || 'persona_default');

      setSavedSuccess(true);
      confetti({ particleCount: 45, spread: 65, origin: { y: 0.8 } });
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      console.error('Erro ao salvar persona:', err);
    }
  };

  // Excluir persona
  const handleDeletePersona = async (id: string) => {
    if (personas.length <= 1) {
      alert('Você precisa manter pelo menos 1 perfil de persona médica configurado.');
      return;
    }

    try {
      await deleteDoctorPersona(id);
      const updatedList = personas.filter((p) => p.id !== id);
      setPersonas(updatedList);

      const nextActive = updatedList[0];
      setSelectedPersonaId(nextActive.id || 'persona_default');
      setCurrentEditingPersona(nextActive);
      setActivePersonaId(nextActive.id || 'persona_default');
      setDeleteConfirmId(null);
    } catch (err) {
      console.error('Erro ao excluir persona:', err);
    }
  };

  const handleFieldChange = (field: keyof DoctorPersona, value: any) => {
    setCurrentEditingPersona((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Upload de imagens de referências visuais com compressão inteligente
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    try {
      setIsCompressingImages(true);
      const fileList = Array.from(files);
      const newRefs: VisualReferenceItem[] = await Promise.all(
        fileList.map(async (file) => {
          let base64: string;
          try {
            // Comprime client-side para 720x720 JPEG 0.75 (~35KB em vez de 5MB-10MB)
            base64 = await compressImageFile(file, 720, 720, 0.75);
          } catch {
            // Fallback para leitura direta se o formato não suportar canvas
            base64 = await new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve(reader.result as string);
              reader.onerror = reject;
              reader.readAsDataURL(file);
            });
          }

          return {
            id: `ref_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
            tipo: 'imagem',
            url_ou_base64: base64,
            preview_url: base64,
            criado_em: new Date().toISOString(),
          };
        })
      );

      setCurrentEditingPersona((prev) => ({
        ...prev,
        referencias_visuais: [...(prev.referencias_visuais || []), ...newRefs],
      }));
    } catch (err) {
      console.error('Erro ao processar imagens:', err);
      alert('Erro ao carregar e comprimir as imagens selecionadas.');
    } finally {
      setIsCompressingImages(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Adicionar link de referência (Instagram/Pinterest)
  const handleAddLinkReference = () => {
    if (!referenceLinkInput.trim()) return;
    const newRef: VisualReferenceItem = {
      id: `ref_link_${Date.now()}`,
      tipo: 'link',
      url_ou_base64: referenceLinkInput.trim(),
      preview_url: referenceLinkInput.trim(),
      criado_em: new Date().toISOString(),
    };

    setCurrentEditingPersona((prev) => ({
      ...prev,
      referencias_visuais: [...(prev.referencias_visuais || []), newRef],
    }));
    setReferenceLinkInput('');
  };

  // Remover referência
  const handleRemoveReference = (refId: string) => {
    setCurrentEditingPersona((prev) => ({
      ...prev,
      referencias_visuais: (prev.referencias_visuais || []).filter((r) => r.id !== refId),
    }));
  };

  // Analisar com IA as referências e extrair Brandbook & Voice-DNA
  const handleAnalyzeWithAI = async () => {
    const refs = currentEditingPersona.referencias_visuais || [];
    if (refs.length === 0 && !referenceNotesInput.trim()) {
      alert('Por favor, faça upload de pelo menos 1 imagem de referência ou adicione uma nota descritiva para a IA analisar.');
      return;
    }

    try {
      setIsAnalyzingReferences(true);

      const imagesPayload = refs
        .filter((r) => r.tipo === 'imagem' && r.url_ou_base64.startsWith('data:image'))
        .map((r) => {
          const match = r.url_ou_base64.match(/^data:(image\/[a-zA-Z+]+);base64,/);
          return {
            mimeType: match ? match[1] : 'image/jpeg',
            base64: r.url_ou_base64,
          };
        })
        .slice(0, 4); // Max 4 imagens para rapidez

      const linksPayload = refs.filter((r) => r.tipo === 'link').map((r) => r.url_ou_base64);

      const res = await fetch('/api/analyze-references', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          images: imagesPayload,
          links: linksPayload,
          doctorInfo: {
            nome: currentEditingPersona.nome,
            especialidade: currentEditingPersona.especialidade,
            subespecialidade: currentEditingPersona.subespecialidade,
            handle_instagram: currentEditingPersona.handle_instagram,
          },
          notes: referenceNotesInput,
        }),
      });

      const data = await res.json();
      if (data.success && data.brandbook && data.voice_dna) {
        setCurrentEditingPersona((prev) => ({
          ...prev,
          brandbook: data.brandbook,
          voice_dna: data.voice_dna,
          paleta_padrao_id: data.brandbook.paleta.id,
        }));
        confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 } });
        alert('✨ Identidade Visual (Brandbook) e Voice-DNA extraídos com sucesso! Você pode revisar e editar abaixo.');
      } else {
        alert(`Erro na análise: ${data.error || 'Não foi possível extrair a identidade.'}`);
      }
    } catch (err) {
      console.error('Erro ao analisar com IA:', err);
      alert('Ocorreu um erro ao conectar com a IA do Gemini.');
    } finally {
      setIsAnalyzingReferences(false);
    }
  };

  // Funções de manipulação do Brandbook
  const updateBrandbook = (field: keyof BrandbookData, value: any) => {
    setCurrentEditingPersona((prev) => ({
      ...prev,
      brandbook: {
        ...(prev.brandbook || {
          paleta: COLOR_PRESETS[0],
          estilo_tipografico: 'editorial_serif',
          estilo_layout_favorito: 'editorial_stamp',
          densidade_texto: 'equilibrado',
          elementos_visuais: [],
        }),
        [field]: value,
      },
    }));
  };

  // Funções de manipulação do Voice-DNA
  const updateVoiceDna = (field: keyof VoiceDnaData, value: any) => {
    setCurrentEditingPersona((prev) => ({
      ...prev,
      voice_dna: {
        ...(prev.voice_dna || {
          grau_formalidade: 2,
          vocabulario_chave: [],
          palavras_proibidas: [],
          gatilhos_humanizacao: [],
        }),
        [field]: value,
      },
    }));
  };

  const handleAddProhibitedWord = () => {
    if (!newProhibitedWord.trim()) return;
    const current = currentEditingPersona.voice_dna?.palavras_proibidas || [];
    if (!current.includes(newProhibitedWord.trim())) {
      updateVoiceDna('palavras_proibidas', [...current, newProhibitedWord.trim()]);
    }
    setNewProhibitedWord('');
  };

  const handleRemoveProhibitedWord = (word: string) => {
    const current = currentEditingPersona.voice_dna?.palavras_proibidas || [];
    updateVoiceDna(
      'palavras_proibidas',
      current.filter((w) => w !== word)
    );
  };

  const handleAddVocabWord = () => {
    if (!newVocabWord.trim()) return;
    const current = currentEditingPersona.voice_dna?.vocabulario_chave || [];
    if (!current.includes(newVocabWord.trim())) {
      updateVoiceDna('vocabulario_chave', [...current, newVocabWord.trim()]);
    }
    setNewVocabWord('');
  };

  const handleRemoveVocabWord = (word: string) => {
    const current = currentEditingPersona.voice_dna?.vocabulario_chave || [];
    updateVoiceDna(
      'vocabulario_chave',
      current.filter((w) => w !== word)
    );
  };

  const handleAddTraducaoWord = () => {
    if (!newTraducaoWord.trim()) return;
    const current = currentEditingPersona.voice_dna?.traducao_complexidade || [];
    if (!current.includes(newTraducaoWord.trim())) {
      updateVoiceDna('traducao_complexidade', [...current, newTraducaoWord.trim()]);
    }
    setNewTraducaoWord('');
  };

  const handleRemoveTraducaoWord = (word: string) => {
    const current = currentEditingPersona.voice_dna?.traducao_complexidade || [];
    updateVoiceDna('traducao_complexidade', current.filter((w) => w !== word));
  };

  const handleAddTraumaWord = () => {
    if (!newTraumaWord.trim()) return;
    const current = currentEditingPersona.voice_dna?.empatia_historico || [];
    if (!current.includes(newTraumaWord.trim())) {
      updateVoiceDna('empatia_historico', [...current, newTraumaWord.trim()]);
    }
    setNewTraumaWord('');
  };

  const handleRemoveTraumaWord = (word: string) => {
    const current = currentEditingPersona.voice_dna?.empatia_historico || [];
    updateVoiceDna('empatia_historico', current.filter((w) => w !== word));
  };

  const handleAddPonteWord = () => {
    if (!newPonteWord.trim()) return;
    const current = currentEditingPersona.voice_dna?.ponte_ciencia_habitos || [];
    if (!current.includes(newPonteWord.trim())) {
      updateVoiceDna('ponte_ciencia_habitos', [...current, newPonteWord.trim()]);
    }
    setNewPonteWord('');
  };

  const handleRemovePonteWord = (word: string) => {
    const current = currentEditingPersona.voice_dna?.ponte_ciencia_habitos || [];
    updateVoiceDna('ponte_ciencia_habitos', current.filter((w) => w !== word));
  };

  const handleRemoveNegativeRule = (indexToRemove: number) => {
    const current = currentEditingPersona.restricoes_negativas || [];
    setCurrentEditingPersona((prev) => ({
      ...prev,
      restricoes_negativas: current.filter((_, i) => i !== indexToRemove),
    }));
  };

  const activeBrandbook = currentEditingPersona.brandbook || {
    paleta: COLOR_PRESETS[0],
    estilo_tipografico: 'editorial_serif',
    estilo_layout_favorito: 'editorial_stamp',
    densidade_texto: 'equilibrado',
    elementos_visuais: ['selo_serrilhado', 'tarja_amarela'],
  };

  const activeVoiceDna = currentEditingPersona.voice_dna || {
    grau_formalidade: 2,
    vocabulario_chave: ['saúde preventiva', 'qualidade de vida', 'evidência clínica'],
    palavras_proibidas: ['Descubra o segredo', 'Você sabia?', 'O milagre', 'Arraste para o lado'],
    gatilhos_humanizacao: ['relato de consultório', 'linguagem simples'],
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-16">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
              Configurações & Triagem Médica
            </span>
            <span className="text-xs text-slate-500 font-medium">• Multi-Perfis & Brandbook</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Personas Médicas & Identidade
          </h1>
          <p className="text-sm text-slate-600">
            Gerencie perfis médicos, extraia o Brandbook e Voice-DNA a partir de referências visuais e configure o motor anti-IA.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleCreateNewPersona}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-slate-900 text-xs sm:text-sm font-bold shadow-xs transition-all"
          >
            <Plus className="w-4 h-4 text-[#0284C7]" />
            <span>Nova Persona</span>
          </button>

          <button
            type="button"
            onClick={() => handleSave()}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all ${
              savedSuccess
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                : 'bg-gradient-to-r from-[#0284C7] to-[#0369A1] hover:from-[#0369A1] hover:to-[#0284C7] text-white shadow-md shadow-sky-600/20'
            }`}
          >
            {savedSuccess ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            <span>{savedSuccess ? 'Salvo!' : 'Salvar Alterações'}</span>
          </button>
        </div>
      </div>

      {/* SELETOR EM CARDS DE PERSONAS CADASTRADAS */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#0284C7]" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Selecione ou Alterne entre suas Personas Médicas ({personas.length})
            </h2>
          </div>
          <span className="text-[11px] text-slate-500">
            Clique em um perfil para editar ou clique no selo para torná-lo ativo
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {personas.map((p) => {
            const isSelected = selectedPersonaId === p.id;
            const isActive = activePersonaId === p.id;

            return (
              <div
                key={p.id || p.nome}
                onClick={() => handleSelectPersona(p)}
                className={`relative group cursor-pointer p-4 rounded-2xl border transition-all duration-200 ${
                  isSelected
                    ? 'bg-white border-[#0284C7] shadow-md shadow-sky-500/10 ring-2 ring-[#0284C7]/20'
                    : 'bg-white/80 hover:bg-white border-slate-200 hover:border-slate-300 shadow-xs'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs ${
                        isActive ? 'bg-sky-600 text-white shadow-xs' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {p.nome ? p.nome.charAt(p.nome.indexOf(' ') + 1 || 0).toUpperCase() : 'M'}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 leading-tight line-clamp-1">
                        {p.nome || 'Médico(a) Sem Nome'}
                      </h3>
                      <p className="text-[11px] text-slate-500 font-medium line-clamp-1">
                        {p.especialidade || 'Especialidade Geral'}
                      </p>
                    </div>
                  </div>

                  {isActive ? (
                    <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      Ativa
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => handleSetActive(p.id || '', e)}
                      className="opacity-80 group-hover:opacity-100 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 hover:bg-sky-100 text-slate-600 hover:text-[#0284C7] border border-slate-200 transition-all shrink-0"
                    >
                      Tornar Ativa
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                  <span className="font-mono text-[10px] text-slate-400 truncate max-w-[140px]">
                    {p.handle_instagram || '@usuario'}
                  </span>
                  <span className="text-[10px] font-medium text-slate-600 truncate max-w-[120px]">
                    {p.crm_rqe || 'CRM'}
                  </span>
                </div>
              </div>
            );
          })}

          <button
            type="button"
            onClick={handleCreateNewPersona}
            className="flex flex-col items-center justify-center p-4 rounded-2xl border-2 border-dashed border-slate-200 hover:border-[#0284C7] bg-slate-50/50 hover:bg-sky-50/30 text-slate-600 hover:text-[#0284C7] transition-all min-h-[96px] group"
          >
            <div className="w-8 h-8 rounded-full bg-white group-hover:bg-sky-100 border border-slate-200 group-hover:border-sky-300 flex items-center justify-center mb-1 transition-colors">
              <Plus className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold">+ Adicionar Novo Perfil</span>
          </button>

          <button
            type="button"
            onClick={handleLoadDraMarcelaBenchmark}
            className="flex flex-col items-center justify-center p-4 rounded-2xl border-2 border-dashed border-purple-300 hover:border-[#362C5B] bg-gradient-to-b from-purple-50/70 to-indigo-50/40 hover:bg-purple-100/50 text-[#362C5B] transition-all min-h-[96px] group shadow-2xs"
          >
            <div className="w-8 h-8 rounded-full bg-white group-hover:bg-[#362C5B] group-hover:text-white border border-purple-200 flex items-center justify-center mb-1 transition-colors text-purple-700">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="text-xs font-extrabold text-center">✨ Perfil Benchmark (Dra. Marcela)</span>
            <span className="text-[10px] text-purple-700/80 font-medium text-center">Fundo Índigo, ALL CAPS & Voice-DNA</span>
          </button>
        </div>
      </div>

      {/* BARRA DE AÇÕES DO PERFIL ATUAL */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-700">Editando perfil de:</span>
          <span className="text-xs font-extrabold text-[#0284C7] bg-sky-50 px-2.5 py-1 rounded-lg border border-sky-200">
            {currentEditingPersona.nome}
          </span>
          {activePersonaId === currentEditingPersona.id && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              Persona Ativa do Sistema
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {activePersonaId !== currentEditingPersona.id && (
            <button
              type="button"
              onClick={() => handleSetActive(currentEditingPersona.id || '')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-xs font-bold transition-all"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Usar como Ativa</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleDuplicatePersona}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-medium transition-all"
          >
            <Copy className="w-3.5 h-3.5 text-slate-500" />
            <span>Duplicar</span>
          </button>

          {personas.length > 1 && (
            <>
              {deleteConfirmId === currentEditingPersona.id ? (
                <div className="flex items-center gap-1.5 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-xl">
                  <span className="text-[11px] font-bold text-rose-700">Confirmar exclusão?</span>
                  <button
                    type="button"
                    onClick={() => handleDeletePersona(currentEditingPersona.id || '')}
                    className="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-bold hover:bg-rose-700"
                  >
                    Sim, excluir
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteConfirmId(null)}
                    className="px-2 py-0.5 rounded bg-slate-200 text-slate-700 text-[10px] font-bold hover:bg-slate-300"
                  >
                    Cancelar
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setDeleteConfirmId(currentEditingPersona.id || '')}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-slate-600 hover:text-rose-600 text-xs font-medium transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Excluir</span>
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* ABAS INTERNAS DE CONFIGURAÇÃO DA PERSONA */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-1">
        <button
          type="button"
          onClick={() => setActiveInnerTab('identificacao')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-2xl text-xs sm:text-sm font-bold border-b-2 transition-all ${
            activeInnerTab === 'identificacao'
              ? 'border-[#0284C7] text-[#0284C7] bg-white shadow-xs'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <User className="w-4 h-4" />
          <span>1. Identificação & Ética</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveInnerTab('brandbook')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-2xl text-xs sm:text-sm font-bold border-b-2 transition-all ${
            activeInnerTab === 'brandbook'
              ? 'border-[#0284C7] text-[#0284C7] bg-white shadow-xs'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Palette className="w-4 h-4" />
          <span>2. Brandbook & Referências Visuais</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveInnerTab('voice_dna')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-2xl text-xs sm:text-sm font-bold border-b-2 transition-all ${
            activeInnerTab === 'voice_dna'
              ? 'border-[#0284C7] text-[#0284C7] bg-white shadow-xs'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Mic className="w-4 h-4" />
          <span>3. Voice-DNA & Anti-IA</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveInnerTab('memoria')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-2xl text-xs sm:text-sm font-bold border-b-2 transition-all ${
            activeInnerTab === 'memoria'
              ? 'border-[#0284C7] text-[#0284C7] bg-white shadow-xs'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Brain className="w-4 h-4" />
          <span>4. Memória & Aprendizado</span>
          {currentEditingPersona.exemplos_ouro && currentEditingPersona.exemplos_ouro.length > 0 && (
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 font-bold">
              {currentEditingPersona.exemplos_ouro.length}
            </span>
          )}
        </button>
      </div>

      {/* CONTEÚDO DA ABA 1: IDENTIFICAÇÃO PROFISSIONAL */}
      {activeInnerTab === 'identificacao' && (
        <div className="space-y-6">
          <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-slate-200 bg-white space-y-5 shadow-xs">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
              <User className="w-5 h-5 text-[#0284C7]" />
              <h2 className="text-base font-bold text-slate-900">Identificação Profissional</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Nome do Médico / Especialista</label>
                <input
                  type="text"
                  value={currentEditingPersona.nome}
                  onChange={(e) => handleFieldChange('nome', e.target.value)}
                  placeholder="Ex: Dra. Marcela Devido"
                  className="w-full text-sm bg-slate-50 text-slate-900 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#0284C7] focus:bg-white font-medium"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">CRM e RQE</label>
                <input
                  type="text"
                  value={currentEditingPersona.crm_rqe}
                  onChange={(e) => handleFieldChange('crm_rqe', e.target.value)}
                  placeholder="Ex: CRM 12345/SP • RQE 6789"
                  className="w-full text-sm bg-slate-50 text-slate-900 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#0284C7] focus:bg-white font-medium"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Especialidade Médica</label>
                <input
                  type="text"
                  value={currentEditingPersona.especialidade}
                  onChange={(e) => handleFieldChange('especialidade', e.target.value)}
                  placeholder="Ex: Cardiologia"
                  className="w-full text-sm bg-slate-50 text-slate-900 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#0284C7] focus:bg-white font-medium"
                  required
                />
                <div className="flex flex-wrap gap-1 pt-1">
                  {ESPECIALIDADES_SUGERIDAS.slice(0, 6).map((esp) => (
                    <button
                      key={esp}
                      type="button"
                      onClick={() => handleFieldChange('especialidade', esp)}
                      className="text-[10px] font-semibold px-2.5 py-0.5 rounded-lg bg-slate-100 hover:bg-sky-50 text-slate-600 hover:text-[#0284C7] border border-slate-200"
                    >
                      {esp}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Subespecialidade ou Foco</label>
                <input
                  type="text"
                  value={currentEditingPersona.subespecialidade || ''}
                  onChange={(e) => handleFieldChange('subespecialidade', e.target.value)}
                  placeholder="Ex: Cardiopatia Congênita no Adulto, Longevidade"
                  className="w-full text-sm bg-slate-50 text-slate-900 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#0284C7] focus:bg-white font-medium"
                />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <InstagramIcon className="w-3.5 h-3.5 text-[#E63946]" />
                  Usuário / @ do Instagram
                </label>
                <input
                  type="text"
                  value={currentEditingPersona.handle_instagram}
                  onChange={(e) => handleFieldChange('handle_instagram', e.target.value)}
                  placeholder="Ex: @DraMarcelaDevido"
                  className="w-full text-sm bg-slate-50 text-slate-900 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#0284C7] focus:bg-white font-medium"
                  required
                />
              </div>
            </div>
          </div>

          <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-slate-200 bg-white space-y-5 shadow-xs">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <h2 className="text-base font-bold text-slate-900">Diretrizes Éticas e Postura</h2>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Descrição Geral do Tom</label>
                <textarea
                  rows={2}
                  value={currentEditingPersona.tom_de_voz}
                  onChange={(e) => handleFieldChange('tom_de_voz', e.target.value)}
                  className="w-full text-xs sm:text-sm bg-slate-50 text-slate-900 p-3.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#0284C7] focus:bg-white leading-relaxed"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Regras Éticas CFM / CODAME</label>
                <textarea
                  rows={2}
                  value={currentEditingPersona.diretrizes_eticas}
                  onChange={(e) => handleFieldChange('diretrizes_eticas', e.target.value)}
                  className="w-full text-xs sm:text-sm bg-slate-50 text-slate-900 p-3.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#0284C7] focus:bg-white leading-relaxed"
                />
              </div>
            </div>
          </div>

          <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-slate-200 bg-white space-y-5 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#0284C7]" />
                <div>
                  <h2 className="text-base font-bold text-slate-900">Contexto Operacional do Médico (Diretrizes para IA)</h2>
                  <p className="text-xs text-slate-500">
                    Diretrizes estratégicas lidas pela IA antes de gerar qualquer carrossel (público-alvo, supernichos, regras de copywriting).
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-mono font-semibold px-2.5 py-1 rounded-lg bg-sky-50 text-[#0284C7] border border-sky-200 self-start sm:self-auto">
                contextos_medicos/
              </span>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                <span>Roteiro & Contexto Completo (Markdown)</span>
                <span className="text-[11px] text-slate-400 font-normal">Sincronizado automaticamente com a IA</span>
              </label>
              <textarea
                rows={12}
                value={currentEditingPersona.contexto_operacional || ''}
                onChange={(e) => handleFieldChange('contexto_operacional', e.target.value)}
                placeholder="# CONTEXTO OPERACIONAL: CRIAÇÃO DE CONTEÚDO&#10;## 1. PAPEL E PERFIL...&#10;## 2. PILARES DE CONTEÚDO...&#10;## 3. REGRAS RÍGIDAS DE COPYWRITING..."
                className="w-full text-xs font-mono bg-slate-50 text-slate-900 p-4 rounded-xl border border-slate-200 focus:outline-none focus:border-[#0284C7] focus:bg-white leading-relaxed resize-y"
              />
            </div>
          </div>
        </div>
      )}

      {/* CONTEÚDO DA ABA 2: BRANDBOOK & REFERÊNCIAS VISUAIS */}
      {activeInnerTab === 'brandbook' && (
        <div className="space-y-6">
          {/* SEÇÃO DE UPLOAD DE REFERÊNCIAS */}
          <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-slate-200 bg-white space-y-5 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Upload className="w-5 h-5 text-[#0284C7]" />
                <div>
                  <h2 className="text-base font-bold text-slate-900">Referências Visuais do Médico</h2>
                  <p className="text-xs text-slate-500">
                    Envie prints de posts antigos, referências do Pinterest ou de concorrentes para a IA extrair a identidade.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAnalyzeWithAI}
                disabled={isAnalyzingReferences}
                className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-500 text-white text-xs sm:text-sm font-bold shadow-md shadow-amber-600/20 transition-all disabled:opacity-50"
              >
                {isAnalyzingReferences ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Analisando Referências com IA...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Extrair Brandbook & Voice-DNA</span>
                  </>
                )}
              </button>
            </div>

            {/* ÁREA DE ENVIO DE IMAGENS E LINKS */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Upload de Arquivos */}
              <div
                onClick={() => !isCompressingImages && fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center text-center transition-all ${
                  isCompressingImages
                    ? 'border-sky-300 bg-sky-50/50 cursor-wait opacity-80'
                    : 'border-slate-200 hover:border-[#0284C7] bg-slate-50/50 hover:bg-sky-50/30 cursor-pointer'
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  multiple
                  accept="image/*"
                  disabled={isCompressingImages}
                  className="hidden"
                />
                <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center mb-2 shadow-xs">
                  {isCompressingImages ? (
                    <RefreshCw className="w-6 h-6 text-[#0284C7] animate-spin" />
                  ) : (
                    <ImageIcon className="w-6 h-6 text-[#0284C7]" />
                  )}
                </div>
                <span className="text-xs font-bold text-slate-800">
                  {isCompressingImages ? 'Comprimindo e otimizando imagens...' : 'Clique para enviar fotos ou prints (PNG / JPG)'}
                </span>
                <span className="text-[11px] text-slate-500 mt-0.5">
                  {isCompressingImages
                    ? 'Reduzindo tamanho mantendo alta nitidez para IA'
                    : 'Posts antigos do médico, referências do Pinterest, etc.'}
                </span>
              </div>

              {/* Links de Referência & Notas */}
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Link de Referência (Instagram / Pinterest)</label>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={referenceLinkInput}
                      onChange={(e) => setReferenceLinkInput(e.target.value)}
                      placeholder="https://instagram.com/p/... ou https://pinterest.com/pin/..."
                      className="flex-1 text-xs bg-slate-50 text-slate-900 px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#0284C7]"
                    />
                    <button
                      type="button"
                      onClick={handleAddLinkReference}
                      className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl"
                    >
                      Adicionar
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Notas sobre o Estilo Desejado (Opcional)</label>
                  <input
                    type="text"
                    value={referenceNotesInput}
                    onChange={(e) => setReferenceNotesInput(e.target.value)}
                    placeholder="Ex: Quero um visual tipo revista Vogue de medicina, claro e com fotos 35mm"
                    className="w-full text-xs bg-slate-50 text-slate-900 px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#0284C7]"
                  />
                </div>
              </div>
            </div>

            {/* MINIATURAS DAS REFERÊNCIAS ADICIONADAS */}
            {(currentEditingPersona.referencias_visuais || []).length > 0 && (
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <span className="text-xs font-bold text-slate-700">
                  Referências cadastradas ({currentEditingPersona.referencias_visuais?.length}):
                </span>
                <div className="flex flex-wrap gap-3">
                  {currentEditingPersona.referencias_visuais?.map((ref) => (
                    <div key={ref.id} className="relative group rounded-xl overflow-hidden border border-slate-200 bg-white">
                      {ref.tipo === 'imagem' ? (
                        <img src={ref.preview_url} alt="Referência" className="w-20 h-24 object-cover" />
                      ) : (
                        <div className="w-20 h-24 p-2 bg-sky-50 flex flex-col items-center justify-center text-center">
                          <ExternalLink className="w-4 h-4 text-[#0284C7] mb-1" />
                          <span className="text-[9px] font-mono text-slate-600 line-clamp-2">{ref.url_ou_base64}</span>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveReference(ref.id)}
                        className="absolute top-1 right-1 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Remover referência"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* EDITOR DO BRANDBOOK GERADO */}
          <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-slate-200 bg-white space-y-6 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Palette className="w-5 h-5 text-[#0284C7]" />
                <div>
                  <h2 className="text-base font-bold text-slate-900">Brandbook & Design System Editável</h2>
                  <p className="text-xs text-slate-500">Defina e ajuste as cores, tipografia e estilos dos posts.</p>
                </div>
              </div>
            </div>

            {/* 1. PALETA DE CORES */}
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Paleta de Cores do Post 4:5</label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
                  <span className="text-[11px] font-semibold text-slate-600">Fundo Principal</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={activeBrandbook.paleta.bgPrimary}
                      onChange={(e) =>
                        updateBrandbook('paleta', { ...activeBrandbook.paleta, bgPrimary: e.target.value })
                      }
                      className="w-8 h-8 rounded-lg cursor-pointer border-0 p-0"
                    />
                    <span className="font-mono text-xs text-slate-800">{activeBrandbook.paleta.bgPrimary}</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
                  <span className="text-[11px] font-semibold text-slate-600">Degradê / Topo</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={activeBrandbook.paleta.bgSecondary || activeBrandbook.paleta.bgPrimary}
                      onChange={(e) =>
                        updateBrandbook('paleta', { ...activeBrandbook.paleta, bgSecondary: e.target.value })
                      }
                      className="w-8 h-8 rounded-lg cursor-pointer border-0 p-0"
                    />
                    <span className="font-mono text-xs text-slate-800">{activeBrandbook.paleta.bgSecondary || activeBrandbook.paleta.bgPrimary}</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
                  <span className="text-[11px] font-semibold text-slate-600">Fundo de Cards</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={activeBrandbook.paleta.bgCard}
                      onChange={(e) =>
                        updateBrandbook('paleta', { ...activeBrandbook.paleta, bgCard: e.target.value })
                      }
                      className="w-8 h-8 rounded-lg cursor-pointer border-0 p-0"
                    />
                    <span className="font-mono text-xs text-slate-800">{activeBrandbook.paleta.bgCard}</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
                  <span className="text-[11px] font-semibold text-slate-600">Destaque 1 (Accent)</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={activeBrandbook.paleta.accentPrimary}
                      onChange={(e) =>
                        updateBrandbook('paleta', { ...activeBrandbook.paleta, accentPrimary: e.target.value })
                      }
                      className="w-8 h-8 rounded-lg cursor-pointer border-0 p-0"
                    />
                    <span className="font-mono text-xs text-slate-800">{activeBrandbook.paleta.accentPrimary}</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
                  <span className="text-[11px] font-semibold text-slate-600">Texto Principal</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={activeBrandbook.paleta.textPrimary}
                      onChange={(e) =>
                        updateBrandbook('paleta', { ...activeBrandbook.paleta, textPrimary: e.target.value })
                      }
                      className="w-8 h-8 rounded-lg cursor-pointer border-0 p-0"
                    />
                    <span className="font-mono text-xs text-slate-800">{activeBrandbook.paleta.textPrimary}</span>
                  </div>
                </div>
              </div>

              {/* Ajustes de Tratamento de Foto & Degradê */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
                  <span className="text-[11px] font-bold text-slate-700 block">Tipo de Degradê de Fundo</span>
                  <select
                    value={activeBrandbook.paleta.bgGradientType || 'none'}
                    onChange={(e) =>
                      updateBrandbook('paleta', { ...activeBrandbook.paleta, bgGradientType: e.target.value as any })
                    }
                    className="w-full text-xs bg-white text-slate-800 px-3 py-2 rounded-lg border border-slate-200 font-medium"
                  >
                    <option value="none">Sólido (Sem degradê)</option>
                    <option value="vertical">Degradê Vertical (Topo suave → Base)</option>
                    <option value="radial">Degradê Radial Central</option>
                  </select>
                </div>

                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
                  <span className="text-[11px] font-bold text-slate-700 block">Filtro de Sobreposição Fotográfica</span>
                  <select
                    value={activeBrandbook.paleta.photoOverlayMode || 'none'}
                    onChange={(e) =>
                      updateBrandbook('paleta', { ...activeBrandbook.paleta, photoOverlayMode: e.target.value as any })
                    }
                    className="w-full text-xs bg-white text-slate-800 px-3 py-2 rounded-lg border border-slate-200 font-medium"
                  >
                    <option value="none">Padrão Suave</option>
                    <option value="duotone">Duotone / Monocromático (Dra. Marcela)</option>
                    <option value="dark_film">Filme Escuro</option>
                  </select>
                </div>
              </div>
            </div>

            {/* 2. ESTILO DE LAYOUT FAVORITO */}
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Estilo de Diagramação Predileto
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {[
                  {
                    id: 'clinical_contrast_cards',
                    nome: 'Clinical Contrast',
                    desc: 'Benchmark Dra. Marcela: Fundo Índigo, ALL CAPS Top 40%, cards com borda fina branca',
                  },
                  {
                    id: 'editorial_stamp',
                    nome: 'Editorial Stamp',
                    desc: 'Foto 35mm + Tipografia Serifada + Selo/Sticker médico',
                  },
                  {
                    id: 'ui_card_tradutor',
                    nome: 'Card Tradutor',
                    desc: 'Card flutuante comparativo "O que o paciente diz vs O que acontece"',
                  },
                  {
                    id: 'pop_tarja',
                    nome: 'Tarja Pop & Barcode',
                    desc: 'Título gigante com fita amarela adesiva e barcode contemporâneo',
                  },
                  {
                    id: 'magazine_minimal',
                    nome: 'Revista Minimal',
                    desc: 'Diagramação limpa e espaçosa com aspas e tipografia editorial',
                  },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => updateBrandbook('estilo_layout_favorito', item.id as DesignStyleType)}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      activeBrandbook.estilo_layout_favorito === item.id
                        ? 'border-[#0284C7] bg-sky-50/50 shadow-xs ring-2 ring-[#0284C7]/20'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-slate-900">{item.nome}</span>
                      {activeBrandbook.estilo_layout_favorito === item.id && (
                        <Check className="w-3.5 h-3.5 text-[#0284C7]" />
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 leading-snug">{item.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* 3. TIPOGRAFIA E HIERARQUIA */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700">Família Tipográfica dos Títulos</label>
                <div className="flex flex-col gap-1.5">
                  {[
                    { id: 'geometric_sans', label: 'Sans Geométrica (Montserrat/Poppins)' },
                    { id: 'editorial_serif', label: 'Serifada Editorial' },
                    { id: 'modern_sans', label: 'Sans Moderna' },
                    { id: 'bold_impact', label: 'Bold Brutalista' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => updateBrandbook('estilo_tipografico', t.id)}
                      className={`py-1.5 px-3 rounded-xl border text-xs font-bold transition-all text-left flex items-center justify-between ${
                        activeBrandbook.estilo_tipografico === t.id
                          ? 'border-[#0284C7] bg-sky-50 text-[#0284C7]'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span>{t.label}</span>
                      {activeBrandbook.estilo_tipografico === t.id && <Check className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700">Caixa & Proporção do Título</label>
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => updateBrandbook('caixa_titulo', 'all_caps')}
                      className={`flex-1 py-2 px-2.5 rounded-xl border text-xs font-bold transition-all ${
                        (activeBrandbook.caixa_titulo || 'all_caps') === 'all_caps'
                          ? 'border-[#0284C7] bg-sky-50 text-[#0284C7]'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      CAIXA ALTA (ALL CAPS)
                    </button>
                    <button
                      type="button"
                      onClick={() => updateBrandbook('caixa_titulo', 'title_case')}
                      className={`flex-1 py-2 px-2.5 rounded-xl border text-xs font-bold transition-all ${
                        activeBrandbook.caixa_titulo === 'title_case'
                          ? 'border-[#0284C7] bg-sky-50 text-[#0284C7]'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      Padrão (Title Case)
                    </button>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => updateBrandbook('proporcao_titulo', 'hero_top_40')}
                      className={`flex-1 py-2 px-2 rounded-xl border text-[11px] font-bold transition-all ${
                        (activeBrandbook.proporcao_titulo || 'hero_top_40') === 'hero_top_40'
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      Hero Top 40% (Impacto)
                    </button>
                    <button
                      type="button"
                      onClick={() => updateBrandbook('proporcao_titulo', 'compact_balanced')}
                      className={`flex-1 py-2 px-2 rounded-xl border text-[11px] font-bold transition-all ${
                        activeBrandbook.proporcao_titulo === 'compact_balanced'
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      Compacto / Equilibrado
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700">Densidade de Texto por Slide</label>
                <div className="flex flex-col gap-1.5">
                  {[
                    { id: 'conciso', label: 'Conciso (Frases curtas 1-3 linhas)' },
                    { id: 'equilibrado', label: 'Equilibrado (35-45 palavras)' },
                    { id: 'denso', label: 'Denso (Mais explicativo)' },
                  ].map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => updateBrandbook('densidade_texto', d.id)}
                      className={`py-1.5 px-3 rounded-xl border text-xs font-bold transition-all text-left flex items-center justify-between ${
                        activeBrandbook.densidade_texto === d.id
                          ? 'border-[#0284C7] bg-sky-50 text-[#0284C7]'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span>{d.label}</span>
                      {activeBrandbook.densidade_texto === d.id && <Check className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 4. ELEMENTOS VISUAIS AVANÇADOS (BENCHMARK MÉDICO) */}
            <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-200/80 space-y-3">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#362C5B] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-purple-600" />
                4. Grafismos & Diagramação Avançada (Design System Benchmark)
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {/* Textura Anatômica */}
                <label className="p-3 rounded-xl bg-white border border-indigo-100 flex items-start gap-2.5 cursor-pointer shadow-2xs">
                  <input
                    type="checkbox"
                    checked={activeBrandbook.elementos_avancados?.ilustracao_anatomica !== false}
                    onChange={(e) =>
                      updateBrandbook('elementos_avancados', {
                        ...activeBrandbook.elementos_avancados,
                        ilustracao_anatomica: e.target.checked,
                      })
                    }
                    className="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">Textura Anatômica em Linha</span>
                    <span className="text-[10px] text-slate-500">Traço fino vazado de vasos/tórax sutil no fundo</span>
                  </div>
                </label>

                {/* Cards Borda Fina Branca */}
                <label className="p-3 rounded-xl bg-white border border-indigo-100 flex items-start gap-2.5 cursor-pointer shadow-2xs">
                  <input
                    type="checkbox"
                    checked={activeBrandbook.elementos_avancados?.moldura_cards !== 'sem_borda'}
                    onChange={(e) =>
                      updateBrandbook('elementos_avancados', {
                        ...activeBrandbook.elementos_avancados,
                        moldura_cards: e.target.checked ? 'borda_fina_branca' : 'sem_borda',
                      })
                    }
                    className="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">Cards com Borda Fina Branca</span>
                    <span className="text-[10px] text-slate-500">Molduras arredondadas para comparativos e destaques</span>
                  </div>
                </label>

                {/* Marcadores Círculo Vazado */}
                <label className="p-3 rounded-xl bg-white border border-indigo-100 flex items-start gap-2.5 cursor-pointer shadow-2xs">
                  <input
                    type="checkbox"
                    checked={activeBrandbook.elementos_avancados?.estilo_bullets !== 'bullet_solido'}
                    onChange={(e) =>
                      updateBrandbook('elementos_avancados', {
                        ...activeBrandbook.elementos_avancados,
                        estilo_bullets: e.target.checked ? 'circulo_vazado' : 'bullet_solido',
                      })
                    }
                    className="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">Marcadores Círculo Vazado (◦)</span>
                    <span className="text-[10px] text-slate-500">Substitui bullets comuns por círculos brancos finos</span>
                  </div>
                </label>

                {/* Rodapé Limpo sem Marca d'Água Repetitiva */}
                <label className="p-3 rounded-xl bg-white border border-indigo-100 flex items-start gap-2.5 cursor-pointer shadow-2xs">
                  <input
                    type="checkbox"
                    checked={activeBrandbook.elementos_avancados?.exibir_logo_fixo === false}
                    onChange={(e) =>
                      updateBrandbook('elementos_avancados', {
                        ...activeBrandbook.elementos_avancados,
                        exibir_logo_fixo: !e.target.checked,
                      })
                    }
                    className="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">Rodapé Ultra Limpo</span>
                    <span className="text-[10px] text-slate-500">Evita repetição de logos grandes em todas as lâminas</span>
                  </div>
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CONTEÚDO DA ABA 3: VOICE-DNA & BLACKLIST ANTI-IA */}
      {activeInnerTab === 'voice_dna' && (
        <div className="space-y-6">
          <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-slate-200 bg-white space-y-6 shadow-xs">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
              <Mic className="w-5 h-5 text-amber-600" />
              <div>
                <h2 className="text-base font-bold text-slate-900">Voice-DNA & Motor Anti-Clichês de IA</h2>
                <p className="text-xs text-slate-500">
                  Calibre a voz exata do médico e proíba expressões que fazem os posts soarem artificiais.
                </p>
              </div>
            </div>

            {/* SLIDER DE FORMALIDADE */}
            <div className="space-y-2 p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-800">Grau de Formalidade da IA</label>
                <span className="text-xs font-bold text-[#0284C7] bg-sky-50 px-2 py-0.5 rounded-md">
                  {
                    [
                      '1: Muito Descontraído / Coloquial',
                      '2: Amigável & Acolhedor (Recomendado)',
                      '3: Equilibrado & Elegante',
                      '4: Formal & Técnico',
                      '5: Cirúrgico & Acadêmico',
                    ][(activeVoiceDna.grau_formalidade || 2) - 1]
                  }
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={5}
                step={1}
                value={activeVoiceDna.grau_formalidade || 2}
                onChange={(e) => updateVoiceDna('grau_formalidade', Number(e.target.value))}
                className="w-full accent-[#0284C7] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                <span>Mais informal</span>
                <span>Médio (Humano)</span>
                <span>Mais acadêmico</span>
              </div>
            </div>

            {/* BLACKLIST DE PALAVRAS PROIBIDAS (ANTI-IA) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <AlertOctagon className="w-4 h-4 text-rose-600" />
                  <label className="text-xs font-bold uppercase tracking-wider text-rose-700">
                    Blacklist de Expressões Proibidas (IA NUNCA usará estas frases)
                  </label>
                </div>
                <span className="text-[11px] text-slate-500">Elimina a sensação de texto gerado por robô</span>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newProhibitedWord}
                  onChange={(e) => setNewProhibitedWord(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddProhibitedWord())}
                  placeholder="Digite uma expressão a banir (Ex: 'Descubra agora', 'Você sabia?')"
                  className="flex-1 text-xs bg-slate-50 text-slate-900 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-rose-500"
                />
                <button
                  type="button"
                  onClick={handleAddProhibitedWord}
                  className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold rounded-xl border border-rose-200"
                >
                  Banir Expressão
                </button>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {(activeVoiceDna.palavras_proibidas || []).map((word) => (
                  <span
                    key={word}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200"
                  >
                    <span>"{word}"</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveProhibitedWord(word)}
                      className="text-rose-500 hover:text-rose-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* VOCABULÁRIO CHAVE & EXPRESSÕES FAVORITAS */}
            <div className="space-y-3 pt-3 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Vocabulário Característico do Médico (Termos Recomendados)
                </label>
                <span className="text-[11px] text-slate-500">Termos que o profissional usa com frequência</span>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newVocabWord}
                  onChange={(e) => setNewVocabWord(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddVocabWord())}
                  placeholder="Ex: 'coração em paz', 'saúde preventiva', 'escuta atenta'"
                  className="flex-1 text-xs bg-slate-50 text-slate-900 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#0284C7]"
                />
                <button
                  type="button"
                  onClick={handleAddVocabWord}
                  className="px-4 py-2.5 bg-sky-50 hover:bg-sky-100 text-[#0284C7] text-xs font-bold rounded-xl border border-sky-200"
                >
                  Adicionar Termo
                </button>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {(activeVoiceDna.vocabulario_chave || []).map((word) => (
                  <span
                    key={word}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-sky-50 text-[#0284C7] border border-sky-200"
                  >
                    <span>{word}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveVocabWord(word)}
                      className="text-sky-500 hover:text-sky-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* TRADUÇÃO DE JARGÕES EM METÁFORAS ACOLHEDORAS */}
            <div className="space-y-3 pt-3 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-purple-700">
                  Tradução de Jargões em Metáforas Acolhedoras (Benchmark Dra. Marcela)
                </label>
                <span className="text-[11px] text-slate-500">Termos que desmistificam procedimentos complexos</span>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newTraducaoWord}
                  onChange={(e) => setNewTraducaoWord(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTraducaoWord())}
                  placeholder="Ex: 'um furinho na virilha', 'não é motivo de pavor', 'cateterismo guiado'"
                  className="flex-1 text-xs bg-slate-50 text-slate-900 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-purple-500"
                />
                <button
                  type="button"
                  onClick={handleAddTraducaoWord}
                  className="px-4 py-2.5 bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold rounded-xl border border-purple-200"
                >
                  Adicionar Tradução
                </button>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {(activeVoiceDna.traducao_complexidade || []).map((term) => (
                  <span
                    key={term}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-purple-50 text-purple-800 border border-purple-200"
                  >
                    <span>{term}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTraducaoWord(term)}
                      className="text-purple-500 hover:text-purple-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* ACOLHIMENTO A TRAUMAS E HISTÓRICO CIRÚRGICO */}
            <div className="space-y-3 pt-3 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Acolhimento a Traumas & Medos do Paciente
                </label>
                <span className="text-[11px] text-slate-500">Validação emocional de traumas passados</span>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newTraumaWord}
                  onChange={(e) => setNewTraumaWord(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTraumaWord())}
                  placeholder="Ex: 'trauma de infância', 'medo de cirurgia', 'memória de UTI'"
                  className="flex-1 text-xs bg-slate-50 text-slate-900 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={handleAddTraumaWord}
                  className="px-4 py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold rounded-xl border border-indigo-200"
                >
                  Adicionar Gatilho
                </button>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {(activeVoiceDna.empatia_historico || []).map((trauma) => (
                  <span
                    key={trauma}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-800 border border-indigo-200"
                  >
                    <span>{trauma}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTraumaWord(trauma)}
                      className="text-indigo-500 hover:text-indigo-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* CLAREZA COMPARATIVA & ESCRITA EM PRIMEIRA PESSOA */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Diretriz de Clareza Comparativa Ética</label>
                <textarea
                  rows={2}
                  value={activeVoiceDna.clareza_comparativa || ''}
                  onChange={(e) => updateVoiceDna('clareza_comparativa', e.target.value)}
                  placeholder="Ex: Comparar via percutânea e cirurgia aberta com rigor e ética, sem demonizar procedimentos tradicionais que salvam vidas."
                  className="w-full text-xs bg-slate-50 text-slate-900 p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-[#0284C7] leading-relaxed"
                />
              </div>

              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-700 block">Postura de Narrativa</label>
                <label className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={activeVoiceDna.escrita_primeira_pessoa !== false}
                    onChange={(e) => updateVoiceDna('escrita_primeira_pessoa', e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 text-[#0284C7] focus:ring-[#0284C7]"
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">Escrita em 1ª Pessoa Reflexiva</span>
                    <span className="text-[10px] text-slate-500 leading-snug block">
                      Permite tom íntimo e reflexões pessoais ("minha forma de ver a medicina e o cuidado")
                    </span>
                  </div>
                </label>
              </div>
            </div>

            {/* PONTES BIOLÓGICAS COM A ROTINA */}
            <div className="space-y-3 pt-3 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  Pontes Biológicas com Hábitos & Estilo de Vida
                </label>
                <span className="text-[11px] text-slate-500">Conecta rotina com fisiologia e neurociência</span>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newPonteWord}
                  onChange={(e) => setNewPonteWord(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddPonteWord())}
                  placeholder="Ex: 'cortisol', 'ocitocina', 'neuroplasticidade', 'ritmo circadiano'"
                  className="flex-1 text-xs bg-slate-50 text-slate-900 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={handleAddPonteWord}
                  className="px-4 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold rounded-xl border border-emerald-200"
                >
                  Adicionar Conceito
                </button>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {(activeVoiceDna.ponte_ciencia_habitos || []).map((ponte) => (
                  <span
                    key={ponte}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200"
                  >
                    <span>{ponte}</span>
                    <button
                      type="button"
                      onClick={() => handleRemovePonteWord(ponte)}
                      className="text-emerald-500 hover:text-emerald-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CONTEÚDO DA ABA 4: MEMÓRIA & APRENDIZADO FEW-SHOT */}
      {activeInnerTab === 'memoria' && (
        <div className="space-y-6">
          <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-slate-200 bg-white space-y-6 shadow-xs">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
              <Brain className="w-5 h-5 text-indigo-600" />
              <div>
                <h2 className="text-base font-bold text-slate-900">Memória & Aprendizado da IA (Few-Shot)</h2>
                <p className="text-xs text-slate-500">
                  Os posts que você avalia com 👍 no Carousel Studio se tornam referências de excelência para novos carrosséis.
                </p>
              </div>
            </div>

            {/* EXEMPLOS DE OURO */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <ThumbsUp className="w-4 h-4 text-emerald-600" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Exemplos de Ouro Aprovados ({currentEditingPersona.exemplos_ouro?.length || 0})
                </h3>
              </div>

              {(!currentEditingPersona.exemplos_ouro || currentEditingPersona.exemplos_ouro.length === 0) ? (
                <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-1">
                  <p className="text-xs font-medium text-slate-600">
                    Ainda não há posts marcados como exemplo de ouro para este médico.
                  </p>
                  <p className="text-[11px] text-slate-400">
                    No Carousel Studio, clique no botão 👍 "Salvar como Referência de Sucesso" nos posts que você mais gostar.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentEditingPersona.exemplos_ouro.map((post: CarouselPost, idx: number) => (
                    <div key={post.id || idx} className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                          Referência #{idx + 1}
                        </span>
                        <span className="text-[10px] text-slate-500">{post.total_slides} slides</span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{post.tema}</h4>
                      <p className="text-[11px] text-slate-600 line-clamp-2">
                        {post.slides?.[0]?.titulo || post.legenda}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* REGRAS NEGATIVAS APRENDIDAS COM POSTS REJEITADOS */}
            <div className="space-y-3 pt-4 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <AlertOctagon className="w-4 h-4 text-rose-600" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Restrições Aprendidas via Feedbacks Negativos ({currentEditingPersona.restricoes_negativas?.length || 0})
                </h3>
              </div>

              {(!currentEditingPersona.restricoes_negativas || currentEditingPersona.restricoes_negativas.length === 0) ? (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center">
                  <p className="text-xs text-slate-500">
                    Nenhuma restrição registrada. Quando você avaliar um post com 👎, a IA aprenderá exatamente o que não fazer.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {currentEditingPersona.restricoes_negativas.map((rule, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 rounded-xl border border-rose-200 bg-rose-50/40 text-xs text-slate-800"
                    >
                      <span className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                        {rule}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveNegativeRule(idx)}
                        className="text-slate-400 hover:text-rose-600 text-[11px] font-semibold"
                        title="Remover restrição"
                      >
                        Remover
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* BOTÃO SALVAR FINAL */}
      <div className="flex justify-end pt-2">
        <button
          type="button"
          onClick={() => handleSave()}
          className="flex items-center gap-2 px-8 py-3 rounded-2xl bg-gradient-to-r from-[#0284C7] to-[#0369A1] hover:from-[#0369A1] hover:to-[#0284C7] text-white text-sm font-bold shadow-md shadow-sky-600/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          <Save className="w-4 h-4" />
          <span>Salvar Alterações de {currentEditingPersona.nome || 'Persona'}</span>
        </button>
      </div>
    </div>
  );
}
