import { COURSES } from './courses.data';

describe('Dados do catálogo', () => {
  it('tem ids de curso, módulo, aula e questão únicos', () => {
    const ids = COURSES.flatMap((c) => [
      c.id,
      ...c.modules.flatMap((m) => [
        m.id,
        ...m.lessons.map((l) => l.id),
        ...m.quiz.questions.map((q) => q.id),
      ]),
    ]);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('cada questão aponta para uma alternativa existente', () => {
    for (const course of COURSES) {
      for (const module of course.modules) {
        expect(module.lessons.length).toBeGreaterThan(0);
        expect(module.quiz.questions.length).toBeGreaterThan(0);
        for (const question of module.quiz.questions) {
          expect(question.options.map((o) => o.id)).toContain(question.correctOptionId);
        }
      }
    }
  });
});
