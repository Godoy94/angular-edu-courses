import { EnvironmentProviders, LOCALE_ID, Provider } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { ComponentFixture } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from '../app.routes';
import { Course } from '../core/models/course.model';
import { ProgressStore } from '../core/services/progress-store';
import { APP_STORAGE } from '../core/services/storage';
import { MemoryStorage } from './memory-storage';

registerLocaleData(localePt);

/** Providers padrão: rotas reais, storage em memória e locale pt-BR. */
export function provideTestApp(
  storage: Storage = new MemoryStorage(),
): (Provider | EnvironmentProviders)[] {
  return [
    provideRouter(routes, withComponentInputBinding()),
    { provide: APP_STORAGE, useValue: storage },
    { provide: LOCALE_ID, useValue: 'pt-BR' },
  ];
}

/** Conclui todas as aulas e quizzes de um curso. */
export function completeCourse(store: ProgressStore, course: Course): void {
  for (const module of course.modules) {
    for (const lesson of module.lessons) store.setLessonCompleted(course.id, lesson.id, true);
    store.recordQuiz(course.id, module.id, 100, true);
  }
}

export const q = <T extends HTMLElement = HTMLElement>(
  fixture: ComponentFixture<unknown>,
  selector: string,
) => (fixture.nativeElement as HTMLElement).querySelector<T>(selector);

export const qa = <T extends HTMLElement = HTMLElement>(
  fixture: ComponentFixture<unknown>,
  selector: string,
) => Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<T>(selector));

export const text = (fixture: ComponentFixture<unknown>) =>
  ((fixture.nativeElement as HTMLElement).textContent ?? '').replace(/\s+/g, ' ');

export function buttonByText(fixture: ComponentFixture<unknown>, label: string) {
  return qa<HTMLButtonElement>(fixture, 'button').find((b) => b.textContent?.includes(label));
}

export async function settle(fixture: ComponentFixture<unknown>, ms = 0): Promise<void> {
  for (let i = 0; i < 2; i++) {
    await fixture.whenStable();
    if (ms) await new Promise((r) => setTimeout(r, ms));
  }
  fixture.detectChanges();
  await fixture.whenStable();
}
