"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Atom, BookOpen, FileText, Calendar, Clock, Users, Settings, User, Hammer } from "lucide-react";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip";
import { useState } from "react";
import { ProfileDialog } from "@/components/ProfileDialog";
import { SettingsDialog } from "@/components/SettingsDialog";

const navItems = [
  { id: "physics", href: "/", icon: Atom, label: "Physics AI" },
  { id: "lesson-plans", href: "/lesson-plans", icon: BookOpen, label: "Lesson Plans" },
  { id: "question-papers", href: "/question-papers", icon: FileText, label: "Question Papers" },
  { id: "paper-builder", href: "/paper-builder", icon: Hammer, label: "Paper Builder" },
  { id: "timetable", href: "/timetable", icon: Calendar, label: "Weekly Timetable" },
  { id: "scheduler", href: "/scheduler", icon: Clock, label: "Class Scheduler" },
  { id: "students", href: "/students", icon: Users, label: "Students" },
];

const mockUserProfile = {
  credits: 47,
  tokensUsed: 12500,
  tokensLimit: 50000,
};

export function AppSidebarWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [profileOpen, setProfileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <TooltipProvider delayDuration={0}>
      <div className="flex h-screen w-full bg-background overflow-hidden">
        <div className="h-full w-[68px] bg-sidebar border-r border-sidebar-border flex flex-col items-center py-4 gap-1 shrink-0">
          <Link href="/" className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center mb-4 hover:opacity-90 transition-opacity">
            <Atom className="w-5 h-5 text-primary-foreground" />
          </Link>

          <nav className="flex-1 flex flex-col items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Tooltip key={item.id}>
                  <TooltipTrigger asChild>
                    <Link
                      href={item.href}
                      className={cn(
                        "w-11 h-11 rounded-xl flex flex-col items-center justify-center transition-all duration-200",
                        isActive
                          ? "bg-primary text-primary-foreground shadow-md"
                          : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
                      )}
                    >
                      <Icon className="w-5 h-5" />
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent side="right" sideOffset={8}>
                    {item.label}
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </nav>

          <div className="flex flex-col items-center gap-1 mt-auto">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() => setSettingsOpen(true)}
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
                  onClick={() => setProfileOpen(true)}
                  className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors"
                >
                  <User className="w-5 h-5 text-primary" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right" sideOffset={8}>Profile</TooltipContent>
            </Tooltip>
          </div>
        </div>

        {children}

        <ProfileDialog open={profileOpen} onOpenChange={setProfileOpen} userProfile={mockUserProfile} />
        <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
      </div>
    </TooltipProvider>
  );
}
