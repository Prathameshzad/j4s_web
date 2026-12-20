'use client';

import React, { useState, useEffect } from 'react';
import {
  Plus,
  Trash2,
  Edit2,
  Search,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  HelpCircle
} from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useAuth } from '../../../../context/AuthContext';
import {
  Button,
  IconButton,
  buttonClasses,
  Input,
  Field,
  Select,
  Chip,
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogBody,
  DialogFooter,
  ConfirmDialog, Switch } from '@/component/ui/CustomUI';

const TYPE_OPTIONS = [
  { value: 'MANDATORY', label: 'Mandatory' },
  { value: 'OPTIONAL', label: 'Optional' },
];

const FREQUENCY_OPTIONS = [
  { value: 'ONE_TIME', label: 'One time' },
  { value: 'MONTHLY', label: 'Monthly' },
  { value: 'QUARTERLY', label: 'Quarterly' },
  { value: 'YEARLY', label: 'Yearly' },
];

const FeeHeadsPage = () => {
  const { token } = useAuth();
  const [heads, setHeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingHead, setEditingHead] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'MANDATORY',
    frequency: 'ONE_TIME',
    isRefundable: false
  });

  useEffect(() => {
    // Initial defaults as requested by user
    setHeads([
      { id: '1', name: 'Tuition Fee', type: 'MANDATORY', frequency: 'MONTHLY', isRefundable: false },
      { id: '2', name: 'Registration Fee', type: 'MANDATORY', frequency: 'ONE_TIME', isRefundable: false },
      { id: '3', name: 'Lab Fee', type: 'OPTIONAL', frequency: 'YEARLY', isRefundable: false },
    ]);
    setLoading(false);
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    if (editingHead) {
      setHeads(heads.map(h => h.id === editingHead.id ? { ...formData, id: h.id } : h));
    } else {
      setHeads([...heads, { ...formData, id: Math.random().toString(36).substr(2, 9) }]);
    }
    setShowModal(false);
    setEditingHead(null);
    setFormData({ name: '', type: 'MANDATORY', frequency: 'ONE_TIME', isRefundable: false });
  };

  const deleteHead = (id) => {
    setHeads(heads.filter(h => h.id !== id));
    setToDelete(null);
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
              Fee heads
            </h1>
            <p className="text-sm text-muted-ink mt-0.5">Define and categorize different types of fees</p>
          </div>
        </div>
        <Button
          leftIcon={<Plus size={18} />}
          onClick={() => {
            setEditingHead(null);
            setFormData({ name: '', type: 'MANDATORY', frequency: 'ONE_TIME', isRefundable: false });
            setShowModal(true);
          }}
        >
          Add new head
        </Button>
      </div>

      {/* Main List */}
      <div className="bg-white rounded-2xl border border-line-strong overflow-hidden">
        <div className="p-5 border-b border-line flex items-center justify-between gap-4">
          <div className="flex-1 max-w-md">
            <Input
              type="text"
              size="sm"
              variant="filled"
              shape="pill"
              leftIcon={<Search />}
              placeholder="Search fee heads..."
              aria-label="Search fee heads"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-surface-alt text-xs font-bold text-muted-ink border-b border-line">
                <th className="py-3 px-6">Fee head name</th>
                <th className="py-3 px-6">Type</th>
                <th className="py-3 px-6">Frequency</th>
                <th className="py-3 px-6 text-center">Refundable</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {heads.map((head, idx) => (
                <motion.tr
                  key={head.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="group border-b border-line last:border-0 hover:bg-surface-alt transition-colors"
                >
                  <td className="py-4 px-6">
                    <span className="font-bold text-ink">{head.name}</span>
                  </td>
                  <td className="py-4 px-6">
                    <Chip tone={head.type === 'MANDATORY' ? 'sun' : 'sky'}>
                      {head.type}
                    </Chip>
                  </td>
                  <td className="py-4 px-6">
                    <span className="text-sm font-medium text-muted-ink">{head.frequency}</span>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex justify-center">
                      {head.isRefundable ? (
                        <CheckCircle2 size={20} className="text-mint" />
                      ) : (
                        <XCircle size={20} className="text-line-strong" />
                      )}
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center justify-end gap-1">
                      <IconButton
                        label="Edit fee head"
                        size="sm"
                        icon={<Edit2 size={17} />}
                        onClick={() => {
                          setEditingHead(head);
                          setFormData(head);
                          setShowModal(true);
                        }}
                      />
                      <IconButton
                        label="Delete fee head"
                        size="sm"
                        variant="danger-ghost"
                        icon={<Trash2 size={17} />}
                        onClick={() => setToDelete(head)}
                      />
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      <Dialog open={showModal} onOpenChange={setShowModal} size="md">
        <form onSubmit={handleSave} className="flex min-h-0 flex-1 flex-col">
          <DialogHeader>
            <DialogTitle>{editingHead ? 'Edit fee head' : 'New fee head'}</DialogTitle>
          </DialogHeader>

          <DialogBody className="space-y-5">
            <Field label="Name" required>
              <Input
                type="text"
                required
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                placeholder="e.g. Tuition Fee"
              />
            </Field>

            <div className="grid grid-cols-2 gap-4">
              <Field label="Type">
                <Select
                  value={formData.type}
                  onValueChange={v => setFormData({...formData, type: v})}
                  options={TYPE_OPTIONS}
                />
              </Field>
              <Field label="Frequency">
                <Select
                  value={formData.frequency}
                  onValueChange={v => setFormData({...formData, frequency: v})}
                  options={FREQUENCY_OPTIONS}
                />
              </Field>
            </div>

            <div className="flex items-center justify-between p-4 bg-surface-alt border border-line-strong rounded-xl">
              <div className="flex items-center gap-2">
                <HelpCircle size={16} className="text-brand" />
                <span className="text-sm font-bold text-ink">Is refundable?</span>
              </div>
              <Switch
                aria-label="Is refundable?"
                checked={formData.isRefundable}
                onCheckedChange={(v) => setFormData({ ...formData, isRefundable: v })}
              />
            </div>
          </DialogBody>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {editingHead ? 'Update fee head' : 'Create fee head'}
            </Button>
          </DialogFooter>
        </form>
      </Dialog>

      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(open) => { if (!open) setToDelete(null); }}
        title="Delete fee head?"
        message="Are you sure you want to delete this fee head? This may affect existing structures."
        confirmLabel="Delete"
        onConfirm={() => deleteHead(toDelete.id)}
      />
    </div>
  );
};

export default FeeHeadsPage;
