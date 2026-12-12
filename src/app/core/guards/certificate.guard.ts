import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { CourseService } from '../services/course.service';
import { ProgressStore } from '../services/progress-store';

/** Libera o certificado somente quando o curso existe e está 100% concluído. */
export const certificateGuard: CanActivateFn = (route) => {
  const router = inject(Router);
  const courseId = route.paramMap.get('courseId');
  const course = inject(CourseService).getById(courseId);
  if (!course) return router.createUrlTree(['/cursos']);
  if (inject(ProgressStore).isCourseCompleted(course.id)) return true;
  return router.createUrlTree(['/cursos', course.id], {
    queryParams: { certificado: 'bloqueado' },
  });
};
