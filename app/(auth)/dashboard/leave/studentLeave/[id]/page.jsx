'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/app/context/AuthContext';
import { useParams, useRouter } from 'next/navigation';
import { 
    Card, 
    CardContent, 
    CardFooter, 
    CardHeader, 
    CardTitle, 
    Button, 
    Badge, 
    Separator,
    Breadcrumb, 
    BreadcrumbItem, 
    BreadcrumbLink, 
    BreadcrumbList, 
    BreadcrumbPage, 
    BreadcrumbSeparator 
} from '@/component/ui/CustomUI';
import { Calendar, User, MessageSquare, CheckCircle, XCircle, ArrowLeft, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

export default function LeaveDetailPage() {
    const { token, selectedRole, selectedUserId } = useAuth();
    const { id } = useParams();
    const router = useRouter();
    const [leave, setLeave] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);

    useEffect(() => {
        const fetchLeaveDetail = async () => {
            try {
                const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
                // Note: The backend endpoint for single leave needs to be implemented or we fetch all and filter
                // For now, I'll fetch the list and find the ID, but a dedicated GET /leave/:id is better.
                // Assuming GET /api/web/leave/:id exists based on common patterns
                const response = await fetch(`${baseUrl}/leave`, {
                    headers: { 
                        'Authorization': `Bearer ${token}`,
                        'x-selected-role': selectedRole,
                        'x-selected-user-id': selectedUserId || ''
                    }
                });
                const result = await response.json();
                
                if (result.success) {
                    const foundLeave = result.data.find(l => l.id === id);
                    setLeave(foundLeave);
                }
            } catch (error) {
                console.error('Error fetching leave details:', error);
            } finally {
                setLoading(false);
            }
        };

        if (token && id) {
            fetchLeaveDetail();
        }
    }, [token, id, selectedRole, selectedUserId]);

    const handleAction = async (status) => {
        setActionLoading(true);
        try {
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
            const response = await fetch(`${baseUrl}/leave/${id}/status`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                    'x-selected-role': selectedRole,
                    'x-selected-user-id': selectedUserId || ''
                },
                body: JSON.stringify({ status })
            });
            const result = await response.json();
            
            if (result.success) {
                toast.success(`Leave ${status.toLowerCase()} successfully`);
                setLeave(prev => ({ ...prev, status }));
            } else {
                toast.error(result.message || 'Failed to update status');
            }
        } catch (error) {
            console.error('Error updating leave status:', error);
            toast.error('Something went wrong');
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-sm font-medium text-muted-ink">Loading leave details...</div>;
    if (!leave) return <div className="p-8 text-center font-bold text-danger">Leave request not found</div>;

    const getStatusBadge = (status) => {
        switch (status) {
            case 'APPROVED':
                return <Badge variant="success">Approved</Badge>;
            case 'REJECTED':
                return <Badge variant="error">Rejected</Badge>;
            default:
                return <Badge variant="warning">Pending</Badge>;
        }
    };

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <div className="flex items-center justify-between">
                <Breadcrumb>
                    <BreadcrumbList>
                        <BreadcrumbItem>
                            <BreadcrumbLink href="/dashboard">Dashboard</BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                            <BreadcrumbLink href="/dashboard/leave/studentLeave">Student leaves</BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                            <BreadcrumbPage>Request details</BreadcrumbPage>
                        </BreadcrumbItem>
                    </BreadcrumbList>
                </Breadcrumb>

                <Button variant="outline" size="sm" onClick={() => router.back()}>
                    <ArrowLeft className="h-4 w-4 mr-2" /> Back
                </Button>
            </div>

            <Card>
                <CardHeader className="border-b border-line">
                    <div className="flex justify-between items-start">
                        <div className="space-y-1">
                            <CardTitle className="text-xl font-bold text-ink">
                                Leave request details
                            </CardTitle>
                            <div className="flex items-center gap-2 text-sm text-muted-ink">
                                <Clock className="h-4 w-4" />
                                Submitted on {new Date(leave.createdAt).toLocaleString()}
                            </div>
                        </div>
                        {getStatusBadge(leave.status)}
                    </div>
                </CardHeader>
                <CardContent className="space-y-8 p-6 sm:p-8">
                    {/* Student & Sender Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-4">
                            <h3 className="text-[13px] font-bold text-ink-soft">Student information</h3>
                            <div className="flex items-center gap-4 rounded-xl border border-line-strong bg-surface-alt p-4">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-grape-soft">
                                    <User className="h-5 w-5 text-brand" />
                                </div>
                                <div>
                                    <p className="text-base font-bold text-ink">{leave.student?.user?.name}</p>
                                    <p className="text-sm text-muted-ink">Class: {leave.classId}</p>
                                </div>
                            </div>
                        </div>
                        <div className="space-y-4">
                            <h3 className="text-[13px] font-bold text-ink-soft">Submitted by</h3>
                            <div className="flex items-center gap-4 rounded-xl border border-line-strong bg-surface-alt p-4">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-soft">
                                    <User className="h-5 w-5 text-sky" />
                                </div>
                                <div>
                                    <p className="text-base font-bold text-ink">{leave.sender?.name}</p>
                                    <Badge variant="neutral" className="capitalize mt-1">{leave.sender?.role?.toLowerCase()}</Badge>
                                </div>
                            </div>
                        </div>
                    </div>

                    <Separator />

                    {/* Date Info */}
                    <div className="space-y-4">
                        <h3 className="text-[13px] font-bold text-ink-soft">Leave duration</h3>
                        <div className="flex items-center gap-6 text-base font-medium text-ink">
                            <div className="flex items-center gap-2">
                                <Calendar className="h-5 w-5 text-brand" />
                                <span>{new Date(leave.startDate).toLocaleDateString()}</span>
                            </div>
                            <Separator orientation="vertical" className="h-6" />
                            <div className="flex items-center gap-2">
                                <Calendar className="h-5 w-5 text-brand" />
                                <span>{new Date(leave.endDate).toLocaleDateString()}</span>
                            </div>
                        </div>
                    </div>

                    <Separator />

                    {/* Reason */}
                    <div className="space-y-4">
                        <h3 className="text-[13px] font-bold text-ink-soft flex items-center gap-2">
                            <MessageSquare className="h-4 w-4" />
                            Reason for leave
                        </h3>
                        <div className="rounded-xl border border-line-strong bg-surface-alt p-5 text-[15px] leading-relaxed text-ink-soft">
                            &ldquo;{leave.reason}&rdquo;
                        </div>
                    </div>
                </CardContent>

                {leave.status === 'PENDING' && (
                    <CardFooter className="flex justify-end gap-3 p-5">
                        <Button 
                            variant="outline" 
                            className="px-6 text-danger" 
                            onClick={() => handleAction('REJECTED')}
                            disabled={actionLoading}
                        >
                            <XCircle className="h-4 w-4 mr-2" /> Reject
                        </Button>
                        <Button 
                            className="px-6" 
                            onClick={() => handleAction('APPROVED')}
                            disabled={actionLoading}
                        >
                            <CheckCircle className="h-4 w-4 mr-2" /> Approve
                        </Button>
                    </CardFooter>
                )}
            </Card>
        </div>
    );
}
