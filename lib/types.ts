export type ApiQuestion = {
  category: string;
  type: string;
  difficulty: string;
  question: string;
  correct_answer: string;
  incorrect_answers: string[];
};

export type QuizQuestion = {
  id: string;
  prompt: string;
  choices: string[];
  correctAnswer: string;
};

export type QuizSession = {
  id: string;
  email: string;
  startedAt: string;
  submittedAt?: string | null;
  questions: QuizQuestion[];
  answers?: Record<string, string>;
  score?: number | null;
  durationMinutes: number;
};

