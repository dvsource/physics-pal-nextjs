"use client";

import React, { useRef, useState } from 'react';
import { ArrowRight, Shuffle, FileText, Copy, Lightbulb, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Problem } from '@/types/physics';
import { LatexRenderer } from './LatexRenderer';
import { DiagramPlaceholder } from './DiagramPlaceholder';
import { SelectionTooltip } from './SelectionTooltip';
import { useTextSelection } from '@/hooks/useTextSelection';
import { cn } from '@/lib/utils';

interface MainContentProps {
  problem: Problem | null;
  topicName: string;
  onAction: (action: string, text: string) => void;
  onBottomAction: (action: string) => void;
  currentHintIndex: number;
  onShowNextHint: () => void;
}

const bottomActions = [
  { id: 'next-problem', label: 'Next Problem', icon: ArrowRight },
  { id: 'similar-problem', label: 'Similar Problem', icon: Copy },
  { id: 'show-theory', label: 'Show Theory', icon: FileText },
  { id: 'different-topic', label: 'Different Topic', icon: Shuffle },
];

const difficultyColors = {
  basic: 'bg-accent/10 text-accent border-accent/30',
  intermediate: 'bg-primary/10 text-primary border-primary/30',
  advanced: 'bg-topic-waves/10 text-topic-waves border-topic-waves/30',
  tricky: 'bg-topic-nuclear/10 text-topic-nuclear border-topic-nuclear/30',
};

export const MainContent: React.FC<MainContentProps> = ({
  problem,
  topicName,
  onAction,
  onBottomAction,
  currentHintIndex,
  onShowNextHint,
}) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const { selection, clearSelection } = useTextSelection(contentRef);

  const handleAction = (action: string, text: string) => {
    clearSelection();
    onAction(action, text);
  };

  if (!problem) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
            <FileText className="w-8 h-8 text-muted-foreground" />
          </div>
          <h2 className="text-lg font-medium text-foreground">Select a Topic</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Choose a topic from the left panel to start learning
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-background">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border bg-card">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
              {topicName}
            </p>
            <h1 className="text-xl font-semibold text-foreground mt-1">{problem.title}</h1>
          </div>
          <div className="flex items-center gap-2">
            <span className={cn(
              "px-2.5 py-1 text-xs font-medium rounded-full border capitalize",
              difficultyColors[problem.difficulty]
            )}>
              {problem.difficulty}
            </span>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <ScrollArea className="flex-1">
        <div className="max-w-3xl mx-auto px-6 py-8">
          {/* Diagram if present */}
          {problem.hasDiagram && problem.diagramPlaceholder && (
            <div className="mb-8">
              <DiagramPlaceholder title={problem.diagramPlaceholder} />
            </div>
          )}

          {/* Problem Content */}
          <div ref={contentRef} className="relative">
            <LatexRenderer 
              content={problem.content} 
              className="text-foreground/90"
            />
            <SelectionTooltip 
              selection={selection} 
              onAction={handleAction} 
            />
          </div>

          {/* Hints Section */}
          {problem.hasHints && problem.hints && (
            <div className="mt-8 pt-6 border-t border-border">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-topic-electricity" />
                  Hints
                </h3>
                <span className="text-xs text-muted-foreground">
                  {currentHintIndex}/{problem.hints.length} revealed
                </span>
              </div>

              <div className="space-y-3">
                {problem.hints.slice(0, currentHintIndex).map((hint, idx) => (
                  <div 
                    key={idx}
                    className="p-3 bg-muted/50 rounded-lg border border-border animate-fade-in"
                  >
                    <p className="text-xs text-muted-foreground mb-1">Hint {idx + 1}</p>
                    <LatexRenderer content={hint} className="text-sm" />
                  </div>
                ))}

                {currentHintIndex < problem.hints.length && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={onShowNextHint}
                    className="w-full"
                  >
                    <ChevronDown className="w-4 h-4 mr-2" />
                    Reveal Next Hint ({problem.hints.length - currentHintIndex} remaining)
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Bottom Action Bar */}
      <div className="px-6 py-4 border-t border-border bg-card">
        <div className="flex items-center justify-center gap-3 flex-wrap">
          {bottomActions.map((action) => (
            <Button
              key={action.id}
              variant="outline"
              size="sm"
              className="h-9"
              onClick={() => onBottomAction(action.id)}
            >
              <action.icon className="w-4 h-4 mr-2" />
              {action.label}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
};
