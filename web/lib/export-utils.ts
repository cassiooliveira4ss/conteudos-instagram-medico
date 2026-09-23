import { CarouselPost } from './types';

export function generateCanvaCsv(post: CarouselPost): string {
  const headers = ['Slide_Numero', 'Slide_Tipo', 'Titulo', 'Subtitulo', 'Texto_Conteudo', 'Dica_Visual', 'Legenda_Post', 'Hashtags'];
  
  const escapeCsv = (val: string | undefined | null) => {
    if (!val) return '""';
    const escaped = val.replace(/"/g, '""').replace(/\r?\n/g, ' ');
    return `"${escaped}"`;
  };

  const rows = post.slides.map((slide) => {
    const textoCompleto = [
      slide.texto || '',
      ...(slide.pontos && slide.pontos.length > 0 ? slide.pontos.map((p) => `• ${p}`) : []),
    ].filter(Boolean).join(' | ');

    return [
      slide.numero,
      escapeCsv(slide.tipo),
      escapeCsv(slide.titulo),
      escapeCsv(slide.subtitulo),
      escapeCsv(textoCompleto),
      escapeCsv(slide.dica_visual),
      escapeCsv(post.legenda),
      escapeCsv(post.hashtags.join(' ')),
    ].join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}

export function downloadFile(filename: string, content: string, mimeType: string = 'text/csv;charset=utf-8;') {
  const blob = new Blob(['\uFEFF' + content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
