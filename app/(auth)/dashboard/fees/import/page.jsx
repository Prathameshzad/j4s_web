'use client';

import React, { useState, useRef } from 'react';
import {
  Upload,
  FileText,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  X,
  FileSpreadsheet,
  Download
} from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { DishuEmpty } from '@/components/Dishu';
import { Button, IconButton, buttonClasses, Badge, IconTile, LoadingState } from '@/component/ui/CustomUI';

const BulkImportPage = () => {
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [preview, setPreview] = useState([]);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.name.endsWith('.csv')) {
      processFile(droppedFile);
    } else {
      toast.error('Please upload a valid CSV file');
    }
  };

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) processFile(selectedFile);
  };

  const processFile = (file) => {
    setFile(file);
    setLoading(true);
    // Simulated parsing logic
    setTimeout(() => {
      setPreview([
        { mobile: '9988776655', category: 'Tuition Fee', date: '2024-05-15', amount: 15000, status: 'VALID' },
        { mobile: '8877665544', category: 'Tuition Fee', date: '2024-05-14', amount: 12000, status: 'VALID' },
        { mobile: '7766554433', category: 'Lab Fee', date: '2024-05-14', amount: 5000, status: 'INVALID', error: 'Student not found' },
      ]);
      setLoading(false);
    }, 1500);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/fees" aria-label="Back to fees" title="Back to fees" className={buttonClasses({ variant: 'outline', size: 'icon' })}>
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
              Bulk import fees
            </h1>
            <p className="text-sm text-muted-ink mt-0.5">Upload CSV to record multiple payments at once</p>
          </div>
        </div>
        <Button variant="outline" leftIcon={<Download size={18} />}>
          Sample CSV
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upload Zone */}
        <div className="lg:col-span-4 space-y-4">
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current.click()}
            className={`relative group cursor-pointer border-2 border-dashed rounded-2xl p-8 text-center transition-colors ${
              isDragging ? 'border-brand bg-brand-soft' : 'border-line-strong bg-white hover:border-brand'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept=".csv"
              onChange={handleFileSelect}
            />
            <div className="flex flex-col items-center">
              <IconTile icon={Upload} accent="mint" size="xl" className="mb-4" />
              <h3 className="text-base font-bold text-ink mb-1">Drop your CSV here</h3>
              <p className="text-sm text-muted-ink">or click to browse files</p>
            </div>

            <div className="mt-6 pt-6 border-t border-line text-left">
              <h4 className="text-[13px] font-bold text-ink-soft mb-3">Required columns</h4>
              <ul className="space-y-2">
                {['Student Mobile', 'Fee Category', 'Payment Date', 'Amount'].map(col => (
                  <li key={col} className="flex items-center gap-2 text-sm font-medium text-ink-soft">
                    <CheckCircle2 size={14} className="text-mint" />
                    {col}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {file && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 bg-brand-soft border border-brand-tint text-brand-deep rounded-2xl flex items-center justify-between"
            >
              <div className="flex items-center gap-3 min-w-0">
                <FileSpreadsheet size={22} className="shrink-0" />
                <div className="flex flex-col overflow-hidden">
                  <span className="font-bold truncate text-sm text-ink">{file.name}</span>
                  <span className="text-xs text-muted-ink">Ready to import</span>
                </div>
              </div>
              <IconButton label="Remove file" size="sm" shape="rounded" variant="ghost" icon={<X size={18} />} onClick={() => setFile(null)} />
            </motion.div>
          )}
        </div>

        {/* Preview Zone */}
        <div className="lg:col-span-8">
          <div className="bg-white rounded-2xl border border-line-strong overflow-hidden h-full">
            <div className="p-5 border-b border-line flex items-center justify-between">
              <h2 className="text-base font-bold text-ink flex items-center gap-2">
                <FileText className="text-brand" size={18} />
                Data preview
              </h2>
              {preview.length > 0 && (
                <Button size="sm">
                  Confirm & import
                </Button>
              )}
            </div>

            <div className="overflow-x-auto">
              {loading ? (
                <LoadingState message="Processing data..." className="py-20" />
              ) : preview.length > 0 ? (
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-surface-alt text-xs font-bold text-muted-ink border-b border-line">
                      <th className="py-3 px-6">Mobile number</th>
                      <th className="py-3 px-6">Category</th>
                      <th className="py-3 px-6">Date</th>
                      <th className="py-3 px-6">Amount</th>
                      <th className="py-3 px-6">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {preview.map((row, idx) => (
                      <tr key={idx} className="group border-b border-line last:border-0 hover:bg-surface-alt transition-colors">
                        <td className="py-4 px-6">
                          <span className="font-mono text-sm text-ink">{row.mobile}</span>
                        </td>
                        <td className="py-4 px-6">
                          <span className="text-sm font-medium text-ink-soft">{row.category}</span>
                        </td>
                        <td className="py-4 px-6 text-sm text-muted-ink">{row.date}</td>
                        <td className="py-4 px-6 font-bold text-ink">₹{row.amount.toLocaleString()}</td>
                        <td className="py-4 px-6">
                          {row.status === 'VALID' ? (
                            <Badge variant="success">
                              <CheckCircle2 size={12} />
                              Valid
                            </Badge>
                          ) : (
                            <Badge variant="error">
                              <AlertCircle size={12} />
                              {row.error}
                            </Badge>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <DishuEmpty title="No data to display" message="Upload a CSV file to see a preview of the payments before confirming." />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BulkImportPage;
