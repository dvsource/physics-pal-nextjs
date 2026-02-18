"use client";

import React, { useState } from 'react';
import { Plus, FileText, Trash2, Download, Eye, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { toast } from '@/hooks/use-toast';
import { AppSidebarWrapper } from '@/components/app-sidebar-wrapper';

interface QuestionPaper {
  id: string;
  title: string;
  subject: string;
  duration: string;
  totalMarks: number;
  sections: { name: string; questionCount: number; marks: number }[];
  createdAt: string;
  status: 'draft' | 'finalized';
}

const samplePapers: QuestionPaper[] = [
  {
    id: '1',
    title: 'Term Test 1 – Mechanics',
    subject: 'Physics',
    duration: '2 hours',
    totalMarks: 100,
    sections: [
      { name: 'MCQ', questionCount: 20, marks: 40 },
      { name: 'Structured', questionCount: 5, marks: 40 },
      { name: 'Essay', questionCount: 1, marks: 20 },
    ],
    createdAt: '2026-02-10',
    status: 'finalized',
  },
  {
    id: '2',
    title: 'Mid-Term – Waves & Optics',
    subject: 'Physics',
    duration: '1.5 hours',
    totalMarks: 75,
    sections: [
      { name: 'MCQ', questionCount: 15, marks: 30 },
      { name: 'Structured', questionCount: 4, marks: 30 },
      { name: 'Short Answer', questionCount: 5, marks: 15 },
    ],
    createdAt: '2026-02-05',
    status: 'draft',
  },
];

export default function QuestionPapersPage() {
  const [papers, setPapers] = useState<QuestionPaper[]>(samplePapers);
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState('2 hours');

  const handleCreate = () => {
    const newPaper: QuestionPaper = {
      id: Date.now().toString(),
      title: title || 'Untitled Paper',
      subject: 'Physics',
      duration,
      totalMarks: 100,
      sections: [{ name: 'MCQ', questionCount: 20, marks: 40 }, { name: 'Structured', questionCount: 5, marks: 60 }],
      createdAt: new Date().toISOString().split('T')[0],
      status: 'draft',
    };
    setPapers(prev => [newPaper, ...prev]);
    setCreateOpen(false);
    setTitle('');
    toast({ title: 'Question paper created' });
  };

  const handleDelete = (id: string) => {
    setPapers(prev => prev.filter(p => p.id !== id));
    toast({ title: 'Paper deleted' });
  };

  return (
    <AppSidebarWrapper>
      <div className="flex-1 flex flex-col h-full bg-background">
        <header className="border-b border-border px-6 py-4 flex items-center justify-between shrink-0">
          <div>
            <h1 className="text-xl font-bold text-foreground">Question Paper Creator</h1>
            <p className="text-sm text-muted-foreground">Create and manage examination papers</p>
          </div>
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="w-4 h-4 mr-2" /> New Paper
          </Button>
        </header>

        <ScrollArea className="flex-1 p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 max-w-7xl">
            {papers.map(paper => (
              <Card key={paper.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-base">{paper.title}</CardTitle>
                      <CardDescription className="mt-1 flex items-center gap-2 text-xs">
                        <Clock className="w-3 h-3" /> {paper.duration} · {paper.totalMarks} marks
                      </CardDescription>
                    </div>
                    <Badge className={paper.status === 'finalized' ? 'bg-accent/20 text-accent border-0' : 'bg-muted text-muted-foreground border-0'}>
                      {paper.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-1.5 mb-4">
                    {paper.sections.map((s, i) => (
                      <div key={i} className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{s.name}</span>
                        <span className="text-xs font-mono">{s.questionCount} Q · {s.marks} marks</span>
                      </div>
                    ))}
                  </div>
                  <Separator className="mb-3" />
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8"><Eye className="w-3.5 h-3.5" /></Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8"><Download className="w-3.5 h-3.5" /></Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(paper.id)}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>

        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>New Question Paper</DialogTitle></DialogHeader>
            <div className="grid gap-4 py-2">
              <div><Label>Title</Label><Input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Term Test 2 – Electricity" /></div>
              <div><Label>Duration</Label><Input value={duration} onChange={e => setDuration(e.target.value)} placeholder="e.g. 2 hours" /></div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
              <Button onClick={handleCreate}>Create</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AppSidebarWrapper>
  );
}
