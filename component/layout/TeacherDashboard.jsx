import React from 'react';
import DashboardHeader from '../dashboard/DashboardHeader';
import QuickAccess from '../dashboard/QuickAccess';
import DashboardCharts from '../dashboard/DashboardCharts';
import RecentNotices from '../dashboard/RecentNotices';
import { motion } from 'framer-motion';
import { Zap, CheckCircle2, Bell, BookOpen, Calendar, Users, Clock, AlertCircle, FileText, X, MessageSquare, MapPin } from 'lucide-react';
import { DishuEmpty } from '@/components/Dishu';
import { Card, CardContent, Badge, Button } from '../ui/CustomUI';
import { useRouter } from 'next/navigation';
import { useFeatures } from '@/app/context/FeatureContext';
import { featureForPath } from '@/utils/features';

const TeacherDashboard = ({ stats = {} }) => {
    const router = useRouter();
    const { has } = useFeatures();
    const isClassTeacher = stats?.isClassTeacher || false;
    const classDetails = stats?.classDetails || {};
    const dashboardStats = stats?.stats || {};
    const todaysLectures = stats?.todaysLectures || [];
    const recentNotices = stats?.recentNotices || [];
    const pendingActions = (dashboardStats.unreadMessages || 0) + (dashboardStats.homeworkToCheck || 0) + (classDetails.pendingLeaves || 0);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    };
    const statTile = 'rounded-xl border border-line-strong bg-white p-4';
    const actionRow = 'flex items-center justify-between p-3.5 rounded-xl bg-surface-alt';

    // Class Teacher Overview
    const classTeacherOverview = (
        <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
                <CardContent className="p-5 sm:p-6 flex flex-col md:flex-row justify-between h-full gap-6">
                    <div className="space-y-5 flex-1">
                        <div>
                            <Badge variant="primary" className="mb-3">
                                Class teacher
                            </Badge>
                            <h2 className="text-2xl sm:text-3xl font-bold text-ink">Class {classDetails.name || 'Not Assigned'}</h2>
                            <p className="text-sm text-muted-ink mt-1.5">Manage your dedicated class efficiently.</p>
                        </div>
                        
                        <div className="flex flex-wrap gap-3 pt-2">
                            <Button onClick={() => router.push('/dashboard/attendance')}>
                                <CheckCircle2 size={16} />
                                Take attendance
                            </Button>
                            <Button variant="outline" onClick={() => router.push('/dashboard/leave/studentLeave')}>
                                <FileText size={16} />
                                Approve leaves
                            </Button>
                        </div>
                    </div>

                    <div className="flex-1 grid grid-cols-2 gap-3">
                        <div className={statTile}>
                            <div className="w-9 h-9 rounded-xl bg-sky-soft text-sky flex items-center justify-center mb-3"><Users size={18} /></div>
                            <p className="text-2xl font-bold text-ink">{classDetails.totalStudents || 0}</p>
                            <p className="text-xs font-medium text-muted-ink mt-0.5">Total students</p>
                        </div>
                        <div className={statTile}>
                            <div className="w-9 h-9 rounded-xl bg-mint-soft text-mint flex items-center justify-center mb-3"><CheckCircle2 size={18} /></div>
                            <p className="text-2xl font-bold text-ink">{classDetails.presentCount ?? '–'}</p>
                            <p className="text-xs font-medium text-muted-ink mt-0.5">{classDetails.presentCount == null ? 'Present (not marked yet)' : 'Present today'}</p>
                        </div>
                        <div className={statTile}>
                            <div className="w-9 h-9 rounded-xl bg-red-50 text-danger flex items-center justify-center mb-3"><X size={18} /></div>
                            <p className="text-2xl font-bold text-ink">{classDetails.absentCount ?? '–'}</p>
                            <p className="text-xs font-medium text-muted-ink mt-0.5">{classDetails.absentCount == null ? 'Absent (not marked yet)' : 'Absent today'}</p>
                        </div>
                        <div className={statTile}>
                            <div className="w-9 h-9 rounded-xl bg-sun-soft text-sun flex items-center justify-center mb-3"><AlertCircle size={18} /></div>
                            <p className="text-2xl font-bold text-ink">{classDetails.pendingLeaves || 0}</p>
                            <p className="text-xs font-medium text-muted-ink mt-0.5">Pending leaves</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card className="flex flex-col justify-center">
                <CardContent className="p-5 sm:p-6">
                    <div className="w-10 h-10 rounded-xl bg-brand-soft text-brand flex items-center justify-center mb-4">
                        <AlertCircle size={20} />
                    </div>
                    <h3 className="text-base font-bold text-ink mb-1">Pending actions</h3>
                    <p className="text-sm text-muted-ink mb-5">{pendingActions ? 'These need your attention.' : 'You are all caught up.'}</p>
                    
                    <div className="space-y-2.5">
                        <div className={actionRow}>
                            <span className="text-sm font-medium text-ink-soft">Unread messages</span>
                            <Badge variant="warning">{dashboardStats.unreadMessages || 0}</Badge>
                        </div>
                        <div className={actionRow}>
                            <span className="text-sm font-medium text-ink-soft">Homework to check</span>
                            <Badge variant="info">{dashboardStats.homeworkToCheck || 0}</Badge>
                        </div>
                        <div className={actionRow}>
                            <span className="text-sm font-medium text-ink-soft">Leave approvals</span>
                            <Badge variant="error">{classDetails.pendingLeaves || 0}</Badge>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    );

    // Subject Teacher Overview
    const subjectTeacherOverview = (
        <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card className="md:col-span-2">
                <CardContent className="p-5 sm:p-6 flex flex-col justify-center h-full">
                    <Badge variant="primary" className="w-fit mb-3">
                        Subject teacher
                    </Badge>
                    <h2 className="text-2xl font-bold text-ink mb-1.5">Today&apos;s teaching summary</h2>
                    <p className="text-sm text-muted-ink max-w-sm mb-6">Manage your multi-class lecture schedule and pending grading tasks.</p>
                    
                    <div className="flex flex-wrap gap-3 mt-auto">
                        <Button onClick={() => router.push('/dashboard/timetable')}>
                            <Calendar size={16} />
                            Open timetable
                        </Button>
                        <Button variant="outline" onClick={() => router.push('/dashboard/homework/add')}>
                            <BookOpen size={16} />
                            Upload homework
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <div className="md:col-span-2 grid grid-cols-2 gap-4">
                {[
                    { icon: Clock, value: dashboardStats.todayLectures || 0, label: 'Lectures today', chip: 'bg-mint-soft text-mint' },
                    { icon: Users, value: dashboardStats.classesTaught || 0, label: 'Classes you teach', chip: 'bg-grape-soft text-grape' },
                    { icon: FileText, value: dashboardStats.homeworkToCheck || 0, label: 'Homework to check', chip: 'bg-sun-soft text-sun' },
                    { icon: MessageSquare, value: dashboardStats.unreadMessages || 0, label: 'Unread messages', chip: 'bg-sky-soft text-sky' },
                ].map((tile) => (
                    <Card key={tile.label} className="flex flex-col justify-center">
                        <CardContent className="p-5">
                            <div className={`w-10 h-10 rounded-xl ${tile.chip} flex items-center justify-center mb-3`}>
                                <tile.icon size={20} />
                            </div>
                            <h3 className="text-3xl font-bold text-ink">{tile.value}</h3>
                            <p className="text-sm font-medium text-muted-ink mt-0.5">{tile.label}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </motion.div>
    );

    const todaysTimetable = (
        <Card>
            <CardContent className="p-5 sm:p-6">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-base font-bold text-ink flex items-center gap-2">
                        <Calendar className="text-brand" size={20} />
                        Today&apos;s timetable
                    </h3>
                    <Button variant="outline" size="sm" onClick={() => router.push('/dashboard/timetable')}>
                        View full schedule
                    </Button>
                </div>
                {todaysLectures.length === 0 ? (
                    <DishuEmpty
                        title="No lectures today"
                        message="Your lectures will show up here on the days you teach."
                    />
                ) : (
                    <div className="space-y-3">
                        {todaysLectures.map((lec) => (
                            <div key={lec.id} className="flex flex-col p-4 rounded-xl border border-line-strong bg-white">
                                <div className="flex items-center justify-between mb-2">
                                    <Badge variant="primary">
                                        {lec.time}
                                    </Badge>
                                    {lec.room && (
                                        <span className="text-xs font-medium text-muted-ink flex items-center gap-1">
                                            <MapPin size={12} /> {lec.room}
                                        </span>
                                    )}
                                </div>
                                <h4 className="font-bold text-ink text-[15px] mb-0.5">{lec.subject}</h4>
                                <p className="text-sm text-muted-ink">Class {lec.class}</p>
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );

    return (
        <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-8 pb-10 max-w-[1600px] mx-auto"
        >
            <DashboardHeader />
            <QuickAccess role="STAFF" />
            
            {/* Conditional Top Section based on Teacher Role */}
            {isClassTeacher ? classTeacherOverview : subjectTeacherOverview}

            {/* Quick Actions Component */}
            <motion.section variants={itemVariants}>
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-9 h-9 bg-brand-soft text-brand rounded-xl flex items-center justify-center"><Zap size={16} /></div>
                    <h3 className="text-lg font-bold text-ink">Quick actions</h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    {[
                        { icon: CheckCircle2, label: 'Attendance', path: '/dashboard/attendance', bg: 'bg-mint-soft text-mint' },
                        { icon: FileText, label: 'Leaves', path: '/dashboard/leave', bg: 'bg-sun-soft text-sun' },
                        { icon: MessageSquare, label: 'Messages', path: '/dashboard/chat', bg: 'bg-sky-soft text-sky' },
                        { icon: BookOpen, label: 'Homework', path: '/dashboard/homework', bg: 'bg-brand-soft text-brand' },
                        { icon: Bell, label: 'Notices', path: '/dashboard/notice', bg: 'bg-berry-soft text-berry' },
                        { icon: Calendar, label: 'Timetable', path: '/dashboard/timetable', bg: 'bg-grape-soft text-grape' },
                    // Only shortcuts whose feature the admin has switched on for this school
                    ].filter((act) => has(featureForPath(act.path))).map((act, i) => (
                        <Card key={i} onClick={() => router.push(act.path)} className="cursor-pointer hover:border-line-strong">
                            <CardContent className="p-5 flex flex-col items-center justify-center text-center h-full">
                                <div className={`w-11 h-11 rounded-xl ${act.bg} flex items-center justify-center mb-3`}>
                                    <act.icon size={20} />
                                </div>
                                <span className="text-sm font-bold text-ink-soft group-hover:text-brand transition-colors">{act.label}</span>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </motion.section>

            <motion.div variants={itemVariants} className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="xl:col-span-2 space-y-6">
                    {todaysTimetable}
                    {isClassTeacher && (
                        <Card>
                            <CardContent className="p-0">
                                <DashboardCharts
                                    data={stats.attendanceTrend}
                                    title="Class attendance trend"
                                    description="Days with attendance marked in the last 14 days"
                                />
                            </CardContent>
                        </Card>
                    )}
                </div>
                <div className="xl:col-span-1">
                    <RecentNotices notices={recentNotices} showOwl={false} />
                </div>
            </motion.div>
        </motion.div>
    );
};

export default TeacherDashboard;
