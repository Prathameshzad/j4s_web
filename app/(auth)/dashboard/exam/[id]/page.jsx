'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useParams, useRouter } from 'next/navigation';
import {
  ClipboardList, Calendar, BookOpen, Users, ChevronRight,
  Send, SendHorizonal, RotateCcw, Trash2, ArrowLeft, CheckCircle2,
  Clock, AlertCircle, TrendingUp, PenLine, Layers, Pencil, Eye, UploadCloud
} from 'lucide-react';
import {
  Button, IconButton, Badge, Card, Chip, Spinner, IconTile, Input, Field, Select,
  Dialog, DialogHeader, DialogTitle, DialogDescription, DialogBody, DialogFooter, ConfirmDialog
} from '@/component/ui/CustomUI';
import { PageHeader } from '@/component/ui/CustomUI';
import { useExamDetail, useExamActions, useClassMonitor } from '@/hooks/useExam';
import ExamStatusBadge from '@/component/exam/ExamStatusBadge';
import ExamTypeTag from '@/component/exam/ExamTypeTag';
import BulkUploadModal from '@/component/BulkUploadModal';
import { useAuth } from '@/app/context/AuthContext';
import { DishuEmpty } from '@/components/Dishu';
import axiosClient from '@/lib/axiosClient';
import toast from 'react-hot-toast';

