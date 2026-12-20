'use client';
import React, { useId, useRef, useState } from 'react';
import { Paperclip } from 'lucide-react';
import { Button } from '../Button/Button';

/**
 * File picker: an outline button plus the chosen file names. Use instead of a visible
 * native <input type="file">. (A drop zone with its own hidden input is fine as it is.)
 * @param {Object} props
 * @param {(files: File[]) => void} props.onFilesChange
 * @param {boolean} [props.multiple]
 * @param {string} [props.accept]
 * @param {React.ReactNode} [props.buttonLabel]  default "Choose files" / "Choose file"
 * @param {boolean} [props.disabled]
 * @param {string} [props.id]
 * @param {string} [props.className]
 */
export const FileInput = ({ onFilesChange, multiple = false, accept, buttonLabel, disabled = false, id, className = '', ...props }) => {
  const ref = useRef(null);
  const autoId = useId();
  const [names, setNames] = useState([]);
  return (
    <div className={`flex min-h-12 items-center gap-3 rounded-xl border border-line-strong bg-white px-2 py-1.5 ${className}`}>
      <input
        ref={ref}
        id={id || autoId}
        type="file"
        multiple={multiple}
        accept={accept}
        disabled={disabled}
        className="sr-only"
        onChange={(e) => {
          const files = Array.from(e.target.files || []);
          setNames(files.map((f) => f.name));
          onFilesChange(files);
        }}
        {...props}
      />
      <Button type="button" variant="soft" size="xs" shape="pill" leftIcon={<Paperclip size={14} />} disabled={disabled} onClick={() => ref.current?.click()}>
        {buttonLabel || (multiple ? 'Choose files' : 'Choose file')}
      </Button>
      <span className="min-w-0 flex-1 truncate text-sm text-muted-ink">
        {names.length === 0 ? 'No file chosen' : names.length === 1 ? names[0] : `${names.length} files chosen`}
      </span>
    </div>
  );
};
