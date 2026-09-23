'use client';

import React, { useRef, useState, useEffect } from 'react';

interface SlideStageProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * SlideStage: Palco de Renderização com Escala Vetorial (Padrão Figma / Canva)
 * 
 * Mantém o artboard interno estritamente em 1080 x 1350 px (4:5 oficial do Instagram).
 * Calcula a escala matemática contínua (containerWidth / 1080) e projeta o canvas
 * na tela via GPU com aceleração por hardware, garantindo que o que o usuário
 * vê no preview seja 100% IDÊNTICO, caractere por caractere, ao PNG exportado.
 */
export default function SlideStage({ children, className = '' }: SlideStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number>(0.3333); // Padrão inicial para ~360px

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      if (containerRef.current) {
        const width = containerRef.current.clientWidth;
        if (width > 0) {
          setScale(width / 1080);
        }
      }
    };

    updateScale();

    // ResizeObserver para monitorar mudanças de tamanho em tempo real
    const resizeObserver = new ResizeObserver(() => {
      updateScale();
    });

    resizeObserver.observe(el);

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`w-full aspect-[4/5] relative rounded-2xl overflow-hidden select-none bg-slate-950/20 ${className}`}
    >
      <div
        style={{
          width: '1080px',
          height: '1350px',
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          position: 'absolute',
          top: 0,
          left: 0,
        }}
      >
        {children}
      </div>
    </div>
  );
}
