"use client";

import React, { useState } from 'react';
import { Plus, Clock, User, MapPin, Trash2 } from 'lucide-react';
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

interface PrivateClass {
  id: string;
  studentName: string;
  subject: string;
  day: string;
  time: string;
  duration: string;
  location: string;
  fee: string;
  status: 'active' | 'paused' | 'trial';
}

const sampleClasses: PrivateClass[] = [
  { id: '1', studentName: 'Kavindu Perera', subject: 'Physics – Mechanics', day: 'Saturday', time: '9:00 AM', duration: '1.5 hrs', location: 'Online', fee: 'Rs. 3,000', status: 'active' },
  { id: '2', studentName: 'Nethmi Silva', subject: 'Physics – Electricity', day: 'Saturday', time: '2:00 PM', duration: '1.5 hrs', location: 'Home visit', fee: 'Rs. 3,500', status: 'active' },
  { id: '3', studentName: 'Dineth Fernando', subject: 'Physics – All units', day: 'Sunday', time: '10:00 AM', duration: '2 hrs', location: 'Online', fee: 'Rs. 4,000', status: 'trial' },
  { id: '4', studentName: 'Sachini Jayawardena', subject: 'Physics – Waves', day: 'Sunday', time: '4:00 PM', duration: '1 hr', location: 'Student home', fee: 'Rs. 2,500', status: 'paused' },
];

export default function SchedulerPage() {
  const [classes, setClasses] = useState<PrivateClass[]>(sampleClasses);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ studentName: '', subject: '', day: 'Saturday', time: '', duration: '1.5 hrs', location: 'Online', fee: '' });

  const handleAdd = () => {
    const newClass: PrivateClass = { id: Date.now().toString(), ...form, status: 'active' };
    setClasses(prev => [newClass, ...prev]);
    setAddOpen(false);
    setForm({ studentName: '', subject: '', day: 'Saturday', time: '', duration: '1.5 hrs', location: 'Online', fee: '' });
    toast({ title: 'Class scheduled' });
  };

  const handleDelete = (id: string) => {
    setClasses(prev => prev.filter(c => c.id !== id));
    toast({ title: 'Class removed' });
  };

  const statusColor = (s: string) => {
    if (s === 'active') return 'bg-accent/20 text-accent border-0';
    if (s === 'trial') return 'bg-primary/20 text-primary border-0';
    return 'bg-muted text-muted-foreground border-0';
  };

  return (
    <AppSidebarWrapper>
      <div className="flex-1 flex flex-col h-full bg-background">
        <header className="border-b border-border px-6 py-4 flex items-center justify-between shrink-0">
          <div>
            <h1 className="text-xl font-bold text-foreground">Private Class Scheduler</h1>
            <p className="text-sm text-muted-foreground">Manage your private tutoring sessions</p>
          </div>
          <Button onClick={() => setAddOpen(true)}>
            <Plus className="w-4 h-4 mr-2" /> Add Class
          </Button>
        </header>

        <ScrollArea className="flex-1 p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 max-w-7xl">
            {classes.map(cls => (
              <Card key={cls.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-base flex items-center gap-2">
                        <User className="w-4 h-4" /> {cls.studentName}
                      </CardTitle>
                      <CardDescription className="mt-1">{cls.subject}</CardDescription>
                    </div>
                    <Badge className={statusColor(cls.status)}>{cls.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm text-muted-foreground mb-4">
                    <div className="flex items-center gap-2"><Clock className="w-3.5 h-3.5" /> {cls.day} · {cls.time} · {cls.duration}</div>
                    <div className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5" /> {cls.location}</div>
                    <div className="font-mono font-medium text-foreground">{cls.fee}/session</div>
                  </div>
                  <Separator className="mb-3" />
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(cls.id)}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>

        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Schedule Private Class</DialogTitle></DialogHeader>
            <div className="grid gap-4 py-2">
              <div><Label>Student Name</Label><Input value={form.studentName} onChange={e => setForm(f => ({ ...f, studentName: e.target.value }))} /></div>
              <div><Label>Subject / Topic</Label><Input value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} placeholder="Physics – Mechanics" /></div>
              <div className="grid grid-cols-3 gap-4">
                <div><Label>Day</Label><Input value={form.day} onChange={e => setForm(f => ({ ...f, day: e.target.value }))} /></div>
                <div><Label>Time</Label><Input value={form.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))} placeholder="9:00 AM" /></div>
                <div><Label>Duration</Label><Input value={form.duration} onChange={e => setForm(f => ({ ...f, duration: e.target.value }))} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Location</Label><Input value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} /></div>
                <div><Label>Fee</Label><Input value={form.fee} onChange={e => setForm(f => ({ ...f, fee: e.target.value }))} placeholder="Rs. 3,000" /></div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
              <Button onClick={handleAdd}>Schedule</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AppSidebarWrapper>
  );
}
