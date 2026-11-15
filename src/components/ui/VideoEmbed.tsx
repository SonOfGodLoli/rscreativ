/**
 * Reproductor de video para archivos directos o enlaces de YouTube/Vimeo.
 */

import { getEmbedUrl } from '@/services/video';

interface VideoEmbedProps {
  url: string;
  title?: string;
  poster?: string;
  className?: string;
}

export default function VideoEmbed({ url, title = 'Video del proyecto', poster, className = '' }: VideoEmbedProps) {
  const embed = getEmbedUrl(url);

  if (embed) {
    return (
      <div className={`relative aspect-video w-full overflow-hidden rounded-xl bg-black ${className}`}>
        <iframe
          src={embed}
          title={title}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="absolute inset-0 h-full w-full"
        />
      </div>
    );
  }

  return (
    <video
      src={url}
      poster={poster}
      controls
      playsInline
      preload="metadata"
      title={title}
      className={`w-full rounded-xl bg-black ${className}`}
    />
  );
}
