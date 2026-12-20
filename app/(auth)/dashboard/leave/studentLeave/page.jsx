'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/context/AuthContext';
import { 
    Card, 
    CardContent, 
    CardHeader, 
    CardTitle, 
    Table, 
    TableBody, 
    TableCell, 
    TableHead, 
    TableHeader, 
    TableRow, 
    Badge, 
    Button,
    SearchInput,
    Select,
    IconTile,
    LoadingState
} from '@/component/ui/CustomUI';
import { Users, Calendar, Eye } from 'lucide-react';
import { DishuEmpty } from '@/components/Dishu';

export default function StudentLeavesPage() {
    const { token, selectedRole, selectedUserId, user } = useAuth();
    const router = useRouter();
    const [leaves, setLeaves] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStatus, setSelectedStatus] = useState('ALL');

    useEffect(() => {
        // Only staff can access this page
        if (selectedRole !== 'STAFF') {
            router.push('/dashboard');
            return;
        }

        const fetchStudentLeaves = async () => {
            setLoading(true);
            try {
                const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
                const params = new URLSearchParams();
                if (selectedStatus && selectedStatus !== 'ALL') {
                    params.append('status', selectedStatus);
                }
                if (searchTerm.trim()) {
                    params.append('search', searchTerm.trim());
                }
                const queryString = params.toString() ? `?${params.toString()}` : '';

                const response = await fetch(`${baseUrl}/leave${queryString}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'x-selected-role': selectedRole,
                        'x-selected-user-id': selectedUserId || ''
                    }
                });
                const result = await response.json();
                
                if (result.success) {
                    setLeaves(result.data || []);
                }
            } catch (error) {
                console.error('Error fetching student leaves:', error);
            } finally {
                setLoading(false);
            }
        };

        if (token) {
            fetchStudentLeaves();
        }
    }, [token, selectedRole, selectedUserId, selectedStatus, router]);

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

    const filteredLeaves = leaves.filter(leave => 
        leave.student?.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        leave.sender?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        leave.reason?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <LoadingState message="Loading student leaves..." />;

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                
                <div className="flex flex-wrap items-center gap-3">
                    <Select
                        value={selectedStatus}
                        onValueChange={setSelectedStatus}
                        size="sm"
                        aria-label="Status"
                        className="w-48"
                        options={[
                            { value: 'ALL', label: 'All statuses' },
                            { value: 'PENDING', label: 'Pending' },
                            { value: 'APPROVED', label: 'Approved' },
                            { value: 'REJECTED', label: 'Rejected' }
                        ]}
                    />

                    <SearchInput
                        placeholder="Search student or parent..."
                        value={searchTerm}
                        onValueChange={setSearchTerm}
                        className="w-full md:w-64"
                    />
                </div>
            </div>

            <Card>
                <CardHeader className="border-b border-line">
                    <CardTitle className="flex items-center gap-3">
                        <IconTile icon={Users} accent="grape" size="sm" />
                        Leaves received from students & parents
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader className="bg-surface-alt">
                                <TableRow>
                                    <TableHead className="py-4 text-xs font-bold text-muted-ink">Student name</TableHead>
                                    <TableHead className="text-xs font-bold text-muted-ink">Sender role</TableHead>
                                    <TableHead className="text-xs font-bold text-muted-ink">Duration</TableHead>
                                    <TableHead className="text-xs font-bold text-muted-ink">Status</TableHead>
                                    <TableHead className="pr-6 text-right text-xs font-bold text-muted-ink">Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody className="bg-white">
                                {filteredLeaves.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="p-0">
                                            <DishuEmpty
                                                size={72}
                                                title="No leave requests yet"
                                                message="Leave requests from students and parents will show up here."
                                            />
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredLeaves.map((leave) => (
                                        <TableRow key={leave.id} className="border-b border-line transition-colors hover:bg-surface-alt">
                                            <TableCell className="py-4">
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-ink">{leave.student?.user?.name}</span>
                                                    <span className="text-xs text-muted-ink">Class ID: {leave.classId}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="neutral" className="capitalize">
                                                    {leave.sender?.role?.toLowerCase() || 'Student'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <div className="text-sm text-ink-soft">
                                                    {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                                                </div>
                                            </TableCell>
                                            <TableCell>{getStatusBadge(leave.status)}</TableCell>
                                            <TableCell className="text-right pr-6">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    leftIcon={<Eye className="h-4 w-4" />}
                                                    onClick={() => router.push(`/dashboard/leave/studentLeave/${leave.id}`)}
                                                >
                                                    View details
                                                </Button>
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
