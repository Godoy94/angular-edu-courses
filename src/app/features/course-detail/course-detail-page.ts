import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CATEGORY_LABELS, LEVEL_LABELS } from '../../core/models/course.model';
import { CourseService } from '../../core/services/course.service';
import { ProgressStore } from '../../core/services/progress-store';
import { allLessons, courseDurationMinutes, formatMinutes } from '../../core/utils/course-helpers';
import { ProgressBar } from '../../shared/progress-bar';

@Component({
  selector: 'app-course-detail-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DecimalPipe, ProgressBar],
  templateUrl: './course-detail-page.html',
  styleUrl: './course-detail-page.scss',
})
export class CourseDetailPage {
  private readonly courseService = inject(CourseService);
  protected readonly store = inject(ProgressStore);

  readonly courseId = input.required<string>();
  /** Query param preenchido pelo guard quando o certificado ainda não está liberado. */
  readonly certificado = input<string | undefined>();

  readonly course = computed(() => this.courseService.getById(this.courseId()));
  protected readonly categoryLabel = computed(() => {
    const c = this.course();
    return c ? CATEGORY_LABELS[c.category] : '';
  });
  protected readonly levelLabel = computed(() => {
    const c = this.course();
    return c ? LEVEL_LABELS[c.level] : '';
  });
  protected readonly lessonsCount = computed(() => {
    const c = this.course();
    return c ? allLessons(c).length : 0;
  });
  protected readonly duration = computed(() => {
    const c = this.course();
    return c ? formatMinutes(courseDurationMinutes(c)) : '';
  });
  readonly percent = computed(() => this.store.percentOf(this.courseId()));
  readonly started = computed(() => this.store.progressOf(this.courseId()) !== null);
  readonly completed = computed(() => this.percent() === 100);

  /** Próxima aula sugerida: a última visitada (se pendente) ou a primeira não concluída. */
  readonly nextLessonId = computed(() => {
    const c = this.course();
    if (!c) return null;
    const lessons = allLessons(c);
    const progress = this.store.progressOf(c.id);
    const last = progress?.lastLessonId;
    if (last && !progress.completedLessons.includes(last)) return last;
    return (
      lessons.find((l) => !this.store.isLessonCompleted(c.id, l.id))?.id ?? lessons[0]?.id ?? null
    );
  });

  protected readonly formatMinutes = formatMinutes;

  resetProgress(): void {
    const c = this.course();
    if (c && confirm(`Deseja apagar seu progresso em "${c.title}"?`)) {
      this.store.resetCourse(c.id);
    }
  }
}
