import { useRef, useState } from 'react';
import { Film, Plus, Trash2, Upload } from 'lucide-react';
import { isAxiosError } from 'axios';
import { uploadMedia } from '../api';
import { Alert, Button, Field, Input } from './ui';
import VideoEmbed from '@/components/ui/VideoEmbed';

const ACCEPT = 'video/mp4,video/webm,video/ogg,video/quicktime';
const MAX_FILE_SIZE = 50 * 1024 * 1024;

interface VideoUploaderProps {
  value: string[];
  onChange: (urls: string[]) => void;
  label?: string;
}

export default function VideoUploader({ value, onChange, label = 'Videos' }: VideoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [manualUrl, setManualUrl] = useState('');

  const videos = Array.isArray(value) ? value : [];

  function addUrls(urls: string[]) {
    const next = [...videos];

    urls.forEach((url) => {
      const clean = url.trim();
      if (clean && !next.includes(clean)) next.push(clean);
    });

    if (next.length !== videos.length) onChange(next);
  }

  function removeUrl(url: string) {
    onChange(videos.filter((item) => item !== url));
  }

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;

    setUploading(true);
    setError('');
    const uploaded: string[] = [];
    let failure = '';

    for (const file of Array.from(files).slice(0, 3)) {
      if (file.size > MAX_FILE_SIZE) {
        failure = `${file.name} supera el máximo de 50 MB`;
        continue;
      }

      try {
        const response = await uploadMedia(file);
        uploaded.push(response.data.url);
      } catch (caught) {
        const serverMessage = isAxiosError(caught)
          ? (caught.response?.data as { error?: string } | undefined)?.error
          : undefined;
        failure = serverMessage ?? `No se pudo subir ${file.name}`;
      }
    }

    addUrls(uploaded);

    if (failure) {
      setError(uploaded.length > 0 ? `${uploaded.length} video(s) subidos. ${failure}` : failure);
    }

    setUploading(false);

    if (inputRef.current) {
      inputRef.current.value = '';
    }
  }

  function addManual() {
    if (!manualUrl.trim()) return;
    addUrls([manualUrl]);
    setManualUrl('');
  }

  return (
    <div className="space-y-3">
      <Field label={label}>
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            multiple
            accept={ACCEPT}
            className="hidden"
            onChange={(event) => handleFiles(event.target.files)}
          />
          <Button type="button" variant="secondary" disabled={uploading} onClick={() => inputRef.current?.click()}>
            {uploading ? <Upload className="h-4 w-4 animate-pulse" /> : <Film className="h-4 w-4" />}
            {uploading ? 'Subiendo...' : 'Subir videos'}
          </Button>
          <span className="text-xs text-gray-500">MP4, WEBM, OGG o MOV · máx. 50 MB</span>
        </div>
      </Field>

      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-56 flex-1">
          <Field label="O pega un enlace (YouTube, Vimeo, MP4...)">
            <Input
              value={manualUrl}
              placeholder="https://youtube.com/watch?v=... o /api/media/..."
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
        <Button type="button" variant="secondary" onClick={addManual}>
          <Plus className="h-4 w-4" /> Añadir
        </Button>
      </div>

      {error && <Alert>{error}</Alert>}

      {videos.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {videos.map((url, index) => (
            <div key={`${url}-${index}`} className="relative overflow-hidden rounded-xl border border-gray-200 bg-black/5">
              <VideoEmbed url={url} title={`Video ${index + 1}`} />
              <button
                type="button"
                onClick={() => removeUrl(url)}
                title="Quitar video"
                className="absolute right-2 top-2 rounded-lg bg-red-600 p-1.5 text-white opacity-90 transition hover:bg-red-700"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-gray-500">
          Sin videos. Sube un archivo o pega un enlace de YouTube/Vimeo para mostrarlo en el proyecto.
        </p>
      )}
    </div>
  );
}
