import { Quiz } from '../models/course.model';

export type QuizAnswers = Record<string, string | null | undefined>;

export interface QuestionResult {
  questionId: string;
  selectedOptionId: string | null;
  correctOptionId: string;
  correct: boolean;
}

export interface QuizResult {
  correct: number;
  total: number;
  /** Percentual inteiro de acertos (0 a 100). */
  score: number;
  passed: boolean;
  results: QuestionResult[];
}

export function scoreQuiz(quiz: Quiz, answers: QuizAnswers): QuizResult {
  const results = quiz.questions.map<QuestionResult>((q) => {
    const selected = answers[q.id] ?? null;
    return {
      questionId: q.id,
      selectedOptionId: selected,
      correctOptionId: q.correctOptionId,
      correct: selected === q.correctOptionId,
    };
  });
  const total = results.length;
  const correct = results.filter((r) => r.correct).length;
  const score = total === 0 ? 0 : Math.round((correct / total) * 100);
  return { correct, total, score, passed: total > 0 && score >= quiz.passingScore, results };
}

export function feedbackMessage(result: QuizResult): string {
  if (result.score === 100) return 'Perfeito! Você acertou todas as questões.';
  if (result.passed) return 'Muito bem! Você foi aprovado neste módulo.';
  if (result.score >= 50) return 'Quase lá! Revise as aulas do módulo e tente novamente.';
  return 'Não desanime: revise o conteúdo do módulo e faça o quiz outra vez.';
}
