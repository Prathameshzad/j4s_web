'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/context/AuthContext';
import { 
    Button,
    IconButton,
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    Input,
    Textarea,
    Field,
    Label,
    Select,
    Checkbox,
    IconTile,
    Spinner,
    LoadingState, RadioGroup } from '@/component/ui/CustomUI';
import { Save, X, Calendar, BookOpen, Clock, FileText, Upload, Trash2, CheckCircle2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function HomeworkForm({ initialData, isEdit = false }) {
    const router = useRouter();
    const { token, selectedRole, selectedUserId } = useAuth();
    const fileInputRef = useRef(null);
    
    const [loading, setLoading] = useState(false);
    const [fetchingData, setFetchingData] = useState(true);
    const [uploading, setUploading] = useState(false);
    
    const [pairings, setPairings] = useState([]);
    const [selectedPairing, setSelectedPairing] = useState('');
    const [attachments, setAttachments] = useState(initialData?.attachments || []);
    const [selectedFiles, setSelectedFiles] = useState([]);
    
    const [classStudents, setClassStudents] = useState([]);
    const [targetStudentIds, setTargetStudentIds] = useState(
        initialData?.targetStudents ? initialData.targetStudents.map(s => s.id) : []
    );
    const [assignToAll, setAssignToAll] = useState(
        !initialData?.targetStudents || initialData.targetStudents.length === 0
    );
    
    const [formData, setFormData] = useState({
        classId: initialData?.classId || '',
        subjectId: initialData?.subjectId || '',
        title: initialData?.title || '',
        content: initialData?.content || '',
        dueDate: initialData?.dueDate ? new Date(initialData.dueDate).toISOString().split('T')[0] : new Date(Date.now() + 86400000).toISOString().split('T')[0],
    });

    useEffect(() => {
        fetchPairings();
    }, [token, selectedRole, selectedUserId]);

    const fetchPairings = async () => {
        if (!token) return;
        setFetchingData(true);
        try {
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/web';
            
            const res = await fetch(`${baseUrl}/homework/meta/pairings`, {
                headers: { 
                    'Authorization': `Bearer ${token}`, 
                    'x-selected-role': selectedRole, 
                    'x-selected-user-id': selectedUserId 
                }
            });

            const result = await res.json();
            if (result.success) {
                setPairings(result.data);
                
                // If editing, auto-select current pairing
                if (initialData?.classId && initialData?.subjectId) {
                    const match = result.data.find(
                        p => p.classId === initialData.classId && p.subjectId === initialData.subjectId
                    );
                    if (match) {
                        setSelectedPairing(`${match.classId}_${match.subjectId}`);
                    }
                }
            }
        } catch (error) {
            console.error('Error fetching teacher pairings:', error);
            toast.error('Failed to load classes or subjects');
        } finally {
            setFetchingData(false);
        }
    };

    const handlePairingChange = (val) => {
        setSelectedPairing(val);
        const [classId, subjectId] = val.split('_');
        setFormData(prev => ({ ...prev, classId, subjectId }));
        fetchClassStudents(classId);
    };

    const fetchClassStudents = async (classId) => {
        try {
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/web';
            const res = await fetch(`${baseUrl}/homework/meta/class-students/${classId}`, {
                headers: { 
                    'Authorization': `Bearer ${token}`, 
                    'x-selected-role': selectedRole, 
                    'x-selected-user-id': selectedUserId 
                }
            });
            const result = await res.json();
            if (result.success) {
                setClassStudents(result.data);
            }
        } catch (error) {
            console.error('Error fetching students:', error);
        }
    };

    // Also fetch students on initial load if editing
    useEffect(() => {
        if (formData.classId && token) {
            fetchClassStudents(formData.classId);
        }
    }, [formData.classId, token]);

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
        
        if (!formData.title || !formData.content || !formData.classId || !formData.subjectId) {
            toast.error('Please select a target class/subject and fill all required fields');
            return;
        }

        if (formData.title.trim().length < 3) {
            toast.error('Homework title must be at least 3 characters long');
            return;
        }

        if (formData.content.trim().length < 10) {
            toast.error('Instructions & details must be at least 10 characters long');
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
                uploadData.append('moduleName', 'homework');

                const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/web';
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

            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/web';
            const payload = {
                title: formData.title,
                content: formData.content,
                classId: formData.classId,
                subjectId: formData.subjectId,
                type: 'HOMEWORK',
                dueDate: new Date(formData.dueDate).toISOString(),
                attachments: [...attachments.map(a => a.id), ...newlyUploadedIds],
                targetStudentIds: assignToAll ? [] : targetStudentIds
            };

            const url = isEdit ? `${baseUrl}/homework/${initialData.id}` : `${baseUrl}/homework`;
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
                toast.success(`Homework ${isEdit ? 'updated' : 'created'} successfully!`);
                router.push('/dashboard/homework');
                router.refresh();
            } else {
                try {
                    const parsedError = JSON.parse(result.message);
                    if (Array.isArray(parsedError) && parsedError[0]?.message) {
                        toast.error(parsedError[0].message);
                    } else {
                        toast.error(result.message || 'Something went wrong');
                    }
                } catch {
                    toast.error(result.message || 'Something went wrong');
                }
            }
        } catch (error) {
            console.error('Submit error:', error);
            toast.error(error.message || 'Failed to save homework');
        } finally {
            setLoading(false);
            setUploading(false);
        }
    };

    if (fetchingData) return <LoadingState className="p-20" />;

    return (
        <form onSubmit={handleSubmit} className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Card>
                <CardHeader className="border-b border-line p-5 sm:p-6">
                    <CardTitle className="text-xl font-bold text-ink flex items-center gap-3">
                        <IconTile icon={BookOpen} accent="sun" size="sm" />
                        {isEdit ? 'Edit homework' : 'Create homework'}
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-5 sm:p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* 1. Target Class & Subject */}
                        <Field label="Class and subject">
                            <Select
                                value={selectedPairing}
                                onValueChange={handlePairingChange}
                                placeholder="Select class & subject you teach"
                                options={pairings.map(p => ({
                                    value: `${p.classId}_${p.subjectId}`,
                                    label: p.label,
                                }))}
                            />
                        </Field>

                        {/* 2. Due Date */}
                        <Field label="Due date">
                            <Input
                                type="date"
                                min={new Date().toISOString().split('T')[0]}
                                leftIcon={<Clock />}
                                value={formData.dueDate}
                                onChange={(e) => setFormData({...formData, dueDate: e.target.value})}
                            />
                        </Field>
                    </div>

                    {/* 3. Title */}
                    <Field label="Homework title">
                        <Input
                            placeholder="e.g. Chapter 1: Algebraic Expressions Practice"
                            value={formData.title}
                            onChange={(e) => setFormData({...formData, title: e.target.value})}
                        />
                    </Field>

                    {/* 4. Instructions */}
                    <Field label="Instructions and details">
                        <Textarea
                            rows={8}
                            placeholder="Provide detailed instructions, questions, or specific reading assignments..."
                            className="resize-none"
                            value={formData.content}
                            onChange={(e) => setFormData({...formData, content: e.target.value})}
                        />
                    </Field>

                    {/* 4.5 Target Audience */}
                    {formData.classId && classStudents.length > 0 && (
                        <div className="space-y-3 bg-surface-alt p-5 rounded-2xl border border-line-strong">
                            <Label>Assign to</Label>
                            
                            <RadioGroup
                                aria-label="Who gets this homework"
                                value={assignToAll ? 'ALL' : 'SOME'}
                                onValueChange={(v) => {
                                    if (v === 'ALL') {
                                        setAssignToAll(true);
                                        setTargetStudentIds([]);
                                    } else {
                                        setAssignToAll(false);
                                    }
                                }}
                                options={[
                                    { value: 'ALL', label: 'Entire class' },
                                    { value: 'SOME', label: 'Specific students' },
                                ]}
                            />

                            {!assignToAll && (
                                <div className="space-y-1 mt-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar border border-line-strong rounded-xl p-2 bg-white">
                                    {classStudents.map(student => (
                                        <Checkbox
                                            key={student.id}
                                            className="flex w-full p-3 hover:bg-surface-alt rounded-lg transition-colors"
                                            checked={targetStudentIds.includes(student.id)}
                                            onCheckedChange={(checked) => {
                                                if (checked) {
                                                    setTargetStudentIds([...targetStudentIds, student.id]);
                                                } else {
                                                    setTargetStudentIds(targetStudentIds.filter(id => id !== student.id));
                                                }
                                            }}
                                            label={student.name}
                                            description={`Roll: ${student.rollNumber || 'N/A'}`}
                                        />
                                    ))}
                                    {targetStudentIds.length === 0 && (
                                        <p className="text-sm text-danger font-medium p-2">Please select at least one student.</p>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {/* 5. File upload */}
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
                                    <span className="w-12 h-12 flex items-center justify-center">
                                        <Spinner />
                                    </span>
                                ) : (
                                    <IconTile icon={Upload} accent="sun" size="lg" />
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
                                            <IconTile icon={FileText} accent="sun" size="sm" />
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
                                            variant="danger-ghost"
                                            icon={<Trash2 size={16} />}
                                            onClick={() => handleRemoveAttachment(att.id)}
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
                                            <div className="w-9 h-9 bg-white rounded-xl text-brand flex items-center justify-center flex-shrink-0">
                                                <Upload size={18} />
                                            </div>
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
                                            variant="danger-ghost"
                                            icon={<Trash2 size={16} />}
                                            onClick={() => handleRemoveSelectedFile(idx)}
                                        />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-3 pt-2">
                        <Button 
                            type="submit" 
                            size="lg"
                            className="flex-1"
                            loading={loading || uploading}
                            leftIcon={<Save className="w-5 h-5" />}
                        >
                            {isEdit ? 'Update homework' : 'Assign to class'}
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
