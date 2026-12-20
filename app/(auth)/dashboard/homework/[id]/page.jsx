'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/app/context/AuthContext';
import { 
    Button,
    IconButton,
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    Badge,
    Chip,
    IconTile,
    UserAvatar,
    LoadingState,
    Textarea,
    Field,
    Label,
    Dialog,
    DialogHeader,
    DialogTitle,
    DialogBody,
    DialogFooter,
    Select, FileInput } from '@/component/ui/CustomUI';
import { 
    ChevronLeft, 
    Calendar, 
    Users, 
    User,
    BookOpen, 
    CheckCircle, 
    Clock, 
    AlertCircle,
    Download,
    FileText,
    GraduationCap,
    Send,
    Eye,
    Trash2
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { getMediaUrl } from '@/utils/media';
import { DishuEmpty } from '@/components/Dishu';

export default function HomeworkDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const { token, selectedRole, selectedUserId } = useAuth();
    
    const [homework, setHomework] = useState(null);
    const [loading, setLoading] = useState(true);
    const [gradingSubmission, setGradingSubmission] = useState(null);
    const [gradeData, setGradeData] = useState({ feedback: '', grade: '', status: 'GRADED' });
    const [submittingGrade, setSubmittingGrade] = useState(false);

    const [submitContent, setSubmitContent] = useState('');
    const [submitFiles, setSubmitFiles] = useState([]);
    const [existingAttachments, setExistingAttachments] = useState([]);
    const [isSubmittingHomework, setIsSubmittingHomework] = useState(false);
    const [editingSubmissionId, setEditingSubmissionId] = useState(null);

    useEffect(() => {
        if (id && token) {
            fetchHomeworkDetails();
        }
    }, [id, token]);

    const fetchHomeworkDetails = async () => {
        setLoading(true);
        try {
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/web';
            const response = await fetch(`${baseUrl}/homework/${id}`, {
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'x-selected-role': selectedRole,
                    'x-selected-user-id': selectedUserId
                }
            });
            const result = await response.json();
            if (result.success) {
                setHomework(result.data);
            }
        } catch (error) {
            console.error('Error fetching homework details:', error);
            toast.error('Failed to load details');
        } finally {
            setLoading(false);
        }
    };

    const handleGradeSubmit = async (e) => {
        e.preventDefault();
        if (!gradingSubmission) return;

        setSubmittingGrade(true);
        try {
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/web';
            const response = await fetch(`${baseUrl}/homework/submission/${gradingSubmission.id}/grade`, {
                method: 'PATCH',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                    'x-selected-role': selectedRole,
                    'x-selected-user-id': selectedUserId
                },
                body: JSON.stringify(gradeData)
            });

            const result = await response.json();
            if (result.success) {
                toast.success('Submission graded successfully!');
                setGradingSubmission(null);
                fetchHomeworkDetails();
            } else {
                toast.error(result.message);
            }
        } catch (error) {
            toast.error('Failed to submit grade');
        } finally {
            setSubmittingGrade(false);
        }
    };

    const handleHomeworkSubmit = async (e) => {
        e.preventDefault();
        setIsSubmittingHomework(true);
        try {
            let attachmentIds = [];
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/web';

            if (submitFiles.length > 0) {
                const formData = new FormData();
                submitFiles.forEach(file => formData.append('files', file));
                formData.append('moduleName', 'homework');
                
                const uploadRes = await fetch(`${baseUrl.replace('/api/web', '')}/api/app/media/upload`, {
                    method: 'POST',
                    headers: { 
                        'Authorization': `Bearer ${token}` 
                    },
                    body: formData
                });
                const uploadData = await uploadRes.json();
                if (uploadData.success) {
                    attachmentIds = uploadData.data.map(media => media.id);
                } else {
                    toast.error('Failed to upload files');
                    setIsSubmittingHomework(false);
                    return;
                }
            }

            const finalAttachmentIds = [...existingAttachments.map(f => f.id), ...attachmentIds];

            const url = editingSubmissionId 
                ? `${baseUrl}/homework/submission/${editingSubmissionId}`
                : `${baseUrl}/homework/${id}/submit`;
            const method = editingSubmissionId ? 'PATCH' : 'POST';

            const response = await fetch(url, {
                method,
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                    'x-selected-role': selectedRole,
                    'x-selected-user-id': selectedUserId || ''
                },
                body: JSON.stringify({
                    content: submitContent,
                    attachments: finalAttachmentIds
                })
            });

            const result = await response.json();
            if (result.success) {
                toast.success(editingSubmissionId ? 'Submission updated successfully!' : 'Homework submitted successfully!');
                setSubmitContent('');
                setSubmitFiles([]);
                setExistingAttachments([]);
                setEditingSubmissionId(null);
                fetchHomeworkDetails();
            } else {
                toast.error(result.message);
            }
        } catch (error) {
            toast.error('Failed to submit homework');
        } finally {
            setIsSubmittingHomework(false);
        }
    };

    if (loading) return <LoadingState message="Loading submission portal..." className="min-h-[60vh]" />;

    if (!homework) return <div className="text-center p-20 text-muted-ink font-medium">Homework not found</div>;

    const isStaff = selectedRole === 'STAFF' || selectedRole === 'TEACHER';
    const isParent = selectedRole === 'PARENT';
    const isStudent = selectedRole === 'STUDENT';

    const submissions = homework.submissions || [];
    const gradedCount = submissions.filter(s => s.status === 'GRADED').length;
    const pendingCount = submissions.filter(s => s.status === 'SUBMITTED').length;

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                    <IconButton
                        label="Back"
                        variant="outline"
                        shape="rounded"
                        icon={<ChevronLeft className="w-5 h-5" />}
                        className="shrink-0"
                        onClick={() => router.back()}
                    />
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <Badge variant="primary">
                                {homework.type}
                            </Badge>
                            <span className="text-faint text-xs">•</span>
                            <span className="text-muted-ink font-medium text-sm">
                                {homework.class?.standard?.name} - {homework.class?.division?.name}
                            </span>
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">
                            {homework.title}
                        </h1>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <div className="flex flex-col items-end">
                        <span className="text-xs text-muted-ink leading-none mb-1">Due date</span>
                        <span className="text-sm font-bold text-ink flex items-center gap-2">
                            <Clock className="w-4 h-4 text-sun" />
                            {new Date(homework.dueDate).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Details Column */}
                <div className="lg:col-span-1 space-y-8">
                    <Card>
                        <CardContent className="p-6 space-y-6">
                            <div className="space-y-2">
                                <h3 className="text-base font-bold text-ink">Instructions</h3>
                                <p className="text-ink-soft font-medium text-[15px] leading-relaxed whitespace-pre-line">
                                    {homework.content}
                                </p>
                            </div>

                            {homework.attachments && homework.attachments.length > 0 && (
                                <div className="space-y-3 pt-5 border-t border-line">
                                    <h3 className="text-[13px] font-bold text-ink-soft">Attachments</h3>
                                    <div className="space-y-2">
                                        {homework.attachments.map(file => (
                                            <a
                                                key={file.id}
                                                href={getMediaUrl(file.url)}
                                                target="_blank"
                                                className="flex items-center justify-between p-3 bg-surface-alt border border-line-strong rounded-xl hover:border-line-strong transition-colors text-ink"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <FileText className="w-5 h-5 text-brand" />
                                                    <span className="text-sm font-bold truncate max-w-[150px]">{file.originalName}</span>
                                                </div>
                                                <Download className="w-4 h-4 text-muted-ink" />
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {isStaff && (
                        <div className="space-y-4">
                            {/* Audience / Assigned To */}
                            <Card>
                                <CardContent className="p-5 space-y-3">
                                    <h3 className="text-[13px] font-bold text-ink-soft">Assigned to</h3>
                                    {(!homework.targetStudents || homework.targetStudents.length === 0) ? (
                                        <div className="flex items-center gap-3 p-3 bg-surface-alt rounded-xl border border-line-strong">
                                            <IconTile icon={Users} accent="mint" size="sm" />
                                            <div>
                                                <p className="text-sm font-bold text-ink">Whole class</p>
                                                <p className="text-xs text-muted-ink">
                                                    {homework.class?.standard?.name} - {homework.class?.division?.name}
                                                </p>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-2 mb-2">
                                                <Chip icon={User} tone="sky">
                                                    {homework.targetStudents.length} Specific Student{homework.targetStudents.length !== 1 ? 's' : ''}
                                                </Chip>
                                            </div>
                                            <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
                                                {homework.targetStudents.map((student) => (
                                                    <div key={student.id} className="flex items-center gap-2 p-2 bg-surface-alt rounded-xl">
                                                        <UserAvatar name={student.name || ''} size={28} />
                                                        <span className="text-sm font-medium text-ink truncate">{student.name}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>

                            <div className="grid grid-cols-2 gap-4">
                                <Card>
                                    <CardContent className="p-5 flex flex-col items-center text-center">
                                        <IconTile icon={CheckCircle} accent="mint" size="sm" className="mb-2" />
                                        <span className="text-3xl font-bold text-ink">{gradedCount}</span>
                                        <span className="text-xs text-muted-ink mt-1">Graded</span>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardContent className="p-5 flex flex-col items-center text-center">
                                        <IconTile icon={AlertCircle} accent="sun" size="sm" className="mb-2" />
                                        <span className="text-3xl font-bold text-ink">{pendingCount}</span>
                                        <span className="text-xs text-muted-ink mt-1">Pending</span>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    )}
                </div>

                {/* Submissions Column */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-bold text-ink tracking-tight flex items-center gap-3">
                            <Users className="w-5 h-5 text-brand" />
                            {isStaff ? 'Student submissions' : (isParent ? "Child's submission" : 'Your submission')}
                        </h2>
                        {isStaff && (
                            <Badge variant="outline" className="bg-white">
                                Total: {submissions.length}
                            </Badge>
                        )}
                    </div>

                    <div className="space-y-4">
                        {(!isStaff && (submissions.length === 0 || editingSubmissionId)) ? (
                            <Card>
                                <CardContent className="p-6">
                                    <div className="flex justify-between items-center mb-6">
                                        <h3 className="text-base font-bold text-ink">{editingSubmissionId ? 'Edit your submission' : 'Submit your work'}</h3>
                                        {editingSubmissionId && (
                                            <Button variant="ghost" size="sm" onClick={() => {
                                                setEditingSubmissionId(null);
                                                setSubmitContent('');
                                                setExistingAttachments([]);
                                                setSubmitFiles([]);
                                            }}>Cancel edit</Button>
                                        )}
                                    </div>
                                    <form onSubmit={handleHomeworkSubmit} className="space-y-6">
                                        <Field label="Your answer / notes">
                                            <Textarea
                                                rows={4}
                                                className="resize-none"
                                                placeholder="Type your answer here..."
                                                value={submitContent}
                                                onChange={e => setSubmitContent(e.target.value)}
                                            />
                                        </Field>
                                        <div className="space-y-2">
                                            <Label>Attach files (optional)</Label>

                                            {existingAttachments.length > 0 && (
                                                <div className="mb-4 space-y-2">
                                                    <Label className="text-xs font-medium text-muted-ink">Existing files</Label>
                                                    <div className="space-y-2">
                                                        {existingAttachments.map(file => (
                                                            <div key={file.id} className="flex items-center justify-between p-3 bg-brand-soft rounded-xl border border-brand-tint">
                                                                <div className="flex items-center gap-2">
                                                                    <FileText className="w-4 h-4 text-brand" />
                                                                    <span className="text-sm font-bold text-ink truncate max-w-[200px]">{file.originalName}</span>
                                                                </div>
                                                                <IconButton
                                                                    type="button"
                                                                    label="Remove file"
                                                                    variant="danger-ghost"
                                                                    size="sm"
                                                                    icon={<Trash2 size={16} />}
                                                                    onClick={() => setExistingAttachments(prev => prev.filter(f => f.id !== file.id))}
                                                                />
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            <FileInput multiple aria-label="Attach files" onFilesChange={setSubmitFiles} />
                                        </div>
                                        <Button
                                            type="submit"
                                            size="lg"
                                            fullWidth
                                            loading={isSubmittingHomework}
                                            leftIcon={<Send className="w-4 h-4" />}
                                            disabled={!submitContent.trim() && submitFiles.length === 0 && existingAttachments.length === 0}
                                        >
                                            {editingSubmissionId ? 'Save changes' : 'Submit assignment'}
                                        </Button>
                                    </form>
                                </CardContent>
                            </Card>
                        ) : submissions.length === 0 ? (
                            <Card>
                                <DishuEmpty
                                    title="No submissions yet"
                                    message="Student work for this assignment will show up here."
                                />
                            </Card>
                        ) : (
                            submissions.map((sub) => (
                                <Card key={sub.id} className="group hover:border-line-strong transition-colors">
                                    <CardContent className="p-5">
                                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                            <div className="flex items-center gap-4">
                                                <UserAvatar name={sub.student?.name || ''} size={48} />
                                                <div>
                                                    <h3 className="text-base font-bold text-ink">{sub.student?.name}</h3>
                                                    <div className="flex items-center gap-2 text-muted-ink text-xs flex-wrap">
                                                        <span>Roll: {sub.student?.student?.rollNumber || 'N/A'}</span>
                                                        <span>•</span>
                                                        <span>{new Date(sub.submittedAt || sub.createdAt).toLocaleDateString()}</span>
                                                        {sub.updatedAt && new Date(sub.updatedAt).getTime() > new Date(sub.submittedAt || sub.createdAt).getTime() + 60000 && (
                                                            <>
                                                                <span>•</span>
                                                                <span className="text-brand-deep font-medium">Edited:{new Date(sub.updatedAt).toLocaleDateString()}</span>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-4">
                                                <Badge variant={sub.status === 'GRADED' ? 'success' : 'warning'}>
                                                    {sub.status}
                                                </Badge>

                                                {isStaff ? (
                                                    <Button
                                                        size="sm"
                                                        onClick={() => {
                                                            setGradingSubmission(sub);
                                                            setGradeData({
                                                                feedback: sub.feedback || '',
                                                                status: sub.status || 'GRADED'
                                                            });
                                                        }}
                                                    >
                                                        {sub.status === 'GRADED' ? 'Edit status' : 'Update status'}
                                                    </Button>
                                                ) : (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => {
                                                            setEditingSubmissionId(sub.id);
                                                            setSubmitContent(sub.content || '');
                                                            setExistingAttachments(sub.attachments || []);
                                                        }}
                                                    >
                                                        Edit submission
                                                    </Button>
                                                )}
                                            </div>
                                        </div>

                                        {sub.content && (
                                            <div className="mt-5 p-4 bg-surface-alt rounded-xl text-ink-soft text-[15px] font-medium line-clamp-3">
                                                {sub.content}
                                            </div>
                                        )}

                                        {sub.attachments && sub.attachments.length > 0 && (
                                            <div className="mt-4 flex flex-wrap gap-2">
                                                {sub.attachments.map(file => (
                                                    <Button
                                                        key={file.id}
                                                        variant="soft"
                                                        size="xs"
                                                        leftIcon={<FileText className="w-3 h-3" />}
                                                        render={<a href={getMediaUrl(file.url)} target="_blank" rel="noreferrer" />}
                                                    >
                                                        {file.originalName}
                                                    </Button>
                                                ))}
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {/* Grading Dialog */}
            <Dialog open={!!gradingSubmission} onOpenChange={() => setGradingSubmission(null)} size="lg">
                <DialogHeader icon={<IconTile icon={GraduationCap} accent="sun" size="sm" />}>
                    <DialogTitle>
                        Update status: {gradingSubmission?.student?.name}
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleGradeSubmit} className="flex min-h-0 flex-1 flex-col">
                    <DialogBody className="space-y-5">
                        <Field label="Status">
                            <Select
                                value={gradeData.status}
                                onValueChange={(val) => setGradeData({...gradeData, status: val})}
                                options={[
                                    { value: 'GRADED', label: 'Graded' },
                                    { value: 'REJECTED', label: 'Rejected' },
                                ]}
                            />
                        </Field>

                        <Field label="Feedback to student">
                            <Textarea
                                rows={5}
                                placeholder="Write some constructive feedback..."
                                className="resize-none"
                                value={gradeData.feedback}
                                onChange={(e) => setGradeData({...gradeData, feedback: e.target.value})}
                            />
                        </Field>
                    </DialogBody>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setGradingSubmission(null)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            loading={submittingGrade}
                            leftIcon={<Send className="w-4 h-4" />}
                        >
                            Submit assessment
                        </Button>
                    </DialogFooter>
                </form>
            </Dialog>
        </div>
    );
}
