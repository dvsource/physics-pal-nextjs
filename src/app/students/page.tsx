"use client";

import React, { useState } from 'react';
import { Plus, TrendingUp, Award, ChevronRight, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
  ResponsiveContainer, BarChart, Bar,
} from 'recharts';
import { AppSidebarWrapper } from '@/components/app-sidebar-wrapper';

interface TermResult {
  term: string;
  score: number;
  total: number;
  grade: string;
}

interface Student {
  id: string;
  name: string;
  className: string;
  phone: string;
  overallAvg: number;
  results: TermResult[];
  attendance: number;
}

const sampleStudents: Student[] = [
  {
    id: '1', name: 'Kavindu Perera', className: '13A', phone: '077-1234567', overallAvg: 78, attendance: 92,
    results: [
      { term: 'Term 1', score: 72, total: 100, grade: 'B' },
      { term: 'Term 2', score: 78, total: 100, grade: 'B+' },
      { term: 'Term 3', score: 85, total: 100, grade: 'A' },
      { term: 'Mock', score: 80, total: 100, grade: 'A-' },
    ],
  },
  {
    id: '2', name: 'Nethmi Silva', className: '13A', phone: '077-2345678', overallAvg: 91, attendance: 98,
    results: [
      { term: 'Term 1', score: 88, total: 100, grade: 'A' },
      { term: 'Term 2', score: 90, total: 100, grade: 'A' },
      { term: 'Term 3', score: 93, total: 100, grade: 'A+' },
      { term: 'Mock', score: 95, total: 100, grade: 'A+' },
    ],
  },
  {
    id: '3', name: 'Dineth Fernando', className: '12B', phone: '077-3456789', overallAvg: 65, attendance: 85,
    results: [
      { term: 'Term 1', score: 58, total: 100, grade: 'C+' },
      { term: 'Term 2', score: 62, total: 100, grade: 'B-' },
      { term: 'Term 3', score: 70, total: 100, grade: 'B' },
      { term: 'Mock', score: 72, total: 100, grade: 'B' },
    ],
  },
  {
    id: '4', name: 'Sachini Jayawardena', className: '13B', phone: '077-4567890', overallAvg: 83, attendance: 90,
    results: [
      { term: 'Term 1', score: 80, total: 100, grade: 'A-' },
      { term: 'Term 2', score: 82, total: 100, grade: 'A-' },
      { term: 'Term 3', score: 85, total: 100, grade: 'A' },
      { term: 'Mock', score: 86, total: 100, grade: 'A' },
    ],
  },
  {
    id: '5', name: 'Tharindu Bandara', className: '12A', phone: '077-5678901', overallAvg: 55, attendance: 78,
    results: [
      { term: 'Term 1', score: 48, total: 100, grade: 'C' },
      { term: 'Term 2', score: 52, total: 100, grade: 'C+' },
      { term: 'Term 3', score: 60, total: 100, grade: 'B-' },
      { term: 'Mock', score: 62, total: 100, grade: 'B-' },
    ],
  },
];

