import { Routes } from '@angular/router';
import { certificateGuard } from './core/guards/certificate.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'cursos' },
  {
    path: 'cursos',
    title: 'Catálogo de cursos | Trilha Saber',
    loadComponent: () => import('./features/catalog/catalog-page').then((m) => m.CatalogPage),
  },
  {
    path: 'cursos/:courseId',
    title: 'Detalhes do curso | Trilha Saber',
    loadComponent: () =>
      import('./features/course-detail/course-detail-page').then((m) => m.CourseDetailPage),
  },
  {
    path: 'cursos/:courseId/aulas/:lessonId',
    title: 'Aula | Trilha Saber',
    loadComponent: () =>
      import('./features/lesson-player/lesson-player-page').then((m) => m.LessonPlayerPage),
  },
  {
    path: 'cursos/:courseId/modulos/:moduleId/quiz',
    title: 'Quiz do módulo | Trilha Saber',
    loadComponent: () => import('./features/quiz/quiz-page').then((m) => m.QuizPage),
  },
  {
    path: 'cursos/:courseId/certificado',
    title: 'Certificado | Trilha Saber',
    canActivate: [certificateGuard],
    loadComponent: () =>
      import('./features/certificate/certificate-page').then((m) => m.CertificatePage),
  },
  {
    path: 'meu-aprendizado',
    title: 'Meu aprendizado | Trilha Saber',
    loadComponent: () =>
      import('./features/my-learning/my-learning-page').then((m) => m.MyLearningPage),
  },
  {
    path: '**',
    title: 'Página não encontrada | Trilha Saber',
    loadComponent: () =>
      import('./features/not-found/not-found-page').then((m) => m.NotFoundPage),
  },
];
