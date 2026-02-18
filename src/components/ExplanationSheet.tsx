"use client";

import React, { useRef } from 'react';
import { X, Archive, Bookmark, Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ExplanationSheet as ExplanationSheetType } from '@/types/physics';
import { LatexRenderer } from './LatexRenderer';
import { SelectionTooltip } from './SelectionTooltip';
import { useTextSelection } from '@/hooks/useTextSelection';

interface ExplanationSheetProps {
  sheet: ExplanationSheetType;
  index: number;
  totalSheets: number;
  onClose: () => void;
  onAction: (action: string, text: string) => void;
}

const typeColors = {
  explanation: 'border-l-primary',
  basics: 'border-l-accent',
  advanced: 'border-l-topic-waves',
  quiz: 'border-l-topic-thermal',
  hint: 'border-l-topic-electricity',
};

const typeLabels = {
  explanation: 'Explanation',
  basics: 'From Basics',
  advanced: 'Advanced',
  quiz: 'Quiz',
  hint: 'Hint',
};

export const ExplanationSheetComponent: React.FC<ExplanationSheetProps> = ({
  sheet,
  index,
  totalSheets,
  onClose,
  onAction,
}) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const { selection, clearSelection } = useTextSelection(contentRef);

  const handleAction = (action: string, text: string) => {
    clearSelection();
    onAction(action, text);
  };

  // Calculate offset based on position in stack
  const offset = (totalSheets - 1 - index) * 12;
  const opacity = 1 - (totalSheets - 1 - index) * 0.1;
  const scale = 1 - (totalSheets - 1 - index) * 0.02;

  return (
    <div
      className={`fixed top-0 right-0 h-full bg-card border-l-4 ${typeColors[sheet.type]} shadow-2xl animate-slide-in-right z-[${60 + index}]`}
      style={{
        width: 'min(600px, 90vw)',
        transform: `translateX(-${offset}px) scale(${scale})`,
        opacity,
        zIndex: 60 + index,
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border bg-card">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-2 py-1 bg-muted rounded text-xs font-medium">
            <Layers className="w-3 h-3" />
            {index + 1}/{totalSheets}
          </div>
          <span className="text-xs text-muted-foreground uppercase tracking-wide">
            {typeLabels[sheet.type]}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Bookmark className="w-4 h-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive"
            onClick={onClose}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Title */}
      <div className="px-4 py-3 border-b border-border">
        <h3 className="font-semibold text-foreground">{sheet.title}</h3>
        {sheet.sourceText && (
          <p className="text-xs text-muted-foreground mt-1 truncate">
            Selected: "{sheet.sourceText}"
          </p>
        )}
      </div>

      {/* Content */}
      <ScrollArea className="h-[calc(100vh-140px)]">
        <div ref={contentRef} className="p-4 relative">
          <LatexRenderer content={sheet.content} />
          <SelectionTooltip selection={selection} onAction={handleAction} />
        </div>
      </ScrollArea>

      {/* Archive indicator on close */}
      <div className="absolute bottom-4 left-4 right-4">
        <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <Archive className="w-3 h-3" />
          Closing will move to archive
        </div>
      </div>
    </div>
  );
};
