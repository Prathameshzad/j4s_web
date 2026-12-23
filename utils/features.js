/**
 * Which pages belong to a feature the Shiksha Disha admin can switch on or off for a school.
 * The server enforces the same list on its feature routes; this only decides what to show.
 * Pages that are not listed (home, profile, notifications, support…) are always available.
 */
const PATH_FEATURES = [
    ['/dashboard/attendance', 'attendance'],
    ['/dashboard/notice', 'notice'],
    ['/dashboard/chat', 'chat'],
    ['/dashboard/homework', 'homework'],
    ['/dashboard/leave', 'leave'],
    ['/dashboard/timetable', 'timetable'],
    ['/dashboard/performance', 'exam'],
    ['/dashboard/exam', 'exam'],
    ['/dashboard/fees', 'fees'],
    ['/dashboard/payments', 'fees'],
];

/** The feature a dashboard URL belongs to, or null when the page is always available. */
export const featureForPath = (pathname = '') => {
    const hit = PATH_FEATURES.find(([p]) => pathname === p || pathname.startsWith(p + '/'));
    return hit ? hit[1] : null;
};
