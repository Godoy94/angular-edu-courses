import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <div class="card empty-state">
      <p class="eyebrow">Erro 404</p>
      <h1>Página não encontrada</h1>
      <p class="muted">O endereço acessado não existe. Que tal explorar nossos cursos?</p>
      <a routerLink="/cursos" class="btn btn--primary">Ir para o catálogo</a>
    </div>
  `,
})
export class NotFoundPage {}
