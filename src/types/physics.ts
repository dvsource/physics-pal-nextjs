export interface PhysicsTopic {
  id: string;
  name: string;
  progress: number;
  color: string;
  subtopics: string[];
  unitNumber: number;
  isNew?: boolean;
}

export interface Problem {
  id: string;
  topicId: string;
  title: string;
  content: string;
  difficulty: 'basic' | 'intermediate' | 'advanced' | 'tricky';
  hasHints: boolean;
  hints?: string[];
  hasDiagram: boolean;
  diagramPlaceholder?: string;
}

export interface ExplanationSheet {
  id: string;
  title: string;
  content: string;
  sourceText: string;
  type: 'explanation' | 'basics' | 'advanced' | 'quiz' | 'hint';
  timestamp: Date;
  isArchived: boolean;
}

export interface SelectionTooltipState {
  visible: boolean;
  x: number;
  y: number;
  selectedText: string;
}

export interface ArchiveItem {
  id: string;
  title: string;
  preview: string;
  timestamp: Date;
  type: ExplanationSheet['type'];
}

export interface UserProfile {
  credits: number;
  tokensUsed: number;
  tokensLimit: number;
}

export type LearningLevel = 'beginner' | 'familiar' | 'confident' | 'expert';

export interface SubtopicLevel {
  subtopic: string;
  level: LearningLevel;
}

export interface TopicLearningProfile {
  topicId: string;
  assessedAt: Date;
  subtopicLevels: SubtopicLevel[];
  overallLevel: LearningLevel;
}
