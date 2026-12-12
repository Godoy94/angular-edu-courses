import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CATEGORY_LABELS, Course, LEVEL_LABELS } from '../core/models/course.model';
import { allLessons } from '../core/utils/course-helpers';
import { ProgressBar } from './progress-bar';

@Component({
  selector: 'app-course-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DecimalPipe, ProgressBar],
  template: `
    <article class="course-card" [attr.aria-labelledby]="'curso-' + course().id">
      <div class="cover" [style.background]="cover()" aria-hidden="true">
        <span>{{ initials() }}</span>
      </div>
      <div class="body">
        <div class="meta">
          <span class="badge badge--primary">{{ categoryLabel() }}</span>
          <span class="badge">{{ levelLabel() }}</span>
        </div>
        <h3 [id]="'curso-' + course().id">
          <a [routerLink]="['/cursos', course().id]">{{ course().title }}</a>
        </h3>
        <p class="muted subtitle">{{ course().subtitle }}</p>
        <ul class="facts" aria-label="Informações do curso">
          <li>{{ course().workloadHours }} h</li>
          <li>{{ lessonsCount() }} aulas</li>
          <li>
            <span aria-hidden="true">★</span>
            <span class="sr-only">Avaliação</span> {{ course().rating | number: '1.1-1' }}
          </li>
        </ul>
        @if (progress() !== null) {
          <app-progress-bar
            [value]="progress() ?? 0"
            [label]="'Progresso em ' + course().title"
          />
        }
      </div>
    </article>
  `,
  styles: `
    .course-card {
      position: relative;
      display: flex;
      flex-direction: column;
      height: 100%;
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius);
      overflow: hidden;
      box-shadow: var(--shadow);
      transition: transform 0.15s, box-shadow 0.15s;
    }
    .course-card:hover,
    .course-card:focus-within {
      transform: translateY(-2px);
      box-shadow: 0 10px 30px rgba(29, 27, 47, 0.12);
    }
    .cover {
      height: 110px;
      display: grid;
      place-items: center;
      color: rgba(255, 255, 255, 0.92);
      font-size: 2rem;
      font-weight: 800;
      letter-spacing: 0.05em;
    }
    .body {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      padding: 1rem 1.1rem 1.2rem;
      flex: 1;
    }
    .meta {
      display: flex;
      gap: 0.4rem;
      flex-wrap: wrap;
    }
    h3 {
      font-size: 1.05rem;
      margin: 0;
    }
    h3 a {
      color: var(--color-text);
      text-decoration: none;
    }
    /* Torna o card inteiro clicável mantendo um único link acessível */
    h3 a::after {
      content: '';
      position: absolute;
      inset: 0;
    }
    .subtitle {
      margin: 0;
      font-size: 0.9rem;
      flex: 1;
    }
    .facts {
      display: flex;
      gap: 1rem;
      list-style: none;
      padding: 0;
      margin: 0;
      font-size: 0.85rem;
      color: var(--color-muted);
    }
  `,
})
export class CourseCard {
  readonly course = input.required<Course>();
  /** Percentual de progresso; `null` oculta a barra (curso não iniciado). */
  readonly progress = input<number | null>(null);

  protected readonly categoryLabel = computed(() => CATEGORY_LABELS[this.course().category]);
  protected readonly levelLabel = computed(() => LEVEL_LABELS[this.course().level]);
  protected readonly lessonsCount = computed(() => allLessons(this.course()).length);
  protected readonly cover = computed(
    () => `linear-gradient(135deg, ${this.course().color}, #1d1b2f)`,
  );
  protected readonly initials = computed(() =>
    this.course()
      .title.split(' ')
      .filter((w) => w.length > 2)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join(''),
  );
}
