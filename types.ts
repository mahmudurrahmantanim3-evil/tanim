
export interface Goal {
  id: string;
  title: string;
  subject: string;
  deadline: string;
  progress: number;
  isCompleted: boolean;
}

export interface Exam {
  id: string;
  subject: string;
  date: string; // ISO string
}

export interface Task {
  id: string;
  title: string;
  date: string;
  durationMinutes: number;
  isCompleted: boolean;
  category: 'study' | 'review' | 'exam' | 'break';
}

export interface SavedNote {
  id: string;
  content: string;
  target: string;
  date: string;
  timestamp: number;
}

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
}

export interface Friend {
  id: string;
  name: string;
  streak: number;
  avatar: string;
  lastActive: string;
}

export interface StudySuggestion {
  title: string;
  description: string;
  priority: 'High' | 'Medium' | 'Low';
}
