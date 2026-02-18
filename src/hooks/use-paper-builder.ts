"use client";

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from '@/hooks/use-toast';
import {
  listDocuments,
  getDocument,
  listProviders,
  listPages,
  listQuestions,
  listTasks,
  getPage,
  getQuestion,
  uploadDocument,
  extractAllPages,
  splitDocument,
  fixAllQuestions,
  translateQuestion,
  generatePdf,
  getPageThumbnailUrl,
  type ApiDocument,
  type ApiPageSummary,
  type ApiQuestionSummary,
  type ApiQuestionDetail,
  type ApiProvider,
  type ApiBackgroundTask,
} from '@/services/api';

// ─── Types ───────────────────────────────────────────────────────────────────

export type Language = 'English' | 'Sinhala' | 'Tamil';
export type QuestionStatus = 'success' | 'error' | 'pending' | 'fixing';

export interface PageThumbnail {
  id: number;
  pageNumber: number;
  thumbnailUrl: string;
  status: string;
}

export interface ExtractedQuestion {
  id: number;
  pageNumbers: number[];
  questionNumber: string;
  typstCode: string;
  status: QuestionStatus;
  errorMessage?: string;
  previewUrl?: string;
  translations?: Partial<Record<Language, string>>;
}

// ─── Query Keys ──────────────────────────────────────────────────────────────

export const queryKeys = {
  documents: ['documents'] as const,
  document: (docId: number) => ['document', docId] as const,
  providers: ['providers'] as const,
  pages: (docId: number) => ['pages', docId] as const,
  page: (pageId: number) => ['page', pageId] as const,
  questions: (docId: number) => ['questions', docId] as const,
  question: (qId: number) => ['question', qId] as const,
  tasks: (docId: number) => ['tasks', docId] as const,
};

// ─── Mappers ─────────────────────────────────────────────────────────────────

export function mapPage(p: ApiPageSummary): PageThumbnail {
  return {
    id: p.id,
    pageNumber: p.page_number,
    thumbnailUrl: getPageThumbnailUrl(p.id),
    status: p.status,
  };
}

export function mapQuestion(q: ApiQuestionSummary): ExtractedQuestion {
  return {
    id: q.id,
    pageNumbers: q.page_numbers ?? [],
    questionNumber: q.question_number ?? '',
    typstCode: '',
    status: q.is_fixing ? 'fixing' : q.compilation_error ? 'error' : 'success',
    errorMessage: q.error_messages?.join('\n'),
  };
}

export function mapQuestionDetail(q: ApiQuestionDetail): ExtractedQuestion {
  const translations: Partial<Record<Language, string>> = {};
  for (const t of q.translations ?? []) {
    translations[t.language as Language] = t.typst_code;
  }
  return {
    id: q.id,
    pageNumbers: q.page_numbers ?? [],
    questionNumber: q.question_number ?? '',
    typstCode: q.typst_code_final || q.typst_code_direct || '',
    status: q.compilation_error ? 'error' : 'success',
    errorMessage: q.error_messages?.join('\n'),
    translations: Object.keys(translations).length > 0 ? translations : undefined,
  };
}

// ─── Queries ─────────────────────────────────────────────────────────────────

export function useDocuments() {
  return useQuery<ApiDocument[]>({
    queryKey: queryKeys.documents,
    queryFn: listDocuments,
  });
}

export function useProviders() {
  return useQuery<ApiProvider[]>({
    queryKey: queryKeys.providers,
    queryFn: listProviders,
    staleTime: 5 * 60 * 1000,
  });
}

export function useDocument(documentId: number | null, isOperationActive = false) {
  return useQuery({
    queryKey: queryKeys.document(documentId!),
    queryFn: () => getDocument(documentId!),
    enabled: documentId != null,
    staleTime: 10_000,
    refetchInterval: isOperationActive ? 5000 : false,
  });
}

export function usePages(documentId: number | null) {
  return useQuery({
    queryKey: queryKeys.pages(documentId!),
    queryFn: () => listPages(documentId!),
    enabled: documentId != null,
    refetchInterval: (query) => {
      const pages = query.state.data;
      if (pages?.some(p => p.status === 'processing')) return 3000;
      return false;
    },
  });
}

export function useQuestions(documentId: number | null, pollWhileSplitting = false) {
  return useQuery({
    queryKey: queryKeys.questions(documentId!),
    queryFn: () => listQuestions(documentId!),
    enabled: documentId != null,
    refetchInterval: (query) => {
      if (pollWhileSplitting) return 3000;
      if (query.state.data?.some(q => q.is_fixing)) return 3000;
      return false;
    },
  });
}

export function usePageDetail(pageId: number | null) {
  return useQuery({
    queryKey: queryKeys.page(pageId!),
    queryFn: () => getPage(pageId!),
    enabled: pageId != null,
  });
}

