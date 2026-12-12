import { Quiz } from '../models/course.model';
import { feedbackMessage, scoreQuiz } from './quiz-scoring';

const quiz: Quiz = {
  passingScore: 70,
  questions: ['q1', 'q2', 'q3'].map((id) => ({
    id,
    prompt: `Pergunta ${id}`,
    options: [
      { id: `${id}-a`, text: 'A' },
      { id: `${id}-b`, text: 'B' },
    ],
    correctOptionId: `${id}-a`,
    explanation: '',
  })),
};

describe('scoreQuiz', () => {
  it('calcula 100% e aprova quando tudo está certo', () => {
    const result = scoreQuiz(quiz, { q1: 'q1-a', q2: 'q2-a', q3: 'q3-a' });
    expect(result).toMatchObject({ correct: 3, total: 3, score: 100, passed: true });
  });

  it('arredonda o percentual e reprova abaixo da nota mínima', () => {
    const result = scoreQuiz(quiz, { q1: 'q1-a', q2: 'q2-a', q3: 'q3-b' });
    expect(result.score).toBe(67);
    expect(result.passed).toBe(false);
  });

  it('aprova exatamente na nota mínima', () => {
    const result = scoreQuiz({ ...quiz, passingScore: 67 }, { q1: 'q1-a', q2: 'q2-a' });
    expect(result.passed).toBe(true);
  });

  it('trata respostas ausentes como erradas e informa o gabarito', () => {
    const result = scoreQuiz(quiz, { q1: null });
    expect(result.correct).toBe(0);
    expect(result.results[0]).toEqual({
      questionId: 'q1',
      selectedOptionId: null,
      correctOptionId: 'q1-a',
      correct: false,
    });
  });

  it('quiz sem questões nunca aprova', () => {
    expect(scoreQuiz({ passingScore: 0, questions: [] }, {})).toMatchObject({
      score: 0,
      passed: false,
    });
  });
});

describe('feedbackMessage', () => {
  const base = { correct: 0, total: 3, results: [] };
  it('adapta a mensagem ao desempenho', () => {
    expect(feedbackMessage({ ...base, score: 100, passed: true })).toContain('Perfeito');
    expect(feedbackMessage({ ...base, score: 80, passed: true })).toContain('aprovado');
    expect(feedbackMessage({ ...base, score: 60, passed: false })).toContain('Quase lá');
    expect(feedbackMessage({ ...base, score: 20, passed: false })).toContain('Não desanime');
  });
});
