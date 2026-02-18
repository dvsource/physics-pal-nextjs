"use client";

import React from 'react';
import { Atom, BookOpen, FileText, Calendar, Clock, Users, Settings, User, Hammer } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';

export type AppPage = 'physics' | 'lesson-plans' | 'question-papers' | 'question-paper-builder' | 'timetable' | 'scheduler' | 'students';

interface AppSidebarProps {
  activePage: AppPage;
  onNavigate: (page: AppPage) => void;
  onOpenProfile: () => void;
  onOpenSettings: () => void;
}

const navItems: { id: AppPage; icon: React.ElementType; label: string }[] = [
  { id: 'physics', icon: Atom, label: 'Physics AI' },
  { id: 'lesson-plans', icon: BookOpen, label: 'Lesson Plans' },
  { id: 'question-papers', icon: FileText, label: 'Question Papers' },
  { id: 'question-paper-builder', icon: Hammer, label: 'Paper Builder' },
  { id: 'timetable', icon: Calendar, label: 'Weekly Timetable' },
  { id: 'scheduler', icon: Clock, label: 'Class Scheduler' },
  { id: 'students', icon: Users, label: 'Students' },
];

export const AppSidebar: React.FC<AppSidebarProps> = ({
  activePage,
  onNavigate,
  onOpenProfile,
  onOpenSettings,
}) => {
  return (
    <TooltipProvider delayDuration={0}>
      <div className="h-full w-[68px] bg-sidebar border-r border-sidebar-border flex flex-col items-center py-4 gap-1 shrink-0">
        {/* Logo */}
        <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center mb-4">
          <Atom className="w-5 h-5 text-primary-foreground" />
        </div>

        {/* Nav Items */}
        <nav className="flex-1 flex flex-col items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <Tooltip key={item.id}>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => onNavigate(item.id)}
                    className={cn(
                      "w-11 h-11 rounded-xl flex flex-col items-center justify-center transition-all duration-200",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-md"
                        : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
                    )}
                  >
                    <Icon className="w-5 h-5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right" sideOffset={8}>
                  {item.label}
                </TooltipContent>
              </Tooltip>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="flex flex-col items-center gap-1 mt-auto">
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={onOpenSettings}
                className="w-11 h-11 rounded-xl flex items-center justify-center text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors"
              >
                <Settings className="w-5 h-5" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right" sideOffset={8}>Settings</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={onOpenProfile}
                className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors"
              >
                <User className="w-5 h-5 text-primary" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right" sideOffset={8}>Profile</TooltipContent>
          </Tooltip>
        </div>
      </div>
    </TooltipProvider>
  );
};
