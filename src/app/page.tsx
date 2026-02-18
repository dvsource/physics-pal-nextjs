"use client";

import React, { useState, useCallback } from 'react';
import { LeftPanel } from '@/components/LeftPanel';
import { MainContent } from '@/components/MainContent';
import { RightPanel } from '@/components/RightPanel';
import { SheetStackOverlay } from '@/components/SheetStackOverlay';
import { LearningAssessmentModal } from '@/components/LearningAssessmentModal';
import { ProfileDialog } from '@/components/ProfileDialog';
import { SettingsDialog } from '@/components/SettingsDialog';
import { useSheetStack } from '@/hooks/useSheetStack';
import { useLearningProfiles } from '@/hooks/useLearningProfiles';
import { physicsTopics } from '@/data/physicsTopics';
import { mechanicsProblem, sampleExplanations } from '@/data/mockContent';
import { Problem, UserProfile, ExplanationSheet, SubtopicLevel, PhysicsTopic } from '@/types/physics';
import { toast } from '@/hooks/use-toast';
import { AppSidebarWrapper } from '@/components/app-sidebar-wrapper';

const mockUserProfile: UserProfile = {
  credits: 47,
  tokensUsed: 12500,
  tokensLimit: 50000,
};

export default function PhysicsPage() {
  const [selectedTopic, setSelectedTopic] = useState<string | null>('mechanics');
  const [currentProblem, setCurrentProblem] = useState<Problem | null>(mechanicsProblem);
  const [currentHintIndex, setCurrentHintIndex] = useState(0);
  const [notes, setNotes] = useState<string[]>([]);
  const [assessmentTopic, setAssessmentTopic] = useState<PhysicsTopic | null>(null);
  const [pendingTopicId, setPendingTopicId] = useState<string | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  
  const { sheets, archive, pushSheet, closeSheet, restoreFromArchive, clearArchive } = useSheetStack();
  const { hasAssessment, getProfile, saveAssessment } = useLearningProfiles();

  const addNote = useCallback((note: string) => {
    setNotes(prev => [note, ...prev]);
    toast({ title: 'Note added', description: 'Your note has been saved.' });
  }, []);

  const removeNote = useCallback((index: number) => {
    setNotes(prev => prev.filter((_, i) => i !== index));
  }, []);

  const clearNotes = useCallback(() => {
    setNotes([]);
  }, []);

  const navigateToTopic = useCallback((topicId: string) => {
    setSelectedTopic(topicId);
    const profile = getProfile(topicId);
    if (profile) {
      toast({ title: `Level: ${profile.overallLevel}`, description: `Problems will be matched to your ${profile.overallLevel} level.` });
    }
    if (topicId === 'mechanics') {
      setCurrentProblem(mechanicsProblem);
    } else {
      setCurrentProblem(null);
    }
    setCurrentHintIndex(0);
  }, [getProfile]);

  const handleSelectTopic = useCallback((topicId: string) => {
    if (!hasAssessment(topicId)) {
      const topic = physicsTopics.find(t => t.id === topicId);
      if (topic) {
        setAssessmentTopic(topic);
        setPendingTopicId(topicId);
        return;
      }
    }
    navigateToTopic(topicId);
  }, [hasAssessment, navigateToTopic]);

  const handleAssessmentComplete = useCallback((levels: SubtopicLevel[]) => {
    if (pendingTopicId) {
      saveAssessment(pendingTopicId, levels);
      toast({ title: 'Assessment complete!', description: 'Your learning profile has been saved. Problems will be tailored to your level.' });
      navigateToTopic(pendingTopicId);
    }
    setAssessmentTopic(null);
    setPendingTopicId(null);
  }, [pendingTopicId, saveAssessment, navigateToTopic]);

  const handleAssessmentSkip = useCallback(() => {
    if (pendingTopicId) {
      const topic = physicsTopics.find(t => t.id === pendingTopicId);
      if (topic) {
        const defaultLevels: SubtopicLevel[] = topic.subtopics.map(s => ({ subtopic: s, level: 'familiar' }));
        saveAssessment(pendingTopicId, defaultLevels);
      }
      navigateToTopic(pendingTopicId);
    }
    setAssessmentTopic(null);
    setPendingTopicId(null);
  }, [pendingTopicId, saveAssessment, navigateToTopic]);

  const handleTextAction = useCallback((action: string, text: string) => {
    let sheetData: Omit<ExplanationSheet, 'id' | 'timestamp' | 'isArchived'> | null = null;

    switch (action) {
      case 'explain':
        if (text.toLowerCase().includes('initial velocity') || text.toLowerCase().includes('v_0') || text.toLowerCase().includes('v0')) {
          sheetData = { title: sampleExplanations.initialVelocity.title, content: sampleExplanations.initialVelocity.content, sourceText: text, type: 'explanation' };
        } else {
          sheetData = {
            title: `Explaining: ${text.slice(0, 30)}...`,
            content: `## Explanation for "${text}"\n\nThis concept refers to a fundamental principle in physics...\n\n### Key Points:\n\n1. **Definition**: ${text} is an important quantity in physics problems.\n\n2. **Application**: Understanding this helps solve many mechanics problems.\n\n3. **Formula**: The relevant equations would be displayed here with proper \\(\\LaTeX\\) formatting.\n\n$$F = ma$$`,
            sourceText: text, type: 'explanation',
          };
        }
        break;
      case 'basics':
        if (text.includes('v = u + at') || text.toLowerCase().includes('kinematic')) {
          sheetData = { title: sampleExplanations.derivationBasic.title, content: sampleExplanations.derivationBasic.content, sourceText: text, type: 'basics' };
        } else {
          sheetData = { title: sampleExplanations.kinematicEquations.title, content: sampleExplanations.kinematicEquations.content, sourceText: text, type: 'basics' };
        }
        break;
      case 'advanced':
        sheetData = {
          title: `Advanced: ${text.slice(0, 25)}...`,
          content: `## Advanced Treatment\n\nLet's explore this concept at a deeper level...\n\n### Mathematical Formalism\n\nUsing calculus, we can derive:\n\n$$\\frac{d^2x}{dt^2} = -\\omega^2 x$$\n\n### Vector Analysis\n\nIn three dimensions:\n\n$$\\vec{v} = \\frac{d\\vec{r}}{dt}$$\n\n### Energy Considerations\n\n$$E = \\frac{1}{2}mv^2 + mgh$$`,
          sourceText: text, type: 'advanced',
        };
        break;
      case 'quiz':
        sheetData = { title: sampleExplanations.quizMCQ.title, content: sampleExplanations.quizMCQ.content, sourceText: text, type: 'quiz' };
        break;
      case 'hint':
        if (currentProblem?.hints && currentHintIndex < currentProblem.hints.length) {
          setCurrentHintIndex(prev => prev + 1);
          toast({ title: 'Hint revealed', description: 'Check the hints section below the problem.' });
        } else {
          toast({ title: 'No more hints', description: 'All hints have been revealed.', variant: 'destructive' });
        }
        return;
      case 'note':
        addNote(text);
        return;
    }

    if (sheetData) {
      pushSheet(sheetData);
    }
  }, [pushSheet, currentProblem, currentHintIndex, addNote]);

  const handleBottomAction = useCallback((action: string) => {
    switch (action) {
      case 'next-problem':
        toast({ title: 'Next Problem', description: 'Loading next problem... (demo mode)' });
        setCurrentHintIndex(0);
        break;
      case 'similar-problem':
        toast({ title: 'Similar Problem', description: 'Finding similar problems... (demo mode)' });
        break;
      case 'show-theory':
        pushSheet({ title: 'Kinematic Equations', content: sampleExplanations.kinematicEquations.content, sourceText: 'Theory request', type: 'explanation' });
        break;
      case 'different-topic':
        setSelectedTopic(null);
        setCurrentProblem(null);
        toast({ title: 'Choose a Topic', description: 'Select a topic from the left panel.' });
        break;
    }
  }, [pushSheet]);

  const handleShowNextHint = useCallback(() => {
    if (currentProblem?.hints && currentHintIndex < currentProblem.hints.length) {
      setCurrentHintIndex(prev => prev + 1);
    }
  }, [currentProblem, currentHintIndex]);

  const handleRestoreFromArchive = useCallback((archiveId: string) => {
    const archiveItem = archive.find(a => a.id === archiveId);
    if (archiveItem) {
      const restoredSheet: ExplanationSheet = {
        id: archiveItem.id, title: archiveItem.title,
        content: `## ${archiveItem.title}\n\n${archiveItem.preview}\n\n*This content has been restored from archive.*`,
        sourceText: '', type: archiveItem.type, timestamp: archiveItem.timestamp, isArchived: false,
      };
      restoreFromArchive(archiveId, restoredSheet);
    }
  }, [archive, restoreFromArchive]);

  const selectedTopicData = physicsTopics.find(t => t.id === selectedTopic);

  return (
    <AppSidebarWrapper>
      <LeftPanel
        topics={physicsTopics}
        selectedTopic={selectedTopic}
        onSelectTopic={handleSelectTopic}
        userProfile={mockUserProfile}
        onOpenProfile={() => setProfileOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
      />
      <MainContent
        problem={currentProblem}
        topicName={selectedTopicData?.name || 'Physics'}
        onAction={handleTextAction}
        onBottomAction={handleBottomAction}
        currentHintIndex={currentHintIndex}
        onShowNextHint={handleShowNextHint}
      />
      <RightPanel
        archive={archive}
        notes={notes}
        onRestoreFromArchive={handleRestoreFromArchive}
        onClearArchive={clearArchive}
        onAddNote={addNote}
        onRemoveNote={removeNote}
        onClearNotes={clearNotes}
      />
      <SheetStackOverlay sheets={sheets} onCloseSheet={closeSheet} onAction={handleTextAction} />
      <LearningAssessmentModal topic={assessmentTopic} open={!!assessmentTopic} onComplete={handleAssessmentComplete} onSkip={handleAssessmentSkip} />
      <ProfileDialog open={profileOpen} onOpenChange={setProfileOpen} userProfile={mockUserProfile} />
      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </AppSidebarWrapper>
  );
}
