'use client';

import React from 'react';
import { ColorPalette } from '@/lib/types';

export interface AnatomicalVectorItem {
  id: string;
  nome: string;
  categoria: 'anatomia' | 'fisiologia' | 'diagnostico' | 'suplementacao';
  desc: string;
}

export const ANATOMICAL_VECTORS_CATALOG: AnatomicalVectorItem[] = [
  {
    id: 'coracao_anatomico',
    nome: 'Coração Anatômico Nobre',
    categoria: 'anatomia',
    desc: 'Traço fino anatômico com arco aórtico, ventrículos e feixe vascular.',
  },
  {
    id: 'suplemento_musculo',
    nome: 'Creatina, Músculo & Coração',
    categoria: 'suplementacao',
    desc: 'Metáfora conceitual de fibras musculares, dosador minimalista e proteção miocárdica.',
  },
  {
    id: 'vasos_coronarias',
    nome: 'Árvore Arterial & Coronárias',
    categoria: 'anatomia',
    desc: 'Ramificação de artérias coronárias e fluxo microvascular.',
  },
  {
    id: 'ecg_ritmo',
    nome: 'Onda ECG & Condução Cardíaca',
    categoria: 'fisiologia',
    desc: 'Linha contínua do complexo QRS com nó sinoatrial sutil.',
  },
  {
    id: 'celula_mitocondria',
    nome: 'Energia Celular & ATP',
    categoria: 'fisiologia',
    desc: 'Célula miocárdica com vias metabólicas e fosfocreatina.',
  },
  {
    id: 'estetoscopio_clinico',
    nome: 'Estetoscópio & Ausculta',
    categoria: 'diagnostico',
    desc: 'Instrumento médico refinado em linha contínua contemporânea.',
  },
];

interface AnatomicalIllustrationProps {
  id?: string;
  palette: ColorPalette;
  className?: string;
  size?: number | string;
}

