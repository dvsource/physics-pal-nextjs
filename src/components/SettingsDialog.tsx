"use client";

import React, { useState } from 'react';
import { 
  Settings, Palette, Keyboard, Database, 
  HelpCircle, Moon, Sun, Monitor, Volume2, Bell,
  Trash2, Download, RefreshCw
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Slider } from '@/components/ui/slider';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type TabId = 'general' | 'preferences' | 'shortcuts' | 'data' | 'about';

const tabs: { id: TabId; label: string; icon: React.ElementType }[] = [
  { id: 'general', label: 'General', icon: Settings },
  { id: 'preferences', label: 'Preferences', icon: Palette },
  { id: 'shortcuts', label: 'Shortcuts', icon: Keyboard },
  { id: 'data', label: 'Saved Data', icon: Database },
  { id: 'about', label: 'About', icon: HelpCircle },
];

const shortcuts = [
  { action: 'Search topics', keys: ['⌘', 'K'] },
  { action: 'Open settings', keys: ['⌘', ','] },
  { action: 'Toggle sidebar', keys: ['⌘', 'B'] },
  { action: 'Next problem', keys: ['⌘', '→'] },
  { action: 'Previous problem', keys: ['⌘', '←'] },
  { action: 'Show hint', keys: ['⌘', 'H'] },
  { action: 'Check answer', keys: ['⌘', 'Enter'] },
  { action: 'Toggle dark mode', keys: ['⌘', 'D'] },
];

