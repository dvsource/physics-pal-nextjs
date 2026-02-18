"use client";

import { useState, useCallback } from 'react';
import { ExplanationSheet, ArchiveItem } from '@/types/physics';

export function useSheetStack() {
  const [sheets, setSheets] = useState<ExplanationSheet[]>([]);
  const [archive, setArchive] = useState<ArchiveItem[]>([]);

  const pushSheet = useCallback((sheet: Omit<ExplanationSheet, 'id' | 'timestamp' | 'isArchived'>) => {
    const newSheet: ExplanationSheet = {
      ...sheet,
      id: `sheet-${Date.now()}`,
      timestamp: new Date(),
      isArchived: false,
    };
    setSheets(prev => [...prev, newSheet]);
  }, []);

  const popSheet = useCallback(() => {
    setSheets(prev => {
      if (prev.length === 0) return prev;
      
      const lastSheet = prev[prev.length - 1];
      
      // Add to archive
      const archiveItem: ArchiveItem = {
        id: lastSheet.id,
        title: lastSheet.title,
        preview: lastSheet.content.slice(0, 100) + '...',
        timestamp: lastSheet.timestamp,
        type: lastSheet.type,
      };
      
      setArchive(prevArchive => [archiveItem, ...prevArchive]);
      
      return prev.slice(0, -1);
    });
  }, []);

  const closeSheet = useCallback((sheetId: string) => {
    setSheets(prev => {
      const sheetIndex = prev.findIndex(s => s.id === sheetId);
      if (sheetIndex === -1) return prev;
      
      const sheet = prev[sheetIndex];
      
      // Add to archive
      const archiveItem: ArchiveItem = {
        id: sheet.id,
        title: sheet.title,
        preview: sheet.content.slice(0, 100) + '...',
        timestamp: sheet.timestamp,
        type: sheet.type,
      };
      
      setArchive(prevArchive => [archiveItem, ...prevArchive]);
      
      return prev.filter(s => s.id !== sheetId);
    });
  }, []);

  const restoreFromArchive = useCallback((archiveId: string, fullContent: ExplanationSheet) => {
    setArchive(prev => prev.filter(a => a.id !== archiveId));
    setSheets(prev => [...prev, fullContent]);
  }, []);

  const clearArchive = useCallback(() => {
    setArchive([]);
  }, []);

  return {
    sheets,
    archive,
    pushSheet,
    popSheet,
    closeSheet,
    restoreFromArchive,
    clearArchive,
    sheetCount: sheets.length,
  };
}
