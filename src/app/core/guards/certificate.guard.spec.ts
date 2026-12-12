import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, convertToParamMap, Router, UrlTree } from '@angular/router';
import { COURSES } from '../data/courses.data';
import { ProgressStore } from '../services/progress-store';
import { completeCourse, provideTestApp } from '../../testing/test-helpers';
import { certificateGuard } from './certificate.guard';

describe('certificateGuard', () => {
  const course = COURSES[0];

  const run = (courseId: string) => {
    const route = { paramMap: convertToParamMap({ courseId }) } as ActivatedRouteSnapshot;
    return TestBed.runInInjectionContext(() => certificateGuard(route, {} as never));
  };

  const serialize = (result: unknown) => TestBed.inject(Router).serializeUrl(result as UrlTree);

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: provideTestApp() });
  });

  it('redireciona para o catálogo quando o curso não existe', () => {
    const result = run('curso-fantasma');
    expect(result).toBeInstanceOf(UrlTree);
    expect(serialize(result)).toBe('/cursos');
  });

  it('bloqueia e volta para o curso quando não está concluído', () => {
    TestBed.inject(ProgressStore).setLessonCompleted(
      course.id,
      course.modules[0].lessons[0].id,
      true,
    );
    expect(serialize(run(course.id))).toBe(`/cursos/${course.id}?certificado=bloqueado`);
  });

  it('libera quando o curso está 100% concluído', () => {
    completeCourse(TestBed.inject(ProgressStore), course);
    expect(run(course.id)).toBe(true);
  });

  it('funciona integrado ao roteador', async () => {
    const router = TestBed.inject(Router);
    await router.navigateByUrl(`/cursos/${course.id}/certificado`);
    expect(router.url).toBe(`/cursos/${course.id}?certificado=bloqueado`);

    completeCourse(TestBed.inject(ProgressStore), course);
    await router.navigateByUrl(`/cursos/${course.id}/certificado`);
    expect(router.url).toBe(`/cursos/${course.id}/certificado`);
  });
});
