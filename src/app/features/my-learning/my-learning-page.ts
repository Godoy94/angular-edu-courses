import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CourseService } from '../../core/services/course.service';
import { ProgressStore } from '../../core/services/progress-store';
import { allLessons } from '../../core/utils/course-helpers';
import { CourseCard } from '../../shared/course-card';
import { ProgressBar } from '../../shared/progress-bar';

@Component({
  selector: 'app-my-learning-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DatePipe, ProgressBar, CourseCard],
  templateUrl: './my-learning-page.html',
  styleUrl: './my-learning-page.scss',
})
export class MyLearningPage {
  protected readonly store = inject(ProgressStore);
  private readonly courseService = inject(CourseService);

  readonly enrolled = this.store.enrolledCourses;
  readonly inProgress = this.store.inProgressCourses;
  readonly completed = this.store.completedCourses;

  /** Sugestões: cursos ainda não iniciados, priorizando os mais bem avaliados. */
  readonly recommendations = computed(() => {
    const started = new Set(this.enrolled().map((e) => e.course.id));
    return this.courseService
      .courses()
      .filter((c) => !started.has(c.id))
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 3);
  });

  readonly averagePercent = computed(() => {
    const list = this.enrolled();
    if (list.length === 0) return 0;
    return Math.round(list.reduce((sum, e) => sum + e.percent, 0) / list.length);
  });

  lessonsCount(courseId: string): number {
    const course = this.courseService.getById(courseId);
    return course ? allLessons(course).length : 0;
  }

  continueLessonId(courseId: string): string | null {
    const course = this.courseService.getById(courseId);
    if (!course) return null;
    const lessons = allLessons(course);
    return (
      lessons.find((l) => !this.store.isLessonCompleted(courseId, l.id))?.id ??
      this.store.progressOf(courseId)?.lastLessonId ??
      lessons[0]?.id ??
      null
    );
  }
}
