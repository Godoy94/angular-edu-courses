import { TestBed } from '@angular/core/testing';
import { COURSES } from '../core/data/courses.data';
import { provideTestApp, q, text } from '../testing/test-helpers';
import { CourseCard } from './course-card';
import { ProgressBar } from './progress-bar';

describe('ProgressBar', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: provideTestApp() }));

  it('expõe os atributos ARIA e limita o valor entre 0 e 100', async () => {
    const fixture = TestBed.createComponent(ProgressBar);
    fixture.componentRef.setInput('value', 140);
    fixture.componentRef.setInput('label', 'Progresso em React');
    await fixture.whenStable();
    const bar = q(fixture, '[role="progressbar"]')!;
    expect(bar.getAttribute('aria-valuenow')).toBe('100');
    expect(bar.getAttribute('aria-label')).toBe('Progresso em React');
    expect(bar.getAttribute('aria-valuetext')).toBe('100% concluído');
    expect(q(fixture, '.fill')!.classList).toContain('fill--done');

    fixture.componentRef.setInput('value', -5);
    await fixture.whenStable();
    expect(bar.getAttribute('aria-valuenow')).toBe('0');
  });

  it('pode ocultar o percentual visível', async () => {
    const fixture = TestBed.createComponent(ProgressBar);
    fixture.componentRef.setInput('value', 42);
    fixture.componentRef.setInput('showValue', false);
    await fixture.whenStable();
    expect(q(fixture, '.value')).toBeNull();
  });
});

describe('CourseCard', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: provideTestApp() }));

  it('mostra informações e link para o curso', async () => {
    const course = COURSES[0];
    const fixture = TestBed.createComponent(CourseCard);
    fixture.componentRef.setInput('course', course);
    await fixture.whenStable();
    expect(text(fixture)).toContain(course.title);
    expect(text(fixture)).toContain('Front-end');
    expect(text(fixture)).toContain('Intermediário');
    expect(text(fixture)).toContain('6 aulas');
    expect(q<HTMLAnchorElement>(fixture, 'h3 a')!.getAttribute('href')).toBe(
      `/cursos/${course.id}`,
    );
    expect(q(fixture, 'app-progress-bar')).toBeNull();
  });

  it('exibe a barra de progresso quando o curso foi iniciado', async () => {
    const fixture = TestBed.createComponent(CourseCard);
    fixture.componentRef.setInput('course', COURSES[1]);
    fixture.componentRef.setInput('progress', 50);
    await fixture.whenStable();
    expect(q(fixture, '[role="progressbar"]')!.getAttribute('aria-valuenow')).toBe('50');
  });
});
