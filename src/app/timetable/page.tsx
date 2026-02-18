"use client";

import React, { useState } from 'react';
import { Calendar, Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import { AppSidebarWrapper } from '@/components/app-sidebar-wrapper';

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const timeSlots = ['8:00', '9:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00'];

interface TimetableEntry {
  id: string;
  day: string;
  time: string;
  subject: string;
  className: string;
  room: string;
}

const sampleEntries: TimetableEntry[] = [
  { id: '1', day: 'Monday', time: '8:00', subject: 'Physics', className: '13A', room: 'Lab 1' },
  { id: '2', day: 'Monday', time: '10:00', subject: 'Physics', className: '12B', room: 'Room 5' },
  { id: '3', day: 'Tuesday', time: '9:00', subject: 'Physics', className: '13A', room: 'Lab 1' },
  { id: '4', day: 'Wednesday', time: '8:00', subject: 'Physics', className: '12A', room: 'Lab 2' },
  { id: '5', day: 'Wednesday', time: '14:00', subject: 'Physics', className: '13B', room: 'Room 3' },
  { id: '6', day: 'Thursday', time: '11:00', subject: 'Physics', className: '12B', room: 'Lab 1' },
  { id: '7', day: 'Friday', time: '9:00', subject: 'Physics', className: '13A', room: 'Lab 1' },
  { id: '8', day: 'Friday', time: '13:00', subject: 'Physics', className: '12A', room: 'Room 5' },
];

const classColors: Record<string, string> = {
  '12A': 'bg-primary/15 border-primary/30 text-primary',
  '12B': 'bg-accent/15 border-accent/30 text-accent',
  '13A': 'bg-[hsl(var(--topic-waves))]/15 border-[hsl(var(--topic-waves))]/30 text-[hsl(var(--topic-waves))]',
  '13B': 'bg-[hsl(var(--topic-thermal))]/15 border-[hsl(var(--topic-thermal))]/30 text-[hsl(var(--topic-thermal))]',
};

export default function TimetablePage() {
  const [entries, setEntries] = useState<TimetableEntry[]>(sampleEntries);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ day: 'Monday', time: '8:00', subject: 'Physics', className: '', room: '' });

  const getEntry = (day: string, time: string) => entries.find(e => e.day === day && e.time === time);

  const handleAdd = () => {
    const entry: TimetableEntry = { id: Date.now().toString(), ...form };
    setEntries(prev => [...prev, entry]);
    setAddOpen(false);
    setForm({ day: 'Monday', time: '8:00', subject: 'Physics', className: '', room: '' });
    toast({ title: 'Period added' });
  };

  const handleRemove = (id: string) => {
    setEntries(prev => prev.filter(e => e.id !== id));
  };

  return (
    <AppSidebarWrapper>
      <div className="flex-1 flex flex-col h-full bg-background">
        <header className="border-b border-border px-6 py-4 flex items-center justify-between shrink-0">
          <div>
            <h1 className="text-xl font-bold text-foreground">Weekly Timetable</h1>
            <p className="text-sm text-muted-foreground">Your weekly teaching schedule</p>
          </div>
          <Button onClick={() => setAddOpen(true)}>
            <Plus className="w-4 h-4 mr-2" /> Add Period
          </Button>
        </header>

        <ScrollArea className="flex-1 p-6">
          <div className="max-w-7xl">
            <div className="grid grid-cols-[80px_repeat(5,1fr)] gap-px bg-border rounded-lg overflow-hidden border border-border">
              <div className="bg-muted/50 p-3 text-xs font-medium text-muted-foreground" />
              {days.map(day => (
                <div key={day} className="bg-muted/50 p-3 text-sm font-semibold text-foreground text-center">
                  {day}
                </div>
              ))}

              {timeSlots.map(time => (
                <React.Fragment key={time}>
                  <div className="bg-background p-3 text-xs font-mono text-muted-foreground flex items-center justify-center border-t border-border">
                    {time}
                  </div>
                  {days.map(day => {
                    const entry = getEntry(day, time);
                    return (
                      <div key={`${day}-${time}`} className="bg-background p-1.5 min-h-[72px] border-t border-border">
                        {entry && (
                          <div className={cn(
                            "rounded-md border p-2 h-full text-xs group relative",
                            classColors[entry.className] || 'bg-muted border-border text-foreground'
                          )}>
                            <button
                              onClick={() => handleRemove(entry.id)}
                              className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X className="w-3 h-3" />
                            </button>
                            <p className="font-semibold">{entry.subject}</p>
                            <p className="opacity-70">{entry.className} · {entry.room}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          </div>
        </ScrollArea>

        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Add Period</DialogTitle></DialogHeader>
            <div className="grid gap-4 py-2">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Day</Label>
                  <Select value={form.day} onValueChange={v => setForm(f => ({ ...f, day: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{days.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Time</Label>
                  <Select value={form.time} onValueChange={v => setForm(f => ({ ...f, time: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{timeSlots.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div><Label>Subject</Label><Input value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Class</Label><Input value={form.className} onChange={e => setForm(f => ({ ...f, className: e.target.value }))} placeholder="e.g. 13A" /></div>
                <div><Label>Room</Label><Input value={form.room} onChange={e => setForm(f => ({ ...f, room: e.target.value }))} placeholder="e.g. Lab 1" /></div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
              <Button onClick={handleAdd}>Add</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AppSidebarWrapper>
  );
}
