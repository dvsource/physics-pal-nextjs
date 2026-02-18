"use client";

import React, { useState } from 'react';
import { Plus, BookOpen, Calendar, Clock, FileText, Trash2, Edit, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from '@/hooks/use-toast';
import { AppSidebarWrapper } from '@/components/app-sidebar-wrapper';

interface LessonPlan {
  id: string;
  title: string;
  subject: string;
  grade: string;
  duration: string;
  date: string;
  objectives: string;
  materials: string;
  activities: string;
  assessment: string;
  status: 'draft' | 'ready' | 'completed';
}

const samplePlans: LessonPlan[] = [
  {
    id: '1',
    title: 'Newton\'s Laws of Motion',
    subject: 'Physics',
    grade: 'A-Level',
    duration: '80 min',
    date: '2026-02-18',
    objectives: 'Students will be able to state and apply Newton\'s three laws of motion to real-world scenarios.',
    materials: 'Whiteboard, force diagrams, lab equipment for friction experiment',
    activities: '1. Warm-up: Real-world force examples\n2. Lecture: Newton\'s 3 Laws\n3. Group activity: Force diagrams\n4. Lab: Friction on inclined plane',
    assessment: 'Exit ticket: 3 MCQ + 1 short answer on force diagrams',
    status: 'ready',
  },
  {
    id: '2',
    title: 'Wave Properties & Behaviour',
    subject: 'Physics',
    grade: 'A-Level',
    duration: '80 min',
    date: '2026-02-20',
    objectives: 'Describe reflection, refraction, diffraction, and interference of waves.',
    materials: 'Ripple tank, laser kit, slinkies',
    activities: '1. Demo: Ripple tank\n2. Theory: Wave properties\n3. Practical: Laser diffraction\n4. Problem set',
    assessment: 'Worksheet on wave calculations',
    status: 'draft',
  },
];

export default function LessonPlansPage() {
  const [plans, setPlans] = useState<LessonPlan[]>(samplePlans);
  const [createOpen, setCreateOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<LessonPlan | null>(null);
  const [form, setForm] = useState({
    title: '', subject: 'Physics', grade: 'A-Level', duration: '80 min',
    date: '', objectives: '', materials: '', activities: '', assessment: '',
  });

  const resetForm = () => setForm({
    title: '', subject: 'Physics', grade: 'A-Level', duration: '80 min',
    date: '', objectives: '', materials: '', activities: '', assessment: '',
  });

  const handleCreate = () => {
    const newPlan: LessonPlan = {
      id: Date.now().toString(),
      ...form,
      status: 'draft',
    };
    setPlans(prev => [newPlan, ...prev]);
    setCreateOpen(false);
    resetForm();
    toast({ title: 'Lesson plan created', description: form.title });
  };

  const handleDelete = (id: string) => {
    setPlans(prev => prev.filter(p => p.id !== id));
    toast({ title: 'Plan deleted' });
  };

  const handleDuplicate = (plan: LessonPlan) => {
    const dup: LessonPlan = { ...plan, id: Date.now().toString(), title: `${plan.title} (Copy)`, status: 'draft' };
    setPlans(prev => [dup, ...prev]);
    toast({ title: 'Plan duplicated' });
  };

  const statusColor = (s: string) => {
    if (s === 'ready') return 'bg-accent/20 text-accent border-0';
    if (s === 'completed') return 'bg-primary/20 text-primary border-0';
    return 'bg-muted text-muted-foreground border-0';
  };

  return (
    <AppSidebarWrapper>
      <div className="flex-1 flex flex-col h-full bg-background">
        <header className="border-b border-border px-6 py-4 flex items-center justify-between shrink-0">
          <div>
            <h1 className="text-xl font-bold text-foreground">Lesson Plan Creator</h1>
            <p className="text-sm text-muted-foreground">Plan and organize your lessons</p>
          </div>
          <Button onClick={() => { resetForm(); setCreateOpen(true); }}>
            <Plus className="w-4 h-4 mr-2" /> New Plan
          </Button>
        </header>

        <ScrollArea className="flex-1 p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 max-w-7xl">
            {plans.map(plan => (
              <Card key={plan.id} className="group hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-base truncate">{plan.title}</CardTitle>
                      <CardDescription className="mt-1 flex items-center gap-2 text-xs">
                        <Calendar className="w-3 h-3" /> {plan.date}
                        <Clock className="w-3 h-3 ml-1" /> {plan.duration}
                      </CardDescription>
                    </div>
                    <Badge className={statusColor(plan.status)}>{plan.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{plan.objectives}</p>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setForm(plan); setEditingPlan(plan); setCreateOpen(true); }}>
                      <Edit className="w-3.5 h-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDuplicate(plan)}>
                      <Copy className="w-3.5 h-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(plan.id)}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>

        <Dialog open={createOpen} onOpenChange={(o) => { setCreateOpen(o); if (!o) { setEditingPlan(null); resetForm(); } }}>
          <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingPlan ? 'Edit Lesson Plan' : 'New Lesson Plan'}</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-2">
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Title</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Lesson title" /></div>
                <div><Label>Date</Label><Input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} /></div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div><Label>Subject</Label><Input value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} /></div>
                <div><Label>Grade</Label><Input value={form.grade} onChange={e => setForm(f => ({ ...f, grade: e.target.value }))} /></div>
                <div><Label>Duration</Label><Input value={form.duration} onChange={e => setForm(f => ({ ...f, duration: e.target.value }))} /></div>
              </div>
              <div><Label>Learning Objectives</Label><Textarea value={form.objectives} onChange={e => setForm(f => ({ ...f, objectives: e.target.value }))} rows={2} /></div>
              <div><Label>Materials</Label><Textarea value={form.materials} onChange={e => setForm(f => ({ ...f, materials: e.target.value }))} rows={2} /></div>
              <div><Label>Activities</Label><Textarea value={form.activities} onChange={e => setForm(f => ({ ...f, activities: e.target.value }))} rows={3} /></div>
              <div><Label>Assessment</Label><Textarea value={form.assessment} onChange={e => setForm(f => ({ ...f, assessment: e.target.value }))} rows={2} /></div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
              <Button onClick={handleCreate}>{editingPlan ? 'Save Changes' : 'Create Plan'}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AppSidebarWrapper>
  );
}
