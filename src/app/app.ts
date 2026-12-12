import { DOCUMENT } from '@angular/common';
import { Component, DestroyRef, inject, Injector, afterNextRender } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private firstNavigation = true;

  protected readonly year = new Date().getFullYear();

  constructor() {
    inject(Router)
      .events.pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe(() => {
        // Na primeira carga mantemos o foco padrão; nas navegações seguintes
        // movemos o foco para o título da página, anunciando a troca a leitores de tela.
        if (this.firstNavigation) {
          this.firstNavigation = false;
          return;
        }
        afterNextRender(() => this.focusMainHeading(), { injector: this.injector });
      });
  }

  focusMainHeading(): void {
    const heading = this.document.querySelector<HTMLElement>('main h1');
    const target = heading ?? this.document.getElementById('conteudo');
    if (!target) return;
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }

  skipToContent(event: Event): void {
    event.preventDefault();
    this.focusMainHeading();
  }
}
