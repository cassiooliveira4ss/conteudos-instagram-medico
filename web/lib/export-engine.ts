import { toPng } from 'html-to-image';
import JSZip from 'jszip';
import { CarouselPost } from './types';
import { markCarrosselExported } from './supabase/db';

export interface ExportProgressCallback {
  (current: number, total: number, message: string): void;
}

/**
 * Garante que fontes e estilos estejam sincronizados antes da rasterização
 */
async function waitForFontsAndLayout() {
  if (typeof document !== 'undefined' && document.fonts) {
    try {
      await document.fonts.ready;
    } catch {
      // Fallback gracioso caso browser restrinja
    }
  }
  await new Promise((resolve) => setTimeout(resolve, 80));
}

/**
 * Exporta um único slide diretamente como arquivo PNG em alta resolução (1080x1350)
 */
export async function exportSingleSlideAsPng(
  node: HTMLElement,
  filename = 'slide-instagram.png'
): Promise<void> {
  try {
    await waitForFontsAndLayout();

    const isNative1080 = node.clientWidth >= 1000 || node.style.width === '1080px';
    const computedRatio = isNative1080 ? 1 : Math.max(1, Math.round(1080 / (node.clientWidth || 360)));

    const dataUrl = await toPng(node, {
      width: 1080,
      height: 1350,
      pixelRatio: computedRatio,
      quality: 1,
      cacheBust: true,
      skipFonts: false,
    });

    const link = document.createElement('a');
    link.download = filename;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (err) {
    console.error('Erro ao exportar slide individual:', err);
    throw err;
  }
}

/**
 * Exporta todos os slides de um carrossel em um arquivo .ZIP contendo:
 * - 01_Capa.png, 02_Conteudo.png... (1080x1350 px oficial)
 * - legenda.txt com texto completo, quebras de linha e hashtags formatadas
 * E promove automaticamente o post para "feito" no Kanban!
 */
export async function exportCarouselAsZip(
  post: CarouselPost,
  slideNodes: HTMLElement[],
  onProgress?: ExportProgressCallback
): Promise<void> {
  try {
    const zip = new JSZip();
    const total = slideNodes.length;

    await waitForFontsAndLayout();

    // 1. Renderiza cada slide individualmente em PNG 1080x1350
    for (let i = 0; i < total; i++) {
      const node = slideNodes[i];
      const slide = post.slides[i];
      const slideNum = String(i + 1).padStart(2, '0');
      const slideName = `${slideNum}_${slide?.tipo || 'Slide'}.png`.replace(/\s+/g, '_');

      if (onProgress) {
        onProgress(i + 1, total, `Renderizando slide ${i + 1} de ${total}...`);
      }

      if (node) {
        const isNative1080 = node.clientWidth >= 1000 || node.style.width === '1080px';
        const computedRatio = isNative1080 ? 1 : Math.max(1, Math.round(1080 / (node.clientWidth || 360)));

        const dataUrl = await toPng(node, {
          width: 1080,
          height: 1350,
          pixelRatio: computedRatio,
          quality: 1,
          cacheBust: true,
          skipFonts: false,
        });

        // Converte base64 dataUrl para buffer/base64 puro
        const base64Data = dataUrl.replace(/^data:image\/png;base64,/, '');
        zip.file(slideName, base64Data, { base64: true });
      }
    }

    // 2. Adiciona o arquivo de legenda formatada (legenda.txt)
    const hashtagsFormatted = Array.isArray(post.hashtags)
      ? post.hashtags.map((h) => (h.startsWith('#') ? h : `#${h}`)).join(' ')
      : '';

    const legendaContent = `=====================================================
TEMA: ${post.tema}
ESPECIALIDADE: ${post.especialidade}
TOTAL DE SLIDES: ${post.total_slides}
=====================================================

LEGENDA DO POST:
${post.legenda || 'Sem legenda cadastrada.'}

HASHTAGS ESTRATÉGICAS:
${hashtagsFormatted}

-----------------------------------------------------
Gerado via MedExcel AI Studio • Formato Oficial Instagram 4:5
Data de Exportação: ${new Date().toLocaleString('pt-BR')}
`;

    zip.file('legenda.txt', legendaContent);

    // 3. Gera o arquivo .ZIP e dispara o download no navegador
    if (onProgress) {
      onProgress(total, total, 'Compactando arquivo .ZIP...');
    }

    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const zipUrl = URL.createObjectURL(zipBlob);
    const sanitizedTitle = (post.tema || 'Carrossel_Instagram')
      .slice(0, 35)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9_-]/g, '_');

    const downloadLink = document.createElement('a');
    downloadLink.download = `${sanitizedTitle}_4x5.zip`;
    downloadLink.href = zipUrl;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
    URL.revokeObjectURL(zipUrl);

    // 4. Promove automaticamente no Kanban para "Feito"
    if (post.id) {
      await markCarrosselExported(post.id);
    }
  } catch (err) {
    console.error('Erro ao empacotar e exportar carrossel em ZIP:', err);
    throw err;
  }
}