export default function AnatomicalIllustration({
  id = 'coracao_anatomico',
  palette,
  className = '',
  size = 280,
}: AnatomicalIllustrationProps) {
  const isDark = palette.bgDark !== false;
  const strokeColor = palette.accentPrimary || (isDark ? '#A594F9' : '#0284C7');
  const secondaryStroke = isDark ? 'rgba(255, 255, 255, 0.45)' : 'rgba(15, 23, 42, 0.35)';
  const highlightColor = palette.accentSecondary || '#D97706';

  switch (id) {
    case 'suplemento_musculo':
      // Ilustração conceitual: molécula/suplementação + miocárdio + energia
      return (
        <svg
          viewBox="0 0 320 320"
          width={size}
          height={size}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          {/* Círculo sutil de energia / respiro */}
          <circle cx="160" cy="160" r="140" stroke={secondaryStroke} strokeWidth="1" strokeDasharray="4 6" opacity="0.6" />
          <circle cx="160" cy="160" r="105" stroke={secondaryStroke} strokeWidth="0.8" opacity="0.4" />

          {/* Silhueta do coração estilizado em traço fino */}
          <path
            d="M160 250 C120 220 80 180 80 135 C80 98 110 75 145 85 C153 87 157 91 160 95 C163 91 167 87 175 85 C210 75 240 98 240 135 C240 180 200 220 160 250 Z"
            stroke={strokeColor}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Fibras musculares estriadas miocárdicas */}
          <path d="M125 125 C145 135 175 135 195 125" stroke={secondaryStroke} strokeWidth="1.2" strokeLinecap="round" />
          <path d="M120 150 C145 162 175 162 200 150" stroke={secondaryStroke} strokeWidth="1.2" strokeLinecap="round" />
          <path d="M130 175 C148 188 172 188 190 175" stroke={secondaryStroke} strokeWidth="1.2" strokeLinecap="round" />
          <path d="M142 200 C152 208 168 208 178 200" stroke={secondaryStroke} strokeWidth="1.2" strokeLinecap="round" />

          {/* Dosador / Scoop minimalista estilizado integrado */}
          <path
            d="M65 85 L95 105 M95 105 C105 95 118 98 122 105 C126 112 120 125 110 128 C100 130 90 120 95 105"
            stroke={highlightColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Micro-partículas bioenergéticas / creatina pura */}
          <circle cx="95" cy="135" r="2.5" fill={highlightColor} />
          <circle cx="106" cy="142" r="2" fill={highlightColor} />
          <circle cx="88" cy="148" r="1.8" fill={highlightColor} />

          {/* Símbolo ATP / Energia celular */}
          <path d="M210 80 L230 80 M220 70 L220 90" stroke={strokeColor} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="220" cy="80" r="18" stroke={strokeColor} strokeWidth="1.2" strokeDasharray="2 3" />
        </svg>
      );

    case 'vasos_coronarias':
      // Árvore arterial e coronárias
      return (
        <svg
          viewBox="0 0 320 320"
          width={size}
          height={size}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          <circle cx="160" cy="160" r="135" stroke={secondaryStroke} strokeWidth="0.8" opacity="0.3" />
          {/* Tronco principal */}
          <path
            d="M160 50 C160 90 145 120 135 150 C125 180 120 220 125 260"
            stroke={strokeColor}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Ramos coronários */}
          <path
            d="M148 100 C175 115 205 130 215 165 C222 190 220 225 210 255"
            stroke={strokeColor}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path d="M138 140 C110 155 90 180 85 210 C82 230 85 245 90 260" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" />
          <path d="M185 135 C195 150 200 175 195 195" stroke={secondaryStroke} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M130 190 C145 205 155 225 152 245" stroke={secondaryStroke} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M100 175 C108 190 108 205 104 220" stroke={secondaryStroke} strokeWidth="1.2" strokeLinecap="round" />
          {/* Nódulos de fluxo */}
          <circle cx="160" cy="50" r="5" fill={highlightColor} />
          <circle cx="125" cy="260" r="3.5" fill={strokeColor} />
          <circle cx="210" cy="255" r="3.5" fill={strokeColor} />
          <circle cx="90" cy="260" r="3" fill={strokeColor} />
        </svg>
      );

    case 'ecg_ritmo':
      // Eletrocardiograma contemporâneo
      return (
        <svg
          viewBox="0 0 320 320"
          width={size}
          height={size}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          {/* Grid médico sutil */}
          <line x1="40" y1="160" x2="280" y2="160" stroke={secondaryStroke} strokeWidth="0.8" opacity="0.3" />
          <line x1="160" y1="40" x2="160" y2="280" stroke={secondaryStroke} strokeWidth="0.8" opacity="0.3" />
          <circle cx="160" cy="160" r="120" stroke={secondaryStroke} strokeWidth="0.8" strokeDasharray="3 5" opacity="0.4" />

          {/* Traçado ECG nobre */}
          <path
            d="M40 160 H90 C96 160 100 152 104 152 C108 152 112 160 118 160 H132 L138 174 L152 75 L166 225 L176 142 L182 160 H196 C206 160 212 142 224 142 C236 142 242 160 252 160 H280"
            stroke={strokeColor}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Ponto focal no pico R */}
          <circle cx="152" cy="75" r="4.5" fill={highlightColor} />
          <circle cx="152" cy="75" r="9" stroke={highlightColor} strokeWidth="1" opacity="0.6" />
        </svg>
      );

    case 'celula_mitocondria':
      // Bioenergia e metabolismo
      return (
        <svg
          viewBox="0 0 320 320"
          width={size}
          height={size}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          <ellipse cx="160" cy="160" rx="125" ry="85" stroke={strokeColor} strokeWidth="2.5" transform="rotate(-15 160 160)" />
          <ellipse cx="160" cy="160" rx="112" ry="74" stroke={secondaryStroke} strokeWidth="1" strokeDasharray="3 4" transform="rotate(-15 160 160)" />

          {/* Cristas mitocondriais internas */}
          <path
            d="M75 140 C100 120 115 170 140 145 C165 120 180 170 205 145 C230 120 240 160 255 145"
            stroke={strokeColor}
            strokeWidth="2.2"
            strokeLinecap="round"
            transform="rotate(-15 160 160)"
          />
          <path
            d="M95 170 C115 155 130 195 155 175 C180 155 195 195 220 175 C235 165 240 180 245 175"
            stroke={secondaryStroke}
            strokeWidth="1.5"
            strokeLinecap="round"
            transform="rotate(-15 160 160)"
          />

          {/* Ícones de energia e fosfato */}
          <circle cx="120" cy="115" r="3" fill={highlightColor} />
          <circle cx="165" cy="98" r="3.5" fill={highlightColor} />
          <circle cx="210" cy="120" r="3" fill={highlightColor} />
        </svg>
      );

    case 'estetoscopio_clinico':
      // Estetoscópio contemporâneo
      return (
        <svg
          viewBox="0 0 320 320"
          width={size}
          height={size}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          <circle cx="160" cy="160" r="130" stroke={secondaryStroke} strokeWidth="0.8" opacity="0.3" />
          {/* Tubo em Y */}
          <path
            d="M100 80 C100 125 120 155 160 155 C200 155 220 125 220 80"
            stroke={strokeColor}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Tubo descendente */}
          <path
            d="M160 155 V200 C160 235 190 255 225 245 C250 238 255 210 240 195 C225 180 195 195 195 220"
            stroke={strokeColor}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Diafragma / Campânula */}
          <circle cx="195" cy="225" r="16" stroke={highlightColor} strokeWidth="2.5" />
          <circle cx="195" cy="225" r="9" fill={strokeColor} opacity="0.8" />
          {/* Olivas auriculares */}
          <circle cx="100" cy="80" r="5" fill={strokeColor} />
          <circle cx="220" cy="80" r="5" fill={strokeColor} />
        </svg>
      );

    case 'coracao_anatomico':
    default:
      // Coração anatômico nobre em traço fino (Leonardo da Vinci / gravura médica)
      return (
        <svg
          viewBox="0 0 320 320"
          width={size}
          height={size}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          {/* Círculo sutil de enquadramento da Vinci */}
          <circle cx="160" cy="160" r="138" stroke={secondaryStroke} strokeWidth="0.8" opacity="0.4" />
          <line x1="160" y1="20" x2="160" y2="300" stroke={secondaryStroke} strokeWidth="0.5" opacity="0.2" />

          {/* Arco aórtico e artérias superiores */}
          <path
            d="M145 105 C145 65 178 50 195 62 C210 72 208 98 198 115"
            stroke={strokeColor}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path d="M165 58 V42 M182 54 L190 40 M195 62 L208 50" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" />

          {/* Artéria pulmonar */}
          <path
            d="M130 115 C130 85 152 75 168 85 C175 92 175 108 168 118"
            stroke={secondaryStroke}
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Contorno anatômico do miocárdio ventricular */}
          <path
            d="M132 120 C108 132 95 158 98 185 C102 215 125 248 160 272 C195 248 222 215 225 185 C228 152 212 128 192 120 C182 116 168 120 160 128 C152 120 142 116 132 120 Z"
            stroke={strokeColor}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Sulco interventricular e coronária descendente anterior */}
          <path
            d="M160 128 C158 160 152 195 160 235 C163 248 162 260 160 272"
            stroke={highlightColor}
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Ramos diagonais */}
          <path d="M156 165 C145 178 135 185 125 190" stroke={secondaryStroke} strokeWidth="1.2" strokeLinecap="round" />
          <path d="M158 190 C168 200 180 208 192 212" stroke={secondaryStroke} strokeWidth="1.2" strokeLinecap="round" />
          <path d="M154 215 C145 225 138 232 130 236" stroke={secondaryStroke} strokeWidth="1.2" strokeLinecap="round" />

          {/* Hachuras médicas finas de volume muscular */}
          <path d="M110 160 C118 168 128 172 138 175" stroke={secondaryStroke} strokeWidth="0.8" opacity="0.6" />
          <path d="M112 175 C122 182 132 186 142 188" stroke={secondaryStroke} strokeWidth="0.8" opacity="0.6" />
          <path d="M185 160 C175 168 165 172 155 175" stroke={secondaryStroke} strokeWidth="0.8" opacity="0.6" />
          <path d="M182 175 C172 182 162 186 152 188" stroke={secondaryStroke} strokeWidth="0.8" opacity="0.6" />
        </svg>
      );
  }
}
