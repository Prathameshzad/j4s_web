'use client';
import React, { useState, useRef } from 'react';
import { UploadCloud, Download, AlertCircle, CheckCircle2, FileText } from 'lucide-react';
import {
  Button,
  IconTile,
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogBody,
  DialogFooter,
} from '@/component/ui/CustomUI';

export default function BulkUploadModal({
  isOpen,
  onClose,
  onDownloadTemplate,
  onUpload,
  title = 'Bulk upload marks',
  subtitle = 'Download the template, fill it out, and upload it here.'
}) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    validateAndSetFile(droppedFile);
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    validateAndSetFile(selectedFile);
  };

  const validateAndSetFile = (selectedFile) => {
    setError('');
    setSuccess('');
    if (!selectedFile) return;

    if (selectedFile.type !== 'text/csv' && !selectedFile.name.endsWith('.csv')) {
      setError('Please upload a valid CSV file.');
      return;
    }
    setFile(selectedFile);
  };

  const handleSubmit = async () => {
    if (!file) return;
    setUploading(true);
    setError('');
    setSuccess('');

    try {
      const response = await onUpload(file);
      setSuccess(response.message || 'Marks uploaded successfully!');
      setTimeout(() => {
        onClose();
        setFile(null);
        setSuccess('');
      }, 2000);
    } catch (err) {
      setError(err.message || 'Failed to upload marks');
    } finally {
      setUploading(false);
    }
  };

  return (
    <Dialog
      open={!!isOpen}
      onOpenChange={(open) => { if (!open && !uploading) onClose(); }}
      size="sm"
      dismissible={!uploading}
    >
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{subtitle}</DialogDescription>
      </DialogHeader>

      <DialogBody className="space-y-4">
        <Button
          variant="soft"
          onClick={onDownloadTemplate}
          fullWidth
          leftIcon={<Download size={16} />}
        >
          Download CSV template
        </Button>

        <div
          className={`border-2 border-dashed rounded-2xl p-8 text-center transition-colors cursor-pointer
 ${file ? 'border-brand bg-brand-soft' : 'border-line-strong hover:border-brand hover:bg-surface-alt'}`}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".csv"
            className="hidden"
          />

          {file ? (
            <div className="flex flex-col items-center gap-2">
              <IconTile icon={FileText} accent="orange" size="lg" className="!bg-white" />
              <div>
                <p className="text-sm font-bold text-ink">{file.name}</p>
                <p className="text-xs text-muted-ink">{(file.size / 1024).toFixed(1)} KB</p>
              </div>
              <Button
                type="button"
                variant="link"
                size="xs"
                className="!text-danger mt-2"
                onClick={(e) => { e.stopPropagation(); setFile(null); }}
              >
                Remove file
              </Button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 text-muted-ink">
              <IconTile icon={UploadCloud} accent="orange" size="lg" className="mb-1" />
              <p className="text-sm font-bold text-ink">Click or drag CSV file here</p>
              <p className="text-xs">Only .csv files are supported</p>
            </div>
          )}
        </div>

        {error && (
          <div className="p-3 bg-berry-soft text-berry rounded-xl text-sm font-medium flex items-center gap-2">
            <AlertCircle size={16} className="shrink-0" />
            {error}
          </div>
        )}

        {success && (
          <div className="p-3 bg-mint-soft text-mint rounded-xl text-sm font-medium flex items-center gap-2">
            <CheckCircle2 size={16} className="shrink-0" />
            {success}
          </div>
        )}
      </DialogBody>

      <DialogFooter>
        <Button
          variant="outline"
          className="sm:flex-1"
          onClick={onClose}
          disabled={uploading}
        >
          Cancel
        </Button>
        <Button
          className="sm:flex-1"
          onClick={handleSubmit}
          loading={uploading}
          disabled={!file}
        >
          Upload marks
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
