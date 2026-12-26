export interface PracticeTestQuestion {
  id: string;
  lessonId: string;
  prompt: string;
  correctAnswer: string;
  distractors: string[];
  explanation: string;
}

export interface PracticeTestUnitConfig {
  unitNumber: number;
  unitTitle: string;
  lessons: { id: string; title: string }[];
  questions: PracticeTestQuestion[];
}
