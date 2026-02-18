"use client";

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Archive, Bookmark, Search, Trash2, Clock, BookOpen, Layers, Zap, HelpCircle, StickyNote, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { ArchiveItem } from '@/types/physics';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

interface RightPanelProps {
  archive: ArchiveItem[];
  notes: string[];
  onRestoreFromArchive: (id: string) => void;
  onClearArchive: () => void;
  onAddNote: (note: string) => void;
  onRemoveNote: (index: number) => void;
  onClearNotes: () => void;
}

const typeIcons = {
  explanation: BookOpen,
  basics: Layers,
  advanced: Zap,
  quiz: HelpCircle,
  hint: BookOpen,
};

const typeColors = {
  explanation: 'text-primary',
  basics: 'text-accent',
  advanced: 'text-topic-waves',
  quiz: 'text-topic-thermal',
  hint: 'text-topic-electricity',
};

export const RightPanel: React.FC<RightPanelProps> = ({
  archive,
  notes,
  onRestoreFromArchive,
  onClearArchive,
  onAddNote,
  onRemoveNote,
  onClearNotes,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [noteInput, setNoteInput] = useState('');

  const filteredArchive = archive.filter(item =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.preview.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddNote = () => {
    if (noteInput.trim()) {
      onAddNote(noteInput.trim());
      setNoteInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAddNote();
    }
  };

  // Mock bookmarks - in real app, this would come from state
  const bookmarks: ArchiveItem[] = [];

  return (
    <div
      className={cn(
        "relative h-full bg-sidebar border-l border-sidebar-border flex flex-col transition-all duration-300",
        isExpanded ? "w-80" : "w-12"
      )}
    >
      {/* Toggle Button */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute -left-3 top-6 z-10 h-6 w-6 rounded-full border border-border bg-background shadow-md hover:bg-muted"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        {isExpanded ? (
          <ChevronRight className="w-3 h-3" />
        ) : (
          <ChevronLeft className="w-3 h-3" />
        )}
      </Button>

      {isExpanded ? (
        <>
          {/* Header */}
          <div className="p-4 border-b border-sidebar-border">
            <h2 className="font-semibold text-sidebar-foreground">History</h2>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="notes" className="flex-1 flex flex-col">
            <TabsList className="mx-4 mt-2 grid grid-cols-3">
              <TabsTrigger value="notes" className="text-xs">
                <StickyNote className="w-3 h-3 mr-1.5" />
                Notes ({notes.length})
              </TabsTrigger>
              <TabsTrigger value="archive" className="text-xs">
                <Archive className="w-3 h-3 mr-1.5" />
                Archive
              </TabsTrigger>
              <TabsTrigger value="bookmarks" className="text-xs">
                <Bookmark className="w-3 h-3 mr-1.5" />
                Saved
              </TabsTrigger>
            </TabsList>

            {/* Notes Tab */}
            <TabsContent value="notes" className="flex-1 flex flex-col mt-0">
              {/* Note Input */}
              <div className="p-3 border-b border-sidebar-border">
                <Textarea
                  placeholder="Add a quick note..."
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="min-h-[60px] text-sm resize-none"
                />
                <Button
                  size="sm"
                  className="w-full mt-2"
                  onClick={handleAddNote}
                  disabled={!noteInput.trim()}
                >
                  Add Note
                </Button>
              </div>

              {/* Notes List */}
              <ScrollArea className="flex-1">
                <div className="px-3 pb-3 space-y-2 pt-3">
                  {notes.length === 0 ? (
                    <div className="text-center py-8">
                      <StickyNote className="w-8 h-8 mx-auto text-muted-foreground/50" />
                      <p className="text-sm text-muted-foreground mt-2">
                        No notes yet
                      </p>
                      <p className="text-xs text-muted-foreground/70 mt-1">
                        Select text and click "Note" to add
                      </p>
                    </div>
                  ) : (
                    notes.map((note, index) => (
                      <div
                        key={index}
                        className="group relative p-3 rounded-lg bg-card border border-border text-sm"
                      >
                        <Button
                          variant="ghost"
                          size="icon"
                          className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => onRemoveNote(index)}
                        >
                          <X className="w-3 h-3" />
                        </Button>
                        <p className="text-foreground whitespace-pre-wrap pr-6">{note}</p>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>

              {/* Clear Notes */}
              {notes.length > 0 && (
                <div className="p-3 border-t border-sidebar-border">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full text-xs text-muted-foreground hover:text-destructive"
                    onClick={onClearNotes}
                  >
                    <Trash2 className="w-3 h-3 mr-1.5" />
                    Clear Notes
                  </Button>
                </div>
              )}
            </TabsContent>

            <TabsContent value="archive" className="flex-1 flex flex-col mt-0">
              {/* Search */}
              <div className="p-3">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <Input
                    placeholder="Search archive..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8 h-8 text-sm"
                  />
                </div>
              </div>

              {/* Archive List */}
              <ScrollArea className="flex-1">
                <div className="px-3 pb-3 space-y-2">
                  {filteredArchive.length === 0 ? (
                    <div className="text-center py-8">
                      <Archive className="w-8 h-8 mx-auto text-muted-foreground/50" />
                      <p className="text-sm text-muted-foreground mt-2">
                        {searchQuery ? 'No results found' : 'Archive is empty'}
                      </p>
                      <p className="text-xs text-muted-foreground/70 mt-1">
                        Closed sheets will appear here
                      </p>
                    </div>
                  ) : (
                    filteredArchive.map((item) => {
                      const Icon = typeIcons[item.type];
                      return (
                        <button
                          key={item.id}
                          onClick={() => onRestoreFromArchive(item.id)}
                          className="w-full p-3 rounded-lg bg-card border border-border hover:border-primary/50 transition-colors text-left group"
                        >
                          <div className="flex items-start gap-2">
                            <Icon className={cn("w-4 h-4 mt-0.5 shrink-0", typeColors[item.type])} />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-foreground truncate group-hover:text-primary transition-colors">
                                {item.title}
                              </p>
                              <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                                {item.preview}
                              </p>
                              <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground/70">
                                <Clock className="w-3 h-3" />
                                {formatDistanceToNow(item.timestamp, { addSuffix: true })}
                              </div>
                            </div>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </ScrollArea>

              {/* Clear Archive */}
              {archive.length > 0 && (
                <div className="p-3 border-t border-sidebar-border">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full text-xs text-muted-foreground hover:text-destructive"
                    onClick={onClearArchive}
                  >
                    <Trash2 className="w-3 h-3 mr-1.5" />
                    Clear Archive
                  </Button>
                </div>
              )}
            </TabsContent>

            <TabsContent value="bookmarks" className="flex-1">
              <div className="flex flex-col items-center justify-center h-full text-center px-4">
                <Bookmark className="w-8 h-8 text-muted-foreground/50" />
                <p className="text-sm text-muted-foreground mt-2">No bookmarks yet</p>
                <p className="text-xs text-muted-foreground/70 mt-1">
                  Click the bookmark icon on any sheet to save it here
                </p>
              </div>
            </TabsContent>
          </Tabs>
        </>
      ) : (
        /* Collapsed state */
        <div className="flex flex-col items-center gap-4 pt-16">
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10 relative"
            onClick={() => setIsExpanded(true)}
          >
            <StickyNote className="w-5 h-5" />
            {notes.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary text-primary-foreground text-[10px] rounded-full flex items-center justify-center font-medium">
                {notes.length}
              </span>
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10 relative"
            onClick={() => setIsExpanded(true)}
          >
            <Archive className="w-5 h-5" />
            {archive.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-muted text-muted-foreground text-[10px] rounded-full flex items-center justify-center font-medium">
                {archive.length}
              </span>
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10"
            onClick={() => setIsExpanded(true)}
          >
            <Bookmark className="w-5 h-5" />
          </Button>
        </div>
      )}
    </div>
  );
};