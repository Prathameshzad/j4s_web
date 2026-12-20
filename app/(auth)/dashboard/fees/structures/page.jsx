'use client';

import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  ArrowLeft,
  Calendar,
  Layers
} from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useAuth } from '../../../../context/AuthContext';
import { Button, IconButton, buttonClasses, IconTile } from '@/component/ui/CustomUI';

const FeeStructuresPage = () => {
  const { token } = useAuth();
  const [structures, setStructures] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock data
    setStructures([
      { 
        id: '1', 
        class: '10th Standard', 
        division: 'Division A', 
        academicYear: '2024-25',
        totalAmount: 45000,
        items: [
          { head: 'Tuition Fee', amount: 30000 },
          { head: 'Registration Fee', amount: 5000 },
          { head: 'Lab Fee', amount: 10000 },
        ]
      },
      { 
        id: '2', 
        class: '9th Standard', 
        division: 'Division B', 
        academicYear: '2024-25',
        totalAmount: 35000,
        items: [
          { head: 'Tuition Fee', amount: 25000 },
          { head: 'Registration Fee', amount: 5000 },
          { head: 'Lab Fee', amount: 5000 },
        ]
      }
    ]);
    setLoading(false);
  }, []);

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
              Fee structures
            </h1>
            <p className="text-sm text-muted-ink mt-0.5">Define class-wise fee breakdowns for the academic year</p>
          </div>
        </div>
        <Button leftIcon={<Plus size={18} />}>
          Create structure
        </Button>
      </div>

      {/* List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {structures.map((struct, idx) => (
          <motion.div 
            key={struct.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
            className="group relative bg-white rounded-2xl border border-line-strong p-5 sm:p-6 hover:border-line-strong transition-colors"
          >
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-4">
                <IconTile icon={Layers} accent="mint" />
                <div>
                  <h3 className="text-base font-bold text-ink">{struct.class}</h3>
                  <div className="flex items-center gap-2 text-xs text-muted-ink mt-0.5">
                    <span>{struct.division}</span>
                    <span className="w-1 h-1 bg-line-strong rounded-full"></span>
                    <span>{struct.academicYear}</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-ink">Total value</p>
                <p className="text-2xl font-bold text-ink">₹{struct.totalAmount.toLocaleString()}</p>
              </div>
            </div>

            <div className="space-y-2 mb-6">
              {struct.items.map((item, i) => (
                <div key={i} className="flex items-center justify-between px-4 py-3 bg-surface-alt rounded-xl">
                  <span className="text-sm font-medium text-ink-soft">{item.head}</span>
                  <span className="text-sm font-bold text-ink">₹{item.amount.toLocaleString()}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-line">
              <div className="flex items-center gap-2 text-muted-ink">
                <Calendar size={14} />
                <span className="text-xs font-medium">Last updated: 2 days ago</span>
              </div>
              <div className="flex items-center gap-1">
                <IconButton label="Add fee item" size="sm" icon={<Plus size={18} />} />
                <IconButton label="Delete structure" size="sm" variant="danger-ghost" icon={<Trash2 size={18} />} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default FeeStructuresPage;
