"use client";

import React, { useEffect, useRef } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

interface LatexRendererProps {
  content: string;
  className?: string;
}

export const LatexRenderer: React.FC<LatexRendererProps> = ({ content, className = '' }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Process the content to render LaTeX
    let processedContent = content;

    // Handle display math ($$...$$)
    processedContent = processedContent.replace(/\$\$([\s\S]*?)\$\$/g, (_, math) => {
      try {
        return `<div class="katex-display">${katex.renderToString(math.trim(), {
          displayMode: true,
          throwOnError: false,
          trust: true,
        })}</div>`;
      } catch {
        return `<div class="text-destructive">[Math Error: ${math}]</div>`;
      }
    });

    // Handle inline math (\(...\))
    processedContent = processedContent.replace(/\\\(([\s\S]*?)\\\)/g, (_, math) => {
      try {
        return katex.renderToString(math.trim(), {
          displayMode: false,
          throwOnError: false,
          trust: true,
        });
      } catch {
        return `<span class="text-destructive">[Math Error]</span>`;
      }
    });

    // Handle inline math ($...$) - but not $$
    processedContent = processedContent.replace(/(?<!\$)\$(?!\$)(.*?)(?<!\$)\$(?!\$)/g, (_, math) => {
      try {
        return katex.renderToString(math.trim(), {
          displayMode: false,
          throwOnError: false,
          trust: true,
        });
      } catch {
        return `<span class="text-destructive">[Math Error]</span>`;
      }
    });

    // Handle markdown-style formatting
    processedContent = processedContent
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, '<code class="bg-muted px-1.5 py-0.5 rounded text-sm font-mono">$1</code>')
      .replace(/^## (.*$)/gm, '<h2 class="text-xl font-semibold mt-6 mb-3 text-foreground">$1</h2>')
      .replace(/^### (.*$)/gm, '<h3 class="text-lg font-medium mt-4 mb-2 text-foreground">$1</h3>')
      .replace(/^---$/gm, '<hr class="my-4 border-border" />')
      .replace(/^- (.*$)/gm, '<li class="ml-4 list-disc">$1</li>')
      .replace(/^\d+\. (.*$)/gm, '<li class="ml-4 list-decimal">$1</li>')
      .replace(/\n\n/g, '</p><p class="mb-3">')
      .replace(/\n/g, '<br />');

    // Handle tables
    if (processedContent.includes('|')) {
      processedContent = processedContent.replace(
        /\|(.+)\|/g,
        (match) => {
          const cells = match.split('|').filter(c => c.trim());
          if (cells.every(c => c.trim().match(/^[-:]+$/))) {
            return ''; // Skip separator row
          }
          const isHeader = !containerRef.current?.innerHTML.includes('<table');
          const tag = isHeader ? 'th' : 'td';
          const cellClass = isHeader 
            ? 'px-3 py-2 text-left font-medium bg-muted' 
            : 'px-3 py-2 border-t border-border';
          return `<tr>${cells.map(c => `<${tag} class="${cellClass}">${c.trim()}</${tag}>`).join('')}</tr>`;
        }
      );
      
      if (processedContent.includes('<tr>')) {
        processedContent = `<table class="w-full border border-border rounded-md overflow-hidden my-4">${processedContent}</table>`;
      }
    }

    containerRef.current.innerHTML = `<div class="prose prose-sm max-w-none"><p class="mb-3">${processedContent}</p></div>`;
  }, [content]);

  return (
    <div 
      ref={containerRef} 
      className={`selectable-text leading-relaxed ${className}`}
    />
  );
};
