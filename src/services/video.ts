/**
 * Utilidades para detectar y construir enlaces de video embebibles.
 */

const YOUTUBE = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/i;
const VIMEO = /vimeo\.com\/(?:video\/)?(\d+)/i;

/** Devuelve la URL embebible si el enlace es de YouTube o Vimeo. */
export function getEmbedUrl(url: string): string | null {
  const youtube = YOUTUBE.exec(url);

  if (youtube) {
    return `https://www.youtube.com/embed/${youtube[1]}?rel=0`;
  }

  const vimeo = VIMEO.exec(url);

  if (vimeo) {
    return `https://player.vimeo.com/video/${vimeo[1]}`;
  }

  return null;
}

/** Indica si el enlace corresponde a un servicio embebible. */
export function isEmbeddedVideo(url: string): boolean {
  return getEmbedUrl(url) !== null;
}
