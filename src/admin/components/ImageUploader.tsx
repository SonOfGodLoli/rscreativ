import { useState } from 'react';
import { ImagePlus, Trash2, Upload } from 'lucide-react';
import { isAxiosError } from 'axios';
import { uploadMedia } from '../api';
import { Alert, Button, Field, Input } from './ui';
import FilePicker from './FilePicker';

const MAX_FILE_SIZE = 20 * 1024 * 1024;

interface ImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
}

export default function ImageUploader({ value, onChange, label = 'Imagen' }: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  async function handleFile(file: File | undefined) {
    if (!file) return;

    if (file.size > MAX_FILE_SIZE) {
      setError('La imagen supera el máximo de 20 MB');
      return;
    }

    setUploading(true);
    setError('');

    try {
      const response = await uploadMedia(file);
      onChange(response.data.url);
    } catch (caught) {
      const serverMessage = isAxiosError(caught)
        ? (caught.response?.data as { error?: string } | undefined)?.error
        : undefined;

      setError(serverMessage ?? 'No se pudo subir la imagen (máx. 20 MB, JPG/PNG/WEBP/GIF/AVIF)');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-2">
      <Field label={label}>
        <Input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="https://... o sube un archivo"
        />
      </Field>

      <div className="flex flex-wrap items-center gap-2">
        <FilePicker accept="image/*" disabled={uploading} onFiles={(files) => handleFile(files[0])}>
          {uploading ? <Upload className="h-4 w-4 animate-pulse" /> : <ImagePlus className="h-4 w-4" />}
          {uploading ? 'Subiendo...' : 'Subir imagen desde mi PC'}
        </FilePicker>
        {value && (
          <Button type="button" variant="ghost" onClick={() => onChange('')}>
            <Trash2 className="h-4 w-4" /> Quitar
          </Button>
        )}
      </div>

      {error && <Alert>{error}</Alert>}

      {value && (
        <img
          src={value}
          alt="Vista previa"
          className="max-h-48 w-auto rounded-lg border border-gray-200 object-contain"
        />
      )}
    </div>
  );
}
