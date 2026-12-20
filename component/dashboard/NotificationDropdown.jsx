'use client';

import React from 'react';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger,
  Button,
  IconButton,
  IconTile,
  Badge
} from '@/component/ui/CustomUI';
import { Bell, MessageSquare, FileText, Calendar, CheckCircle, Info } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { formatDistanceToNow } from 'date-fns';
import { DishuEmpty } from '@/components/Dishu';
import { useRouter } from 'next/navigation';

const NotificationDropdown = () => {
  const { notifications, unreadCount, markAsRead, markAllAsRead, connected } = useNotifications();
  const router = useRouter();

  const getIcon = (type) => {
    switch (type) {
      case 'CHAT': return { icon: MessageSquare, accent: 'sky' };
      case 'HOMEWORK': return { icon: FileText, accent: 'orange' };
      case 'LEAVE': return { icon: Calendar, accent: 'grape' };
      case 'NOTICE': return { icon: Bell, accent: 'berry' };
      case 'ATTENDANCE': return { icon: CheckCircle, accent: 'mint' };
      default: return { icon: Info, accent: 'sky' };
    }
  };

  const handleNotificationClick = (n) => {
    markAsRead(n.id);
    
    // Route based on type
    if (n.type === 'CHAT' || n.type === 'MESSAGE') {
      const roomId = n.data?.roomId || n.metadata?.roomId;
      if (roomId) {
        router.push(`/dashboard/chat?roomId=${roomId}`);
      } else {
        router.push('/dashboard/chat');
      }
    } else if (n.type === 'HOMEWORK') {
      const homeworkId = n.data?.homeworkId || n.metadata?.homeworkId;
      if (homeworkId) {
        router.push(`/dashboard/homework/${homeworkId}`);
      } else {
        router.push('/dashboard/homework');
      }
    } else if (n.type === 'NOTICE') {
      router.push('/dashboard/notice');
    } else if (n.type === 'LEAVE') {
      router.push('/dashboard/leave');
    } else if (n.type === 'ATTENDANCE') {
      router.push('/dashboard/attendance');
    } else if (n.type === 'TIMETABLE') {
      router.push('/dashboard/timetable');
    }
  };

  const displayNotifications = notifications.slice(0, 10);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton
          type="button"
          label={unreadCount > 0 ? `Notifications (${unreadCount} unread)` : 'Notifications'}
          icon={<Bell className={`h-4 w-4 sm:h-5 sm:w-5 ${connected ? 'text-ink-soft' : 'text-faint'}`} />}
          variant="ghost"
          size="md"
          shape="rounded"
          className="h-8 w-8 sm:h-10 sm:w-10"
          badge={unreadCount > 0 ? (unreadCount > 9 ? '9+' : unreadCount) : undefined}
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent 
        align="end" 
        className="w-[calc(100vw-32px)] sm:w-72 p-0 overflow-hidden rounded-2xl border border-line-strong bg-white shadow-lg right-0"
      >
        <div className="p-4 border-b border-line flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-ink">Notifications</h3>
            <p className="text-xs text-muted-ink mt-0.5">
                {unreadCount} unread messages
            </p>
          </div>
          {unreadCount > 0 && (
            <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={(e) => { e.stopPropagation(); markAllAsRead(); }}
            >
              Mark all read
            </Button>
          )}
        </div>
        <div className="max-h-[400px] overflow-y-auto">
          {displayNotifications.length === 0 ? (
            <DishuEmpty
              size={72}
              title="No notifications yet"
              message="You're all caught up. Updates will show up here."
            />
          ) : (
            displayNotifications.map((n) => (
              <DropdownMenuItem 
                key={n.id} 
                className={`p-4 cursor-pointer border-b border-line last:border-0 focus:bg-surface-alt transition-colors ${!n.isRead ? 'bg-brand-soft/60' : ''}`}
                onClick={() => handleNotificationClick(n)}
              >
                <div className="flex gap-3 w-full">
                  <IconTile icon={getIcon(n.type).icon} accent={getIcon(n.type).accent} size="sm" className="mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <p className={`text-sm font-bold truncate ${!n.isRead ? 'text-ink' : 'text-ink-soft'}`}>
                        {n.title}
                      </p>
                      <span className="text-[11px] font-medium text-faint shrink-0">
                        {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                    <p className="text-[13px] text-muted-ink line-clamp-2 leading-relaxed">
                      {n.body}
                    </p>
                  </div>
                  {!n.isRead && (
                    <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-brand shrink-0"></div>
                  )}
                </div>
              </DropdownMenuItem>
            ))
          )}
        </div>
        <div className="p-3 text-center border-t border-line">
           <Button
             type="button"
             variant="ghost"
             size="xs"
             onClick={() => router.push('/dashboard/notifications')}
           >
             View all history
           </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default NotificationDropdown;
