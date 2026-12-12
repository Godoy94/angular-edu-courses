import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { COURSES } from '../core/data/courses.data';
import { ProgressStore } from '../core/services/progress-store';
import {
  buttonByText,
  completeCourse,
  provideTestApp,
  q,
  qa,
  settle,
  text,
} from '../testing/test-helpers';

const course = COURSES.find((c) => c.id === 'react-essencial')!;

describe('Fluxo de aprendizado', () => {
  let fixture: ComponentFixture<unknown>;
  let store: ProgressStore;
  let router: Router;

  const open = async (url: string) => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    fixture = harness.fixture;
    await settle(fixture);
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: provideTestApp() });
    store = TestBed.inject(ProgressStore);
    router = TestBed.inject(Router);
  });

  describe('Detalhe do curso', () => {
    it('mostra módulos, aulas, quizzes e CTA para começar', async () => {
      await open(`/cursos/${course.id}`);
      expect(q(fixture, 'h1')!.textContent).toContain(course.title);
      expect(qa(fixture, '.module')).toHaveLength(2);
      expect(text(fixture)).toContain('useState na prática');
      expect(qa(fixture, '.quiz-row')).toHaveLength(2);
      const cta = qa<HTMLAnchorElement>(fixture, '.header__cta a')[0];
      expect(cta.textContent).toContain('Começar curso');
      expect(cta.getAttribute('href')).toBe(`/cursos/${course.id}/aulas/rc-l1`);
    });

    it('sugere continuar da primeira aula pendente e mostra status', async () => {
      store.setLessonCompleted(course.id, 'rc-l1', true);
      await open(`/cursos/${course.id}`);
      const cta = qa<HTMLAnchorElement>(fixture, '.header__cta a')[0];
      expect(cta.textContent).toContain('Continuar curso');
      expect(cta.getAttribute('href')).toContain('/aulas/rc-l2');
      expect(q(fixture, '[role="progressbar"]')!.getAttribute('aria-valuenow')).toBe('17');
      expect(text(fixture)).toContain('(concluída)');
    });

    it('avisa quando o guard bloqueou o certificado', async () => {
      await open(`/cursos/${course.id}/certificado`);
      expect(router.url).toBe(`/cursos/${course.id}?certificado=bloqueado`);
      expect(q(fixture, '[role="alert"]')!.textContent).toContain('100% do curso');
    });

    it('mostra link do certificado quando concluído', async () => {
      completeCourse(store, course);
      await open(`/cursos/${course.id}`);
      expect(text(fixture)).toContain('Ver certificado');
      expect(text(fixture)).toContain('Rever aulas');
    });

    it('trata curso inexistente', async () => {
      await open('/cursos/nao-existe');
      expect(q(fixture, 'h1')!.textContent).toContain('Curso não encontrado');
    });
  });

  describe('Player de aula', () => {
    it('registra a visita e marca a aula como concluída', async () => {
      await open(`/cursos/${course.id}/aulas/rc-l2`);
      expect(q(fixture, 'h1')!.textContent).toContain('useState na prática');
      expect(store.progressOf(course.id)?.lastLessonId).toBe('rc-l2');

      const button = buttonByText(fixture, 'Marcar como concluída')!;
      expect(button.getAttribute('aria-pressed')).toBe('false');
      button.click();
      await settle(fixture);

      expect(store.isLessonCompleted(course.id, 'rc-l2')).toBe(true);
      expect(buttonByText(fixture, 'Aula concluída')!.getAttribute('aria-pressed')).toBe('true');
      expect(q(fixture, '[role="status"]')!.textContent).toContain('marcada como concluída');
    });

    it('permite desmarcar a aula', async () => {
      store.setLessonCompleted(course.id, 'rc-l1', true);
      await open(`/cursos/${course.id}/aulas/rc-l1`);
      buttonByText(fixture, 'Aula concluída')!.click();
      await settle(fixture);
      expect(store.isLessonCompleted(course.id, 'rc-l1')).toBe(false);
    });

    it('mostra o placeholder de vídeo e simula a reprodução', async () => {
      await open(`/cursos/${course.id}/aulas/rc-l1`);
      const play = q<HTMLButtonElement>(fixture, '.video__play')!;
      expect(play.textContent).toContain('Reproduzir');
      play.click();
      await settle(fixture);
      expect(play.getAttribute('aria-pressed')).toBe('true');
      expect(text(fixture)).toContain('Reprodução simulada');
    });

    it('oferece navegação entre aulas e o quiz no fim do módulo', async () => {
      await open(`/cursos/${course.id}/aulas/rc-l2`);
      const prev = q<HTMLAnchorElement>(fixture, 'a[rel="prev"]')!;
      const next = q<HTMLAnchorElement>(fixture, 'a[rel="next"]')!;
      expect(prev.getAttribute('href')).toContain('/aulas/rc-l1');
      expect(next.getAttribute('href')).toContain('/aulas/rc-l3');
      expect(text(fixture)).toContain('Fazer quiz do módulo');
      expect(q(fixture, '[aria-current="page"].is-current')!.textContent).toContain(
        'useState na prática',
      );
    });

    it('trata aula inexistente', async () => {
      await open(`/cursos/${course.id}/aulas/xyz`);
      expect(q(fixture, 'h1')!.textContent).toContain('Aula não encontrada');
      expect(store.progressOf(course.id)).toBeNull();
    });
  });

  describe('Quiz do módulo', () => {
    const module = course.modules[0];

    const choose = (questionIndex: number, optionIndex: number) => {
      const id = `${module.quiz.questions[questionIndex].id}-opcao-${optionIndex}`;
      q<HTMLInputElement>(fixture, `#${id}`)!.click();
    };

    const correctIndex = (questionIndex: number) => {
      const question = module.quiz.questions[questionIndex];
      return question.options.findIndex((o) => o.id === question.correctOptionId);
    };

    it('exige todas as respostas e lista as pendentes', async () => {
      await open(`/cursos/${course.id}/modulos/${module.id}/quiz`);
      choose(0, correctIndex(0));
      buttonByText(fixture, 'Enviar respostas')!.click();
      await settle(fixture);
      const alert = q(fixture, '[role="alert"]')!;
      expect(alert.textContent).toContain('Questão 2 sem resposta');
      expect(alert.textContent).not.toContain('Questão 1 sem resposta');
      expect(store.quizRecord(course.id, module.id)).toBeNull();
    });

    it('calcula a nota, mostra feedback e registra aprovação', async () => {
      await open(`/cursos/${course.id}/modulos/${module.id}/quiz`);
      module.quiz.questions.forEach((_, i) => choose(i, correctIndex(i)));
      buttonByText(fixture, 'Enviar respostas')!.click();
      await settle(fixture);

      expect(q(fixture, '#titulo-resultado')!.textContent).toContain('Aprovado!');
      expect(q(fixture, '[data-testid="placar"]')!.textContent).toContain('2 de 2');
      expect(qa(fixture, '.feedback')).toHaveLength(2);
      expect(store.quizRecord(course.id, module.id)).toMatchObject({
        bestScore: 100,
        passed: true,
      });
      expect(text(fixture)).toContain('Ir para o próximo módulo');
      expect(qa<HTMLInputElement>(fixture, 'input[type="radio"]').every((i) => i.disabled)).toBe(
        true,
      );
    });

    it('reprova, mostra o gabarito e permite refazer', async () => {
      await open(`/cursos/${course.id}/modulos/${module.id}/quiz`);
      module.quiz.questions.forEach((_, i) => choose(i, (correctIndex(i) + 1) % 4));
      buttonByText(fixture, 'Enviar respostas')!.click();
      await settle(fixture);

      expect(q(fixture, '#titulo-resultado')!.textContent).toContain('Não foi desta vez');
      expect(text(fixture)).toContain('Resposta certa:');
      expect(qa(fixture, '.option--wrong')).toHaveLength(2);
      expect(store.quizRecord(course.id, module.id)?.passed).toBe(false);

      buttonByText(fixture, 'Refazer quiz')!.click();
      await settle(fixture);
      expect(q(fixture, '#titulo-resultado')).toBeNull();
      expect(qa<HTMLInputElement>(fixture, 'input:checked')).toHaveLength(0);
      expect(buttonByText(fixture, 'Enviar respostas')).toBeDefined();
    });

    it('trata módulo inexistente', async () => {
      await open(`/cursos/${course.id}/modulos/xx/quiz`);
      expect(q(fixture, 'h1')!.textContent).toContain('Módulo não encontrado');
    });
  });

  describe('Meu aprendizado', () => {
    it('mostra estado vazio e recomendações', async () => {
      await open('/meu-aprendizado');
      expect(text(fixture)).toContain('Você ainda não começou nenhum curso');
      expect(qa(fixture, 'app-course-card')).toHaveLength(3);
    });

    it('separa cursos em andamento e concluídos com progresso', async () => {
      store.setLessonCompleted('angular-moderno', 'ng-l1', true);
      completeCourse(store, course);
      await open('/meu-aprendizado');

      expect(q(fixture, '[data-testid="stat-andamento"]')!.textContent?.trim()).toBe('1');
      expect(q(fixture, '[data-testid="stat-concluidos"]')!.textContent?.trim()).toBe('1');
      const continueLink = q<HTMLAnchorElement>(
        fixture,
        'a[aria-label="Continuar Angular Moderno com Signals"]',
      )!;
      expect(continueLink.getAttribute('href')).toBe('/cursos/angular-moderno/aulas/ng-l2');
      const certLink = q<HTMLAnchorElement>(
        fixture,
        `a[aria-label="Ver certificado de ${course.title}"]`,
      )!;
      expect(certLink.getAttribute('href')).toBe(`/cursos/${course.id}/certificado`);
      const bars = qa(fixture, '.progress-item [role="progressbar"]').map((b) =>
        b.getAttribute('aria-valuenow'),
      );
      expect(bars).toEqual(['13', '100']);
    });
  });

  describe('Certificado', () => {
    beforeEach(() => completeCourse(store, course));

    it('exibe o certificado com curso, carga horária e código', async () => {
      await open(`/cursos/${course.id}/certificado`);
      expect(router.url).toBe(`/cursos/${course.id}/certificado`);
      expect(text(fixture)).toContain('Certificado de conclusão');
      expect(text(fixture)).toContain(`${course.workloadHours} horas`);
      expect(q(fixture, '[data-testid="nome-certificado"]')!.textContent).toContain(
        'Seu nome aqui',
      );
      expect(q(fixture, '[data-testid="codigo"]')!.textContent).toMatch(
        /TS-[0-9A-F]{4}-[0-9A-F]{4}/,
      );
    });

    it('valida e salva o nome do aluno', async () => {
      await open(`/cursos/${course.id}/certificado`);
      const input = q<HTMLInputElement>(fixture, '#nome')!;
      input.value = 'Gu';
      input.dispatchEvent(new Event('input'));
      buttonByText(fixture, 'Salvar nome')!.click();
      await settle(fixture);
      expect(text(fixture)).toContain('Informe pelo menos 3 caracteres');
      expect(store.studentName()).toBe('');

      input.value = 'Gustavo Godoy';
      input.dispatchEvent(new Event('input'));
      buttonByText(fixture, 'Salvar nome')!.click();
      await settle(fixture);
      expect(store.studentName()).toBe('Gustavo Godoy');
      expect(q(fixture, '[data-testid="nome-certificado"]')!.textContent).toContain(
        'Gustavo Godoy',
      );
    });

    it('imprime o certificado', async () => {
      const print = vi.spyOn(window, 'print').mockImplementation(() => undefined);
      await open(`/cursos/${course.id}/certificado`);
      buttonByText(fixture, 'Imprimir')!.click();
      expect(print).toHaveBeenCalled();
    });
  });

  it('rota desconhecida mostra a página 404', async () => {
    await open('/rota/que/nao/existe');
    expect(q(fixture, 'h1')!.textContent).toContain('Página não encontrada');
  });
});
