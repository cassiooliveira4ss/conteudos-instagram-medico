'use client';

import React from 'react';
import { ColorPalette } from '@/lib/types';
import { COLOR_PRESETS } from '@/lib/constants';
import { Palette, Check, Sparkles, RefreshCw, Sun, Moon } from 'lucide-react';

interface ColorPalettePickerProps {
  palette: ColorPalette;
  personaPalette?: ColorPalette;
  onChange: (newPalette: ColorPalette) => void;
}

export default function ColorPalettePicker({ palette, personaPalette, onChange }: ColorPalettePickerProps) {
  const handlePresetSelect = (preset: ColorPalette) => {
    onChange({ ...preset });
  };

  const handleCustomColorChange = (key: keyof ColorPalette, value: string | boolean) => {
    onChange({
      ...palette,
      [key]: value,
    });
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho da Aba */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Palette className="w-5 h-5 text-[#0284C7]" />
            Identidade Visual & Cores do Post
          </h3>
          <p className="text-xs text-slate-500">
            A paleta do Brandbook extraído (seja Clara ou Índigo Profundo) é aplicada automaticamente.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onChange(personaPalette || COLOR_PRESETS[0])}
          className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Restaurar do Brandbook
        </button>
      </div>

      {/* 0. Paleta do Brandbook Extraído do Médico */}
      {personaPalette && (
        <div className="p-4 rounded-2xl border-2 border-[#0284C7]/30 bg-gradient-to-r from-sky-50/50 to-amber-50/30 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#0284C7] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Paleta Oficial do Brandbook Extraído
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              Identidade do Médico
            </span>
          </div>

          <div
            onClick={() => handlePresetSelect(personaPalette)}
            className={`p-3.5 rounded-2xl text-left border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              palette.accentPrimary === personaPalette.accentPrimary && palette.bgPrimary === personaPalette.bgPrimary
                ? 'border-[#0284C7] bg-white ring-2 ring-[#0284C7]/30 shadow-xs'
                : 'border-slate-200 bg-white hover:border-sky-300'
            }`}
          >
            <div>
              <span className="text-xs font-bold text-slate-900 block">
                {personaPalette.nome || 'Paleta Extraída das Referências'}
              </span>
              <span className="text-[11px] text-slate-500">
                Design System oficial extraído das imagens e referências
              </span>
            </div>

            {/* Amostra visual */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200">
                <div
                  className="w-5 h-5 rounded-full border border-slate-300 shadow-2xs"
                  style={{ backgroundColor: personaPalette.bgPrimary }}
                  title={`Fundo: ${personaPalette.bgPrimary}`}
                />
                <div
                  className="w-5 h-5 rounded-full border border-slate-300 shadow-2xs"
                  style={{ backgroundColor: personaPalette.bgCard }}
                  title={`Card: ${personaPalette.bgCard}`}
                />
                <div
                  className="w-5 h-5 rounded-full border border-slate-300 shadow-2xs"
                  style={{ backgroundColor: personaPalette.accentPrimary }}
                  title={`Destaque 1: ${personaPalette.accentPrimary}`}
                />
                <div
                  className="w-5 h-5 rounded-full border border-slate-300 shadow-2xs"
                  style={{ backgroundColor: personaPalette.accentSecondary }}
                  title={`Destaque 2: ${personaPalette.accentSecondary}`}
                />
              </div>

              {palette.accentPrimary === personaPalette.accentPrimary && palette.bgPrimary === personaPalette.bgPrimary ? (
                <span className="text-xs font-bold text-[#0284C7] flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-50 border border-sky-200">
                  <Check className="w-3.5 h-3.5" />
                  Ativa
                </span>
              ) : (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePresetSelect(personaPalette);
                  }}
                  className="text-xs font-bold px-3 py-1.5 rounded-lg bg-[#0284C7] hover:bg-sky-700 text-white shadow-2xs transition-colors"
                >
                  Usar Esta Paleta
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 1. Presets Curados Claros */}
      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3 block">
          1. Paletas Médicas Recomendadas (Tons Claros & Minimalistas)
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {COLOR_PRESETS.map((preset) => {
            const isSelected = palette.id === preset.id || (
              palette.bgPrimary === preset.bgPrimary &&
              palette.accentPrimary === preset.accentPrimary
            );

            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handlePresetSelect(preset)}
                className={`p-3.5 rounded-2xl text-left border transition-all relative overflow-hidden flex flex-col justify-between shadow-2xs ${
                  isSelected
                    ? 'border-[#0284C7] bg-sky-50/70 ring-2 ring-[#0284C7]/20'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-slate-900 truncate max-w-[170px]">
                    {preset.nome}
                  </span>
                  {isSelected && (
                    <div className="w-5 h-5 rounded-full bg-[#0284C7] flex items-center justify-center">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                  )}
                </div>

                {/* Amostra visual de cores */}
                <div className="flex items-center gap-1.5 p-1.5 rounded-xl bg-slate-100 border border-slate-200">
                  <div
                    className="w-5 h-5 rounded-full border border-slate-300 shadow-2xs"
                    style={{ backgroundColor: preset.bgPrimary }}
                    title={`Fundo: ${preset.bgPrimary}`}
                  />
                  <div
                    className="w-5 h-5 rounded-full border border-slate-300 shadow-2xs"
                    style={{ backgroundColor: preset.bgCard }}
                    title={`Card: ${preset.bgCard}`}
                  />
                  <div
                    className="w-5 h-5 rounded-full border border-slate-300 shadow-2xs"
                    style={{ backgroundColor: preset.accentPrimary }}
                    title={`Destaque 1: ${preset.accentPrimary}`}
                  />
                  <div
                    className="w-5 h-5 rounded-full border border-slate-300 shadow-2xs"
                    style={{ backgroundColor: preset.accentSecondary }}
                    title={`Destaque 2: ${preset.accentSecondary}`}
                  />
                  <div
                    className="w-5 h-5 rounded-full border border-slate-300 shadow-2xs"
                    style={{ backgroundColor: preset.textPrimary }}
                    title={`Texto: ${preset.textPrimary}`}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Personalização Fina de Cores */}
      <div className="pt-4 border-t border-slate-200">
        <div className="flex items-center justify-between mb-3">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#0284C7]" />
            2. Personalizar Cores Específicas
          </label>
          <button
            type="button"
            onClick={() => handleCustomColorChange('bgDark', !palette.bgDark)}
            className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center gap-1.5 border border-slate-200 font-medium"
          >
            {palette.bgDark ? (
              <>
                <Moon className="w-3.5 h-3.5 text-blue-600" />
                <span>Base Escura</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-500" />
                <span>Base Clara</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {/* Fundo Principal */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <span className="text-[11px] font-bold text-slate-600 block">Fundo do Slide</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={palette.bgPrimary}
                onChange={(e) => handleCustomColorChange('bgPrimary', e.target.value)}
                className="w-7 h-7 rounded-lg cursor-pointer bg-transparent border-0 p-0"
              />
              <input
                type="text"
                value={palette.bgPrimary}
                onChange={(e) => handleCustomColorChange('bgPrimary', e.target.value)}
                className="w-full text-xs font-mono bg-white text-slate-800 px-2 py-1 rounded-lg border border-slate-200 uppercase font-semibold"
              />
            </div>
          </div>

          {/* Destaque Principal (Títulos / Acentos) */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <span className="text-[11px] font-bold text-slate-600 block">Destaque / Título</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={palette.accentPrimary}
                onChange={(e) => handleCustomColorChange('accentPrimary', e.target.value)}
                className="w-7 h-7 rounded-lg cursor-pointer bg-transparent border-0 p-0"
              />
              <input
                type="text"
                value={palette.accentPrimary}
                onChange={(e) => handleCustomColorChange('accentPrimary', e.target.value)}
                className="w-full text-xs font-mono bg-white text-slate-800 px-2 py-1 rounded-lg border border-slate-200 uppercase font-semibold"
              />
            </div>
          </div>

          {/* Destaque Secundário (Badges / Detalhes) */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <span className="text-[11px] font-bold text-slate-600 block">Destaque Secundário</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={palette.accentSecondary}
                onChange={(e) => handleCustomColorChange('accentSecondary', e.target.value)}
                className="w-7 h-7 rounded-lg cursor-pointer bg-transparent border-0 p-0"
              />
              <input
                type="text"
                value={palette.accentSecondary}
                onChange={(e) => handleCustomColorChange('accentSecondary', e.target.value)}
                className="w-full text-xs font-mono bg-white text-slate-800 px-2 py-1 rounded-lg border border-slate-200 uppercase font-semibold"
              />
            </div>
          </div>

          {/* Superfície do Card */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <span className="text-[11px] font-bold text-slate-600 block">Fundo de Cards</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={palette.bgCard}
                onChange={(e) => handleCustomColorChange('bgCard', e.target.value)}
                className="w-7 h-7 rounded-lg cursor-pointer bg-transparent border-0 p-0"
              />
              <input
                type="text"
                value={palette.bgCard}
                onChange={(e) => handleCustomColorChange('bgCard', e.target.value)}
                className="w-full text-xs font-mono bg-white text-slate-800 px-2 py-1 rounded-lg border border-slate-200 uppercase font-semibold"
              />
            </div>
          </div>

          {/* Cor do Texto Principal */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <span className="text-[11px] font-bold text-slate-600 block">Texto Principal</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={palette.textPrimary}
                onChange={(e) => handleCustomColorChange('textPrimary', e.target.value)}
                className="w-7 h-7 rounded-lg cursor-pointer bg-transparent border-0 p-0"
              />
              <input
                type="text"
                value={palette.textPrimary}
                onChange={(e) => handleCustomColorChange('textPrimary', e.target.value)}
                className="w-full text-xs font-mono bg-white text-slate-800 px-2 py-1 rounded-lg border border-slate-200 uppercase font-semibold"
              />
            </div>
          </div>

          {/* Bordas e Linhas */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <span className="text-[11px] font-bold text-slate-600 block">Bordas / Linhas</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={palette.borderColor}
                onChange={(e) => handleCustomColorChange('borderColor', e.target.value)}
                className="w-7 h-7 rounded-lg cursor-pointer bg-transparent border-0 p-0"
              />
              <input
                type="text"
                value={palette.borderColor}
                onChange={(e) => handleCustomColorChange('borderColor', e.target.value)}
                className="w-full text-xs font-mono bg-white text-slate-800 px-2 py-1 rounded-lg border border-slate-200 uppercase font-semibold"
              />
            </div>
          </div>

          {/* Cor Secundária (Degradê Vertical/Radial) */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <span className="text-[11px] font-bold text-slate-600 block">Cor do Degradê (Topo)</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={palette.bgSecondary || palette.bgPrimary}
                onChange={(e) => handleCustomColorChange('bgSecondary', e.target.value)}
                className="w-7 h-7 rounded-lg cursor-pointer bg-transparent border-0 p-0"
              />
              <input
                type="text"
                value={palette.bgSecondary || ''}
                placeholder="Ex: #362C5B"
                onChange={(e) => handleCustomColorChange('bgSecondary', e.target.value)}
                className="w-full text-xs font-mono bg-white text-slate-800 px-2 py-1 rounded-lg border border-slate-200 uppercase font-semibold"
              />
            </div>
          </div>

          {/* Tipo de Degradê */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <span className="text-[11px] font-bold text-slate-600 block">Tipo de Degradê</span>
            <select
              value={palette.bgGradientType || 'none'}
              onChange={(e) => handleCustomColorChange('bgGradientType', e.target.value as any)}
              className="w-full text-xs bg-white text-slate-800 px-2.5 py-1.5 rounded-lg border border-slate-200 font-semibold"
            >
              <option value="none">Nenhum (Sólido)</option>
              <option value="vertical">Degradê Vertical (Topo → Base)</option>
              <option value="radial">Degradê Radial (Centro sutil)</option>
            </select>
          </div>

          {/* Filtro de Foto / Overlay */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <span className="text-[11px] font-bold text-slate-600 block">Filtro de Foto de Fundo</span>
            <select
              value={palette.photoOverlayMode || 'none'}
              onChange={(e) => handleCustomColorChange('photoOverlayMode', e.target.value as any)}
              className="w-full text-xs bg-white text-slate-800 px-2.5 py-1.5 rounded-lg border border-slate-200 font-semibold"
            >
              <option value="none">Padrão Suave</option>
              <option value="duotone">Duotone Monocromático (Dra. Marcela)</option>
              <option value="dark_film">Filme Escuro</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
