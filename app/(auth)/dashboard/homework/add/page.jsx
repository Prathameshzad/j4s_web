'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import HomeworkForm from '@/component/form/HomeworkForm';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator, Spinner } from '@/component/ui/CustomUI';
import { BookOpen } from 'lucide-react';
import { useAuth } from '@/app/context/AuthContext';

export default function AddHomeworkPage() {
    const searchParams = useSearchParams();
    const homeworkId = searchParams.get('id');
    const { token, selectedRole, selectedUserId } = useAuth();
    const [initialData, setInitialData] = useState(null);
    const [loading, setLoading] = useState(!!homeworkId);

    useEffect(() => {
        if (homeworkId && token) {
            fetchHomework();
        }
    }, [homeworkId, token]);

    const fetchHomework = async () => {
        try {
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/web';
            const response = await fetch(`${baseUrl}/homework/${homeworkId}`, {
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'x-selected-role': selectedRole,
                    'x-selected-user-id': selectedUserId
                }
            });
            const result = await response.json();
            if (result.success) {
                setInitialData(result.data);
            }
        } catch (error) {
            console.error('Error fetching homework details:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-8">
            <div className="flex flex-col gap-2">
                <Breadcrumb>
                    <BreadcrumbList>
                        <BreadcrumbItem>
                            <BreadcrumbLink href="/dashboard">Dashboard</BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                            <BreadcrumbLink href="/dashboard/homework">Homework</BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                            <BreadcrumbPage>{homeworkId ? 'Edit assignment' : 'New assignment'}</BreadcrumbPage>
                        </BreadcrumbItem>
                    </BreadcrumbList>
                </Breadcrumb>
                
                <div className="flex items-center gap-4 mt-2">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sun-soft">
                        <BookOpen className="h-[22px] w-[22px] text-brand" />
                    </div>
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">
                            {homeworkId ? 'Edit assignment' : 'Create assignment'}
                        </h1>
                        <p className="mt-0.5 text-sm text-muted-ink">Assign tasks and study material to your students.</p>
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center p-20"><Spinner /></div>
            ) : (
                <HomeworkForm initialData={initialData} isEdit={!!homeworkId} />
            )}
        </div>
    );
}
