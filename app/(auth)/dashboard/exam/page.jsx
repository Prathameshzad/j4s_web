'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import {
  ClipboardList, Plus, BookOpen, CheckCircle2, FileEdit,
  CalendarRange, Trash2, Eye, Settings, GraduationCap
} from 'lucide-react';
import { Button, IconButton, ConfirmDialog, Badge, StatsCard, Spinner } from '@/component/ui/CustomUI';
import { PageHeader } from '@/component/ui/CustomUI';
import Table from '@/component/ui/Table/Table';
import TableControls from '@/component/ui/Table/TableControls';
import { useAuth } from '@/app/context/AuthContext';
import { useExams, useAcademicYears, useExamActions } from '@/hooks/useExam';
import ExamStatusBadge from '@/component/exam/ExamStatusBadge';
import ExamTypeTag from '@/component/exam/ExamTypeTag';
import toast from 'react-hot-toast';

export default function ExamListPage() {
  const router = useRouter();
  const { selectedRole } = useAuth();
  const userRole = selectedRole || 'STAFF';
  const isInstitute = userRole === 'INSTITUTE';

  const [filters, setFilters] = useState({ status: '', academicYearId: '', page: 1, limit: 20 });
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { exams, total, loading, refetch } = useExams(filters);
  const { academicYears } = useAcademicYears();
  const { deleteExam } = useExamActions();

  // Stats derived from list
  const published = exams.filter(e => e.status === 'PUBLISHED').length;
  const draft = exams.filter(e => e.status === 'DRAFT').length;
  const upcoming = exams.filter(e => new Date(e.startDate) > new Date()).length;

  const filteredExams = searchTerm
    ? exams.filter(e => e.name.toLowerCase().includes(searchTerm.toLowerCase()))
    : exams;

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await deleteExam(deleteTarget.id);
      toast.success('Exam deleted');
      refetch();
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.message || 'Failed to delete exam');
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      header: 'Examination',
      accessor: 'name',
      render: (row) => (
        <div className="flex flex-col gap-1">
          <Button
            variant="link"
            onClick={() => router.push(`/dashboard/exam/${row.id}`)}
            className="self-start text-sm"
          >
            {row.name}
          </Button>
          <div className="flex items-center gap-2">
            <ExamTypeTag type={row.examType} />
            <span className="text-xs text-muted-ink font-medium">{row.academicYear?.name}</span>
          </div>
        </div>
      )
    },
    {
      header: 'Period',
      accessor: 'startDate',
      render: (row) => (
        <div className="flex flex-col gap-0.5">
          <span className="text-[13px] font-semibold text-ink-soft">
            {new Date(row.startDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
          </span>
          <span className="text-xs text-faint">→ {new Date(row.endDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</span>
        </div>
      )
    },
    {
      header: 'Classes',
      accessor: 'examClasses',
      render: (row) => (
        <div className="flex items-center gap-2">
          <GraduationCap size={14} className="text-brand" />
          <span className="text-[13px] font-semibold text-ink-soft">
            {row.examClasses?.length || 0} {row.examClasses?.length === 1 ? 'Class' : 'Classes'}
          </span>
        </div>
      )
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (row) => <ExamStatusBadge status={row.status} />
    }
  ];

  const renderRowActions = (row) => (
    <div className="flex items-center justify-end gap-1">
      <Button
        variant="outline"
        size="sm"
        leftIcon={<Eye size={14} />}
        onClick={() => router.push(`/dashboard/exam/${row.id}`)}
      >
        View
      </Button>
      {isInstitute && (
        <IconButton
          label="Delete exam"
          variant="danger-ghost"
          icon={<Trash2 size={15} />}
          onClick={() => setDeleteTarget(row)}
        />
      )}
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="min-h-screen p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8 overflow-x-hidden"
    >
      <PageHeader
        title="Examinations"
        subtitle="Plan, manage, and publish examination schedules across all classes."
        icon={ClipboardList}
        actions={[
          isInstitute && (
            <Button
              key="create"
              leftIcon={<Plus size={16} />}
              onClick={() => router.push('/dashboard/exam/create')}
            >
              New exam
            </Button>
          ),
        ].filter(Boolean)}
      />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          icon={ClipboardList}
          title="Total exams"
          value={total.toString().padStart(2, '0')}
          status="All time"
          statusVariant="primary"
          iconColor="#E8702A"
          iconBg="bg-brand-soft"
        />
        <StatsCard
          icon={CheckCircle2}
          title="Published"
          value={published.toString().padStart(2, '0')}
          status="Live"
          statusVariant="success"
          iconColor="#0E8A68"
          iconBg="bg-mint-soft"
        />
        <StatsCard
          icon={FileEdit}
          title="Draft"
          value={draft.toString().padStart(2, '0')}
          trend="In progress"
          iconColor="#C98A0B"
          iconBg="bg-sun-soft"
        />
        <StatsCard
          icon={CalendarRange}
          title="Upcoming"
          value={upcoming.toString().padStart(2, '0')}
          trend="Scheduled"
          iconColor="#5B4BB7"
          iconBg="bg-grape-soft"
        />
      </div>

      {/* Table */}
      <div className="space-y-4">
        <TableControls
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          searchPlaceholder="Search by exam name..."
          showAdd={false}
          showExport={false}
          filters={[
            {
              key: 'status',
              name: 'Status',
              options: [
                { label: 'Draft', value: 'DRAFT' },
                { label: 'Published', value: 'PUBLISHED' },
              ]
            },
            {
              key: 'academicYearId',
              name: 'Academic Year',
              options: academicYears.map(y => ({ label: y.name, value: y.id }))
            }
          ]}
          activeFilters={{ status: filters.status, academicYearId: filters.academicYearId }}
          onFilterChange={(key, val) => setFilters(prev => ({ ...prev, [key]: val, page: 1 }))}
          onResetFilters={() => {
            setSearchTerm('');
            setFilters({ status: '', academicYearId: '', page: 1, limit: 20 });
          }}
        />

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}>
          <Table
            columns={columns}
            data={filteredExams}
            loading={loading}
            searchTerm={searchTerm}
            emptyText="No exams found."
            showAdd={false}
            rowActions={renderRowActions}
            pagination={{ page: filters.page, limit: filters.limit, total, totalPages: Math.ceil(total / filters.limit) }}
            onPageChange={(page) => setFilters(prev => ({ ...prev, page }))}
          />
        </motion.div>
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}
        onConfirm={handleDelete}
        loading={deleting}
        tone="danger"
        confirmLabel="Delete now"
        title="Delete examination?"
        message={`"${deleteTarget?.name}" and all its marks and results will be permanently deleted. This cannot be undone.`}
      />
    </motion.div>
  );
}