export const SettingsDialog: React.FC<SettingsDialogProps> = ({
  open,
  onOpenChange,
}) => {
  const [activeTab, setActiveTab] = useState<TabId>('general');
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('dark');
  const [fontSize, setFontSize] = useState([16]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-6 pb-4">
          <DialogTitle className="text-2xl font-semibold">Settings</DialogTitle>
        </DialogHeader>
        
        <div className="flex h-[600px]">
          {/* Sidebar Tabs */}
          <div className="w-44 border-r border-border bg-muted/30 p-2">
            <nav className="space-y-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                    activeTab === tab.id
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Content Area */}
          <ScrollArea className="flex-1">
            <div className="p-6">
              {/* General Tab */}
              {activeTab === 'general' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-semibold mb-3">Appearance</h3>
                    <div className="space-y-4">
                      <div>
                        <Label className="text-sm mb-2 block">Theme</Label>
                        <div className="flex gap-2">
                          {[
                            { id: 'light', icon: Sun, label: 'Light' },
                            { id: 'dark', icon: Moon, label: 'Dark' },
                            { id: 'system', icon: Monitor, label: 'System' },
                          ].map((option) => (
                            <button
                              key={option.id}
                              onClick={() => setTheme(option.id as typeof theme)}
                              className={cn(
                                "flex-1 flex flex-col items-center gap-2 p-3 rounded-lg border transition-colors",
                                theme === option.id
                                  ? "border-primary bg-primary/5"
                                  : "border-border hover:border-muted-foreground"
                              )}
                            >
                              <option.icon className={cn(
                                "w-5 h-5",
                                theme === option.id ? "text-primary" : "text-muted-foreground"
                              )} />
                              <span className="text-xs font-medium">{option.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h3 className="font-semibold mb-3">Language</h3>
                    <Select defaultValue="en">
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select language" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="en">English</SelectItem>
                        <SelectItem value="si">සිංහල (Sinhala)</SelectItem>
                        <SelectItem value="ta">தமிழ் (Tamil)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Separator />

                  <div>
                    <h3 className="font-semibold mb-3">Notifications</h3>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Bell className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm">Push Notifications</span>
                        </div>
                        <Switch defaultChecked />
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Volume2 className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm">Sound Effects</span>
                        </div>
                        <Switch defaultChecked />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Preferences Tab */}
              {activeTab === 'preferences' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-semibold mb-3">Display</h3>
                    <div className="space-y-4">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <Label className="text-sm">Font Size</Label>
                          <span className="text-sm font-mono text-muted-foreground">{fontSize[0]}px</span>
                        </div>
                        <Slider
                          value={fontSize}
                          onValueChange={setFontSize}
                          min={12}
                          max={24}
                          step={1}
                          className="w-full"
                        />
                      </div>

                      <Separator />

                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">Compact Mode</p>
                          <p className="text-xs text-muted-foreground">Reduce spacing and padding</p>
                        </div>
                        <Switch />
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">Show Line Numbers</p>
                          <p className="text-xs text-muted-foreground">Display line numbers in equations</p>
                        </div>
                        <Switch defaultChecked />
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h3 className="font-semibold mb-3">Learning</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">Auto-show Hints</p>
                          <p className="text-xs text-muted-foreground">Show hints after 2 wrong attempts</p>
                        </div>
                        <Switch defaultChecked />
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">Spaced Repetition</p>
                          <p className="text-xs text-muted-foreground">Remind to review weak topics</p>
                        </div>
                        <Switch defaultChecked />
                      </div>

                      <div>
                        <Label className="text-sm mb-2 block">Problem Difficulty</Label>
                        <Select defaultValue="adaptive">
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select difficulty" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="easy">Easy</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="hard">Hard</SelectItem>
                            <SelectItem value="adaptive">Adaptive (Recommended)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Shortcuts Tab */}
              {activeTab === 'shortcuts' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-semibold mb-3">Keyboard Shortcuts</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Quick actions to navigate and interact faster.
                    </p>
                    <div className="space-y-2">
                      {shortcuts.map((shortcut, index) => (
                        <div 
                          key={index}
                          className="flex items-center justify-between py-2.5 px-3 bg-muted/50 rounded-lg"
                        >
                          <span className="text-sm">{shortcut.action}</span>
                          <div className="flex items-center gap-1">
                            {shortcut.keys.map((key, keyIndex) => (
                              <React.Fragment key={keyIndex}>
                                <kbd className="px-2 py-1 text-xs font-mono bg-background border border-border rounded shadow-sm">
                                  {key}
                                </kbd>
                                {keyIndex < shortcut.keys.length - 1 && (
                                  <span className="text-muted-foreground text-xs">+</span>
                                )}
                              </React.Fragment>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Data Tab */}
              {activeTab === 'data' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-semibold mb-3">Learning Data</h3>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div>
                          <p className="text-sm font-medium">Learning Profiles</p>
                          <p className="text-xs text-muted-foreground">Your topic assessments and levels</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary">3 topics</Badge>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <RefreshCw className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div>
                          <p className="text-sm font-medium">Progress History</p>
                          <p className="text-xs text-muted-foreground">Your learning journey records</p>
                        </div>
                        <Badge variant="secondary">12 entries</Badge>
                      </div>

                      <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div>
                          <p className="text-sm font-medium">Saved Notes</p>
                          <p className="text-xs text-muted-foreground">Your highlighted text and notes</p>
                        </div>
                        <Badge variant="secondary">5 notes</Badge>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h3 className="font-semibold mb-3">Export & Backup</h3>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        <Download className="w-4 h-4 mr-2" />
                        Export Data
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1">
                        Import Backup
                      </Button>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h3 className="font-semibold text-destructive mb-1">Clear Data</h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      This will reset all your progress and saved data.
                    </p>
                    <Button variant="destructive" size="sm">
                      <Trash2 className="w-4 h-4 mr-2" />
                      Clear All Data
                    </Button>
                  </div>
                </div>
              )}

              {/* About Tab */}
              {activeTab === 'about' && (
                <div className="space-y-6">
                  <div className="text-center py-4">
                    <div className="w-16 h-16 mx-auto rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                      <span className="text-2xl font-bold text-primary">P</span>
                    </div>
                    <h3 className="text-xl font-bold">Physics AI</h3>
                    <p className="text-sm text-muted-foreground">Sri Lankan A-Level Physics Tutor</p>
                    <Badge variant="secondary" className="mt-2">Version 1.0.0</Badge>
                  </div>

                  <Separator />

                  <div className="space-y-3">
                    <div className="flex items-center justify-between py-2">
                      <span className="text-sm text-muted-foreground">Framework</span>
                      <span className="text-sm font-medium">React + Vite</span>
                    </div>
                    <div className="flex items-center justify-between py-2">
                      <span className="text-sm text-muted-foreground">UI Library</span>
                      <span className="text-sm font-medium">shadcn/ui</span>
                    </div>
                    <div className="flex items-center justify-between py-2">
                      <span className="text-sm text-muted-foreground">Math Rendering</span>
                      <span className="text-sm font-medium">KaTeX</span>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <Button variant="outline" size="sm" className="w-full">
                      View Documentation
                    </Button>
                    <Button variant="outline" size="sm" className="w-full">
                      Report an Issue
                    </Button>
                    <Button variant="outline" size="sm" className="w-full">
                      Privacy Policy
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
};
