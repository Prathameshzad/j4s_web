'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/context/AuthContext';
import {
    Button,
    IconButton,
    Card,
    CardContent,
    Badge,
    Chip,
    IconTile,
    LoadingState,
    ConfirmDialog
} from '@/component/ui/CustomUI';
import {
    Plus,
    BookOpen,
    Edit2,
    Trash2,
    Users,
    User,
    Book,
    Clock,
    Zap,
    Shield,
    ArrowUpRight,
    Trophy,
    History
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { DishuEmpty } from '@/components/Dishu';

export default function HomeworkPage() {
    const router = useRouter();
    const { token, selectedRole, displayName, selectedUserId } = useAuth();
    const [homeworks, setHomeworks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [toDelete, setToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const isStaff = selectedRole === 'STAFF' || selectedRole === 'TEACHER';

    useEffect(() => {
        fetchHomeworks();
    }, [token, selectedRole, selectedUserId]);

    const fetchHomeworks = async () => {
        if (!token) return;
        setLoading(true);
        try {
            const baseUrl = process.env.NEXT_PUBLIC_API_URL;
            const response = await fetch(`${baseUrl}/homework`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'x-selected-role': selectedRole,
                    'x-selected-user-id': selectedUserId || ''
                }
            });
            const result = await response.json();
            if (result.success) {
                setHomeworks(result.data);
            }
        } catch (error) {
            console.error('Error fetching homeworks:', error);
            toast.error('Failed to load academic registry');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = (e, id) => {
        e.stopPropagation();
        setToDelete(id);
    };

    const confirmDelete = async () => {
        const id = toDelete;
        if (!id) return;
        setDeleting(true);
        try {
            const baseUrl = process.env.NEXT_PUBLIC_API_URL;
            const response = await fetch(`${baseUrl}/homework/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'x-selected-role': selectedRole,
                    'x-selected-user-id': selectedUserId || ''
                }
            });
            const result = await response.json();
            if (result.success) {
                toast.success('Assignment purged from registry');
                fetchHomeworks();
            } else {
                toast.error(result.message);
            }
        } catch (error) {
            toast.error('Purge operation failed');
        } finally {
            setDeleting(false);
            setToDelete(null);
        }
    };

    if (loading) return <LoadingState message="Loading homework list..." className="min-h-[60vh]" />;

    return (
        <div className="space-y-8 max-w-[1600px] mx-auto pb-10">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-line">
                <div className="flex items-center gap-4">
                    <IconTile icon={BookOpen} accent="sun" size="lg" />
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">Homework & assignments</h1>
                        <p className="text-sm text-muted-ink mt-0.5">View, track, and submit school homework assignments</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    {isStaff && (
                        <Button
                            leftIcon={<Plus className="w-4 h-4" />}
                            onClick={() => router.push('/dashboard/homework/add')}
                        >
                            Add homework
                        </Button>
                    )}
                    <Button variant="outline" leftIcon={<History className="h-4 w-4" />}>
                        History
                    </Button>
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                <AnimatePresence>
                    {homeworks.length === 0 ? (
                        <div className="col-span-full">
                            <Card>
                                <DishuEmpty
                                    title="No homework yet"
                                    message="New assignments from your teachers will show up here."
                                    action={
                                        <Button variant="outline" size="sm" onClick={fetchHomeworks}>
                                            Reload homework
                                        </Button>
                                    }
                                />
                            </Card>
                        </div>
                    ) : (
                        homeworks.map((hw, index) => (
                            <motion.div
                                key={hw.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                            >
                                <Card
                                    onClick={() => router.push(`/dashboard/homework/${hw.id}`)}
                                    className="group cursor-pointer hover:border-line-strong transition-colors"
                                >
                                    <CardContent className="p-6 space-y-5">
                                        <div className="flex justify-between items-start">
                                            <Badge variant="primary">
                                                {hw.type || "Assignment"}
                                            </Badge>
                                            {isStaff && (
                                                <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <IconButton
                                                        label="Edit homework"
                                                        size="sm"
                                                        icon={<Edit2 size={14} />}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            router.push(`/dashboard/homework/add?id=${hw.id}`);
                                                        }}
                                                    />
                                                    <IconButton
                                                        label="Delete homework"
                                                        variant="danger-ghost"
                                                        size="sm"
                                                        icon={<Trash2 size={14} />}
                                                        onClick={(e) => handleDelete(e, hw.id)}
                                                    />
                                                </div>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <h3 className="text-base font-bold text-ink tracking-tight group-hover:text-brand transition-colors line-clamp-2 leading-snug">
                                                {hw.title}
                                            </h3>
                                            <div className="flex items-center gap-2 text-muted-ink font-medium text-sm">
                                                <Book size={14} className="text-brand" />
                                                <span>{hw.subject?.name}</span>
                                            </div>
                                        </div>

                                        {/* Audience Badge */}
                                        {isStaff && (
                                            <div className="flex items-center gap-2">
                                                {(!hw.targetStudents || hw.targetStudents.length === 0) ? (
                                                    <Chip icon={Users} tone="mint">Whole class</Chip>
                                                ) : (
                                                    <Chip icon={User} tone="sky">
                                                        {hw.targetStudents.length} Student{hw.targetStudents.length !== 1 ? 's' : ''}
                                                    </Chip>
                                                )}
                                            </div>
                                        )}

                                        <div className="grid grid-cols-2 gap-4 py-4 border-y border-line">
                                            <div className="space-y-1">
                                                <p className="text-xs text-muted-ink">Class</p>
                                                <p className="text-sm font-bold text-ink">
                                                    {hw.class?.standard?.name}-{hw.class?.division?.name}
                                                </p>
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-xs text-muted-ink">{isStaff ? 'Submissions' : 'Status'}</p>
                                                <p className="text-sm font-bold text-ink">
                                                    {isStaff ? `${hw._count?.submissions || 0} Submits` : (hw.submissions?.length > 0 ? 'Submitted' : 'Pending')}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <IconTile icon={Clock} accent="sun" size="sm" />
                                                <div className="flex flex-col">
                                                    <span className="text-xs text-muted-ink leading-none mb-1">Due date</span>
                                                    <span className="text-sm font-bold text-ink">
                                                        {new Date(hw.dueDate).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="w-9 h-9 rounded-xl bg-surface-alt flex items-center justify-center text-faint group-hover:bg-brand group-hover:text-white transition-colors">
                                                <ArrowUpRight size={18} />
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))
                    )}
                </AnimatePresence>
            </div>

            {/* Status Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
                <Card className="p-6">
                    <IconTile icon={Shield} accent="sky" size="sm" className="mb-4" />
                    <h4 className="text-base font-bold text-ink mb-1">Homework portal</h4>
                    <p className="text-sm text-muted-ink leading-relaxed">
                        All homework answers are securely sent directly to the teacher for evaluation.
                    </p>
                </Card>
                <Card className="p-6">
                    <IconTile icon={Trophy} accent="mint" size="sm" className="mb-4" />
                    <h4 className="text-base font-bold text-ink mb-1">Academic growth</h4>
                    <p className="text-sm text-muted-ink leading-relaxed">
                        Regular homework submissions help track progress and improve overall school grades.
                    </p>
                </Card>
                <Card className="p-6">
                    <IconTile icon={Zap} accent="grape" size="sm" className="mb-4" />
                    <h4 className="text-base font-bold text-ink mb-1">Assignments count</h4>
                    <p className="text-sm text-muted-ink leading-relaxed">
                        There are currently {homeworks.length} active homework assignments listed in the portal.
                    </p>
                </Card>
            </div>

            <ConfirmDialog
                open={!!toDelete}
                onOpenChange={(open) => { if (!open) setToDelete(null); }}
                title="Delete assignment?"
                message="Are you sure you want to delete this assignment?"
                confirmLabel="Delete"
                tone="danger"
                loading={deleting}
                onConfirm={confirmDelete}
            />
        </div>
    );
}
