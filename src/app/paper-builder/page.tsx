"use client";

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { AppSidebarWrapper } from '@/components/app-sidebar-wrapper';
import { Upload, FileText, Scissors, Languages, FileOutput, Check, ChevronRight, ChevronLeft, Eye, Download, AlertCircle, CheckCircle2, XCircle, RotateCcw, GripVertical, Wrench, Loader2, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useQueryClient } from '@tanstack/react-query';
import {
  useDocuments,
  useProviders,
  useDocument,
  usePages,
  useQuestions,
  useDocumentTasks,
  getRunningTask,
  usePageDetail,
  useQuestionDetail,
  useUploadDocument,
  useExtractAllPages,
  useSplitDocument,
  useFixAllQuestions,
  useTranslateAllQuestions,
  useGeneratePdf,
  mapPage,
  mapQuestion,
  mapQuestionDetail,
  queryKeys,
  type Language,
  type PageThumbnail,
  type ExtractedQuestion,
} from '@/hooks/use-paper-builder';
import type { ApiDocument } from '@/services/api';

// ─── Types ───────────────────────────────────────────────────────────────────

interface BuilderState {
  documentId: number | null;
  documentName: string;
  sourceLanguage: Language;
  selectedQuestionIds: number[];
  finalPdfUrl: string | null;
}

const steps = [
  { id: 1, label: 'Upload', icon: Upload, description: 'Upload & configure PDF' },
  { id: 2, label: 'Extract', icon: FileText, description: 'Extract questions from pages' },
  { id: 3, label: 'Split', icon: Scissors, description: 'Split & fix individual questions' },
  { id: 4, label: 'Translate', icon: Languages, description: 'Translate questions', optional: true },
  { id: 5, label: 'Combine', icon: FileOutput, description: 'Build final PDF' },
];

// ─── Shared 2-Column Layout ─────────────────────────────────────────────────

const TwoColumnLayout: React.FC<{ left: React.ReactNode; right: React.ReactNode; leftLabel?: string; rightLabel?: string }> = ({ left, right, leftLabel, rightLabel }) => (
  <div className="grid grid-cols-2 gap-4 h-full min-h-0">
    <div className="flex flex-col min-h-0">
      {leftLabel && <Label className="text-xs text-muted-foreground mb-2 block shrink-0">{leftLabel}</Label>}
      <ScrollArea className="flex-1 border border-border rounded-lg">
        <div className="p-3">{left}</div>
      </ScrollArea>
    </div>
    <div className="flex flex-col min-h-0">
      {rightLabel && <Label className="text-xs text-muted-foreground mb-2 block shrink-0">{rightLabel}</Label>}
      <div className="flex-1 border border-border rounded-lg overflow-auto p-3">
        {right}
      </div>
    </div>
  </div>
);

// ─── AI Provider Picker ──────────────────────────────────────────────────────

