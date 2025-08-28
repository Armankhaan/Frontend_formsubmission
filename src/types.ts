export interface Question {
  id: string;
  question: string;
  options: string[];     // JSON on backend
  options_ar?: string[] | string | null; // ← allow string
  correct_answer: number;
  explanation?: string | null;
  category: string;
  difficulty: "easy" | "medium" | "hard";
  created_at: string;
}

export interface QuizSession {
  id: string;
  user_id: string;
  questions: string[];
  current_question: number;
  score: number;
  completed: boolean;
  started_at: string;
  completed_at?: string;
  category?: string;
  difficulty?: "easy" | "medium" | "hard";
}

export interface UserScore {
  user_id: string;
  user_email: string;
  total_quizzes: number;
  average_score: number;
  best_score: number;
  last_quiz_date: string;
}

export interface ApiUser {
  id: string;
  name?: string | null;
  email: string;
  is_admin: boolean;
}
