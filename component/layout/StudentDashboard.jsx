import React from 'react';
import DashboardHeader from '../dashboard/DashboardHeader';
import QuickAccess from '../dashboard/QuickAccess';
import StatsGrid from '../dashboard/StatsGrid';
import DashboardCharts from '../dashboard/DashboardCharts';
import RecentNotices from '../dashboard/RecentNotices';
import { motion } from 'framer-motion';
import { GraduationCap, Bell } from 'lucide-react';
import { Card, CardContent } from '../ui/CustomUI';

const StudentDashboard = ({ stats = {} }) => {
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    };
    return (
        <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-8 pb-10"
        >
            <DashboardHeader />

            <QuickAccess role="STUDENT" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 space-y-8">
                    <motion.section variants={itemVariants} className="space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-brand-soft rounded-xl text-brand flex items-center justify-center">
                                <GraduationCap size={20} />
                            </div>
                            <div>
                                <h2 className="text-lg font-bold text-ink leading-none">
                                    Academic overview
                                </h2>
                                <p className="text-sm text-muted-ink mt-1">How you are doing</p>
                            </div>
                        </div>
                        <StatsGrid stats={stats.stats} />
                    </motion.section>

                    <motion.section variants={itemVariants}>
                        <Card className="h-full">
                            <CardContent className="p-0">
                                <DashboardCharts
                                    data={stats.attendanceTrend}
                                    title="Attendance trend"
                                    description="Your attendance, week by week"
                                />
                            </CardContent>
                        </Card>
                    </motion.section>
                </div>

                <div className="lg:col-span-4 space-y-6">
                    <motion.section variants={itemVariants} className="h-full space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 bg-brand-soft rounded-xl flex items-center justify-center">
                                    <Bell className="w-4 h-4 text-brand" />
                                </div>
                                <h3 className="text-base font-bold text-ink">Latest notices</h3>
                            </div>
                        </div>
                        <RecentNotices notices={stats.recentNotices} />
                    </motion.section>
                </div>
            </div>
        </motion.div>
    );
};

export default StudentDashboard;
