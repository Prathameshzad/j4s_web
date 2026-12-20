'use client';

import { Calendar, MessageSquare, FileText, UserCheck, AlertCircle } from 'lucide-react';

interface PhoneMockupProps {
  role: 'student' | 'teacher';
  image?: string; // Optional image for easy screenshot replacement in the future
}

const miniCard = 'bg-white p-2.5 rounded-xl border border-line-strong';
const miniRow = 'flex items-center justify-between text-[11px] bg-surface-alt p-1.5 rounded-lg';

export function SmartestPhoneMockup({ role, image }: PhoneMockupProps) {
  return (
    <div className="relative mx-auto border-ink bg-ink border-[12px] rounded-[2.5rem] h-[550px] w-[270px] shadow-xl overflow-hidden">

      {/* Notch / speaker bar */}
      <div className="absolute top-0 inset-x-0 h-5 bg-ink rounded-b-2xl z-20 flex justify-center items-center">
        <div className="h-1.5 w-16 bg-ink-soft rounded-full" />
      </div>

      {/* Screen area */}
      <div className="absolute inset-0 bg-surface-alt flex flex-col pt-7 px-3 pb-3 overflow-hidden text-ink">
        {image ? (
          <img src={image} alt={`${role} app screen`} className="w-full h-full object-cover rounded-2xl" />
        ) : (
          <div className="flex-grow flex flex-col justify-between">
            <div>
              {/* Header */}
              <div className="flex items-center justify-between border-b border-line pb-2 mb-3">
                <div className="flex items-center gap-1.5">
                  <div className="h-5 w-5 rounded-lg bg-brand flex items-center justify-center text-white text-[9px] font-bold">SD</div>
                  <span className="text-[11px] font-bold text-ink">Shiksha Disha</span>
                </div>
                <div className="h-1.5 w-1.5 rounded-full bg-success" />
              </div>

              {/* Welcome card (mirrors the mobile home header) */}
              <div className="relative overflow-hidden bg-brand p-3 rounded-xl flex items-center gap-2.5 mb-3">
                <div className="pointer-events-none absolute -right-6 -top-8 h-20 w-20 rounded-full bg-white/10" />
                <div className="relative h-9 w-9 rounded-full bg-white/20 text-white flex items-center justify-center font-bold text-xs">
                  {role === 'student' ? 'AS' : 'PM'}
                </div>
                <div className="relative">
                  <h4 className="text-[12px] font-bold text-white">
                    {role === 'student' ? 'Aarav Sharma' : 'Prof. Mehta'}
                  </h4>
                  <p className="text-[10px] text-white/85">
                    {role === 'student' ? 'Grade 10 - Section A' : 'Department of Physics'}
                  </p>
                </div>
              </div>

              {role === 'student' ? (
                <div className="space-y-2.5">
                  {/* Attendance */}
                  <div className={`${miniCard} flex items-center justify-between`}>
                    <div className="flex items-center gap-2">
                      <span className="h-7 w-7 rounded-lg bg-mint-soft text-mint flex items-center justify-center">
                        <Calendar className="h-4 w-4" />
                      </span>
                      <span className="text-[11px] font-bold text-ink">Attendance</span>
                    </div>
                    <span className="text-xs font-bold text-mint">96.4%</span>
                  </div>

                  {/* Assignments */}
                  <div className={miniCard}>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="h-7 w-7 rounded-lg bg-sun-soft text-sun flex items-center justify-center">
                        <FileText className="h-4 w-4" />
                      </span>
                      <span className="text-[11px] font-bold text-ink">Assignments</span>
                    </div>
                    <div className="space-y-1.5">
                      <div className={miniRow}>
                        <span className="text-ink-soft">Math homework</span>
                        <span className="text-danger font-bold">Due tomorrow</span>
                      </div>
                      <div className={miniRow}>
                        <span className="text-ink-soft">Physics lab doc</span>
                        <span className="text-muted-ink">Completed</span>
                      </div>
                    </div>
                  </div>

                  {/* Chats */}
                  <div className={miniCard}>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="h-7 w-7 rounded-lg bg-sky-soft text-sky flex items-center justify-center">
                        <MessageSquare className="h-4 w-4" />
                      </span>
                      <span className="text-[11px] font-bold text-ink">Class chats</span>
                    </div>
                    <p className="text-[11px] text-muted-ink line-clamp-1">
                      Chemistry group: 3 unread messages
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {/* Mark attendance */}
                  <div className={`${miniCard} flex items-center justify-between cursor-pointer`}>
                    <div className="flex items-center gap-2">
                      <span className="h-7 w-7 rounded-lg bg-brand-soft text-brand flex items-center justify-center">
                        <UserCheck className="h-4 w-4" />
                      </span>
                      <span className="text-[11px] font-bold text-ink">Mark attendance</span>
                    </div>
                    <span className="text-[10px] font-bold bg-brand text-white px-2 py-0.5 rounded-full">10-A</span>
                  </div>

                  {/* Leave approvals */}
                  <div className={miniCard}>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="h-7 w-7 rounded-lg bg-grape-soft text-grape flex items-center justify-center">
                        <AlertCircle className="h-4 w-4" />
                      </span>
                      <span className="text-[11px] font-bold text-ink">Leave approvals</span>
                    </div>
                    <div className="space-y-1.5">
                      <div className={miniRow}>
                        <span className="text-ink-soft">Aman Verma (1 day)</span>
                        <span className="rounded-full bg-mint-soft px-1.5 text-mint-text font-bold text-[10px]">Approve</span>
                      </div>
                      <div className={miniRow}>
                        <span className="text-ink-soft">Reema Joy (2 days)</span>
                        <span className="rounded-full bg-sun-soft px-1.5 text-sun-text font-bold text-[10px]">Pending</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom navigation */}
            <div className="border-t border-line bg-white -mx-3 -mb-3 py-2.5 flex items-center justify-around text-faint">
              <Calendar className="h-4 w-4 text-brand" />
              <MessageSquare className="h-4 w-4" />
              <FileText className="h-4 w-4" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
