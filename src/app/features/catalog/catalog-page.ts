import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { debounceTime } from 'rxjs';
import {
  CATEGORY_LABELS,
  CourseFilters,
  DURATION_LABELS,
  LEVEL_LABELS,
} from '../../core/models/course.model';
import { CourseService } from '../../core/services/course.service';
import { ProgressStore } from '../../core/services/progress-store';
import {
  filterCourses,
  filtersToQueryParams,
  hasActiveFilters,
  parseFilters,
} from '../../core/utils/course-filters';
import { CourseCard } from '../../shared/course-card';

function options<T extends string>(labels: Record<T, string>) {
  return (Object.keys(labels) as T[]).map((value) => ({ value, label: labels[value] }));
}

@Component({
  selector: 'app-catalog-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, CourseCard],
  templateUrl: './catalog-page.html',
  styleUrl: './catalog-page.scss',
})
export class CatalogPage {
  private readonly router = inject(Router);
  private readonly courseService = inject(CourseService);
  private readonly store = inject(ProgressStore);

  // Query params ligados automaticamente via withComponentInputBinding()
  readonly q = input<string | undefined>();
  readonly categoria = input<string | undefined>();
  readonly nivel = input<string | undefined>();
  readonly duracao = input<string | undefined>();

  protected readonly categoryOptions = options(CATEGORY_LABELS);
  protected readonly levelOptions = options(LEVEL_LABELS);
  protected readonly durationOptions = options(DURATION_LABELS);

  protected readonly form = inject(NonNullableFormBuilder).group({
    q: '',
    category: '',
    level: '',
    duration: '',
  });

  readonly filters = computed<CourseFilters>(() =>
    parseFilters({
      q: this.q(),
      categoria: this.categoria(),
      nivel: this.nivel(),
      duracao: this.duracao(),
    }),
  );

  readonly results = computed(() => filterCourses(this.courseService.courses(), this.filters()));
  protected readonly active = computed(() => hasActiveFilters(this.filters()));
  protected readonly totalCourses = computed(() => this.courseService.courses().length);

  constructor() {
    // URL -> formulário (sem disparar valueChanges para evitar laços)
    effect(() => {
      const f = this.filters();
      this.form.setValue(
        { q: f.q, category: f.category, level: f.level, duration: f.duration },
        { emitEvent: false },
      );
    });

    // Formulário -> URL (busca com debounce para não poluir o histórico)
    this.form.valueChanges
      .pipe(debounceTime(250), takeUntilDestroyed(inject(DestroyRef)))
      .subscribe(() => this.applyFilters());
  }

  protected progressOf(courseId: string): number | null {
    return this.store.progressOf(courseId) ? this.store.percentOf(courseId) : null;
  }

  applyFilters(): void {
    const value = this.form.getRawValue();
    const next = parseFilters({
      q: value.q,
      categoria: value.category,
      nivel: value.level,
      duracao: value.duration,
    });
    const current = this.filters();
    if (JSON.stringify(next) === JSON.stringify(current)) return;
    void this.router.navigate(['/cursos'], {
      queryParams: filtersToQueryParams(next),
      replaceUrl: next.q !== current.q,
    });
  }

  clearFilters(): void {
    this.form.reset({ q: '', category: '', level: '', duration: '' }, { emitEvent: false });
    void this.router.navigate(['/cursos']);
  }
}
