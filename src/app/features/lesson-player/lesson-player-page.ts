import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { CourseService } from '../../core/services/course.service';
import { ProgressStore } from '../../core/services/progress-store';
import {
  adjacentLessons,
  allLessons,
  formatMinutes,
  isLastLessonOfModule,
  locateLesson,
} from '../../core/utils/course-helpers';
import { ProgressBar } from '../../shared/progress-bar';

@Component({
  selector: 'app-lesson-player-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, ProgressBar],
  templateUrl: './lesson-player-page.html',
  styleUrl: './lesson-player-page.scss',
})
export class LessonPlayerPage {
  private readonly courseService = inject(CourseService);
  protected readonly store = inject(ProgressStore);

  readonly courseId = input.required<string>();
  readonly lessonId = input.required<string>();

  readonly course = computed(() => this.courseService.getById(this.courseId()));
  readonly location = computed(() => {
    const c = this.course();
    return c ? locateLesson(c, this.lessonId()) : null;
  });
  readonly adjacent = computed(() => {
    const c = this.course();
    return c ? adjacentLessons(c, this.lessonId()) : { previous: null, next: null };
  });
  protected readonly totalLessons = computed(() => {
    const c = this.course();
    return c ? allLessons(c).length : 0;
  });
  readonly completed = computed(() =>
    this.store.isLessonCompleted(this.courseId(), this.lessonId()),
  );
  readonly percent = computed(() => this.store.percentOf(this.courseId()));
  readonly isModuleEnd = computed(() => {
    const loc = this.location();
    return loc ? isLastLessonOfModule(loc.module, loc.lesson.id) : false;
  });

  /** Mensagem anunciada pela região aria-live após ações do usuário. */
  readonly announcement = signal('');
  readonly playing = signal(false);

  protected readonly formatMinutes = formatMinutes;

  constructor() {
    effect(() => {
      const loc = this.location();
      const courseId = this.courseId();
      untracked(() => {
        this.playing.set(false);
        this.announcement.set('');
        if (loc) this.store.visitLesson(courseId, loc.lesson.id);
      });
    });
  }

  toggleComplete(): void {
    const loc = this.location();
    if (!loc) return;
    const willComplete = !this.completed();
    this.store.setLessonCompleted(this.courseId(), loc.lesson.id, willComplete);
    this.announcement.set(
      willComplete
        ? `Aula "${loc.lesson.title}" marcada como concluída. Progresso do curso: ${this.percent()}%.`
        : `Aula "${loc.lesson.title}" marcada como pendente.`,
    );
  }

  togglePlay(): void {
    this.playing.update((p) => !p);
  }
}