export default function ExamDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { selectedRole, selectedProfile } = useAuth();
  const userRole = selectedRole || 'STAFF';
  const isInstitute = userRole === 'INSTITUTE';

  const { exam, loading, refetch, staffId } = useExamDetail(id);
  const { publishExam, unpublishExam, generateResults, deleteExam, configureSubject } = useExamActions();

  const canPublish = isInstitute;
  const canGenerateResults = isInstitute;
  const canViewResults = isInstitute || (exam?.examClasses?.some(ec => ec.class?.classTeacherId === staffId) || false);
  const canEnterMarks = true;
  const canViewMarksOnly = false;

  const hasViewClassPermission = isInstitute || (exam?.examClasses?.some(ec => ec.class?.classTeacherId === staffId) || false);
  const managedClasses = selectedRole === 'INSTITUTE'
    ? (exam?.examClasses || [])
    : (exam?.examClasses?.filter(ec => ec.class?.classTeacherId === staffId) || []);

  const [publishing, setPublishing] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [uploadModalState, setUploadModalState] = useState({ isOpen: false, classId: null, className: '' });

  // Subject configure state
  const [editingSubject, setEditingSubject] = useState(null); // { id, name, className }
  const [editForm, setEditForm] = useState({ maxMarks: '', passMarks: '' });
  const [savingSubject, setSavingSubject] = useState(false);
  const [subjectError, setSubjectError] = useState('');

  const handleStartEditSubject = (es, className) => {
    setEditingSubject({
      id: es.id,
      name: es.subject?.name || 'Subject',
      className: className,
    });
    setEditForm({
      maxMarks: es.maxMarks.toString(),
      passMarks: es.passMarks.toString(),
    });
    setSubjectError('');
  };

  const handleSaveSubjectMarks = async () => {
    const max = parseFloat(editForm.maxMarks);
    const pass = parseFloat(editForm.passMarks);
    
    if (isNaN(max) || max <= 0) {
      setSubjectError('Max marks must be greater than 0');
      return;
    }
    if (isNaN(pass) || pass < 0) {
      setSubjectError('Pass marks cannot be negative');
      return;
    }
    if (pass > max) {
      setSubjectError('Pass marks cannot exceed max marks');
      return;
    }

    try {
      setSavingSubject(true);
      await configureSubject(id, editingSubject.id, { maxMarks: max, passMarks: pass });
      toast.success('Subject marks updated successfully');
      setEditingSubject(null);
      refetch();
    } catch (err) {
      toast.error(err.message || 'Failed to update subject marks');
    } finally {
      setSavingSubject(false);
    }
  };

  const handlePublish = async () => {
    try {
      setPublishing(true);
      if (exam?.status === 'PUBLISHED') {
        await unpublishExam(id);
        toast.success('Exam moved back to draft');
      } else {
        await publishExam(id);
        toast.success('Exam published successfully!');
      }
      refetch();
    } catch (err) {
      toast.error(err.message || 'Failed to update status');
    } finally {
      setPublishing(false);
    }
  };

  const handleDownloadClassTemplate = async () => {
    try {
      const res = await fetch(`/api/web/exam/${id}/class/${uploadModalState.classId}/template`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (!res.ok) throw new Error('Failed to download template');
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const contentDisposition = res.headers.get('Content-Disposition');
      let filename = `Template_Class_${uploadModalState.className}.csv`;
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="?([^"]+)"?/);
        if (match && match[1]) filename = match[1];
      }
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error('Failed to download template');
    }
  };

  const handleBulkUploadClass = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`/api/web/exam/${id}/class/${uploadModalState.classId}/bulk-upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      body: formData
    });
    const result = await res.json();
    if (!result.success) throw new Error(result.message);
    refetch();
    return result;
  };

  const handleGenerateResults = async () => {
    try {
      setGenerating(true);
      await generateResults(id);
      toast.success('Results generated successfully!');
      router.push(`/dashboard/exam/${id}/results`);
    } catch (err) {
      toast.error(err.message || 'Failed to generate results');
    } finally {
      setGenerating(false);
    }
  };

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await deleteExam(id);
      toast.success('Exam deleted');
      router.push('/dashboard/exam');
    } catch (err) {
      toast.error(err.message || 'Failed to delete exam');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!exam) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <AlertCircle size={40} className="text-faint" />
        <p className="text-muted-ink font-semibold">Exam not found.</p>
        <Button variant="outline" onClick={() => router.push('/dashboard/exam')}>← Back to exams</Button>
      </div>
    );
  }

  const totalClasses = exam.examClasses?.length || 0;
  const totalSubjects = exam.examClasses?.reduce((s, ec) => s + (ec.examSubjects?.length || 0), 0) || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="min-h-screen p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8 overflow-x-hidden"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pb-6 border-b border-line">
        <div className="space-y-3">
          <Button
            variant="muted"
            size="xs"
            leftIcon={<ArrowLeft size={14} />}
            onClick={() => router.push('/dashboard/exam')}
            className="-ml-3"
          >
            Back to examinations
          </Button>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">{exam.name}</h1>
            <ExamStatusBadge status={exam.status} className="mt-1" />
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <ExamTypeTag type={exam.examType} />
            <span className="text-sm text-muted-ink font-medium">
              {new Date(exam.startDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
              {' — '}
              {new Date(exam.endDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
            </span>
            <span className="text-sm text-muted-ink font-medium">· {exam.academicYear?.name}</span>
          </div>
          {exam.description && (
            <p className="text-sm text-muted-ink font-medium max-w-lg">{exam.description}</p>
          )}
        </div>

        {(isInstitute || canPublish || canGenerateResults || canViewResults) && (
          <div className="flex items-center gap-2 flex-wrap">
            {exam.status === 'PUBLISHED' && canViewResults && (
              <Button
                onClick={() => router.push(`/dashboard/exam/${id}/results`)}
                variant="outline"
                leftIcon={<TrendingUp size={15} />}
              >
                View results
              </Button>
            )}
            {canGenerateResults && (
              <Button
                onClick={handleGenerateResults}
                loading={generating}
                variant="outline"
                leftIcon={<RotateCcw size={15} />}
              >
                Generate results
              </Button>
            )}
            {canPublish && (
              <Button
                onClick={handlePublish}
                loading={publishing}
                variant={exam.status === 'PUBLISHED' ? 'soft' : 'primary'}
                leftIcon={exam.status === 'PUBLISHED' ? <RotateCcw size={15} /> : <SendHorizonal size={15} />}
              >
                {exam.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
              </Button>
            )}
            {isInstitute && (
              <IconButton
                label="Delete exam"
                variant="danger-ghost"
                size="lg"
                shape="rounded"
                icon={<Trash2 size={16} />}
                onClick={() => setShowDelete(true)}
              />
            )}
          </div>
        )}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Classes', value: totalClasses, icon: Users, accent: 'sky' },
          { label: 'Subjects', value: totalSubjects, icon: BookOpen, accent: 'grape' },
          { label: 'Status', value: exam.status === 'PUBLISHED' ? 'Published' : 'Draft', icon: CheckCircle2, accent: exam.status === 'PUBLISHED' ? 'mint' : 'sun' },
          { label: 'Duration', value: `${Math.ceil((new Date(exam.endDate) - new Date(exam.startDate)) / (1000 * 60 * 60 * 24))} days`, icon: Clock, accent: 'orange' },
        ].map((s, i) => (
          <Card key={i} className="p-5 flex items-center gap-4">
            <IconTile icon={s.icon} accent={s.accent} size="sm" className="flex-shrink-0" />
            <div>
              <p className="text-xs font-medium text-muted-ink">{s.label}</p>
              <p className="text-xl font-bold text-ink mt-0.5">{s.value}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Class Teacher Dashboard */}
      {hasViewClassPermission && managedClasses.length > 0 && (
        <ClassMonitorSection examId={id} managedClasses={managedClasses} />
      )}

      {/* Classes / Subjects grid */}
      <div>
        <h2 className="text-base font-bold text-ink mb-4">Classes & subjects</h2>
        {exam.examClasses?.length === 0 ? (
          <Card>
            <DishuEmpty
              title="No classes assigned yet"
              message={isInstitute
                ? 'Delete and recreate the exam to assign classes, or contact support.'
                : 'Classes for this exam will show up here once they are assigned.'}
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {exam.examClasses.map((ec, idx) => {
              const className = `${ec.class?.standard?.name || ''} ${ec.class?.division?.name || ''}`.trim();
              const totalSubs = ec.examSubjects?.length || 0;

              return (
                <motion.div
                  key={ec.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <Card className="p-5 space-y-4 hover:border-line-strong">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-base font-bold text-ink">{className}</h3>
                        <p className="text-xs text-muted-ink font-medium mt-0.5">
                          {ec.class?.board?.name} · {ec.class?.medium?.name}
                        </p>
                      </div>
                      <IconTile icon={Layers} accent="sky" size="sm" />
                    </div>

                    {/* Subject list */}
                    <div className="space-y-2">
                      {ec.examSubjects?.map(es => {
                        return (
                          <div key={es.id} className="flex items-center justify-between py-1.5 border-b border-line last:border-0">
                            <span className="text-[13px] font-semibold text-ink-soft">{es.subject?.name}</span>
                            <div className="flex items-center gap-3">
                              <div className="flex items-center gap-1.5 bg-surface-alt px-2 py-0.5 rounded-lg border border-line">
                                <span className="text-[11px] text-muted-ink font-bold">
                                  Max: {es.maxMarks} · Pass: {es.passMarks}
                                </span>
                                {isInstitute && (
                                  <IconButton
                                    label="Edit subject marks"
                                    size="sm"
                                    icon={<Pencil size={12} />}
                                    onClick={() => handleStartEditSubject(es, className)}
                                    className="!h-6 !w-6"
                                  />
                                )}
                              </div>

                              {canEnterMarks && (
                                <Button
                                  variant="link"
                                  size="xs"
                                  leftIcon={<PenLine size={12} />}
                                  onClick={() => router.push(`/dashboard/exam/${id}/marks/${es.id}`)}
                                  className="!text-xs !text-brand-text"
                                >
                                  {isInstitute ? 'Marks' : 'Enter marks'}
                                </Button>
                              )}
                              {canViewMarksOnly && (
                                <Button
                                  variant="link"
                                  size="xs"
                                  leftIcon={<Eye size={12} />}
                                  onClick={() => router.push(`/dashboard/exam/${id}/marks/${es.id}`)}
                                  className="!text-xs !text-brand-text"
                                >
                                  View marks
                                </Button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {(isInstitute || ec.isClassTeacher) && (
                      <div className="pt-3 border-t border-line flex items-center justify-between gap-2">
                        <span className="text-xs text-muted-ink font-semibold">
                          {totalSubs} subjects
                        </span>
                        <div className="flex gap-2">
                          <Button
                            variant="soft"
                            size="sm"
                            leftIcon={<UploadCloud size={14} />}
                            onClick={() => setUploadModalState({ isOpen: true, classId: ec.classId, className })}
                          >
                            Bulk upload
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            leftIcon={<TrendingUp size={14} />}
                            onClick={() => router.push(`/dashboard/exam/${id}/results/${ec.classId}`)}
                          >
                            Results
                          </Button>
                        </div>
                      </div>
                    )}
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Edit Subject Marks Modal */}
      <Dialog
        open={!!editingSubject}
        onOpenChange={(open) => { if (!open) setEditingSubject(null); }}
        size="sm"
      >
        <DialogHeader>
          <DialogTitle>Configure marks</DialogTitle>
          <DialogDescription>
            {editingSubject?.name} · {editingSubject?.className}
          </DialogDescription>
        </DialogHeader>
        <DialogBody className="space-y-6">
              {subjectError && (
                <div className="p-3 bg-red-50 border border-red-100 text-danger rounded-xl text-xs font-bold flex items-center gap-2">
                  <AlertCircle size={14} className="shrink-0" />
                  {subjectError}
                </div>
              )}

              {exam?.status === 'PUBLISHED' && (
                <div className="p-3 bg-sun-soft text-ink-soft rounded-xl text-xs font-medium flex items-start gap-2">
                  <AlertCircle size={14} className="shrink-0 mt-0.5 text-sun" />
                  <span>
                    <strong>Warning:</strong> This exam is published. Changing mark criteria may invalidate existing results.
                  </span>
                </div>
              )}

              <div className="space-y-4">
                <Field label="Maximum marks">
                  <Input
                    type="number"
                    value={editForm.maxMarks}
                    onChange={(e) => setEditForm(prev => ({ ...prev, maxMarks: e.target.value }))}
                    placeholder="e.g. 100"
                  />
                </Field>
                <Field label="Passing marks">
                  <Input
                    type="number"
                    value={editForm.passMarks}
                    onChange={(e) => setEditForm(prev => ({ ...prev, passMarks: e.target.value }))}
                    placeholder="e.g. 35"
                  />
                </Field>
              </div>
        </DialogBody>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setEditingSubject(null)}
            disabled={savingSubject}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSaveSubjectMarks}
            loading={savingSubject}
          >
            Save configuration
          </Button>
        </DialogFooter>
      </Dialog>

      <ConfirmDialog
        open={showDelete}
        onOpenChange={setShowDelete}
        onConfirm={handleDelete}
        loading={deleting}
        tone="danger"
        confirmLabel="Delete now"
        title="Delete examination?"
        message={`This will permanently delete "${exam.name}" along with all marks and results.`}
      />

      <BulkUploadModal
        isOpen={uploadModalState.isOpen}
        onClose={() => setUploadModalState({ isOpen: false, classId: null, className: '' })}
        onDownloadTemplate={handleDownloadClassTemplate}
        onUpload={handleBulkUploadClass}
        title="Class bulk upload"
        subtitle={`Upload all subject marks for ${uploadModalState.className}`}
      />
    </motion.div>
  );
}

// ─── Class Teacher Monitor Component ──────────────────────────────────────────

function ClassMonitorSection({ examId, managedClasses }) {
  const [selectedClassId, setSelectedClassId] = useState(managedClasses[0]?.classId);
  const activeClass = managedClasses.find(c => c.classId === selectedClassId);
  const className = activeClass ? `${activeClass.class?.standard?.name || ''} ${activeClass.class?.division?.name || ''}`.trim() : '';

  const { data: monitorData, loading } = useClassMonitor(examId, selectedClassId);

  return (
    <Card className="p-5 sm:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-ink tracking-tight flex items-center gap-2">
            <Users size={18} className="text-brand" /> Class teacher dashboard
          </h2>
          <p className="text-sm text-muted-ink mt-1">
            Monitor progress and view results for your assigned classes.
          </p>
        </div>
        {managedClasses.length > 1 && (
          <Select
            value={selectedClassId}
            onValueChange={setSelectedClassId}
            aria-label="Class"
            className="sm:!w-56"
            options={managedClasses.map(c => ({
              value: c.classId,
              label: `${c.class?.standard?.name || ''} ${c.class?.division?.name || ''}`.trim(),
            }))}
          />
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Spinner />
        </div>
      ) : monitorData ? (
        <div className="space-y-8">
          {/* Progress Bar & Summary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-5 md:col-span-2 bg-surface-alt flex flex-col justify-between gap-4">
              <div>
                <p className="text-[13px] font-bold text-ink-soft">Overall marks submission progress</p>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-3xl font-bold tracking-tight text-ink">{monitorData.completionPercentage}%</span>
                  <span className="text-xs text-muted-ink font-semibold">Completed</span>
                </div>
              </div>
              <div className="w-full bg-white border border-line rounded-full h-3 overflow-hidden">
                <div 
                  className="bg-brand h-full transition-all duration-500 rounded-full" 
                  style={{ width: `${monitorData.completionPercentage}%` }} 
                />
              </div>
            </Card>
            <Card className="p-5 bg-surface-alt flex flex-col justify-center items-center text-center">
              <span className="text-[13px] font-bold text-ink-soft">Total students</span>
              <span className="text-3xl font-bold text-ink mt-2">{monitorData.totalStudents}</span>
              <span className="text-xs text-muted-ink font-semibold mt-1">Enrolled in {className}</span>
            </Card>
          </div>

          {/* Subject Submission Status */}
          <div className="space-y-4">
            <h3 className="text-[13px] font-bold text-ink-soft px-1">Subject submissions</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {monitorData.subjects?.map((sub) => (
                <Card key={sub.examSubjectId} className="p-4 hover:border-line-strong">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-sm font-bold text-ink">{sub.subjectName}</h4>
                      <p className="text-xs text-muted-ink font-medium mt-0.5">Teacher: {sub.teacherName}</p>
                    </div>
                    <Badge variant={sub.status === 'COMPLETED' ? 'success' : 'warning'}>
                      {sub.status === 'COMPLETED' ? 'Completed' : 'Pending'}
                    </Badge>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-xs font-bold text-muted-ink">
                    <span>{sub.markedCount} / {sub.totalStudents} students</span>
                    <span>{sub.completionPercentage}%</span>
                  </div>
                  <div className="w-full bg-surface-alt rounded-full h-2 mt-1.5 overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-300 ${sub.status === 'COMPLETED' ? 'bg-emerald-500' : 'bg-amber-500'}`} 
                      style={{ width: `${sub.completionPercentage}%` }} 
                    />
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Generated Results */}
          <div className="space-y-4">
            <h3 className="text-[13px] font-bold text-ink-soft px-1">Generated student results</h3>
            {monitorData.results?.length === 0 ? (
              <Card>
                <DishuEmpty
                  size={72}
                  title="No results yet"
                  message="Once all teachers submit marks, the institute administrator can generate results."
                />
              </Card>
            ) : (
              <Card className="overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-surface-alt border-b border-line text-xs font-bold text-muted-ink">
                        <th className="px-5 py-3.5">Roll no</th>
                        <th className="px-5 py-3.5">Name</th>
                        <th className="px-5 py-3.5">Total marks</th>
                        <th className="px-5 py-3.5">Percentage</th>
                        <th className="px-5 py-3.5">Grade</th>
                        <th className="px-5 py-3.5">Rank</th>
                        <th className="px-5 py-3.5 text-right">Report card</th>
                      </tr>
                    </thead>
                    <tbody className="text-[13px] font-medium text-ink-soft">
                      {monitorData.results.map((res) => {
                        const name = [res.student?.firstName, res.student?.middleName, res.student?.lastName]
                          .filter(Boolean)
                          .join(' ') || res.student?.user?.name || 'Unknown';
                        
                        return (
                          <tr key={res.id} className="border-b border-line last:border-0 hover:bg-surface-alt transition-colors">
                            <td className="px-5 py-3.5 text-faint">#{res.student?.rollNumber || '---'}</td>
                            <td className="px-5 py-3.5 text-ink font-bold">{name}</td>
                            <td className="px-5 py-3.5">{res.totalMarks} / {res.maxTotalMarks}</td>
                            <td className="px-5 py-3.5">
                              <span className={res.isPassed ? 'text-mint font-bold' : 'text-danger font-bold'}>
                                {res.percentage.toFixed(1)}%
                              </span>
                            </td>
                            <td className="px-5 py-3.5">
                              <Badge variant={res.isPassed ? 'success' : 'error'}>
                                {res.grade.replace('_', '+')}
                              </Badge>
                            </td>
                            <td className="px-5 py-3.5">
                              <Chip>Rank {res.rank || 'N/A'}</Chip>
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-brand hover:bg-brand-soft"
                                onClick={async () => {
                                  try {
                                    const axiosRes = await axiosClient.get(`/exam/results/${res.id}/report-card`, { responseType: 'blob' });
                                    const url = window.URL.createObjectURL(new Blob([axiosRes.data], { type: 'application/pdf' }));
                                    const a = document.createElement('a');
                                    a.href = url;
                                    a.download = `report-card-${name}.pdf`;
                                    a.click();
                                    window.URL.revokeObjectURL(url);
                                  } catch (err) {
                                    toast.error('Failed to download report card');
                                  }
                                }}
                              >
                                Download PDF
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}
          </div>
        </div>
      ) : (
        <div className="text-center py-6 text-muted-ink font-medium text-sm">Failed to load monitoring data.</div>
      )}
    </Card>
  );
}
