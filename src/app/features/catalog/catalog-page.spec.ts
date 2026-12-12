import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { COURSES } from '../../core/data/courses.data';
import { buttonByText, provideTestApp, q, qa, settle, text } from '../../testing/test-helpers';

describe('CatalogPage', () => {
  let fixture: ComponentFixture<unknown>;
  let router: Router;

  const open = async (url: string) => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    fixture = harness.fixture;
    await settle(fixture);
  };

  const titles = () => qa(fixture, 'app-course-card h3').map((h) => h.textContent?.trim());

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: provideTestApp() });
    router = TestBed.inject(Router);
  });

  it('lista todos os cursos sem filtros', async () => {
    await open('/cursos');
    expect(titles()).toHaveLength(COURSES.length);
    expect(q(fixture, '[data-testid="contador"]')!.textContent).toContain(
      `${COURSES.length} cursos encontrados`,
    );
    expect(buttonByText(fixture, 'Limpar filtros')).toBeUndefined();
  });

  it('aplica filtros vindos da URL e preenche o formulário', async () => {
    await open('/cursos?categoria=front-end&nivel=avancado');
    expect(titles()).toEqual(['TypeScript Profissional']);
    expect(q<HTMLSelectElement>(fixture, '#categoria')!.value).toBe('front-end');
    expect(q<HTMLSelectElement>(fixture, '#nivel')!.value).toBe('avancado');
    expect(text(fixture)).toContain('1 curso encontrado');
  });

  it('atualiza a URL quando um filtro muda', async () => {
    await open('/cursos');
    const select = q<HTMLSelectElement>(fixture, '#duracao')!;
    select.value = 'longa';
    select.dispatchEvent(new Event('change'));
    await settle(fixture, 300);
    expect(router.url).toBe('/cursos?duracao=longa');
    expect(titles()).toEqual(['Apps com React Native']);
  });

  it('busca por texto com debounce e mantém o termo na URL', async () => {
    await open('/cursos');
    const input = q<HTMLInputElement>(fixture, '#busca')!;
    input.value = 'node';
    input.dispatchEvent(new Event('input'));
    await settle(fixture, 300);
    expect(router.url).toBe('/cursos?q=node');
    expect(titles()).toEqual(['APIs REST com Node.js']);
  });

  it('mostra estado vazio e limpa os filtros', async () => {
    await open('/cursos?q=cobol');
    expect(text(fixture)).toContain('Nenhum curso encontrado');
    buttonByText(fixture, 'Limpar filtros')!.click();
    await settle(fixture);
    expect(router.url).toBe('/cursos');
    expect(titles()).toHaveLength(COURSES.length);
    expect(q<HTMLInputElement>(fixture, '#busca')!.value).toBe('');
  });
});
