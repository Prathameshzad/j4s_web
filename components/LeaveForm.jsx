'use client';

import React, { useState } from 'react';
import { useAuth } from '@/app/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, Input, Button, Textarea, Field, Badge, UserAvatar } from '@/component/ui/CustomUI';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

export const LeaveForm = () => {
    const { user, selectedRole, selectedUserId, token, selectedChild, selectedProfile } = useAuth();
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        startDate: '',
        endDate: '',
        reason: '',
        approverId: '',
        studentId: '',
        classId: '',
        instituteId: '',
    });

    React.useEffect(() => {
        if (selectedRole === 'STUDENT' && selectedProfile) {
            setFormData(prev => ({
                ...prev,
                studentId: selectedProfile.id || '',
                classId: selectedProfile.classId || '',
                instituteId: selectedProfile.instituteId || '',
            }));
        } else if (selectedRole === 'PARENT' && selectedChild) {
            setFormData(prev => ({
                ...prev,
                studentId: selectedChild.id,
                classId: selectedChild.classId,
                instituteId: selectedProfile?.instituteId || '',
            }));
        } else if (selectedRole === 'STAFF' && selectedProfile) {
            setFormData(prev => ({
                ...prev,
                instituteId: selectedProfile.instituteId || '',
            }));
        }
    }, [selectedProfile, selectedRole, selectedChild]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validation check for students/parents
        if (selectedRole !== 'STAFF') {
            const missing = [];
            if (!formData.studentId) missing.push('Student Identity');
            if (!formData.classId) missing.push('Class Assignment');
            if (!formData.instituteId) missing.push('Institute Context');
            
            if (missing.length > 0) {
                toast.error(`Missing: ${missing.join(', ')}. Please select a student via the switcher in the header.`);
                return;
            }
        }

        setLoading(true);

        try {
            const isStaff = selectedRole === 'STAFF';
            const endpoint = isStaff ? '/leave/staff' : '/leave';
            
            // Note: In a real app, we'd fetch the base URL from env or a utility
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
            
            const response = await fetch(`${baseUrl}${endpoint}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                    'x-selected-role': selectedRole,
                    'x-selected-user-id': selectedUserId || ''
                },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (result.success) {
                toast.success('Leave application submitted successfully');
                router.push('/dashboard/leave');
            } else {
                toast.error(result.message || 'Failed to submit leave');
            }
        } catch (error) {
            console.error('Error submitting leave:', error);
            toast.error('Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card className="w-full max-w-2xl mx-auto">
            <CardHeader className="p-5 sm:p-6 border-b border-line">
                <CardTitle className="text-xl font-bold text-ink">Apply for leave</CardTitle>
            </CardHeader>
            <CardContent className="p-5 sm:p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* The student selection is now handled globally in the header for Parents */}
                    {selectedRole === 'PARENT' && selectedChild && (
                        <div className="bg-surface-alt border border-line-strong rounded-xl p-4 flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <UserAvatar name={selectedChild.name || ''} size={40} />
                                <div>
                                    <p className="text-xs text-muted-ink">Applying for</p>
                                    <h3 className="text-[15px] font-bold text-ink">{selectedChild.name}</h3>
                                </div>
                            </div>
                            <Badge variant="primary">
                                {selectedChild.className}
                            </Badge>
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <Field label="Start date">
                            <Input
                                id="startDate"
                                name="startDate"
                                type="date"
                                required
                                value={formData.startDate}
                                onChange={handleChange}
                            />
                        </Field>
                        <Field label="End date">
                            <Input
                                id="endDate"
                                name="endDate"
                                type="date"
                                required
                                value={formData.endDate}
                                onChange={handleChange}
                            />
                        </Field>
                    </div>

                    <Field label="Reason for leave">
                        <Textarea
                            id="reason"
                            name="reason"
                            placeholder="Please provide a clear reason for your leave..."
                            required
                            rows={4}
                            value={formData.reason}
                            onChange={handleChange}
                        />
                    </Field>

                    <Button
                        type="submit"
                        size="lg"
                        fullWidth
                        loading={loading}
                    >
                        {loading ? 'Submitting...' : 'Submit leave application'}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
};
