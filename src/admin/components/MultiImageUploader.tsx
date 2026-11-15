import { useEffect, useState } from 'react';
import { Check, ImagePlus, Images, Plus, Star, Trash2, Upload } from 'lucide-react';
import { listMedia, mediaUrl, uploadMedia } from '../api';
import type { MediaItem } from '../api';
import { Alert, Button, Field, Input } from './ui';
import FilePicker from './FilePicker';

interface MultiImageUploaderProps {
  value: string[];
  onChange: (urls: string[]) => void;
  label?: string;
}

const ACCEPT = 'image/*';
const MAX_FILE_SIZE = 20 * 1024 * 1024;

export default function MultiImageUploader({
  value,
  onChange,
  label = 'Imágenes',
}: MultiImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [manualUrl, setManualUrl] = useState('');

  const [showLibrary, setShowLibrary] = useState(false);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [loadingMedia, setLoadingMedia] = useState(false);
  const [mediaError, setMediaError] = useState('');

  const images = Array.isArray(value) ? value : [];

  useEffect(() => {
    if (!showLibrary || media.length > 0) return;

    let active = true;
    setLoadingMedia(true);
    setMediaError('');

    listMedia()
      .then((response) => {
        if (active) setMedia(response.data.filter((item) => item.mimeType.startsWith('image/')));
      })
      .catch(() => {
        if (active) setMediaError('No se pudieron cargar las imágenes subidas');
      })
      .finally(() => {
        if (active) setLoadingMedia(false);
      });

    return () => {
      active = false;
    };
  }, [showLibrary, media.length]);

  function addUrls(urls: string[]) {
    const next = [...images];

    urls.forEach((url) => {
      const clean = url.trim();
      if (clean && !next.includes(clean)) next.push(clean);
    });

    if (next.length !== images.length) onChange(next);
  }

  function removeUrl(url: string) {
    onChange(images.filter((item) => item !== url));
  }

  function setAsPrincipal(url: string) {
    if (images[0] === url) return;
    onChange([url, ...images.filter((item) => item !== url)]);
  }

  async function handleFiles(files: File[]) {
    if (files.length === 0) return;

    setUploading(true);
    setError('');
    const uploaded: string[] = [];
    let failed = 0;
    let oversize = 0;

    for (const file of files.slice(0, 10)) {
      if (file.size > MAX_FILE_SIZE) {
        oversize += 1;
        continue;
      }

      try {
        const response = await uploadMedia(file);
        uploaded.push(response.data.url);
      } catch {
        failed += 1;
      }
    }

    addUrls(uploaded);

    if (oversize > 0 || failed > 0) {
      const parts = [
        uploaded.length > 0 ? `${uploaded.length} imagen(es) subidas` : '',
        oversize > 0 ? `${oversize} superan el máximo de 20 MB` : '',
        failed > 0 ? `${failed} fallaron` : '',
      ].filter(Boolean);

      setError(`${parts.join(', ')}. Formatos: JPG/PNG/WEBP/GIF/AVIF`);
    }

    setUploading(false);
  }

  function addManual() {
    if (!manualUrl.trim()) return;
    addUrls([manualUrl]);
    setManualUrl('');
  }

  return (
    <div className="space-y-3">
      <div>
        <span className="mb-1 block text-sm font-medium text-gray-700">{label}</span>
        <div className="flex flex-wrap items-center gap-2">
          <FilePicker
            accept={ACCEPT}
            multiple
            disabled={uploading}
            onFiles={handleFiles}
          >
            {uploading ? <Upload className="h-4 w-4 animate-pulse" /> : <ImagePlus className="h-4 w-4" />}
            {uploading ? 'Subiendo...' : 'Subir imágenes desde mi PC'}
          </FilePicker>

          <Button type="button" variant="ghost" onClick={() => setShowLibrary((open) => !open)}>
            <Images className="h-4 w-4" /> {showLibrary ? 'Ocultar biblioteca' : 'Ver imágenes subidas'}
          </Button>
          <span className="text-xs text-gray-500">JPG, PNG, WEBP, GIF o AVIF · máx. 20 MB cada una</span>
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-56 flex-1">
          <Field label="O pega una URL">
            <Input
              value={manualUrl}
              placeholder="https://... o /api/media/..."
              onChange={(event) => setManualUrl(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  addManual();
                }
              }}
            />
          </Field>
        </div>
        <Button type="button" variant="secondary" disabled={!manualUrl.trim()} onClick={addManual}>
          <Plus className="h-4 w-4" /> Añadir URL
        </Button>
      </div>

      {error && <Alert>{error}</Alert>}

      {showLibrary && (
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-medium text-gray-700">Imágenes ya subidas</p>
            {loadingMedia && <span className="text-xs text-gray-500">Cargando...</span>}
          </div>

          {mediaError && <Alert>{mediaError}</Alert>}

          {!loadingMedia && media.length === 0 && !mediaError && (
            <p className="text-xs text-gray-500">
              Todavía no hay imágenes subidas. Usa «Subir imágenes» para agregar la primera.
            </p>
          )}

          <div className="grid max-h-64 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-4 md:grid-cols-6">
            {media.map((item) => {
              const url = mediaUrl(item.id);
              const selected = images.includes(url);

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => (selected ? removeUrl(url) : addUrls([url]))}
                  title={selected ? 'Quitar del portafolio' : 'Añadir al portafolio'}
                  className={`relative overflow-hidden rounded-lg border-2 transition ${
                    selected ? 'border-[#9a171c] ring-2 ring-[#eb9192]/50' : 'border-transparent hover:border-gray-300'
                  }`}
                >
                  <img
                    src={url}
                    alt={item.filename}
                    loading="lazy"
                    className="h-20 w-full bg-gray-100 object-cover"
                  />
                  {selected && (
                    <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#9a171c] text-white">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {images.length > 0 ? (
        <div className="space-y-2">
          <p className="text-xs text-gray-500">
            La primera imagen es la <strong>principal</strong> y se muestra en la tarjeta del proyecto.
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
            {images.map((url, index) => (
              <div key={`${url}-${index}`} className="group relative overflow-hidden rounded-lg border border-gray-200">
                <img src={url} alt={`Imagen ${index + 1}`} className="h-28 w-full bg-gray-100 object-cover" />
                <span className="absolute left-1 top-1 rounded bg-black/60 px-1.5 py-0.5 text-xs font-semibold text-white">
                  {index + 1}
                </span>
                {index === 0 && (
                  <span className="absolute bottom-1 left-1 inline-flex items-center gap-1 rounded bg-[#9a171c] px-1.5 py-0.5 text-[10px] font-bold text-white">
                    <Star className="h-3 w-3" /> Principal
                  </span>
                )}
                {index > 0 && (
                  <button
                    type="button"
                    onClick={() => setAsPrincipal(url)}
                    title="Usar como imagen principal"
                    className="absolute bottom-1 left-1 rounded bg-black/60 p-1 text-white opacity-90 transition hover:bg-[#9a171c]"
                  >
                    <Star className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => removeUrl(url)}
                  title="Quitar imagen"
                  className="absolute right-1 top-1 rounded bg-red-600 p-1 text-white opacity-90 transition hover:bg-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="text-xs text-gray-500">Sin imágenes. Sube archivos o elige las que ya están en la biblioteca.</p>
      )}
    </div>
  );
}
