'use client';

import React from 'react';

interface MedExcelLogoProps {
  className?: string;
  size?: number;
}

export default function MedExcelLogo({ className = 'w-7 h-7', size = 28 }: MedExcelLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Fundo Squircle Moderno */}
      <rect width="32" height="32" rx="8.5" fill="#141413" />

      {/* Cruz Médica Sutil no Fundo */}
      <path
        d="M16 6.5V25.5M6.5 16H25.5"
        stroke="#0284C7"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.35"
      />

      {/* Onda de Pulso Fisiológico & Excelência em Branco Puro */}
      <path
        d="M7 16H11L13.5 10.5L16.5 21.5L19.2 13L21.2 16H25"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Pontos de Precisão Médica */}
      <circle cx="16" cy="6.5" r="1.5" fill="#38BDF8" />
      <circle cx="16" cy="25.5" r="1.5" fill="#38BDF8" />
    </svg>
  );
}
