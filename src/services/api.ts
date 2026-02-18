import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 120_000,
});

// ─── Response Types ──────────────────────────────────────────────────────────

export interface CostBreakdownEntry {
  provider: string;
  model: string;
  input_tokens: number;
  output_tokens: number;
  cost_usd: number;
}

export type CostBreakdown = Partial<Record<'extraction' | 'splitter' | 'fixer' | 'translation', CostBreakdownEntry>>;

export interface ApiDocument {
  id: number;
  filename: string;
  subject: string;
  exam_type: string;
  year: number | null;
  total_pages: number | null;
  file_hash: string | null;
  pdf_path: string | null;
  created_at: string;
  pages_extracted: number;
  pages_failed: number;
  pages_pending: number;
  pages_processing: number;
  total_input_tokens: number;
  total_output_tokens: number;
  total_cost_usd: number | null;
  cost_breakdown: CostBreakdown | null;
  already_existed?: boolean;
}

export interface ApiPageSummary {
  id: number;
  document_id: number;
  page_number: number;
  status: string;
  created_at: string;
}

export interface ApiPageDetail extends ApiPageSummary {
  typst_code_direct: string | null;
  raw_response_typst: Record<string, unknown> | null;
}

export interface ApiQuestionSummary {
  id: number;
  document_id: number;
  question_number: string | null;
  section: string | null;
  page_numbers: number[] | null;
  marks: number | null;
  topic: string | null;
  difficulty: string | null;
  compilation_error: boolean;
  error_messages: string[] | null;
  is_fixing: boolean;
  created_at: string;
}

export interface ApiQuestionDetail extends ApiQuestionSummary {
  typst_code_direct: string | null;
  typst_code_final: string | null;
  translations: ApiTranslation[];
}