const gradeColor = (avg: number) => {
  if (avg >= 85) return 'text-accent';
  if (avg >= 70) return 'text-primary';
  if (avg >= 55) return 'text-[hsl(var(--topic-thermal))]';
  return 'text-destructive';
};

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>(sampleStudents);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ name: '', className: '', phone: '' });

  const handleAdd = () => {
    const newStudent: Student = {
      id: Date.now().toString(), name: form.name, className: form.className,
      phone: form.phone, overallAvg: 0, attendance: 100, results: [],
    };
    setStudents(prev => [newStudent, ...prev]);
    setAddOpen(false);
    setForm({ name: '', className: '', phone: '' });
    toast({ title: 'Student added' });
  };

  if (selectedStudent) {
    const chartData = selectedStudent.results.map(r => ({ name: r.term, Score: r.score }));

    return (
      <AppSidebarWrapper>
        <div className="flex-1 flex flex-col h-full bg-background">
          <header className="border-b border-border px-6 py-4 flex items-center gap-4 shrink-0">
            <Button variant="ghost" size="icon" onClick={() => setSelectedStudent(null)}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-xl font-bold text-foreground">{selectedStudent.name}</h1>
              <p className="text-sm text-muted-foreground">Class {selectedStudent.className} · {selectedStudent.phone}</p>
            </div>
          </header>

          <ScrollArea className="flex-1 p-6">
            <div className="max-w-5xl space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <Card>
                  <CardContent className="pt-6 text-center">
                    <p className="text-sm text-muted-foreground">Overall Average</p>
                    <p className={cn("text-3xl font-bold mt-1", gradeColor(selectedStudent.overallAvg))}>{selectedStudent.overallAvg}%</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6 text-center">
                    <p className="text-sm text-muted-foreground">Attendance</p>
                    <p className="text-3xl font-bold mt-1 text-foreground">{selectedStudent.attendance}%</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6 text-center">
                    <p className="text-sm text-muted-foreground">Latest Grade</p>
                    <p className="text-3xl font-bold mt-1 text-primary">
                      {selectedStudent.results.length > 0 ? selectedStudent.results[selectedStudent.results.length - 1].grade : '—'}
                    </p>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2"><TrendingUp className="w-4 h-4" /> Progress Over Terms</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[280px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                        <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                        <RechartsTooltip
                          contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: 8, color: 'hsl(var(--foreground))' }}
                        />
                        <Line type="monotone" dataKey="Score" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={{ r: 5, fill: 'hsl(var(--primary))' }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2"><Award className="w-4 h-4" /> Term Results</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {selectedStudent.results.map((r, i) => (
                      <div key={i} className="flex items-center justify-between py-2">
                        <span className="text-sm font-medium">{r.term}</span>
                        <div className="flex items-center gap-4">
                          <Progress value={r.score} className="w-32 h-2" />
                          <span className="text-sm font-mono w-12 text-right">{r.score}%</span>
                          <Badge className={cn(
                            "border-0 w-10 justify-center",
                            r.score >= 85 ? 'bg-accent/20 text-accent' : r.score >= 70 ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'
                          )}>
                            {r.grade}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </ScrollArea>
        </div>
      </AppSidebarWrapper>
    );
  }

  const classData = ['12A', '12B', '13A', '13B'].map(cls => {
    const classStudents = students.filter(s => s.className === cls);
    const avg = classStudents.length > 0 ? Math.round(classStudents.reduce((sum, s) => sum + s.overallAvg, 0) / classStudents.length) : 0;
    return { name: cls, Average: avg };
  });

  return (
    <AppSidebarWrapper>
      <div className="flex-1 flex flex-col h-full bg-background">
        <header className="border-b border-border px-6 py-4 flex items-center justify-between shrink-0">
          <div>
            <h1 className="text-xl font-bold text-foreground">Student Management</h1>
            <p className="text-sm text-muted-foreground">{students.length} students · Progress tracking & reports</p>
          </div>
          <Button onClick={() => setAddOpen(true)}>
            <Plus className="w-4 h-4 mr-2" /> Add Student
          </Button>
        </header>

        <ScrollArea className="flex-1 p-6">
          <div className="max-w-7xl space-y-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Class Averages</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={classData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                      <RechartsTooltip
                        contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: 8, color: 'hsl(var(--foreground))' }}
                      />
                      <Bar dataKey="Average" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {students.map(student => (
                <Card
                  key={student.id}
                  className="hover:shadow-md transition-shadow cursor-pointer group"
                  onClick={() => setSelectedStudent(student)}
                >
                  <CardContent className="pt-5">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold text-foreground">{student.name}</p>
                        <p className="text-sm text-muted-foreground">Class {student.className}</p>
                      </div>
                      <div className="text-right">
                        <p className={cn("text-lg font-bold", gradeColor(student.overallAvg))}>{student.overallAvg}%</p>
                        <p className="text-xs text-muted-foreground">{student.attendance}% att.</p>
                      </div>
                    </div>
                    <Separator className="my-3" />
                    <div className="flex items-center justify-between">
                      <div className="flex gap-1">
                        {student.results.slice(-3).map((r, i) => (
                          <Badge key={i} variant="outline" className="text-[10px] h-5">{r.term}: {r.grade}</Badge>
                        ))}
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </ScrollArea>

        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Add Student</DialogTitle></DialogHeader>
            <div className="grid gap-4 py-2">
              <div><Label>Name</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Class</Label><Input value={form.className} onChange={e => setForm(f => ({ ...f, className: e.target.value }))} placeholder="e.g. 13A" /></div>
                <div><Label>Phone</Label><Input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} /></div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
              <Button onClick={handleAdd}>Add Student</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AppSidebarWrapper>
  );
}
