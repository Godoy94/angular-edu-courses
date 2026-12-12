import { computed, inject, Injectable, signal } from '@angular/core';
import { Course } from '../models/course.model';
import { allLessons, totalTrackableItems } from '../utils/course-helpers';
import { CourseService } from './course.service';
import { APP_STORAGE } from './storage';

export const STORAGE_KEY = 'trilha-saber:aprendizado:v1';

export interface QuizRecord {
  bestScore: number;
  lastScore: number;
  passed: boolean;
  attempts: number;
}

export interface CourseProgress {
  startedAt: string;
  lastLessonId: string | null;
  completedLessons: string[];
  quizzes: Record<string, QuizRecord>;
  completedAt: string | null;
}

export interface LearningState {
  studentName: string;
  courses: Record<string, CourseProgress>;
}

export interface EnrolledCourse {
  course: Course;
  progress: CourseProgress;
  percent: number;
}

const EMPTY_STATE: LearningState = { studentName: '', courses: {} };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Lê o estado salvo de forma defensiva: dados corrompidos viram estado vazio. */
export function parseState(raw: string | null): LearningState {
  if (!raw) return EMPTY_STATE;
  try {
    const data: unknown = JSON.parse(raw);
    if (!isRecord(data) || !isRecord(data['courses'])) return EMPTY_STATE;
    const courses: Record<string, CourseProgress> = {};
    for (const [id, value] of Object.entries(data['courses'])) {
      if (!isRecord(value) || !Array.isArray(value['completedLessons'])) continue;
      courses[id] = {
        startedAt: typeof value['startedAt'] === 'string' ? value['startedAt'] : '',
        lastLessonId: typeof value['lastLessonId'] === 'string' ? value['lastLessonId'] : null,
        completedLessons: value['completedLessons'].filter(
          (l): l is string => typeof l === 'string',
        ),
        quizzes: isRecord(value['quizzes']) ? (value['quizzes'] as Record<string, QuizRecord>) : {},
        completedAt: typeof value['completedAt'] === 'string' ? value['completedAt'] : null,
      };
    }
    const studentName = typeof data['studentName'] === 'string' ? data['studentName'] : '';
    return { studentName, courses };
  } catch {
    return EMPTY_STATE;
  }
}

/**
 * Store de progresso baseado em Signals.
 * Toda alteração passa por `commit`, que recalcula a conclusão e persiste no localStorage.
 */
@Injectable({ providedIn: 'root' })
export class ProgressStore {
  private readonly storage = inject(APP_STORAGE);
  private readonly courseService = inject(CourseService);

  private readonly state = signal<LearningState>(
    parseState(this.storage?.getItem(STORAGE_KEY) ?? null),
  );

  readonly snapshot = this.state.asReadonly();
  readonly studentName = computed(() => this.state().studentName);

  readonly enrolledCourses = computed<EnrolledCourse[]>(() => {
    const { courses } = this.state();
    return Object.entries(courses)
      .map(([id, progress]) => {
        const course = this.courseService.getById(id);
        return course ? { course, progress, percent: this.computePercent(course, progress) } : null;
      })
      .filter((item): item is EnrolledCourse => item !== null)
      .sort((a, b) => b.progress.startedAt.localeCompare(a.progress.startedAt));
  });

  readonly inProgressCourses = computed(() =>
    this.enrolledCourses().filter((item) => item.percent < 100),
  );
  readonly completedCourses = computed(() =>
    this.enrolledCourses().filter((item) => item.percent === 100),
  );
  readonly totalCompletedLessons = computed(() =>
    this.enrolledCourses().reduce((sum, item) => sum + item.progress.completedLessons.length, 0),
  );

  progressOf(courseId: string): CourseProgress | null {
    return this.state().courses[courseId] ?? null;
  }

  percentOf(courseId: string): number {
    const course = this.courseService.getById(courseId);
    const progress = this.progressOf(courseId);
    return course && progress ? this.computePercent(course, progress) : 0;
  }

  isCourseCompleted(courseId: string): boolean {
    return this.percentOf(courseId) === 100;
  }

  isLessonCompleted(courseId: string, lessonId: string): boolean {
    return this.progressOf(courseId)?.completedLessons.includes(lessonId) ?? false;
  }

  quizRecord(courseId: string, moduleId: string): QuizRecord | null {
    return this.progressOf(courseId)?.quizzes[moduleId] ?? null;
  }

  /** Registra a aula acessada por último (e matricula no curso, se necessário). */
  visitLesson(courseId: string, lessonId: string): void {
    this.updateCourse(courseId, (p) => ({ ...p, lastLessonId: lessonId }));
  }

  setLessonCompleted(courseId: string, lessonId: string, completed: boolean): void {
    this.updateCourse(courseId, (p) => {
      const set = new Set(p.completedLessons);
      if (completed) set.add(lessonId);
      else set.delete(lessonId);
      return { ...p, completedLessons: [...set] };
    });
  }

  toggleLesson(courseId: string, lessonId: string): void {
    this.setLessonCompleted(courseId, lessonId, !this.isLessonCompleted(courseId, lessonId));
  }

  recordQuiz(courseId: string, moduleId: string, score: number, passed: boolean): void {
    this.updateCourse(courseId, (p) => {
      const previous = p.quizzes[moduleId];
      const record: QuizRecord = {
        bestScore: Math.max(previous?.bestScore ?? 0, score),
        lastScore: score,
        // Uma vez aprovado, o módulo continua aprovado mesmo que uma nova tentativa vá pior.
        passed: Boolean(previous?.passed) || passed,
        attempts: (previous?.attempts ?? 0) + 1,
      };
      return { ...p, quizzes: { ...p.quizzes, [moduleId]: record } };
    });
  }

  setStudentName(name: string): void {
    this.commit({ ...this.state(), studentName: name.trim().slice(0, 80) });
  }

  resetCourse(courseId: string): void {
    const courses = { ...this.state().courses };
    delete courses[courseId];
    this.commit({ ...this.state(), courses });
  }

  private computePercent(course: Course, progress: CourseProgress): number {
    const lessonIds = new Set(allLessons(course).map((l) => l.id));
    const lessonsDone = progress.completedLessons.filter((id) => lessonIds.has(id)).length;
    const quizzesPassed = course.modules.filter((m) => progress.quizzes[m.id]?.passed).length;
    const total = totalTrackableItems(course);
    return total === 0 ? 0 : Math.round(((lessonsDone + quizzesPassed) / total) * 100);
  }

  private updateCourse(courseId: string, fn: (p: CourseProgress) => CourseProgress): void {
    const course = this.courseService.getById(courseId);
    if (!course) return;
    const current = this.state().courses[courseId] ?? {
      startedAt: new Date().toISOString(),
      lastLessonId: null,
      completedLessons: [],
      quizzes: {},
      completedAt: null,
    };
    const next = fn(current);
    const percent = this.computePercent(course, next);
    next.completedAt = percent === 100 ? (current.completedAt ?? new Date().toISOString()) : null;
    this.commit({ ...this.state(), courses: { ...this.state().courses, [courseId]: next } });
  }

  private commit(next: LearningState): void {
    this.state.set(next);
    try {
      this.storage?.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Armazenamento cheio ou bloqueado: o estado segue em memória.
    }
  }
}
