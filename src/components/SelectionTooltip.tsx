"use client";

import React, { useEffect, useRef, useState, useLayoutEffect } from 'react';
import { BookOpen, Layers, HelpCircle, StickyNote } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SelectionTooltipState } from '@/types/physics';

interface SelectionTooltipProps {
  selection: SelectionTooltipState;
  onAction: (action: string, text: string) => void;
}

const actions = [
  { id: 'explain', label: 'Explain', icon: BookOpen, shortcut: 'E' },
  { id: 'basics', label: 'Basics', icon: Layers, shortcut: 'B' },
  { id: 'quiz', label: 'Quiz', icon: HelpCircle, shortcut: 'Q' },
  { id: 'note', label: 'Note', icon: StickyNote, shortcut: 'N' },
];

export const SelectionTooltip: React.FC<SelectionTooltipProps> = ({
  selection,
  onAction,
}) => {
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: selection.x, arrowOffset: 0 });

  useLayoutEffect(() => {
    if (!selection.visible || !tooltipRef.current) return;
    
    const tooltip = tooltipRef.current;
    const tooltipRect = tooltip.getBoundingClientRect();
    const parent = tooltip.offsetParent as HTMLElement;
    
    if (!parent) return;
    
    const parentRect = parent.getBoundingClientRect();
    const tooltipWidth = tooltipRect.width;
    const padding = 8;
    
    let newX = selection.x;
    let arrowOffset = 0;
    
    // Clamp left
    if (newX - tooltipWidth / 2 < padding) {
      const clampedX = tooltipWidth / 2 + padding;
      arrowOffset = selection.x - clampedX;
      newX = clampedX;
    }
    // Clamp right
    else if (newX + tooltipWidth / 2 > parentRect.width - padding) {
      const clampedX = parentRect.width - tooltipWidth / 2 - padding;
      arrowOffset = selection.x - clampedX;
      newX = clampedX;
    }
    
    setPosition({ x: newX, arrowOffset });
  }, [selection.visible, selection.x]);

  useEffect(() => {
    if (!selection.visible) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const action = actions.find(a => a.shortcut.toLowerCase() === key);
      if (action) {
        e.preventDefault();
        onAction(action.id, selection.selectedText);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selection.visible, selection.selectedText, onAction]);

  if (!selection.visible) return null;

  return (
    <div
      ref={tooltipRef}
      className="absolute z-[100] tooltip-pop"
      style={{
        left: position.x,
        top: selection.y,
        transform: 'translate(-50%, -100%)',
      }}
    >
      <div className="flex items-center gap-1 p-1.5 bg-popover border border-border rounded-lg shadow-xl">
        {actions.map((action) => (
          <Button
            key={action.id}
            variant="ghost"
            size="sm"
            className="h-8 px-2.5 text-xs font-medium hover:bg-primary hover:text-primary-foreground transition-colors"
            onClick={() => onAction(action.id, selection.selectedText)}
          >
            <action.icon className="w-3.5 h-3.5 mr-1" />
            {action.label}
            <span className="ml-1 text-[10px] opacity-50 font-mono">{action.shortcut}</span>
          </Button>
        ))}
      </div>
      {/* Arrow - offset to point to original selection */}
      <div 
        className="absolute -bottom-1.5"
        style={{ 
          left: `calc(50% + ${position.arrowOffset}px)`,
          transform: 'translateX(-50%)'
        }}
      >
        <div className="w-3 h-3 bg-popover border-r border-b border-border rotate-45" />
      </div>
    </div>
  );
};
