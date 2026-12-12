import { Injectable, signal } from '@angular/core';
import { COURSES } from '../data/courses.data';
import { Course } from '../models/course.model';

/** Fonte de dados do catálogo (mock local, sem backend). */
@Injectable({ providedIn: 'root' })
export class CourseService {
  private readonly coursesSignal = signal<readonly Course[]>(COURSES);
  readonly courses = this.coursesSignal.asReadonly();

  getById(id: string | null | undefined): Course | undefined {
    if (!id) return undefined;
    return this.coursesSignal().find((c) => c.id === id);
  }
}
