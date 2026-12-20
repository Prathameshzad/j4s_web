'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/context/AuthContext';
import { 
    Plus, 
    FileText, 
    Calendar, 
    Clock, 
    ChevronRight, 
    Filter,
    ClipboardList,
    X
} from 'lucide-react';
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
    Badge,
    Button,
    IconTile,
    SearchInput,
    Select,
    LoadingState
} from '@/component/ui/CustomUI';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/component/ui/Table/BaseTable';
import { DishuEmpty } from '@/components/Dishu';

export default function LeavesPage() {
    const { token, selectedRole, selectedUserId } = useAuth();
    const router = useRouter();
    const [leaves, setLeaves] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // Filter & Search states
    const [selectedStatus, setSelectedStatus] = useState('ALL');
    const [searchTerm, setSearchTerm] = useState('');

    const fetchLeaves = async () => {
        setLoading(true);
        try {
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
            const endpoint = selectedRole === 'STAFF' ? '/leave/staff' : '/leave';
            
            const params = new URLSearchParams();
            if (selectedStatus && selectedStatus !== 'ALL') {
                params.append('status', selectedStatus);
            }
            if (searchTerm.trim()) {
                params.append('search', searchTerm.trim());
            }
            const queryString = params.toString() ? `?${params.toString()}` : '';

            const response = await fetch(`${baseUrl}${endpoint}${queryString}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'x-selected-role': selectedRole,
                    'x-selected-user-id': selectedUserId || ''
                }
            });
            const result = await response.json();
            
            if (result.success) {
                if (selectedRole === 'STAFF' && result.data.myLeaves) {
                    setLeaves(result.data.myLeaves);
                } else {
                    setLeaves(result.data || []);
                }
            }
        } catch (error) {
            console.error('Error fetching leaves:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) {
            fetchLeaves();
        }
    }, [token, selectedRole, selectedUserId, selectedStatus]);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        fetchLeaves();
    };

    const resetFilters = () => {
        setSelectedStatus('ALL');
        setSearchTerm('');
    };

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

    // Client-side text filter fallback for instant search typing
    const displayLeaves = leaves.filter(leave => {
        if (!searchTerm.trim()) return true;
        const term = searchTerm.toLowerCase();
        return (
            leave.reason?.toLowerCase().includes(term) ||
            leave.status?.toLowerCase().includes(term)
        );
    });

    return (
        <div className="space-y-8 max-w-[1600px] mx-auto pb-10">
            {/* Header Section */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-line">
                <div className="space-y-3">
                    <div className="flex items-center gap-4">
                        <IconTile icon={ClipboardList} accent="grape" size="lg" />
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">Leave management</h1>
                            <p className="text-sm text-muted-ink mt-0.5">Application tracking & history</p>
                        </div>
                    </div>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <Button onClick={() => router.push('/dashboard/leave/add')} leftIcon={<Plus size={16} />}>
                        Apply for leave
                    </Button>
                </div>
            </div>

            {/* Filter and Search Toolbar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-line-strong">
                <div className="flex flex-wrap items-center gap-3">
                    <form onSubmit={handleSearchSubmit} className="w-full sm:w-72">
                        <SearchInput
                            placeholder="Search by reason or text..."
                            value={searchTerm}
                            onValueChange={setSearchTerm}
                        />
                    </form>

                    <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-ink">Status</span>
                        <Select
                            value={selectedStatus}
                            onValueChange={setSelectedStatus}
                            size="sm"
                            aria-label="Status"
                            className="w-52"
                            options={[
                                { value: 'ALL', label: 'All applications' },
                                { value: 'PENDING', label: 'Pending' },
                                { value: 'APPROVED', label: 'Approved' },
                                { value: 'REJECTED', label: 'Rejected' }
                            ]}
                        />
                    </div>

                    {(selectedStatus !== 'ALL' || searchTerm.trim() !== '') && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={resetFilters}
                            leftIcon={<X size={14} />}
                        >
                            Clear filters
                        </Button>
                    )}
                </div>

                <div className="text-xs font-medium text-muted-ink">
                    Showing <span className="font-bold text-ink">{displayLeaves.length}</span> record{displayLeaves.length !== 1 ? 's' : ''}
                </div>
            </div>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between border-b border-line">
                    <div>
                        <CardTitle>Application history</CardTitle>
                        <CardDescription>Comprehensive log of all requests</CardDescription>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <Table className="w-full border-separate border-spacing-0">
                            <TableHeader>
                                <TableRow className="bg-surface-alt">
                                    <TableHead className="px-6 py-4 text-xs font-bold text-muted-ink border-b border-line">Leave duration</TableHead>
                                    <TableHead className="px-6 py-4 text-xs font-bold text-muted-ink border-b border-line">Reason / context</TableHead>
                                    <TableHead className="px-6 py-4 text-xs font-bold text-muted-ink border-b border-line">Application status</TableHead>
                                    <TableHead className="px-6 py-4 text-xs font-bold text-muted-ink border-b border-line text-right">Applied on</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={4} className="h-48 text-center">
                                            <LoadingState message="Retrieving records..." />
                                        </TableCell>
                                    </TableRow>
                                ) : displayLeaves.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={4} className="p-0">
                                            {selectedStatus !== 'ALL' || searchTerm ? (
                                                <DishuEmpty
                                                    title="No matching applications"
                                                    message="No leave applications match your filters. Try clearing them."
                                                    action={
                                                        <Button variant="outline" size="sm" onClick={resetFilters}>
                                                            Clear filters
                                                        </Button>
                                                    }
                                                />
                                            ) : (
                                                <DishuEmpty
                                                    title="No leave applications yet"
                                                    message="Leaves you apply for will show up here."
                                                />
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    displayLeaves.map((leave) => (
                                        <TableRow key={leave.id} className="hover:bg-surface-alt transition-colors border-b border-line last:border-0 group">
                                            <TableCell className="px-6 py-5 border-b border-line">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-11 h-11 rounded-xl bg-grape-soft flex flex-col items-center justify-center">
                                                        <span className="text-[11px] font-medium text-brand-deep leading-none">From</span>
                                                        <span className="text-sm font-bold text-brand-deep leading-tight">{new Date(leave.startDate).getDate()}</span>
                                                    </div>
                                                    <div className="flex flex-col">
                                                        <span className="text-sm font-bold text-ink">
                                                            {new Date(leave.startDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                                        </span>
                                                        <div className="flex items-center gap-2 mt-1">
                                                            <span className="text-xs font-medium text-faint">To</span>
                                                            <span className="text-xs font-bold text-muted-ink">
                                                                {new Date(leave.endDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="px-6 py-5 border-b border-line">
                                                <div className="max-w-xs">
                                                    <p className="text-sm font-medium text-ink-soft leading-snug line-clamp-2">
                                                        &ldquo;{leave.reason}&rdquo;
                                                    </p>
                                                </div>
                                            </TableCell>
                                            <TableCell className="px-6 py-5 border-b border-line">
                                                {getStatusBadge(leave.status)}
                                            </TableCell>
                                            <TableCell className="px-6 py-5 text-right border-b border-line">
                                                <div className="flex flex-col items-end">
                                                    <div className="flex items-center gap-1.5 text-sm font-bold text-ink">
                                                        <Clock size={12} className="text-faint" />
                                                        {new Date(leave.createdAt).toLocaleDateString()}
                                                    </div>
                                                    <span className="text-xs text-muted-ink mt-1">Submission date</span>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
