"use client";

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, User, Coins, Zap, Settings, Sparkles, UserCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { PhysicsTopic, UserProfile } from '@/types/physics';
import { cn } from '@/lib/utils';

interface LeftPanelProps {
  topics: PhysicsTopic[];
  selectedTopic: string | null;
  onSelectTopic: (topicId: string) => void;
  userProfile: UserProfile;
  onOpenProfile: () => void;
  onOpenSettings: () => void;
}

const ProgressBar: React.FC<{ progress: number; className?: string }> = ({ progress, className }) => (
  <div className={cn("h-1.5 w-full bg-muted rounded-full overflow-hidden", className)}>
    <div 
      className="h-full bg-primary rounded-full transition-all duration-300"
      style={{ width: `${progress}%` }}
    />
  </div>
);

export const LeftPanel: React.FC<LeftPanelProps> = ({
  topics,
  selectedTopic,
  onSelectTopic,
  userProfile,
  onOpenProfile,
  onOpenSettings,
}) => {
  const [isExpanded, setIsExpanded] = useState(true);

  const overallProgress = Math.round(
    topics.reduce((sum, t) => sum + t.progress, 0) / topics.length
  );

  return (
    <div
      className={cn(
        "relative h-full bg-sidebar border-r border-sidebar-border flex flex-col transition-all duration-300",
        isExpanded ? "w-72" : "w-14"
      )}
    >
      {/* Toggle Button */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute -right-3 top-6 z-10 h-6 w-6 rounded-full border border-border bg-background shadow-md hover:bg-muted"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        {isExpanded ? (
          <ChevronLeft className="w-3 h-3" />
        ) : (
          <ChevronRight className="w-3 h-3" />
        )}
      </Button>

      {/* Header */}
      <div className="p-4 border-b border-sidebar-border">
        {isExpanded ? (
          <div>
            <h1 className="font-bold text-lg text-sidebar-foreground">Physics AI</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Sri Lankan A-Level</p>
            <div className="mt-3 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Overall Progress</span>
                <span className="font-medium text-sidebar-foreground">{overallProgress}%</span>
              </div>
              <ProgressBar progress={overallProgress} />
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1">
            <span className="text-xs font-medium text-sidebar-foreground">{overallProgress}%</span>
            <div className="w-8 h-1.5 bg-muted rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary rounded-full"
                style={{ width: `${overallProgress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Topics List */}
      <ScrollArea className="flex-1">
        <div className="p-2">
          {isExpanded && (
            <p className="px-2 py-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Topics
            </p>
          )}
          <div className="space-y-1 mt-1">
            {topics.map((topic) => (
              <button
                key={topic.id}
                onClick={() => onSelectTopic(topic.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-2 py-2.5 rounded-md transition-colors text-left group",
                  selectedTopic === topic.id
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "hover:bg-sidebar-accent text-sidebar-foreground"
                )}
              >
                {/* Unit Number */}
                <div className={cn(
                  "flex-shrink-0 w-7 h-7 rounded-md flex items-center justify-center text-xs font-semibold",
                  selectedTopic === topic.id
                    ? "bg-sidebar-primary-foreground/20 text-sidebar-primary-foreground"
                    : "bg-muted text-muted-foreground"
                )}>
                  {topic.unitNumber}
                </div>
                
                {isExpanded && (
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium truncate">{topic.name}</p>
                      {topic.isNew && (
                        <Badge variant="secondary" className="h-4 px-1.5 text-[10px] font-semibold bg-accent/20 text-accent border-0 flex items-center gap-0.5">
                          <Sparkles className="w-2.5 h-2.5" />
                          NEW
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <ProgressBar progress={topic.progress} className="flex-1" />
                      <span className={cn(
                        "text-[10px] font-medium w-7 text-right",
                        selectedTopic === topic.id ? "opacity-80" : "text-muted-foreground"
                      )}>
                        {topic.progress}%
                      </span>
                    </div>
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      </ScrollArea>

      {/* Footer - User & Credits */}
      <div className="border-t border-sidebar-border p-3">
        {isExpanded ? (
          <div className="space-y-3">
            {/* Credits */}
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <Coins className="w-3.5 h-3.5" />
                <span>Credits</span>
              </div>
              <span className="font-mono font-medium text-sidebar-foreground">{userProfile.credits}</span>
            </div>
            
            {/* Tokens */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Zap className="w-3.5 h-3.5" />
                  <span>Tokens</span>
                </div>
                <span className="font-mono font-medium text-sidebar-foreground">
                  {userProfile.tokensUsed.toLocaleString()}/{userProfile.tokensLimit.toLocaleString()}
                </span>
              </div>
              <ProgressBar progress={(userProfile.tokensUsed / userProfile.tokensLimit) * 100} />
            </div>

            <Separator />

            {/* Profile */}
            <div className="flex items-center gap-2">
              <button 
                onClick={onOpenProfile}
                className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors"
              >
                <User className="w-4 h-4 text-primary" />
              </button>
              <div className="flex-1 min-w-0">
                <button 
                  onClick={onOpenProfile}
                  className="text-left hover:text-primary transition-colors"
                >
                  <p className="text-sm font-medium text-sidebar-foreground truncate">Student</p>
                  <p className="text-xs text-muted-foreground">Free Plan</p>
                </button>
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onOpenSettings}>
                <Settings className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <button 
              onClick={onOpenProfile}
              className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors"
            >
              <User className="w-4 h-4 text-primary" />
            </button>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onOpenSettings}>
              <Settings className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
