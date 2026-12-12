import { COURSES } from '../data/courses.data';
import {
  adjacentLessons,
  allLessons,
  courseDurationMinutes,
  formatMinutes,
  isLastLessonOfModule,
  locateLesson,
  totalTrackableItems,
} from './course-helpers';

const course = COURSES.find((c) => c.id === 'angular-moderno')!;

describe('course-helpers', () => {
  it('lista aulas e conta itens rastreáveis (aulas + quizzes)', () => {
    expect(allLessons(course)).toHaveLength(6);
    expect(totalTrackableItems(course)).toBe(8);
  });

  it('soma a duração das aulas', () => {
    expect(courseDurationMinutes(course)).toBe(95);
  });

  it('localiza a aula com módulo e posição', () => {
    const loc = locateLesson(course, 'ng-l4')!;
    expect(loc.module.id).toBe('ng-m2');
    expect(loc.moduleIndex).toBe(1);
    expect(loc.lessonIndex).toBe(0);
    expect(loc.position).toBe(3);
    expect(locateLesson(course, 'inexistente')).toBeNull();
  });

  it('encontra aulas anterior e próxima atravessando módulos', () => {
    expect(adjacentLessons(course, 'ng-l3')).toMatchObject({
      previous: { id: 'ng-l2' },
      next: { id: 'ng-l4' },
    });
    expect(adjacentLessons(course, 'ng-l1').previous).toBeNull();
    expect(adjacentLessons(course, 'ng-l6').next).toBeNull();
    expect(adjacentLessons(course, 'x')).toEqual({ previous: null, next: null });
  });

  it('identifica a última aula do módulo', () => {
    expect(isLastLessonOfModule(course.modules[0], 'ng-l3')).toBe(true);
    expect(isLastLessonOfModule(course.modules[0], 'ng-l1')).toBe(false);
  });

  it.each([
    [45, '45 min'],
    [60, '1 h'],
    [95, '1 h 35 min'],
  ])('formata %s minutos como "%s"', (minutes, expected) => {
    expect(formatMinutes(minutes)).toBe(expected);
  });
});
