"use client";

import React from 'react';
import { Image, ZoomIn } from 'lucide-react';

interface DiagramPlaceholderProps {
  title: string;
  aspectRatio?: string;
}

export const DiagramPlaceholder: React.FC<DiagramPlaceholderProps> = ({
  title,
  aspectRatio = '16/9',
}) => {
  return (
    <div 
      className="relative w-full bg-muted/50 border-2 border-dashed border-border rounded-lg overflow-hidden group cursor-pointer hover:border-primary/50 transition-colors"
      style={{ aspectRatio }}
    >
      {/* Grid overlay */}
      <div className="absolute inset-0 grid-pattern opacity-50" />
      
      {/* Content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
        <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
          <Image className="w-6 h-6 text-muted-foreground" />
        </div>
        <div className="text-center px-4">
          <p className="text-sm font-medium text-foreground">{title}</p>
          <p className="text-xs text-muted-foreground mt-1">Interactive diagram</p>
        </div>
      </div>

      {/* Hover overlay */}
      <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
        <div className="flex items-center gap-2 text-primary font-medium text-sm">
          <ZoomIn className="w-4 h-4" />
          Click to enlarge
        </div>
      </div>

      {/* Corner decorations */}
      <div className="absolute top-2 left-2 w-4 h-4 border-l-2 border-t-2 border-muted-foreground/30" />
      <div className="absolute top-2 right-2 w-4 h-4 border-r-2 border-t-2 border-muted-foreground/30" />
      <div className="absolute bottom-2 left-2 w-4 h-4 border-l-2 border-b-2 border-muted-foreground/30" />
      <div className="absolute bottom-2 right-2 w-4 h-4 border-r-2 border-b-2 border-muted-foreground/30" />
    </div>
  );
};
