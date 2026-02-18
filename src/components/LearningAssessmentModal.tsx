"use client";

import React, { useState } from 'react';
import { GraduationCap, ChevronRight, Check } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { PhysicsTopic, SubtopicLevel, LearningLevel } from '@/types/physics';
import { cn } from '@/lib/utils';

interface LearningAssessmentModalProps {
  topic: PhysicsTopic | null;
  open: boolean;
  onComplete: (levels: SubtopicLevel[]) => void;
  onSkip: () => void;
}

const levels: { id: LearningLevel; label: string; description: string }[] = [
  { id: 'beginner', label: 'New to this', description: "I haven't learned this yet" },
  { id: 'familiar', label: 'Somewhat familiar', description: "I've seen this before but need practice" },
  { id: 'confident', label: 'Confident', description: 'I understand this well' },
  { id: 'expert', label: 'Expert', description: 'I can teach this to others' },
];

export const LearningAssessmentModal: React.FC<LearningAssessmentModalProps> = ({
  topic,
  open,
  onComplete,
  onSkip,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<SubtopicLevel[]>([]);

  if (!topic) return null;

  const subtopics = topic.subtopics;
  const currentSubtopic = subtopics[currentIndex];
  const progress = ((currentIndex) / subtopics.length) * 100;
  const isLastQuestion = currentIndex === subtopics.length - 1;

  const handleSelect = (level: LearningLevel) => {
    const newAnswers = [...answers, { subtopic: currentSubtopic, level }];
    setAnswers(newAnswers);

    if (isLastQuestion) {
      onComplete(newAnswers);
      // Reset for next time
      setCurrentIndex(0);
      setAnswers([]);
    } else {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handleSkip = () => {
    setCurrentIndex(0);
    setAnswers([]);
    onSkip();
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && handleSkip()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-2 text-primary mb-1">
            <GraduationCap className="w-5 h-5" />
            <span className="text-sm font-medium">Learning Assessment</span>
          </div>
          <DialogTitle className="text-xl">{topic.name}</DialogTitle>
          <DialogDescription>
            Help us understand your current knowledge level so we can personalize your learning experience.
          </DialogDescription>
        </DialogHeader>

        {/* Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Question {currentIndex + 1} of {subtopics.length}</span>
            <span>{Math.round(progress)}% complete</span>
          </div>
          <Progress value={progress} className="h-1.5" />
        </div>

        {/* Question */}
        <div className="py-4">
          <h3 className="text-lg font-medium text-foreground mb-1">
            {currentSubtopic}
          </h3>
          <p className="text-sm text-muted-foreground">
            How would you rate your understanding of this topic?
          </p>
        </div>

        {/* Options */}
        <div className="space-y-2">
          {levels.map((level) => (
            <button
              key={level.id}
              onClick={() => handleSelect(level.id)}
              className={cn(
                "w-full flex items-center justify-between p-3 rounded-lg border transition-all text-left group",
                "hover:border-primary hover:bg-primary/5"
              )}
            >
              <div>
                <p className="font-medium text-foreground group-hover:text-primary transition-colors">
                  {level.label}
                </p>
                <p className="text-xs text-muted-foreground">{level.description}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
            </button>
          ))}
        </div>

        {/* Skip button */}
        <div className="flex justify-end pt-2">
          <Button variant="ghost" size="sm" onClick={handleSkip}>
            Skip assessment
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
