"use client";

import { useState, useEffect, useCallback } from 'react';
import { SelectionTooltipState } from '@/types/physics';

export function useTextSelection(containerRef: React.RefObject<HTMLElement | null>) {
  const [selection, setSelection] = useState<SelectionTooltipState>({
    visible: false,
    x: 0,
    y: 0,
    selectedText: '',
  });

  const handleMouseUp = useCallback(() => {
    const windowSelection = window.getSelection();
    
    if (!windowSelection || windowSelection.isCollapsed) {
      setSelection(prev => ({ ...prev, visible: false }));
      return;
    }

    const selectedText = windowSelection.toString().trim();
    
    if (selectedText.length < 3) {
      setSelection(prev => ({ ...prev, visible: false }));
      return;
    }

    // Check if selection is within our container
    const range = windowSelection.getRangeAt(0);
    const container = containerRef.current;
    
    if (!container || !container.contains(range.commonAncestorContainer)) {
      return;
    }

    const rect = range.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();

    setSelection({
      visible: true,
      x: rect.left + rect.width / 2 - containerRect.left,
      y: rect.top - containerRect.top - 10,
      selectedText,
    });
  }, [containerRef]);

  const handleMouseDown = useCallback((e: MouseEvent) => {
    // Don't hide if clicking on a tooltip button
    const target = e.target as HTMLElement;
    if (target.closest('.tooltip-pop')) {
      return;
    }
    setSelection(prev => ({ ...prev, visible: false }));
  }, []);

  const clearSelection = useCallback(() => {
    setSelection({ visible: false, x: 0, y: 0, selectedText: '' });
    window.getSelection()?.removeAllRanges();
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.addEventListener('mouseup', handleMouseUp);
    container.addEventListener('mousedown', handleMouseDown);

    return () => {
      container.removeEventListener('mouseup', handleMouseUp);
      container.removeEventListener('mousedown', handleMouseDown);
    };
  }, [containerRef, handleMouseUp, handleMouseDown]);

  return { selection, clearSelection };
}
