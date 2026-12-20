'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/context/AuthContext';
import NoticeForm from '@/component/form/NoticeForm';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/component/ui/CustomUI';
import { Bell } from 'lucide-react';

export default function AddNoticePage() {
    const { selectedRole } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (selectedRole && selectedRole !== 'STAFF') {
            router.push('/dashboard/notice');
        }
    }, [selectedRole, router]);

    if (selectedRole !== 'STAFF') return null;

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
                            <BreadcrumbLink href="/dashboard/notice">Notices</BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                            <BreadcrumbPage>New notice</BreadcrumbPage>
                        </BreadcrumbItem>
                    </BreadcrumbList>
                </Breadcrumb>
                
                <div className="flex items-center gap-4 mt-2">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-soft">
                        <Bell className="h-[22px] w-[22px] text-brand" />
                    </div>
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">Create notice</h1>
                        <p className="mt-0.5 text-sm text-muted-ink">Publish important information for students and parents.</p>
                    </div>
                </div>
            </div>

            <NoticeForm />
        </div>
    );
}
