'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/context/AuthContext';
import { 
    Button, 
    Card, 
    CardContent, 
    CardHeader, 
    CardTitle, 
    Input, 
    Label, 
    Select, 
    SelectContent, 
    SelectItem, 
    SelectTrigger, 
    SelectValue,
    Spinner,
    LoadingState,
    Field,
    Textarea,
    Chip,
    IconTile,
    IconButton
} from '@/component/ui/CustomUI';
import { Save, X, Calendar, Users, Send, AlertCircle, CheckCircle2, Upload, Trash2, FileText } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function NoticeForm({ initialData, isEdit = false }) {
    const router = useRouter();
    const { token, selectedRole, user, selectedUserId } = useAuth();
    const fileInputRef = useRef(null);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [fetchingClasses, setFetchingClasses] = useState(true);
    const [fetchingRecipients, setFetchingRecipients] = useState(false);
    
    const [classes, setClasses] = useState([]);
    const [recipients, setRecipients] = useState([]);
    const [attachments, setAttachments] = useState(initialData?.attachments || []);
    const [selectedFiles, setSelectedFiles] = useState([]);
    
    const [formData, setFormData] = useState({
        classIds: initialData?.classes ? initialData.classes.map(c => c.id) : (initialData?.classId ? [initialData.classId] : []),
        targetType: initialData?.targetType || ['STUDENTS'],
        recipientId: initialData?.recipientId || initialData?.recipient?.id || 'ALL',
        title: initialData?.title || '',
        content: initialData?.content || '',
        scheduledAt: initialData?.scheduledAt ? new Date(initialData.scheduledAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
    });

    useEffect(() => {
        fetchClasses();
    }, [token, selectedRole, selectedUserId]);

    useEffect(() => {
        if (formData.classIds.length === 1 && formData.targetType.length === 1) {
            fetchRecipients();
        } else {
            setRecipients([]);
        }
    }, [JSON.stringify(formData.classIds), JSON.stringify(formData.targetType)]);

    const fetchClasses = async () => {
        if (!token) return;
        try {
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
            const response = await fetch(`${baseUrl}/staff/teacher-classes`, {
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'x-selected-role': selectedRole,
                    'x-selected-user-id': selectedUserId
                }
            });
            const result = await response.json();
            if (result.success) {
                // Numeric sort
                const sorted = result.data.sort((a, b) => {
                    const aStd = String(a.standard?.name || '');
                    const bStd = String(b.standard?.name || '');
                    return aStd.localeCompare(bStd, undefined, { numeric: true });
                });
                setClasses(sorted);
            } else {
                toast.error('Failed to load classes');
            }
        } catch (error) {
            console.error('Error fetching classes:', error);
            toast.error('Connection error while loading classes');
        } finally {
            setFetchingClasses(false);
        }
    };

    const fetchRecipients = async () => {
        if (!token || formData.classIds.length !== 1 || formData.targetType.length !== 1) return;
        setFetchingRecipients(true);
        try {
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
            const queryParams = new URLSearchParams({ 
                classId: formData.classIds[0],
                targetType: formData.targetType[0]
            });
            
            const response = await fetch(`${baseUrl}/notice/recipients?${queryParams.toString()}`, {
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'x-selected-role': selectedRole,
                    'x-selected-user-id': selectedUserId
                }
            });
            const result = await response.json();
            if (result.success) {
                setRecipients(result.data);
            }
        } catch (error) {
            console.error('Error fetching recipients:', error);
        } finally {
            setFetchingRecipients(false);
        }
    };

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;
        setSelectedFiles(prev => [...prev, ...files]);
        if (e.target) e.target.value = '';
    };

    const handleRemoveAttachment = (id) => {
        setAttachments(attachments.filter(a => a.id !== id));
        toast.success('Existing file removed');
    };

    const handleRemoveSelectedFile = (idx) => {
        setSelectedFiles(selectedFiles.filter((_, i) => i !== idx));
        toast.success('File removed');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.title || !formData.content) {
            toast.error('Please fill in title and content');
            return;
        }

        setLoading(true);
        try {
            let newlyUploadedIds = [];
            
            // Upload selected files if any
            if (selectedFiles.length > 0) {
                setUploading(true);
                const uploadData = new FormData();
                selectedFiles.forEach(file => {
                    uploadData.append('files', file);
                });
                uploadData.append('moduleName', 'notice');

                const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
                const uploadUrl = apiBase.replace('/api/web', '/api/app') + '/media/upload';
                const uploadRes = await fetch(uploadUrl, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    },
                    body: uploadData
                });

                const uploadResult = await uploadRes.json();
                setUploading(false);

                if (uploadResult.success) {
                    newlyUploadedIds = uploadResult.data.map(m => m.id);
                } else {
                    throw new Error(uploadResult.message || 'File upload failed');
                }
            }

            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
            const payload = {
                ...formData,
                recipientId: formData.recipientId === 'ALL' || formData.classIds.length !== 1 || formData.targetType.length !== 1
                    ? null
                    : formData.recipientId,
                attachments: [...attachments.map(a => a.id), ...newlyUploadedIds]
            };

            const url = isEdit ? `${baseUrl}/notice/${initialData.id}` : `${baseUrl}/notice`;
            const method = isEdit ? 'PATCH' : 'POST';

            const response = await fetch(url, {
                method,
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                    'x-selected-role': selectedRole,
                    'x-selected-user-id': selectedUserId
                },
                body: JSON.stringify(payload)
            });

            const result = await response.json();
            if (result.success) {
                toast.success(`Notice ${isEdit ? 'updated' : 'created'} successfully!`);
                router.push('/dashboard/notice');
                router.refresh();
            } else {
                toast.error(result.message || 'Something went wrong');
            }
        } catch (error) {
            console.error('Notice save error:', error);
            toast.error('Failed to save notice');
        } finally {
            setLoading(false);
            setUploading(false);
        }
    };

    if (fetchingClasses) return <LoadingState className="py-20" />;

    return (
        <form onSubmit={handleSubmit} className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Card>
                <CardHeader className="border-b border-line p-5 sm:p-6">
                    <CardTitle className="text-xl font-bold text-ink flex items-center gap-3">
                        <IconTile icon={Send} accent="orange" size="md" />
                        {isEdit ? 'Edit notice' : 'Create notice'}
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-5 sm:p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        
                        {/* 1. Target Audience (Multi-select) */}
                        <div className="space-y-1.5">
                            <Label>Target audience</Label>
                            <div className="flex flex-wrap gap-2">
                                {['STUDENTS', 'PARENTS', 'TEACHERS'].map((type) => {
                                    const isSelected = formData.targetType.includes(type);
                                    return (
                                        <Chip
                                            key={type}
                                            size="md"
                                            selected={isSelected}
                                            icon={isSelected ? CheckCircle2 : undefined}
                                            onClick={() => {
                                                let newTargets = isSelected
                                                    ? formData.targetType.filter(t => t !== type)
                                                    : [...formData.targetType, type];
                                                if (newTargets.length > 0) {
                                                    setFormData({ ...formData, targetType: newTargets, recipientId: 'ALL' });
                                                }
                                            }}
                                        >
                                            {type === 'STUDENTS' ? 'Student' : type === 'PARENTS' ? 'Parent' : 'Staff'}
                                        </Chip>
                                    );
                                })}
                            </div>
                        </div>

                        {/* 2. Target Classes (Multi-select) */}
                        <div className="space-y-1.5">
                            <Label>Target classes</Label>
                            <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto p-1">
                                <Chip
                                    size="md"
                                    selected={formData.classIds.length === 0}
                                    icon={formData.classIds.length === 0 ? CheckCircle2 : undefined}
                                    onClick={() => setFormData({ ...formData, classIds: [], recipientId: 'ALL' })}
                                >
                                    All classes
                                </Chip>
                                {classes.map((c) => {
                                    const isSelected = formData.classIds.includes(c.id);
                                    return (
                                        <Chip
                                            key={c.id}
                                            size="md"
                                            selected={isSelected}
                                            icon={isSelected ? CheckCircle2 : undefined}
                                            onClick={() => {
                                                let newClasses = [...formData.classIds];
                                                if (isSelected) {
                                                    newClasses = newClasses.filter(id => id !== c.id);
                                                } else {
                                                    newClasses.push(c.id);
                                                }
                                                setFormData({ ...formData, classIds: newClasses, recipientId: 'ALL' });
                                            }}
                                        >
                                            {c.standard?.name} - {c.division?.name}
                                        </Chip>
                                    );
                                })}
                            </div>
                        </div>

                        {/* 3. Shared To (Only if single audience & single class) */}
                        {formData.classIds.length === 1 && formData.targetType.length === 1 && (
                            <Field label="Shared with">
                                <Select
                                    value={formData.recipientId}
                                    onValueChange={(val) => setFormData({...formData, recipientId: val})}
                                    disabled={fetchingRecipients}
                                >
                                    <SelectTrigger>
                                        {fetchingRecipients ? <Spinner size="sm" /> : <SelectValue placeholder="All" />}
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="ALL">All recipients</SelectItem>
                                        {recipients.map(r => (
                                            <SelectItem key={r.id} value={r.id}>
                                                {r.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </Field>
                        )}

                        {/* 4. Date */}
                        <Field label="Scheduled date">
                            <Input
                                type="date"
                                min={new Date().toISOString().split('T')[0]}
                                leftIcon={<Calendar />}
                                value={formData.scheduledAt}
                                onChange={(e) => setFormData({...formData, scheduledAt: e.target.value})}
                            />
                        </Field>
                    </div>

                    {/* 5. Title */}
                    <Field label="Notice title">
                        <Input
                            placeholder="e.g. Annual Sports Day Announcement"
                            value={formData.title}
                            onChange={(e) => setFormData({...formData, title: e.target.value})}
                        />
                    </Field>

                    {/* 6. Details */}
                    <Field label="Details">
                        <Textarea
                            rows={6}
                            placeholder="Type the notice details here..."
                            className="resize-none"
                            value={formData.content}
                            onChange={(e) => setFormData({...formData, content: e.target.value})}
                        />
                    </Field>

                    {/* 7. File Uploadation System */}
                    <div className="space-y-1.5">
                        <Label>Attachments (optional)</Label>
                        <div 
                            onClick={() => fileInputRef.current?.click()}
                            className="border-2 border-dashed border-line-strong hover:border-brand rounded-2xl p-8 text-center cursor-pointer bg-white hover:bg-brand-soft transition-colors group"
                        >
                            <input 
                                type="file" 
                                ref={fileInputRef} 
                                className="hidden" 
                                multiple 
                                onChange={handleFileChange} 
                            />
                            <div className="flex flex-col items-center justify-center gap-2">
                                {uploading ? (
                                    <div className="w-12 h-12 flex items-center justify-center">
                                        <Spinner />
                                    </div>
                                ) : (
                                    <IconTile icon={Upload} accent="orange" size="lg" />
                                )}
                                <span className="font-bold text-ink mt-1">
                                    {uploading ? 'Uploading your files...' : 'Drag & drop or click to upload'}
                                </span>
                                <span className="text-xs text-muted-ink">
                                    Supports PDF, DOCX, PNG, JPG (max 50MB)
                                </span>
                            </div>
                        </div>

                        {/* List of Attachments */}
                        {(attachments.length > 0 || selectedFiles.length > 0) && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                                {/* Server attachments */}
                                {attachments.map(att => (
                                    <div 
                                        key={att.id} 
                                        className="flex items-center justify-between p-3.5 rounded-xl border border-line-strong bg-white"
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <IconTile icon={FileText} accent="orange" size="sm" />
                                            <div className="min-w-0">
                                                <p className="text-sm font-bold text-ink truncate">
                                                    {att.originalName}
                                                </p>
                                                <p className="text-xs text-muted-ink">
                                                    {(att.size / (1024 * 1024)).toFixed(2)} MB
                                                </p>
                                            </div>
                                        </div>
                                        <IconButton
                                            type="button"
                                            label="Remove file"
                                            icon={<Trash2 size={16} />}
                                            variant="danger-ghost"
                                            onClick={() => handleRemoveAttachment(att.id)}
                                            className="flex-shrink-0"
                                        />
                                    </div>
                                ))}

                                {/* Locally selected files */}
                                {selectedFiles.map((file, idx) => (
                                    <div 
                                        key={`local-${idx}`} 
                                        className="flex items-center justify-between p-3.5 rounded-xl border border-dashed border-brand-tint bg-brand-soft"
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <IconTile icon={Upload} accent="orange" size="sm" className="!bg-white" />
                                            <div className="min-w-0">
                                                <p className="text-sm font-bold text-ink truncate">
                                                    {file.name}
                                                </p>
                                                <p className="text-xs text-muted-ink">
                                                    {(file.size / (1024 * 1024)).toFixed(2)} MB (queued)
                                                </p>
                                            </div>
                                        </div>
                                        <IconButton
                                            type="button"
                                            label="Remove file"
                                            icon={<Trash2 size={16} />}
                                            variant="danger-ghost"
                                            onClick={() => handleRemoveSelectedFile(idx)}
                                            className="flex-shrink-0"
                                        />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="flex items-center gap-3 pt-2">
                        <Button 
                            type="submit" 
                            size="lg"
                            className="flex-1"
                            disabled={uploading}
                            loading={loading}
                            leftIcon={<Save className="w-5 h-5" />}
                        >
                            {isEdit ? 'Update notice' : 'Post notice'}
                        </Button>
                        <Button 
                            type="button" 
                            variant="outline" 
                            size="lg"
                            onClick={() => router.back()}
                        >
                            Cancel
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </form>
    );
}
