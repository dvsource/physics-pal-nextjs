"use client";

import React, { useState } from 'react';
import { 
  User, Shield, Eye, CreditCard, BarChart3, 
  Mail, Calendar, Edit2, Check, X
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { UserProfile } from '@/types/physics';

interface ProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userProfile: UserProfile;
}

type TabId = 'general' | 'security' | 'privacy' | 'billing' | 'usage';

const tabs: { id: TabId; label: string; icon: React.ElementType }[] = [
  { id: 'general', label: 'General', icon: User },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'privacy', label: 'Privacy', icon: Eye },
  { id: 'billing', label: 'Billing', icon: CreditCard },
  { id: 'usage', label: 'Usage', icon: BarChart3 },
];

export const ProfileDialog: React.FC<ProfileDialogProps> = ({
  open,
  onOpenChange,
  userProfile,
}) => {
  const [activeTab, setActiveTab] = useState<TabId>('general');
  const [isEditingName, setIsEditingName] = useState(false);
  const [name, setName] = useState('Student');
  const [tempName, setTempName] = useState(name);

  const handleSaveName = () => {
    setName(tempName);
    setIsEditingName(false);
  };

  const handleCancelEdit = () => {
    setTempName(name);
    setIsEditingName(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-6 pb-4">
          <DialogTitle className="text-2xl font-semibold">Profile</DialogTitle>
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
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="w-8 h-8 text-primary" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        {isEditingName ? (
                          <div className="flex items-center gap-2">
                            <Input
                              value={tempName}
                              onChange={(e) => setTempName(e.target.value)}
                              className="h-8 w-40"
                              autoFocus
                            />
                            <Button size="icon" variant="ghost" className="h-8 w-8" onClick={handleSaveName}>
                              <Check className="w-4 h-4 text-accent" />
                            </Button>
                            <Button size="icon" variant="ghost" className="h-8 w-8" onClick={handleCancelEdit}>
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        ) : (
                          <>
                            <h3 className="text-lg font-semibold">{name}</h3>
                            <Button 
                              size="icon" 
                              variant="ghost" 
                              className="h-7 w-7"
                              onClick={() => setIsEditingName(true)}
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </Button>
                          </>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mt-0.5">Free Plan</p>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground uppercase tracking-wider">Email</Label>
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="w-4 h-4 text-muted-foreground" />
                        <span>student@example.com</span>
                        <Badge variant="secondary" className="text-xs">Verified</Badge>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground uppercase tracking-wider">Member Since</Label>
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        <span>January 2025</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground uppercase tracking-wider">Learning Level</Label>
                      <div className="flex items-center gap-2">
                        <Badge className="bg-accent/20 text-accent border-0">A-Level Physics</Badge>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Security Tab */}
              {activeTab === 'security' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-semibold mb-1">Password</h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      Update your password to keep your account secure.
                    </p>
                    <Button variant="outline" size="sm">Change Password</Button>
                  </div>

                  <Separator />

                  <div>
                    <h3 className="font-semibold mb-1">Two-Factor Authentication</h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      Add an extra layer of security to your account.
                    </p>
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <Shield className="w-5 h-5 text-muted-foreground" />
                        <span className="text-sm">2FA is disabled</span>
                      </div>
                      <Button variant="outline" size="sm">Enable</Button>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h3 className="font-semibold mb-1">Active Sessions</h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      Manage your active sessions across devices.
                    </p>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div>
                          <p className="text-sm font-medium">Current Session</p>
                          <p className="text-xs text-muted-foreground">Chrome on Windows • Now</p>
                        </div>
                        <Badge variant="secondary" className="text-xs">Active</Badge>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Privacy Tab */}
              {activeTab === 'privacy' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-semibold mb-3">Privacy Settings</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">Profile Visibility</p>
                          <p className="text-xs text-muted-foreground">Allow others to see your profile</p>
                        </div>
                        <Switch />
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">Show Progress</p>
                          <p className="text-xs text-muted-foreground">Display learning progress publicly</p>
                        </div>
                        <Switch />
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">Analytics Collection</p>
                          <p className="text-xs text-muted-foreground">Help improve the app with usage data</p>
                        </div>
                        <Switch defaultChecked />
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h3 className="font-semibold text-destructive mb-1">Danger Zone</h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      Permanently delete your account and all data.
                    </p>
                    <Button variant="destructive" size="sm">Delete Account</Button>
                  </div>
                </div>
              )}

              {/* Billing Tab */}
              {activeTab === 'billing' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-semibold mb-3">Current Plan</h3>
                    <div className="p-4 border border-border rounded-lg bg-muted/30">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <p className="font-semibold">Free Plan</p>
                          <p className="text-sm text-muted-foreground">Basic features for learning</p>
                        </div>
                        <Badge variant="secondary">Current</Badge>
                      </div>
                      <Button className="w-full">Upgrade to Pro</Button>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h3 className="font-semibold mb-3">Payment Method</h3>
                    <div className="p-4 border border-dashed border-border rounded-lg text-center">
                      <CreditCard className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground">No payment method added</p>
                      <Button variant="outline" size="sm" className="mt-2">Add Payment Method</Button>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h3 className="font-semibold mb-3">Billing History</h3>
                    <p className="text-sm text-muted-foreground">No billing history available.</p>
                  </div>
                </div>
              )}

              {/* Usage Tab */}
              {activeTab === 'usage' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-semibold mb-4">Resource Usage</h3>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span>Tokens Used</span>
                          <span className="font-mono font-medium">
                            {userProfile.tokensUsed.toLocaleString()} / {userProfile.tokensLimit.toLocaleString()}
                          </span>
                        </div>
                        <Progress value={(userProfile.tokensUsed / userProfile.tokensLimit) * 100} />
                        <p className="text-xs text-muted-foreground">
                          Resets on the 1st of each month
                        </p>
                      </div>

                      <Separator />

                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-muted/50 rounded-lg">
                          <p className="text-2xl font-bold">{userProfile.credits}</p>
                          <p className="text-sm text-muted-foreground">Credits Available</p>
                        </div>
                        <div className="p-4 bg-muted/50 rounded-lg">
                          <p className="text-2xl font-bold">12</p>
                          <p className="text-sm text-muted-foreground">Problems Solved</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h3 className="font-semibold mb-3">Activity Summary</h3>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between py-2 border-b border-border">
                        <span className="text-sm">Sessions this week</span>
                        <span className="text-sm font-medium">5</span>
                      </div>
                      <div className="flex items-center justify-between py-2 border-b border-border">
                        <span className="text-sm">Average session time</span>
                        <span className="text-sm font-medium">24 min</span>
                      </div>
                      <div className="flex items-center justify-between py-2">
                        <span className="text-sm">Topics explored</span>
                        <span className="text-sm font-medium">3</span>
                      </div>
                    </div>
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