export interface ApiTranslation {
  id: number;
  question_id: number;
  language: string;
  typst_code: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface ApiAsyncOperation {
  status: string;
  document_id: number;
  pages_queued: number;
  message: string;
  task_id?: number;
  task_type?: string;
  total_items?: number;
  completed_items?: number;
  failed_items?: number;
}

export interface ApiBackgroundTask {
  id: number;
  document_id: number;
  task_type: 'extract' | 'split' | 'fix';
  status: 'running' | 'completed' | 'failed' | 'stale';
  total_items: number;
  completed_items: number;
  failed_items: number;
  item_ids: number[] | null;
  error_message: string | null;
  created_at: string;
  updated_at: string;
}

export interface ApiProvider {
  name: string;
  display_name: string;
  supports_pdf: boolean;
  supports_structured: boolean;
  configured: boolean;
  suggested_models: string[];
}

// ─── Request Types ───────────────────────────────────────────────────────────

interface AIOptions {
  provider?: string;
  model?: string;
}

interface UploadMeta {
  filename?: string;
  year?: number;
  subject?: string;
  exam_type?: string;
}

// ─── API Functions ───────────────────────────────────────────────────────────

// Documents
export async function listDocuments() {
  const { data } = await api.get<ApiDocument[]>('/documents/');
  return data;
}

export async function uploadDocument(file: File, meta: UploadMeta = {}) {
  const form = new FormData();
  form.append('file', file);
  if (meta.filename) form.append('filename', meta.filename);
  if (meta.year != null) form.append('year', String(meta.year));
  if (meta.subject) form.append('subject', meta.subject);
  if (meta.exam_type) form.append('exam_type', meta.exam_type);
  const { data } = await api.post<ApiDocument>('/documents/upload', form);
  return data;
}

export async function getDocument(docId: number) {
  const { data } = await api.get<ApiDocument>(`/documents/${docId}`);
  return data;
}

export async function patchDocument(docId: number, patch: Partial<UploadMeta>) {
  const { data } = await api.patch<ApiDocument>(`/documents/${docId}`, patch);
  return data;
}

// Pages
export async function listPages(documentId: number) {
  const { data } = await api.get<ApiPageSummary[]>('/pages/', { params: { document_id: documentId } });
  return data;
}

export async function getPage(pageId: number) {
  const { data } = await api.get<ApiPageDetail>(`/pages/${pageId}`);
  return data;
}

export function getPageThumbnailUrl(pageId: number, dpi = 150) {
  return `/api/pages/${pageId}/thumbnail?dpi=${dpi}`;
}

export async function extractPage(pageId: number, opts: AIOptions & { force?: boolean } = {}) {
  const { data } = await api.post<ApiPageDetail>(`/pages/${pageId}/extract`, opts);
  return data;
}

export async function extractAllPages(docId: number, opts: AIOptions & { force?: boolean } = {}) {
  const resp = await api.post<ApiAsyncOperation | ApiAsyncOperation>(`/documents/${docId}/extract-all`, opts);
  return { data: resp.data, status: resp.status };
}

// Questions
export async function listQuestions(documentId: number) {
  const { data } = await api.get<ApiQuestionSummary[]>('/questions/', { params: { document_id: documentId } });
  return data;
}

export async function getQuestion(questionId: number) {
  const { data } = await api.get<ApiQuestionDetail>(`/questions/${questionId}`);
  return data;
}

export function getQuestionPreviewUrl(questionId: number) {
  return `/api/questions/${questionId}/preview`;
}

export async function compileQuestion(questionId: number) {
  const { data } = await api.post<ApiQuestionDetail>(`/questions/${questionId}/compile`);
  return data;
}

export async function fixQuestion(questionId: number, opts: AIOptions & { max_retries?: number } = {}) {
  const { data } = await api.post<ApiQuestionDetail>(`/questions/${questionId}/fix`, opts);
  return data;
}

export async function patchQuestion(questionId: number, patch: { typst_code_direct?: string; section?: string; marks?: number }) {
  const { data } = await api.patch<ApiQuestionDetail>(`/questions/${questionId}`, patch);
  return data;
}

export async function translateQuestion(questionId: number, body: { language: string } & AIOptions) {
  const { data } = await api.post<ApiTranslation>(`/questions/${questionId}/translate`, body);
  return data;
}

// Documents - fix-all
export async function fixAllQuestions(docId: number, opts: { question_ids?: number[]; provider?: string; model?: string } = {}) {
  const resp = await api.post<ApiQuestionSummary[] | ApiAsyncOperation>(`/documents/${docId}/fix-all`, opts);
  return { data: resp.data, status: resp.status };
}

// Documents - split & generate
export async function splitDocument(docId: number, opts: AIOptions & { force?: boolean } = {}) {
  const resp = await api.post<ApiQuestionSummary[] | ApiAsyncOperation>(`/documents/${docId}/split`, opts);
  return { data: resp.data, status: resp.status };
}

export async function generatePdf(docId: number, body: { question_ids?: number[]; section?: string; language?: string } = {}) {
  try {
    const { data } = await api.post<Blob>(`/documents/${docId}/generate`, body, { responseType: 'blob' });
    return data;
  } catch (err) {
    // When responseType is 'blob', error response data is a Blob — parse it to get the message
    if (axios.isAxiosError(err) && err.response?.data instanceof Blob) {
      const text = await err.response.data.text();
      try {
        const json = JSON.parse(text);
        throw new Error(json.message || json.status || 'PDF generation failed');
      } catch (parseErr) {
        if (parseErr instanceof SyntaxError) throw new Error(text || 'PDF generation failed');
        throw parseErr;
      }
    }
    throw err;
  }
}

// Providers
export async function listProviders() {
  const { data } = await api.get<ApiProvider[]>('/providers/');
  return data;
}

// Tasks
export async function listTasks(documentId: number) {
  const { data } = await api.get<ApiBackgroundTask[]>('/tasks/', { params: { document_id: documentId } });
  return data;
}

export async function getTask(taskId: number) {
  const { data } = await api.get<ApiBackgroundTask>(`/tasks/${taskId}`);
  return data;
}

export default api;
