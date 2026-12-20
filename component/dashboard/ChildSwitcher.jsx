'use client';

import React from 'react';
import { useAuth } from '@/app/context/AuthContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Button,
  UserAvatar,
} from '@/component/ui/CustomUI';
import { ChevronDown, Check, User } from 'lucide-react';

export function ChildSwitcher() {
  const { selectedProfile, selectedChild, switchChild, selectedRole } = useAuth();

  if (selectedRole !== 'PARENT' || !selectedProfile) {
    return null;
  }

  const childrenList = selectedProfile.children || selectedProfile.details?.children || [];

  if (childrenList.length === 0) return null;

  const isChildSelected = (child) => {
    const currentId = selectedChild?.id || selectedChild?.studentId;
    const itemId = child.id || child.studentId;
    return currentId && itemId && currentId === itemId;
  };

  const getChildId = (child) => child.id || child.studentId;
  const getChildClass = (child) => child.className || child.class || 'Class';

  // If only one child, just show a nice status badge/box without dropdown
  if (childrenList.length === 1) {
    const singleChild = childrenList[0];
    return (
      <div className="flex items-center gap-3 px-3 py-1.5 rounded-full bg-white border border-line">
        <UserAvatar name={selectedChild?.name || 'S'} size={32} />
        <div className="flex flex-col">
          <span className="text-sm font-bold leading-none text-ink">{selectedChild?.name}</span>
          <span className="text-xs text-muted-ink font-medium mt-0.5">{getChildClass(selectedChild)}</span>
        </div>
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className="group !h-auto py-1.5 !px-3 gap-3"
        >
          <div className="relative">
            <UserAvatar name={selectedChild?.name || 'S'} size={36} />
            <div className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-success border-2 border-white"></div>
          </div>
          
          <div className="flex flex-col items-start text-left">
            <span className="text-xs font-medium text-muted-ink leading-none mb-1">Viewing</span>
            <span className="text-sm font-bold text-ink leading-none flex items-center gap-1.5">
              {selectedChild?.name}
              <ChevronDown className="h-3.5 w-3.5 text-faint group-hover:text-ink transition-transform duration-200 group-data-[state=open]:rotate-180" />
            </span>
          </div>
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent 
        align="end" 
        className="w-72 p-2 rounded-2xl shadow-lg border border-line-strong bg-white animate-in zoom-in-95 duration-200"
      >
        <div className="px-3 py-3 mb-1 border-b border-line">
            <h3 className="text-base font-bold text-ink mb-0.5">Switch child</h3>
            <p className="text-xs text-muted-ink leading-snug">Select a profile to update your dashboard context.</p>
        </div>
        
        <div className="space-y-1 mt-1">
            {childrenList.map((child) => (
            <DropdownMenuItem
                key={getChildId(child)}
                className={`flex items-center gap-3 p-2.5 rounded-xl cursor-pointer transition-colors outline-none border ${
                isChildSelected(child) 
                    ? 'bg-brand-soft border-brand-tint text-brand-deep' 
                    : 'bg-white hover:bg-surface-alt border-transparent text-ink-soft'
                }`}
                onClick={() => switchChild(child)}
            >
                <div className="relative">
                    <UserAvatar name={child.name || ''} size={40} />
                    {isChildSelected(child) && (
                        <div className="absolute -top-1 -left-1 h-4 w-4 rounded-full bg-brand flex items-center justify-center border-2 border-white">
                            <Check className="h-2.5 w-2.5 text-white" strokeWidth={4} />
                        </div>
                    )}
                </div>
                
                <div className="flex flex-col flex-1 overflow-hidden">
                    <span className={`text-sm font-bold leading-tight truncate ${isChildSelected(child) ? 'text-brand-deep' : 'text-ink'}`}>
                        {child.name}
                    </span>
                    <span className={`text-xs font-medium truncate mt-0.5 ${isChildSelected(child) ? 'text-brand-deep/80' : 'text-muted-ink'}`}>{getChildClass(child)}</span>
                </div>
                
                {isChildSelected(child) && (
                    <div className="h-2 w-2 rounded-full bg-brand"></div>
                )}
            </DropdownMenuItem>
            ))}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
