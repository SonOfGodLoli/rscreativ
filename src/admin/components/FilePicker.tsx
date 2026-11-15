import type { ReactNode } from 'react';

interface FilePickerProps {
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
  onFiles: (files: File[]) => void;
  children: ReactNode;
}

const VARIANTS = {
  primary: 'bg-[#9a171c] text-white shadow-sm hover:bg-[#7a1216]',
  secondary: 'bg-[#fbe9e9] text-[#7a1216] hover:bg-[#f6d7d7]',
};

export default function FilePicker({
  accept,
  multiple = false,
  disabled = false,
  variant = 'secondary',
  onFiles,
  children,
}: FilePickerProps) {
  return (
    <label
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
        disabled ? 'pointer-events-none cursor-not-allowed opacity-50' : ''
      } ${VARIANTS[variant]}`}
    >
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        className="sr-only"
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = '';
          if (files.length > 0) onFiles(files);
        }}
      />
      {children}
    </label>
  );
}
