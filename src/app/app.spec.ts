import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { App } from './app';
import { provideTestApp, q, qa } from './testing/test-helpers';

describe('App (shell)', () => {
  beforeEach(() => TestBed.configureTestingModule({ imports: [App], providers: provideTestApp() }));

  it('renderiza link de pular conteúdo, navegação principal e área main', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    expect(q(fixture, '.skip-link')!.getAttribute('href')).toBe('#conteudo');
    expect(q(fixture, 'nav[aria-label="Navegação principal"]')).not.toBeNull();
    expect(qa(fixture, '.nav a').map((a) => a.textContent?.trim())).toEqual([
      'Cursos',
      'Meu aprendizado',
    ]);
    expect(q(fixture, 'main#conteudo')).not.toBeNull();
  });

  it('move o foco para o título da página após navegar', async () => {
    const fixture = TestBed.createComponent(App);
    document.body.appendChild(fixture.nativeElement);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/cursos');
    await fixture.whenStable();
    await router.navigateByUrl('/meu-aprendizado');
    await fixture.whenStable();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(document.activeElement?.tagName).toBe('H1');
    expect(document.activeElement?.textContent).toContain('Meu aprendizado');
    expect(q(fixture, 'a[aria-current="page"]')!.textContent).toContain('Meu aprendizado');
    fixture.nativeElement.remove();
  });

  it('o skip link foca o conteúdo principal', async () => {
    const fixture = TestBed.createComponent(App);
    document.body.appendChild(fixture.nativeElement);
    await TestBed.inject(Router).navigateByUrl('/cursos');
    await fixture.whenStable();
    q<HTMLAnchorElement>(fixture, '.skip-link')!.click();
    expect(document.activeElement?.textContent).toContain('Aprenda tecnologia');
    fixture.nativeElement.remove();
  });
});