const AIProviderPicker: React.FC<{
  provider: string; model: string;
  onProviderChange: (v: string) => void; onModelChange: (v: string) => void;
}> = ({ provider, model, onProviderChange, onModelChange }) => {
  const { data: providers } = useProviders();
  const configured = providers?.filter(p => p.configured) ?? [];
  const selected = configured.find(p => p.name === provider);

  return (
    <div className="flex items-center gap-3">
      <div className="flex-1">
        <Label className="text-xs text-muted-foreground mb-1 block">AI Provider</Label>
        <Select value={provider} onValueChange={onProviderChange}>
          <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
          <SelectContent>
            {configured.map(p => <SelectItem key={p.name} value={p.name}>{p.display_name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="flex-1">
        <Label className="text-xs text-muted-foreground mb-1 block">Model</Label>
        <Select value={model} onValueChange={onModelChange}>
          <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
          <SelectContent>
            {(selected?.suggested_models ?? []).map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};

// ─── Cost Panel ─────────────────────────────────────────────────────────────

function formatCost(usd: number): string {
  if (usd === 0) return '$0.00';
  if (usd < 0.01) return `$${usd.toFixed(4)}`;
  return `$${usd.toFixed(2)}`;
}

function formatTokens(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return String(n);
}

const STAGE_ORDER = ['extraction', 'splitter', 'fixer', 'translation'] as const;
const STAGE_LABELS: Record<typeof STAGE_ORDER[number], { label: string; icon: React.FC<{ className?: string }> }> = {
  extraction: { label: 'Extraction', icon: FileText },
  splitter: { label: 'Split', icon: Scissors },
  fixer: { label: 'Fix', icon: Wrench },
  translation: { label: 'Translate', icon: Languages },
};

const CostPanel: React.FC<{ document: ApiDocument | undefined; isLoading: boolean }> = ({ document, isLoading }) => {
  if (!document && !isLoading) return null;

  const breakdown = document?.cost_breakdown ?? {};
  const totalCost = document?.total_cost_usd ?? 0;
  const totalIn = document?.total_input_tokens ?? 0;
  const totalOut = document?.total_output_tokens ?? 0;

  return (
    <div className="w-64 border-l border-border shrink-0 flex flex-col bg-muted/30">
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
          <DollarSign className="w-4 h-4 text-primary" />
          AI Cost
        </div>
        {isLoading ? (
          <div className="space-y-2">
            <div className="h-7 bg-muted animate-pulse rounded" />
            <div className="h-4 bg-muted animate-pulse rounded w-3/4" />
          </div>
        ) : (
          <>
            <p className="text-2xl font-bold text-foreground">{formatCost(totalCost)}</p>
            <p className="text-xs text-muted-foreground">
              {formatTokens(totalIn)} in / {formatTokens(totalOut)} out
            </p>
          </>
        )}
      </div>

      <div className="flex-1 overflow-auto p-3 space-y-2">
        {isLoading ? (
          STAGE_ORDER.map(stage => (
            <div key={stage} className="p-3 rounded-lg border border-border bg-card">
              <div className="h-4 bg-muted animate-pulse rounded w-2/3 mb-2" />
              <div className="h-3 bg-muted animate-pulse rounded w-1/2" />
            </div>
          ))
        ) : Object.keys(breakdown).length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-4">
            Costs will appear here as AI operations run.
          </p>
        ) : (
          STAGE_ORDER.map(stage => {
            const entry = breakdown[stage];
            const StageIcon = STAGE_LABELS[stage].icon;

            return (
              <div
                key={stage}
                className={cn(
                  "p-3 rounded-lg border border-border bg-card",
                  !entry && "opacity-50"
                )}
              >
                <div className="flex items-center gap-2 mb-1">
                  <StageIcon className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  <span className="text-xs font-medium text-foreground flex-1">{STAGE_LABELS[stage].label}</span>
                  <span className="text-xs font-mono text-foreground">
                    {entry ? formatCost(entry.cost_usd) : '—'}
                  </span>
                </div>
                {entry && (
                  <div className="ml-5.5 space-y-0.5">
                    <p className="text-[10px] text-muted-foreground truncate">
                      {entry.provider} / {entry.model}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {formatTokens(entry.input_tokens)} in / {formatTokens(entry.output_tokens)} out
                    </p>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

// ─── Step 1: Upload ──────────────────────────────────────────────────────────

const StepUpload: React.FC<{
  state: BuilderState;
  pages: PageThumbnail[];
  selectedPageId: number | null;
  onSelectPage: (id: number) => void;
  onUpload: (file: File) => void;
  uploading: boolean;
  onRename: (name: string) => void;
  onLanguageChange: (lang: Language) => void;
  existingDocuments: ApiDocument[];
  onResume: (doc: ApiDocument) => void;
}> = ({ state, pages, selectedPageId, onSelectPage, onUpload, uploading, onRename, onLanguageChange, existingDocuments, onResume }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const selectedPage = pages.find(p => p.id === selectedPageId);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onUpload(file);
    e.target.value = '';
  };

  if (!state.documentId) {
    return (
      <div className="space-y-6">
        <input type="file" ref={fileInputRef} accept=".pdf" className="hidden" onChange={handleFileChange} />
        <div
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-border rounded-xl p-12 flex flex-col items-center justify-center gap-4 cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-all group"
        >
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
            {uploading ? <Loader2 className="w-8 h-8 text-primary animate-spin" /> : <Upload className="w-8 h-8 text-primary" />}
          </div>
          <div className="text-center">
            <p className="font-semibold text-foreground">{uploading ? 'Uploading...' : 'Upload Question Paper PDF'}</p>
            <p className="text-sm text-muted-foreground mt-1">Click to browse or drag and drop</p>
          </div>
        </div>

        {existingDocuments.length > 0 && (
          <>
            <Separator />
            <div>
              <Label className="text-xs text-muted-foreground mb-2 block">Or resume an existing document</Label>
              <div className="space-y-2">
                {existingDocuments.map(doc => {
                  const total = (doc.total_pages ?? 0);
                  const hasExtracted = doc.pages_extracted > 0;
                  const allExtracted = doc.pages_extracted === total && total > 0;
                  let statusLabel = 'Uploaded';
                  let statusVariant: 'outline' | 'secondary' | 'default' = 'outline';
                  if (allExtracted) {
                    statusLabel = 'Ready to split';
                    statusVariant = 'secondary';
                  } else if (hasExtracted) {
                    statusLabel = `${doc.pages_extracted}/${total} extracted`;
                    statusVariant = 'outline';
                  } else if (doc.pages_processing > 0) {
                    statusLabel = 'Extracting...';
                    statusVariant = 'outline';
                  }

                  return (
                    <button
                      key={doc.id}
                      onClick={() => onResume(doc)}
                      className="w-full flex items-center gap-3 p-3 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all text-left"
                    >
                      <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-foreground truncate">{doc.filename}</p>
                        <p className="text-xs text-muted-foreground">
                          {total} pages · {doc.year ?? ''} {doc.subject}
                        </p>
                      </div>
                      <Badge variant={statusVariant} className="text-xs shrink-0">{statusLabel}</Badge>
                      <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className="text-xs text-muted-foreground">Document Name</Label>
          <Input value={state.documentName} onChange={e => onRename(e.target.value)} className="mt-1" />
        </div>
        <div>
          <Label className="text-xs text-muted-foreground">Source Language</Label>
          <Select value={state.sourceLanguage} onValueChange={v => onLanguageChange(v as Language)}>
            <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="English">English</SelectItem>
              <SelectItem value="Sinhala">Sinhala</SelectItem>
              <SelectItem value="Tamil">Tamil</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <TwoColumnLayout
        leftLabel={`Pages (${pages.length})`}
        rightLabel="Preview"
        left={
          <div className="grid grid-cols-2 gap-2">
            {pages.map(page => (
              <div
                key={page.id}
                onClick={() => onSelectPage(page.id)}
                className={cn(
                  "aspect-[3/4] rounded-lg border overflow-hidden cursor-pointer transition-all",
                  selectedPageId === page.id ? "border-primary ring-2 ring-primary/30" : "border-border hover:border-primary/50"
                )}
              >
                <img src={page.thumbnailUrl} alt={`Page ${page.pageNumber}`} className="w-full h-full object-cover" loading="lazy" />
              </div>
            ))}
          </div>
        }
        right={
          selectedPage ? (
            <div className="h-full flex flex-col items-center justify-center">
              <img src={selectedPage.thumbnailUrl} alt={`Page ${selectedPage.pageNumber}`} className="max-h-[500px] w-auto rounded-lg border border-border" />
              <p className="text-sm text-muted-foreground mt-2">Page {selectedPage.pageNumber}</p>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
              Select a page to preview
            </div>
          )
        }
      />
    </div>
  );
};

// ─── Step 2: Extract ─────────────────────────────────────────────────────────

const StepExtract: React.FC<{
  pages: PageThumbnail[];
  selectedPageId: number | null;
  onSelectPage: (id: number) => void;
  provider: string; model: string;
  onProviderChange: (v: string) => void; onModelChange: (v: string) => void;
  onExtract: () => void; extracting: boolean;
}> = ({ pages, selectedPageId, onSelectPage, provider, model, onProviderChange, onModelChange, onExtract, extracting }) => {
  const pageDetail = usePageDetail(selectedPageId);
  const hasExtracted = pages.some(p => p.status === 'extracted');
  const doneCount = pages.filter(p => p.status === 'extracted' || p.status === 'failed').length;
  const processingCount = pages.filter(p => p.status === 'processing').length;

  return (
    <div className="space-y-4">
      <AIProviderPicker provider={provider} model={model} onProviderChange={onProviderChange} onModelChange={onModelChange} />
      <Button onClick={onExtract} disabled={extracting} className="w-full">
        {extracting
          ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Extracting... ({doneCount}/{doneCount + processingCount} pages done)</>
          : 'Extract Questions from All Pages'}
      </Button>

      {hasExtracted && (
        <TwoColumnLayout
          leftLabel="Pages"
          rightLabel="Typst Code"
          left={
            <div className="space-y-1">
              {pages.map(page => (
                <button
                  key={page.id}
                  onClick={() => onSelectPage(page.id)}
                  className={cn(
                    "w-full flex items-center gap-2 p-2.5 rounded-md text-sm transition-colors text-left",
                    selectedPageId === page.id ? "bg-primary/10 text-primary border border-primary/30" : "hover:bg-muted text-foreground"
                  )}
                >
                  {page.status === 'extracted' ? (
                    <CheckCircle2 className="w-4 h-4 text-accent shrink-0" />
                  ) : page.status === 'failed' ? (
                    <XCircle className="w-4 h-4 text-destructive shrink-0" />
                  ) : (
                    <Loader2 className="w-4 h-4 text-muted-foreground shrink-0 animate-spin" />
                  )}
                  <span>Page {page.pageNumber}</span>
                  <Badge variant="outline" className="ml-auto text-[10px]">{page.status}</Badge>
                </button>
              ))}
            </div>
          }
          right={
            selectedPageId && pageDetail.data?.typst_code_direct ? (
              <pre className="text-xs font-mono whitespace-pre-wrap break-all">{pageDetail.data.typst_code_direct}</pre>
            ) : pageDetail.isLoading ? (
              <div className="h-full flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                Select a page to view its extracted Typst code
              </div>
            )
          }
        />
      )}
    </div>
  );
};

// ─── Step 3: Split & Fix ─────────────────────────────────────────────────────

const StepSplit: React.FC<{
  questions: ExtractedQuestion[];
  selectedQuestionId: number | null;
  onSelectQuestion: (id: number) => void;
  provider: string; model: string;
  onProviderChange: (v: string) => void; onModelChange: (v: string) => void;
  onSplit: () => void; splitting: boolean;
  onFixAll: () => void; onFixOne: (qId: number) => void; fixing: boolean;
}> = ({ questions, selectedQuestionId, onSelectQuestion, provider, model, onProviderChange, onModelChange, onSplit, splitting, onFixAll, onFixOne, fixing }) => {
  const successCount = questions.filter(q => q.status === 'success').length;
  const errorCount = questions.filter(q => q.status === 'error').length;
  const fixingCount = questions.filter(q => q.status === 'fixing').length;
  const questionDetail = useQuestionDetail(selectedQuestionId);
  const selected = questionDetail.data ? mapQuestionDetail(questionDetail.data) : questions.find(q => q.id === selectedQuestionId);

  return (
    <div className="space-y-4">
      <AIProviderPicker provider={provider} model={model} onProviderChange={onProviderChange} onModelChange={onModelChange} />
      <Button onClick={onSplit} disabled={splitting} className="w-full">
        {splitting
          ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Splitting...</>
          : questions.length > 0 ? 'Re-Split into Individual Questions' : 'Split into Individual Questions'}
      </Button>

      {questions.length > 0 && (
        <>
          <div className="flex items-center gap-4 text-sm">
            <span className="flex items-center gap-1.5 text-accent"><CheckCircle2 className="w-4 h-4" /> {successCount} success</span>
            <span className="flex items-center gap-1.5 text-destructive"><XCircle className="w-4 h-4" /> {errorCount} errors</span>
            {fixingCount > 0 && <span className="flex items-center gap-1.5 text-primary"><Loader2 className="w-4 h-4 animate-spin" /> {fixingCount} fixing</span>}
          </div>

          {errorCount > 0 && (
            <Button onClick={onFixAll} disabled={fixing} variant="outline" className="w-full">
              {fixing
                ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Fixing...</>
                : <><Wrench className="w-4 h-4 mr-2" /> Fix All Errors ({errorCount})</>}
            </Button>
          )}

          <TwoColumnLayout
            leftLabel="Questions"
            rightLabel={selected ? `Question ${selected.questionNumber}` : 'Detail'}
            left={
              <div className="space-y-1">
                {questions.map(q => (
                  <div
                    key={q.id}
                    className={cn(
                      "flex items-center gap-2 p-2.5 rounded-md text-sm transition-colors",
                      selectedQuestionId === q.id ? "bg-primary/10 text-primary border border-primary/30" : "hover:bg-muted text-foreground"
                    )}
                  >
                    <button onClick={() => onSelectQuestion(q.id)} className="flex items-center gap-2 flex-1 min-w-0 text-left">
                      {q.status === 'success' ? (
                        <CheckCircle2 className="w-4 h-4 text-accent shrink-0" />
                      ) : q.status === 'fixing' ? (
                        <Loader2 className="w-4 h-4 text-primary shrink-0 animate-spin" />
                      ) : (
                        <XCircle className="w-4 h-4 text-destructive shrink-0" />
                      )}
                      <div className="flex-1 min-w-0">
                        <span className="block font-medium">Q{q.questionNumber}</span>
                        {q.status === 'fixing' && <span className="block text-xs text-primary truncate">Fixing...</span>}
                        {q.status === 'error' && q.errorMessage && <span className="block text-xs text-destructive truncate">{q.errorMessage.slice(0, 40)}...</span>}
                      </div>
                    </button>
                    {q.status === 'error' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="shrink-0 h-7 w-7 p-0"
                        onClick={(e) => { e.stopPropagation(); onFixOne(q.id); }}
                        disabled={fixing}
                        title="Fix this question"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            }
            right={
              selected ? (
                <div className="space-y-4">
                  {selected.status === 'error' && selected.errorMessage && (
                    <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-sm text-destructive flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                      <pre className="whitespace-pre-wrap break-all flex-1 font-mono text-xs">{selected.errorMessage}</pre>
                    </div>
                  )}
                  <div>
                    <Label className="text-xs text-muted-foreground mb-1 block">Typst Source</Label>
                    <pre className="text-xs font-mono bg-muted/50 p-3 rounded-lg whitespace-pre-wrap break-all">
                      {selected.typstCode || (questionDetail.isLoading ? 'Loading...' : 'No code')}
                    </pre>
                  </div>
                  {selected.status === 'error' && (
                    <Button variant="outline" size="sm" onClick={() => onFixOne(selected.id)} disabled={fixing}>
                      <RotateCcw className="w-3 h-3 mr-1" /> Fix This Question
                    </Button>
                  )}
                </div>
              ) : questionDetail.isLoading ? (
                <div className="h-full flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                  Select a question to view details
                </div>
              )
            }
          />
        </>
      )}
    </div>
  );
};

// ─── Step 4: Translate ───────────────────────────────────────────────────────

const StepTranslate: React.FC<{
  state: BuilderState;
  questions: ExtractedQuestion[];
  selectedQuestionId: number | null;
  onSelectQuestion: (id: number) => void;
  provider: string; model: string;
  onProviderChange: (v: string) => void; onModelChange: (v: string) => void;
  targetLanguages: Language[];
  onToggleLanguage: (lang: Language) => void;
  onTranslate: () => void; translating: boolean;
}> = ({ state, questions, selectedQuestionId, onSelectQuestion, provider, model, onProviderChange, onModelChange, targetLanguages, onToggleLanguage, onTranslate, translating }) => {
  const allLanguages: Language[] = ['English', 'Sinhala', 'Tamil'];
  const availableLanguages = allLanguages.filter(l => l !== state.sourceLanguage);
  const successQuestions = questions.filter(q => q.status === 'success');
  const questionDetail = useQuestionDetail(selectedQuestionId);
  const selected = questionDetail.data ? mapQuestionDetail(questionDetail.data) : successQuestions.find(q => q.id === selectedQuestionId);

  return (
    <div className="space-y-4">
      <AIProviderPicker provider={provider} model={model} onProviderChange={onProviderChange} onModelChange={onModelChange} />
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3">
          {availableLanguages.map(lang => (
            <label key={lang} className="flex items-center gap-2 cursor-pointer">
              <Checkbox checked={targetLanguages.includes(lang)} onCheckedChange={() => onToggleLanguage(lang)} />
              <span className="text-sm">{lang}</span>
            </label>
          ))}
        </div>
        <Button onClick={onTranslate} disabled={translating || targetLanguages.length === 0} size="sm">
          {translating ? <><Loader2 className="w-4 h-4 mr-1 animate-spin" /> Translating...</> : `Translate ${successQuestions.length} Questions`}
        </Button>
      </div>

      <TwoColumnLayout
        leftLabel="Questions"
        rightLabel={selected ? `Question ${selected.questionNumber} — Translations` : 'Translations'}
        left={
          <div className="space-y-1">
            {successQuestions.map(q => (
              <button
                key={q.id}
                onClick={() => onSelectQuestion(q.id)}
                className={cn(
                  "w-full flex items-center gap-2 p-2.5 rounded-md text-sm transition-colors text-left",
                  selectedQuestionId === q.id ? "bg-primary/10 text-primary border border-primary/30" : "hover:bg-muted text-foreground"
                )}
              >
                <CheckCircle2 className="w-4 h-4 text-accent shrink-0" />
                <span className="font-medium">Q{q.questionNumber}</span>
                {q.translations && Object.keys(q.translations).length > 0 && (
                  <Badge variant="outline" className="text-[10px] ml-auto">{Object.keys(q.translations).length} lang</Badge>
                )}
              </button>
            ))}
          </div>
        }
        right={
          selected ? (
            <div className="space-y-4">
              <div>
                <Badge variant="outline" className="mb-1">{state.sourceLanguage} (source)</Badge>
                <pre className="text-xs font-mono bg-muted/50 p-2 rounded whitespace-pre-wrap break-all">{selected.typstCode}</pre>
              </div>
              {selected.translations && Object.entries(selected.translations).map(([lang, code]) => (
                <div key={lang}>
                  <Badge variant="secondary" className="mb-1">{lang}</Badge>
                  <pre className="text-xs font-mono bg-muted/50 p-2 rounded whitespace-pre-wrap break-all">{code}</pre>
                </div>
              ))}
              {(!selected.translations || Object.keys(selected.translations).length === 0) && (
                <p className="text-sm text-muted-foreground">No translations yet. Select languages and click Translate.</p>
              )}
            </div>
          ) : questionDetail.isLoading ? (
            <div className="h-full flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
          ) : (
            <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
              Select a question to view translations
            </div>
          )
        }
      />
    </div>
  );
};

// ─── Step 5: Combine ─────────────────────────────────────────────────────────

const StepCombine: React.FC<{
  state: BuilderState;
  questions: ExtractedQuestion[];
  onToggleQuestion: (qId: number) => void;
  onSelectAll: () => void;
  onReorder: (orderedIds: number[]) => void;
  onGenerate: () => void;
  generating: boolean;
  onViewPdf: () => void;
  onDownloadPdf: () => void;
}> = ({ state, questions, onToggleQuestion, onSelectAll, onReorder, onGenerate, generating, onViewPdf, onDownloadPdf }) => {
  const successQuestions = questions.filter(q => q.status === 'success');
  const allSelected = successQuestions.length > 0 && successQuestions.every(q => state.selectedQuestionIds.includes(q.id));

  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);

  const selectedOrdered = state.selectedQuestionIds
    .map(id => questions.find(q => q.id === id))
    .filter((q): q is ExtractedQuestion => !!q);

  const handleDragStart = (idx: number) => {
    dragItem.current = idx;
  };

  const handleDragEnter = (idx: number) => {
    dragOverItem.current = idx;
  };

  const handleDragEnd = () => {
    if (dragItem.current === null || dragOverItem.current === null) return;
    const items = [...state.selectedQuestionIds];
    const [dragged] = items.splice(dragItem.current, 1);
    items.splice(dragOverItem.current, 0, dragged);
    dragItem.current = null;
    dragOverItem.current = null;
    onReorder(items);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-xs text-muted-foreground">Select & reorder questions for the final PDF</Label>
        <Button variant="ghost" size="sm" onClick={onSelectAll}>
          {allSelected ? 'Deselect All' : 'Select All'}
        </Button>
      </div>

      <TwoColumnLayout
        leftLabel="Available Questions"
        rightLabel={`Selected (${state.selectedQuestionIds.length})`}
        left={
          <div className="space-y-1">
            {successQuestions.map(q => (
              <label
                key={q.id}
                className={cn(
                  "flex items-center gap-2.5 p-2.5 rounded-md text-sm cursor-pointer transition-colors",
                  state.selectedQuestionIds.includes(q.id) ? "bg-primary/10 text-primary" : "hover:bg-muted text-foreground"
                )}
              >
                <Checkbox
                  checked={state.selectedQuestionIds.includes(q.id)}
                  onCheckedChange={() => onToggleQuestion(q.id)}
                />
                <div className="flex-1 min-w-0">
                  <span className="block font-medium">Question {q.questionNumber}</span>
                </div>
              </label>
            ))}
          </div>
        }
        right={
          selectedOrdered.length > 0 ? (
            <div className="space-y-1">
              {selectedOrdered.map((q, idx) => (
                <div
                  key={q.id}
                  draggable
                  onDragStart={() => handleDragStart(idx)}
                  onDragEnter={() => handleDragEnter(idx)}
                  onDragEnd={handleDragEnd}
                  onDragOver={(e) => e.preventDefault()}
                  className="flex items-center gap-2 p-2.5 rounded-md border border-border bg-card text-sm cursor-grab active:cursor-grabbing hover:border-primary/40 transition-colors"
                >
                  <GripVertical className="w-4 h-4 text-muted-foreground shrink-0" />
                  <Badge variant="outline" className="shrink-0 text-xs">{idx + 1}</Badge>
                  <span className="font-medium">Question {q.questionNumber}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
              Select questions from the left to add them here
            </div>
          )
        }
      />

      <Separator />

      <Button onClick={onGenerate} disabled={generating || state.selectedQuestionIds.length === 0} className="w-full" size="lg">
        {generating ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating PDF...</> : `Generate PDF (${state.selectedQuestionIds.length} questions)`}
      </Button>

      {state.finalPdfUrl && (
        <Card className="border-accent/30 bg-accent/5">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
              <FileOutput className="w-6 h-6 text-accent" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-foreground">PDF Generated Successfully!</p>
              <p className="text-xs text-muted-foreground">{state.selectedQuestionIds.length} questions · {state.documentName}</p>
            </div>
            <Button variant="outline" size="sm" onClick={onDownloadPdf}><Download className="w-4 h-4 mr-1" /> Download</Button>
            <Button variant="outline" size="sm" onClick={onViewPdf}><Eye className="w-4 h-4 mr-1" /> View</Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

// ─── Main Component ──────────────────────────────────────────────────────────

const QuestionPaperBuilder: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [state, setState] = useState<BuilderState>({
    documentId: null, documentName: '', sourceLanguage: 'English',
    selectedQuestionIds: [], finalPdfUrl: null,
  });

  const [provider, setProvider] = useState('');
  const [model, setModel] = useState('');
  const [targetLanguages, setTargetLanguages] = useState<Language[]>([]);
  const [previewQuestion, setPreviewQuestion] = useState<ExtractedQuestion | null>(null);

  // Selection state for each step's 2-column
  const [selectedPageId, setSelectedPageId] = useState<number | null>(null);
  const [selectedQuestionId, setSelectedQuestionId] = useState<number | null>(null);

  const [pendingResume, setPendingResume] = useState(false);

  // React Query data
  const documentsQuery = useDocuments();
  const providersQuery = useProviders();
  const tasksQuery = useDocumentTasks(state.documentId);
  const tasks = tasksQuery.data;

  const extractTask = getRunningTask(tasks, 'extract');
  const splitTask = getRunningTask(tasks, 'split');
  const fixTask = getRunningTask(tasks, 'fix');

  const pagesQuery = usePages(state.documentId);
  const questionsQuery = useQuestions(state.documentId, !!splitTask);

  // Derived data
  const pages: PageThumbnail[] = (pagesQuery.data ?? []).map(mapPage);
  const questions: ExtractedQuestion[] = (questionsQuery.data ?? []).map(mapQuestion);

  // Mutations
  const uploadMutation = useUploadDocument();
  const extractAllMutation = useExtractAllPages(state.documentId);
  const splitMutation = useSplitDocument(state.documentId);
  const fixAllMutation = useFixAllQuestions(state.documentId);
  const translateAllMutation = useTranslateAllQuestions(state.documentId);
  const generateMutation = useGeneratePdf(state.documentId);

  const qc = useQueryClient();

  const isAnyOperationActive =
    !!extractTask || !!splitTask || !!fixTask ||
    pages.some(p => p.status === 'processing') ||
    questions.some(q => q.status === 'fixing') ||
    extractAllMutation.isPending || splitMutation.isPending ||
    fixAllMutation.isPending || translateAllMutation.isPending;

  const documentQuery = useDocument(state.documentId, isAnyOperationActive);

  // Auto-select first configured provider
  useEffect(() => {
    if (providersQuery.data && !provider) {
      const first = providersQuery.data.find(p => p.configured);
      if (first) {
        setProvider(first.name);
        setModel(first.suggested_models[0] ?? '');
      }
    }
  }, [providersQuery.data, provider]);

  const handleProviderChange = useCallback((v: string) => {
    setProvider(v);
    const p = providersQuery.data?.find(p => p.name === v);
    if (p) setModel(p.suggested_models[0] ?? '');
  }, [providersQuery.data]);

  const handleUpload = useCallback((file: File) => {
    uploadMutation.mutate({ file, meta: { filename: file.name } }, {
      onSuccess: (data) => {
        setState(prev => ({ ...prev, documentId: data.id, documentName: data.filename }));
      },
    });
  }, [uploadMutation]);

  const handleResume = useCallback((doc: ApiDocument) => {
    setState(prev => ({ ...prev, documentId: doc.id, documentName: doc.filename }));
    setPendingResume(true);
  }, []);

  // Auto-detect step when resuming an existing document
  useEffect(() => {
    if (!pendingResume) return;
    // Wait for pages, questions, and tasks to load
    if (pagesQuery.isLoading || questionsQuery.isLoading || tasksQuery.isLoading) return;

    setPendingResume(false);
    const loadedPages = pagesQuery.data ?? [];
    const loadedQuestions = questionsQuery.data ?? [];
    const loadedTasks = tasksQuery.data ?? [];

    // Check for running tasks to determine correct step
    const hasRunningExtract = loadedTasks.some(t => t.task_type === 'extract' && t.status === 'running');
    const hasRunningSplit = loadedTasks.some(t => t.task_type === 'split' && t.status === 'running');

    // Warn about stale tasks
    const staleTasks = loadedTasks.filter(t => t.status === 'stale');
    if (staleTasks.length > 0) {
      toast({ title: 'Stale tasks detected', description: `${staleTasks.length} task(s) were interrupted by a server restart`, variant: 'destructive' });
    }

    if (loadedQuestions.length > 0 || hasRunningSplit) {
      setCurrentStep(3);
    } else if (loadedPages.some(p => p.status === 'extracted')) {
      setCurrentStep(3);
    } else if (hasRunningExtract || loadedPages.some(p => p.status === 'processing')) {
      setCurrentStep(2);
    } else if (loadedPages.length > 0) {
      setCurrentStep(2);
    } else {
      setCurrentStep(1);
    }

    toast({ title: 'Document resumed', description: `Loaded ${loadedPages.length} pages, ${loadedQuestions.length} questions` });
  }, [pendingResume, pagesQuery.isLoading, questionsQuery.isLoading, tasksQuery.isLoading, pagesQuery.data, questionsQuery.data, tasksQuery.data]);

  const handleExtract = useCallback(() => {
    extractAllMutation.mutate({ provider: provider || undefined, model: model || undefined });
  }, [extractAllMutation, provider, model]);

  const handleSplit = useCallback(() => {
    splitMutation.mutate(
      { provider: provider || undefined, model: model || undefined, force: questions.length > 0 },
    );
  }, [splitMutation, provider, model, questions.length]);

  const handleFixAll = useCallback(() => {
    fixAllMutation.mutate({ provider: provider || undefined, model: model || undefined });
  }, [fixAllMutation, provider, model]);

  const handleFixOne = useCallback((qId: number) => {
    fixAllMutation.mutate({ questionIds: [qId], provider: provider || undefined, model: model || undefined });
  }, [fixAllMutation, provider, model]);

  const handleTranslate = useCallback(() => {
    const successIds = questions.filter(q => q.status === 'success').map(q => q.id);
    translateAllMutation.mutate({
      questionIds: successIds,
      languages: targetLanguages,
      provider: provider || undefined,
      model: model || undefined,
    });
  }, [questions, targetLanguages, translateAllMutation, provider, model]);

  const handleToggleQuestion = useCallback((qId: number) => {
    setState(prev => ({
      ...prev,
      selectedQuestionIds: prev.selectedQuestionIds.includes(qId)
        ? prev.selectedQuestionIds.filter(id => id !== qId)
        : [...prev.selectedQuestionIds, qId],
    }));
  }, []);

  const handleSelectAll = useCallback(() => {
    const successIds = questions.filter(q => q.status === 'success').map(q => q.id);
    const allSelected = successIds.every(id => state.selectedQuestionIds.includes(id));
    setState(prev => ({ ...prev, selectedQuestionIds: allSelected ? [] : successIds }));
  }, [questions, state.selectedQuestionIds]);

  const handleReorder = useCallback((orderedIds: number[]) => {
    setState(prev => ({ ...prev, selectedQuestionIds: orderedIds }));
  }, []);

  const handleGenerate = useCallback(() => {
    // Revoke old URL if any
    if (state.finalPdfUrl) {
      URL.revokeObjectURL(state.finalPdfUrl);
      setState(prev => ({ ...prev, finalPdfUrl: null }));
    }
    generateMutation.mutate({ question_ids: state.selectedQuestionIds }, {
      onSuccess: (blob) => {
        const pdfBlob = new Blob([blob], { type: 'application/pdf' });
        const url = URL.createObjectURL(pdfBlob);
        setState(prev => ({ ...prev, finalPdfUrl: url }));
        // Auto-download
        const a = document.createElement('a');
        a.href = url;
        a.download = `${state.documentName || 'exam'}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      },
    });
  }, [generateMutation, state.selectedQuestionIds, state.finalPdfUrl, state.documentName]);

  const handleViewPdf = useCallback(() => {
    if (state.finalPdfUrl) window.open(state.finalPdfUrl, '_blank');
  }, [state.finalPdfUrl]);

  const handleDownloadPdf = useCallback(() => {
    if (state.finalPdfUrl) {
      const a = document.createElement('a');
      a.href = state.finalPdfUrl;
      a.download = `${state.documentName || 'exam'}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  }, [state.finalPdfUrl, state.documentName]);

  // Detect extraction completion: no more processing pages after extract was started
  const prevProcessingRef = useRef(false);
  useEffect(() => {
    const hasProcessing = pages.some(p => p.status === 'processing');
    if (prevProcessingRef.current && !hasProcessing && pages.length > 0) {
      const extracted = pages.filter(p => p.status === 'extracted').length;
      toast({ title: 'Extraction complete', description: `${extracted}/${pages.length} pages extracted` });
      if (state.documentId) qc.invalidateQueries({ queryKey: queryKeys.document(state.documentId) });
    }
    prevProcessingRef.current = hasProcessing;
  }, [pages]);

  // Detect split completion: task running→completed transition
  const prevSplitStatusRef = useRef<string | undefined>(undefined);
  useEffect(() => {
    const latestSplit = tasks?.filter(t => t.task_type === 'split').sort((a, b) => b.id - a.id)[0];
    const status = latestSplit?.status;
    if (prevSplitStatusRef.current === 'running' && (status === 'completed' || status === 'failed')) {
      if (status === 'completed') {
        const errors = questions.filter(q => q.status === 'error').length;
        toast({ title: 'Split complete', description: `${questions.length} questions found, ${errors} with errors` });
      } else {
        toast({ title: 'Split failed', description: latestSplit?.error_message || 'Unknown error', variant: 'destructive' });
      }
      if (state.documentId) {
        qc.invalidateQueries({ queryKey: queryKeys.document(state.documentId) });
        qc.invalidateQueries({ queryKey: queryKeys.questions(state.documentId) });
      }
    }
    prevSplitStatusRef.current = status;
  }, [tasks, questions]);

  // Detect fix completion: fixing→done transition
  const prevFixingRef = useRef(false);
  useEffect(() => {
    const hasFix = questions.some(q => q.status === 'fixing');
    if (prevFixingRef.current && !hasFix && questions.length > 0) {
      const errors = questions.filter(q => q.status === 'error').length;
      toast({ title: 'Fix complete', description: errors ? `${errors} still have errors` : 'All compiled!' });
      if (state.documentId) qc.invalidateQueries({ queryKey: queryKeys.document(state.documentId) });
    }
    prevFixingRef.current = hasFix;
  }, [questions]);

  // Cleanup blob URL on unmount
  useEffect(() => {
    return () => {
      if (state.finalPdfUrl) URL.revokeObjectURL(state.finalPdfUrl);
    };
  }, [state.finalPdfUrl]);

  const handleToggleLanguage = useCallback((lang: Language) => {
    setTargetLanguages(prev => prev.includes(lang) ? prev.filter(l => l !== lang) : [...prev, lang]);
  }, []);

  const canProceed = (step: number): boolean => {
    switch (step) {
      case 1: return !!state.documentId;
      case 2: return pages.some(p => p.status === 'extracted');
      case 3: return questions.length > 0;
      case 4: return true;
      case 5: return state.selectedQuestionIds.length > 0;
      default: return false;
    }
  };

  const extracting = !!extractTask || pages.some(p => p.status === 'processing') || extractAllMutation.isPending;
  const splitting = !!splitTask || splitMutation.isPending;
  const fixing = !!fixTask || fixAllMutation.isPending || questions.some(q => q.status === 'fixing');

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return <StepUpload state={state} pages={pages} selectedPageId={selectedPageId} onSelectPage={setSelectedPageId} onUpload={handleUpload} uploading={uploadMutation.isPending} onRename={name => setState(prev => ({ ...prev, documentName: name }))} onLanguageChange={lang => setState(prev => ({ ...prev, sourceLanguage: lang }))} existingDocuments={documentsQuery.data ?? []} onResume={handleResume} />;
      case 2:
        return <StepExtract pages={pages} selectedPageId={selectedPageId} onSelectPage={setSelectedPageId} provider={provider} model={model} onProviderChange={handleProviderChange} onModelChange={setModel} onExtract={handleExtract} extracting={extracting} />;
      case 3:
        return <StepSplit questions={questions} selectedQuestionId={selectedQuestionId} onSelectQuestion={setSelectedQuestionId} provider={provider} model={model} onProviderChange={handleProviderChange} onModelChange={setModel} onSplit={handleSplit} splitting={splitting} onFixAll={handleFixAll} onFixOne={handleFixOne} fixing={fixing} />;
      case 4:
        return <StepTranslate state={state} questions={questions} selectedQuestionId={selectedQuestionId} onSelectQuestion={setSelectedQuestionId} provider={provider} model={model} onProviderChange={handleProviderChange} onModelChange={setModel} targetLanguages={targetLanguages} onToggleLanguage={handleToggleLanguage} onTranslate={handleTranslate} translating={translateAllMutation.isPending} />;
      case 5:
        return <StepCombine state={state} questions={questions} onToggleQuestion={handleToggleQuestion} onSelectAll={handleSelectAll} onReorder={handleReorder} onGenerate={handleGenerate} generating={generateMutation.isPending} onViewPdf={handleViewPdf} onDownloadPdf={handleDownloadPdf} />;
      default:
        return null;
    }
  };

  return (
    <AppSidebarWrapper>
      <div className="flex-1 flex flex-col h-full bg-background overflow-hidden">
      {/* Header */}
      <header className="border-b border-border px-6 py-4 shrink-0">
        <h1 className="text-xl font-bold text-foreground">Question Paper Builder</h1>
        <p className="text-sm text-muted-foreground">Upload, extract, split, and combine questions into a new paper</p>
      </header>

      {/* Stepper */}
      <div className="border-b border-border px-6 py-3 shrink-0 overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max">
          {steps.map((step, idx) => {
            const StepIcon = step.icon;
            const isActive = currentStep === step.id;
            const isCompleted = currentStep > step.id;
            const isClickable = step.id <= currentStep || canProceed(step.id - 1);

            return (
              <React.Fragment key={step.id}>
                {idx > 0 && <div className={cn("h-px w-8 mx-1", isCompleted ? "bg-primary" : "bg-border")} />}
                <button
                  onClick={() => isClickable && setCurrentStep(step.id)}
                  disabled={!isClickable}
                  className={cn(
                    "flex items-center gap-2 px-3 py-2 rounded-lg transition-all text-sm whitespace-nowrap",
                    isActive && "bg-primary text-primary-foreground shadow-sm",
                    isCompleted && !isActive && "text-primary",
                    !isActive && !isCompleted && "text-muted-foreground",
                    isClickable && !isActive && "hover:bg-muted cursor-pointer",
                    !isClickable && "opacity-50 cursor-not-allowed"
                  )}
                >
                  <div className={cn(
                    "w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0",
                    isActive && "bg-primary-foreground/20",
                    isCompleted && !isActive && "bg-primary/10",
                    !isActive && !isCompleted && "bg-muted"
                  )}>
                    {isCompleted && !isActive ? <Check className="w-4 h-4" /> : <StepIcon className="w-3.5 h-3.5" />}
                  </div>
                  <div className="text-left hidden lg:block">
                    <p className="font-medium leading-none">{step.label}</p>
                    {step.optional && <span className="text-[10px] opacity-70">optional</span>}
                  </div>
                </button>
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 min-h-0 flex">
        {/* Main content */}
        <div className="flex-1 min-w-0 overflow-auto">
          <div className="h-full max-w-6xl mx-auto p-6 flex flex-col">
            <div className="mb-4 shrink-0">
              <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
                {React.createElement(steps[currentStep - 1].icon, { className: 'w-5 h-5 text-primary' })}
                {steps[currentStep - 1].label}
                {steps[currentStep - 1].optional && <Badge variant="outline" className="text-xs">Optional</Badge>}
              </h2>
              <p className="text-sm text-muted-foreground">{steps[currentStep - 1].description}</p>
            </div>
            <div className="flex-1 min-h-0">
              {renderStep()}
            </div>
          </div>
        </div>
        {/* Cost panel — visible once document is loaded */}
        {state.documentId && (
          <CostPanel document={documentQuery.data} isLoading={documentQuery.isLoading} />
        )}
      </div>

      {/* Footer nav */}
      <div className="border-t border-border px-6 py-3 flex items-center justify-between shrink-0">
        <Button variant="outline" onClick={() => setCurrentStep(prev => Math.max(1, prev - 1))} disabled={currentStep === 1}>
          <ChevronLeft className="w-4 h-4 mr-1" /> Previous
        </Button>
        <span className="text-xs text-muted-foreground">Step {currentStep} of {steps.length}</span>
        {currentStep < steps.length ? (
          <Button onClick={() => setCurrentStep(prev => Math.min(steps.length, prev + 1))} disabled={!canProceed(currentStep) && !steps[currentStep - 1].optional}>
            {steps[currentStep]?.optional ? 'Skip' : 'Next'} <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        ) : <div />}
      </div>

      {/* Preview Dialog */}
      <Dialog open={!!previewQuestion} onOpenChange={() => setPreviewQuestion(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Question {previewQuestion?.questionNumber} Preview</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="aspect-[3/4] max-h-[400px] rounded-lg bg-muted/50 border border-border flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <FileText className="w-12 h-12 mx-auto mb-2" />
                <p className="text-sm">Rendered preview would appear here</p>
              </div>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">Typst Source</Label>
              <pre className="text-xs font-mono bg-muted/50 p-3 rounded-lg overflow-x-auto max-h-48 scrollbar-thin">
                {previewQuestion?.typstCode}
              </pre>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      </div>
    </AppSidebarWrapper>
  );
};

export default QuestionPaperBuilder;
