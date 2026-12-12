import { TestBed } from '@angular/core/testing';
import { COURSES } from '../data/courses.data';
import { MemoryStorage } from '../../testing/memory-storage';
import { completeCourse } from '../../testing/test-helpers';
import { parseState, ProgressStore, STORAGE_KEY } from './progress-store';
import { APP_STORAGE } from './storage';

const course = COURSES.find((c) => c.id === 'react-essencial')!; // 4 aulas + 2 quizzes

describe('ProgressStore', () => {
  let storage: MemoryStorage;

  function createStore(): ProgressStore {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [{ provide: APP_STORAGE, useValue: storage }] });
    return TestBed.inject(ProgressStore);
  }

  beforeEach(() => {
    storage = new MemoryStorage();
  });

  it('começa vazio', () => {
    const store = createStore();
    expect(store.enrolledCourses()).toEqual([]);
    expect(store.percentOf(course.id)).toBe(0);
    expect(store.progressOf(course.id)).toBeNull();
  });

  it('visitar uma aula matricula o aluno e guarda a última aula', () => {
    const store = createStore();
    store.visitLesson(course.id, 'rc-l2');
    expect(store.progressOf(course.id)?.lastLessonId).toBe('rc-l2');
    expect(store.enrolledCourses().map((e) => e.course.id)).toEqual([course.id]);
    expect(store.inProgressCourses()).toHaveLength(1);
  });

  it('calcula o progresso considerando aulas e quizzes aprovados', () => {
    const store = createStore();
    store.setLessonCompleted(course.id, 'rc-l1', true);
    expect(store.percentOf(course.id)).toBe(17); // 1/6
    store.setLessonCompleted(course.id, 'rc-l2', true);
    store.recordQuiz(course.id, 'rc-m1', 100, true);
    expect(store.percentOf(course.id)).toBe(50); // 3/6
    expect(store.totalCompletedLessons()).toBe(2);
  });

  it('marcar a mesma aula duas vezes não duplica', () => {
    const store = createStore();
    store.setLessonCompleted(course.id, 'rc-l1', true);
    store.setLessonCompleted(course.id, 'rc-l1', true);
    expect(store.progressOf(course.id)?.completedLessons).toEqual(['rc-l1']);
  });

  it('toggleLesson alterna entre concluída e pendente', () => {
    const store = createStore();
    store.toggleLesson(course.id, 'rc-l1');
    expect(store.isLessonCompleted(course.id, 'rc-l1')).toBe(true);
    store.toggleLesson(course.id, 'rc-l1');
    expect(store.isLessonCompleted(course.id, 'rc-l1')).toBe(false);
  });

  it('quiz reprovado não conta para o progresso', () => {
    const store = createStore();
    store.recordQuiz(course.id, 'rc-m1', 50, false);
    expect(store.percentOf(course.id)).toBe(0);
    expect(store.quizRecord(course.id, 'rc-m1')).toEqual({
      bestScore: 50,
      lastScore: 50,
      passed: false,
      attempts: 1,
    });
  });

  it('mantém a melhor nota e a aprovação entre tentativas', () => {
    const store = createStore();
    store.recordQuiz(course.id, 'rc-m1', 100, true);
    store.recordQuiz(course.id, 'rc-m1', 50, false);
    expect(store.quizRecord(course.id, 'rc-m1')).toEqual({
      bestScore: 100,
      lastScore: 50,
      passed: true,
      attempts: 2,
    });
  });

  it('marca a conclusão com data ao chegar a 100% e remove ao regredir', () => {
    const store = createStore();
    completeCourse(store, course);
    expect(store.isCourseCompleted(course.id)).toBe(true);
    expect(store.progressOf(course.id)?.completedAt).toEqual(expect.any(String));
    expect(store.completedCourses().map((e) => e.course.id)).toEqual([course.id]);

    store.setLessonCompleted(course.id, 'rc-l1', false);
    expect(store.isCourseCompleted(course.id)).toBe(false);
    expect(store.progressOf(course.id)?.completedAt).toBeNull();
  });

  it('ignora cursos inexistentes', () => {
    const store = createStore();
    store.setLessonCompleted('nao-existe', 'x', true);
    expect(store.snapshot().courses).toEqual({});
  });

  it('persiste no storage e restaura em uma nova instância', () => {
    const store = createStore();
    store.setLessonCompleted(course.id, 'rc-l1', true);
    store.setStudentName('  Gustavo Godoy  ');
    expect(JSON.parse(storage.getItem(STORAGE_KEY)!).studentName).toBe('Gustavo Godoy');

    const restored = createStore();
    expect(restored.isLessonCompleted(course.id, 'rc-l1')).toBe(true);
    expect(restored.studentName()).toBe('Gustavo Godoy');
  });

  it('reinicia o progresso de um curso', () => {
    const store = createStore();
    store.setLessonCompleted(course.id, 'rc-l1', true);
    store.resetCourse(course.id);
    expect(store.progressOf(course.id)).toBeNull();
    expect(JSON.parse(storage.getItem(STORAGE_KEY)!).courses).toEqual({});
  });

  it('continua funcionando quando o storage falha ao gravar', () => {
    vi.spyOn(storage, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    const store = createStore();
    expect(() => store.setLessonCompleted(course.id, 'rc-l1', true)).not.toThrow();
    expect(store.isLessonCompleted(course.id, 'rc-l1')).toBe(true);
  });
});

describe('parseState', () => {
  it('retorna estado vazio para dados ausentes ou corrompidos', () => {
    const empty = { studentName: '', courses: {} };
    expect(parseState(null)).toEqual(empty);
    expect(parseState('{nao é json')).toEqual(empty);
    expect(parseState('[]')).toEqual(empty);
    expect(parseState('{"courses": 3}')).toEqual(empty);
  });

  it('descarta entradas inválidas e preserva as válidas', () => {
    const raw = JSON.stringify({
      studentName: 'Ana',
      courses: {
        ok: { startedAt: '2026-01-01', completedLessons: ['a', 2], quizzes: {} },
        ruim: { completedLessons: 'x' },
      },
    });
    expect(parseState(raw)).toEqual({
      studentName: 'Ana',
      courses: {
        ok: {
          startedAt: '2026-01-01',
          lastLessonId: null,
          completedLessons: ['a'],
          quizzes: {},
          completedAt: null,
        },
      },
    });
  });
});