export function useQuestionDetail(questionId: number | null) {
  return useQuery({
    queryKey: queryKeys.question(questionId!),
    queryFn: () => getQuestion(questionId!),
    enabled: questionId != null,
  });
}

export function useDocumentTasks(documentId: number | null) {
  return useQuery({
    queryKey: queryKeys.tasks(documentId!),
    queryFn: () => listTasks(documentId!),
    enabled: documentId != null,
    refetchInterval: (query) => {
      if (query.state.data?.some(t => t.status === 'running')) return 3000;
      return false;
    },
  });
}

export function getRunningTask(tasks: ApiBackgroundTask[] | undefined, taskType: string): ApiBackgroundTask | undefined {
  return tasks?.find(t => t.task_type === taskType && t.status === 'running');
}

// ─── Mutations ───────────────────────────────────────────────────────────────

export function useUploadDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ file, meta }: { file: File; meta?: { filename?: string; year?: number; subject?: string; exam_type?: string } }) =>
      uploadDocument(file, meta),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: queryKeys.pages(data.id) });
      toast({
        title: data.already_existed ? 'Document already exists' : 'PDF uploaded',
        description: `${data.total_pages} pages detected`,
      });
    },
    onError: (err: Error) => {
      toast({ title: 'Upload failed', description: err.message, variant: 'destructive' });
    },
  });
}

export function useExtractAllPages(documentId: number | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ provider, model, force }: { provider?: string; model?: string; force?: boolean }) => {
      return extractAllPages(documentId!, { provider, model, force });
    },
    onSuccess: ({ data, status }) => {
      qc.invalidateQueries({ queryKey: queryKeys.pages(documentId!) });
      if (documentId != null) qc.invalidateQueries({ queryKey: queryKeys.tasks(documentId) });
      if (status === 200) {
        toast({ title: 'All pages already extracted' });
      } else {
        toast({ title: 'Extraction started', description: data.message });
      }
    },
    onError: (err: Error) => {
      qc.invalidateQueries({ queryKey: queryKeys.pages(documentId!) });
      toast({ title: 'Extraction failed', description: err.message, variant: 'destructive' });
    },
  });
}

export function useSplitDocument(documentId: number | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ provider, model, force }: { provider?: string; model?: string; force?: boolean }) =>
      splitDocument(documentId!, { provider, model, force }),
    onSuccess: ({ data, status }) => {
      qc.invalidateQueries({ queryKey: queryKeys.questions(documentId!) });
      if (documentId != null) qc.invalidateQueries({ queryKey: queryKeys.tasks(documentId) });
      if (status === 200) {
        // Already had questions, returned them directly
        const questions = data as ApiQuestionSummary[];
        const errors = questions.filter(q => q.compilation_error).length;
        toast({ title: 'Split complete', description: `${questions.length} questions found, ${errors} with errors` });
      } else {
        // 202 — started in background
        toast({ title: 'Split started', description: (data as { message: string }).message });
      }
    },
    onError: (err: Error) => {
      toast({ title: 'Split failed', description: err.message, variant: 'destructive' });
    },
  });
}

export function useFixAllQuestions(documentId: number | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ questionIds, provider, model }: { questionIds?: number[]; provider?: string; model?: string }) =>
      fixAllQuestions(documentId!, { question_ids: questionIds, provider, model }),
    onSuccess: ({ data, status }) => {
      qc.invalidateQueries({ queryKey: queryKeys.questions(documentId!) });
      if (documentId != null) qc.invalidateQueries({ queryKey: queryKeys.tasks(documentId) });
      if (status === 200) {
        toast({ title: 'No questions need fixing' });
      } else {
        toast({ title: 'Fix started', description: (data as { message: string }).message });
      }
    },
    onError: (err: Error) => {
      toast({ title: 'Fix failed', description: err.message, variant: 'destructive' });
    },
  });
}

export function useTranslateAllQuestions(documentId: number | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ questionIds, languages, provider, model }: { questionIds: number[]; languages: string[]; provider?: string; model?: string }) => {
      const results = [];
      for (const qid of questionIds) {
        for (const language of languages) {
          const result = await translateQuestion(qid, { language, provider, model });
          results.push(result);
        }
        qc.invalidateQueries({ queryKey: queryKeys.question(qid) });
      }
      return results;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.questions(documentId!) });
      if (documentId != null) qc.invalidateQueries({ queryKey: queryKeys.document(documentId) });
      toast({ title: 'Translation complete' });
    },
    onError: (err: Error) => {
      toast({ title: 'Translation failed', description: err.message, variant: 'destructive' });
    },
  });
}

export function useGeneratePdf(documentId: number | null) {
  return useMutation({
    mutationFn: (body: { question_ids?: number[]; section?: string; language?: string }) =>
      generatePdf(documentId!, body),
    onSuccess: () => {
      toast({ title: 'PDF generated successfully!' });
    },
    onError: (err: Error) => {
      toast({ title: 'PDF generation failed', description: err.message, variant: 'destructive' });
    },
  });
}
