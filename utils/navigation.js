import {
    LayoutDashboard,
    Megaphone,
    MessagesSquare,
    CalendarDays,
    ClipboardCheck,
    LifeBuoy,
    BookOpenCheck,
    Trophy,
    FileHeart,
    FileCheck2,
    Wallet
} from 'lucide-react';

// Labels and icons match the mobile app's Quick access tiles.

export const NAV_ITEMS = [
    {
        id: 'dashboard',
        label: 'Home',
        icon: LayoutDashboard,
        href: '/dashboard',
        roles: ['STUDENT', 'STAFF', 'PARENT']
    },
    {
        id: 'attendance',
        label: 'Attendance',
        icon: ClipboardCheck,
        href: '/dashboard/attendance',
        roles: ['STUDENT', 'STAFF', 'PARENT']
    },
    {
        id: 'notice',
        label: 'Notices',
        icon: Megaphone,
        href: '/dashboard/notice',
        roles: ['STUDENT', 'STAFF', 'PARENT']
    },
    {
        id: 'chat',
        label: 'Chat',
        icon: MessagesSquare,
        href: '/dashboard/chat',
        roles: ['STUDENT', 'STAFF', 'PARENT']
    },
    {
        id: 'homework',
        label: 'Homework',
        icon: BookOpenCheck,
        href: '/dashboard/homework',
        roles: ['STUDENT', 'STAFF', 'PARENT']
    },
    {
        id: 'leave',
        label: 'Leave',
        icon: FileHeart,
        href: '/dashboard/leave',
        roles: ['STUDENT', 'STAFF', 'PARENT']
    },
    {
        id: 'student-leave',
        label: 'Student leaves',
        icon: FileCheck2,
        href: '/dashboard/leave/studentLeave',
        roles: ['STAFF']
    },

    {
        id: 'timetable',
        label: 'Timetable',
        icon: CalendarDays,
        href: '/dashboard/timetable',
        roles: ['STUDENT', 'STAFF', 'PARENT']
    },
    {
        id: 'performance',
        label: 'Exams',
        icon: Trophy,
        href: '/dashboard/performance',
        roles: ['STUDENT', 'PARENT']
    },
    {
        id: 'exam',
        label: 'Exams',
        icon: Trophy,
        href: '/dashboard/exam',
        roles: ['STAFF']
    },
    {
        id: 'payments',
        label: 'Fees',
        icon: Wallet,
        href: '/dashboard/payments',
        roles: ['STUDENT', 'PARENT']
    },
    {
        id: 'support',
        label: 'Help & support',
        icon: LifeBuoy,
        href: '/dashboard/support',
        roles: ['STUDENT', 'STAFF', 'PARENT']
    },
];

