import { Course, CourseModule, Lesson } from '../models/course.model';

export interface LessonLocation {
  module: CourseModule;
  lesson: Lesson;
  moduleIndex: number;
  lessonIndex: number;
  /** Índice absoluto da aula no curso (0-based). */
  position: number;
}

export function allLessons(course: Course): Lesson[] {
  return course.modules.flatMap((m) => m.lessons);
}

/** Total de itens rastreáveis: aulas + quizzes (um por módulo). */
export function totalTrackableItems(course: Course): number {
  return allLessons(course).length + course.modules.length;
}

export function courseDurationMinutes(course: Course): number {
  return allLessons(course).reduce((sum, l) => sum + l.durationMinutes, 0);
}

export function locateLesson(course: Course, lessonId: string): LessonLocation | null {
  let position = 0;
  for (const [moduleIndex, module] of course.modules.entries()) {
    for (const [lessonIndex, lesson] of module.lessons.entries()) {
      if (lesson.id === lessonId) return { module, lesson, moduleIndex, lessonIndex, position };
      position++;
    }
  }
  return null;
}

export function adjacentLessons(
  course: Course,
  lessonId: string,
): { previous: Lesson | null; next: Lesson | null } {
  const lessons = allLessons(course);
  const index = lessons.findIndex((l) => l.id === lessonId);
  if (index === -1) return { previous: null, next: null };
  return { previous: lessons[index - 1] ?? null, next: lessons[index + 1] ?? null };
}

export function isLastLessonOfModule(module: CourseModule, lessonId: string): boolean {
  return module.lessons.at(-1)?.id === lessonId;
}

export function formatMinutes(total: number): string {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  if (hours === 0) return `${minutes} min`;
  return minutes === 0 ? `${hours} h` : `${hours} h ${minutes} min`;
}
