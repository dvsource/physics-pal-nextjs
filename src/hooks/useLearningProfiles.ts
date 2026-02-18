"use client";

import { useState, useEffect, useCallback } from 'react';
import { TopicLearningProfile, SubtopicLevel, LearningLevel } from '@/types/physics';

const STORAGE_KEY = 'physics-learning-profiles';

export function useLearningProfiles() {
  const [profiles, setProfiles] = useState<TopicLearningProfile[]>([]);

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setProfiles(parsed.map((p: any) => ({
          ...p,
          assessedAt: new Date(p.assessedAt)
        })));
      } catch (e) {
        console.error('Failed to parse learning profiles:', e);
      }
    }
  }, []);

  // Save to localStorage when profiles change
  useEffect(() => {
    if (profiles.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
    }
  }, [profiles]);

  const hasAssessment = useCallback((topicId: string): boolean => {
    return profiles.some(p => p.topicId === topicId);
  }, [profiles]);

  const getProfile = useCallback((topicId: string): TopicLearningProfile | undefined => {
    return profiles.find(p => p.topicId === topicId);
  }, [profiles]);

  const calculateOverallLevel = (subtopicLevels: SubtopicLevel[]): LearningLevel => {
    const levelValues: Record<LearningLevel, number> = {
      beginner: 1,
      familiar: 2,
      confident: 3,
      expert: 4
    };
    
    const avg = subtopicLevels.reduce((sum, s) => sum + levelValues[s.level], 0) / subtopicLevels.length;
    
    if (avg <= 1.5) return 'beginner';
    if (avg <= 2.5) return 'familiar';
    if (avg <= 3.5) return 'confident';
    return 'expert';
  };

  const saveAssessment = useCallback((topicId: string, subtopicLevels: SubtopicLevel[]) => {
    const newProfile: TopicLearningProfile = {
      topicId,
      assessedAt: new Date(),
      subtopicLevels,
      overallLevel: calculateOverallLevel(subtopicLevels)
    };

    setProfiles(prev => {
      const filtered = prev.filter(p => p.topicId !== topicId);
      return [...filtered, newProfile];
    });
  }, []);

  const clearAssessment = useCallback((topicId: string) => {
    setProfiles(prev => prev.filter(p => p.topicId !== topicId));
  }, []);

  return {
    profiles,
    hasAssessment,
    getProfile,
    saveAssessment,
    clearAssessment
  };
}
