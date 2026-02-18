"use client";

import React from 'react';
import { ExplanationSheet } from '@/types/physics';
import { ExplanationSheetComponent } from './ExplanationSheet';

interface SheetStackOverlayProps {
  sheets: ExplanationSheet[];
  onCloseSheet: (sheetId: string) => void;
  onAction: (action: string, text: string) => void;
}

export const SheetStackOverlay: React.FC<SheetStackOverlayProps> = ({
  sheets,
  onCloseSheet,
  onAction,
}) => {
  if (sheets.length === 0) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-background/60 backdrop-blur-sm z-50"
        onClick={() => onCloseSheet(sheets[sheets.length - 1].id)}
      />

      {/* Sheet Stack */}
      {sheets.map((sheet, index) => (
        <ExplanationSheetComponent
          key={sheet.id}
          sheet={sheet}
          index={index}
          totalSheets={sheets.length}
          onClose={() => onCloseSheet(sheet.id)}
          onAction={onAction}
        />
      ))}
    </>
  );
};
